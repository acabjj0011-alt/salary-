import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { qaEntries, userMessages } from "@/db/schema";
import { ensureSeeded, normalizeQuestion } from "@/db/seed";
import { generateAssistantReply } from "@/lib/ai";
import { DEFAULT_QA_ENTRIES } from "@/lib/default-data";
import { getPublicSiteData } from "@/lib/site-data";

function tokenize(text: string): string[] {
  return normalizeQuestion(text)
    .split(" ")
    .filter((w) => w.length >= 3);
}

function scoreMatch(queryNorm: string, entryNorm: string): number {
  if (!queryNorm || !entryNorm) return 0;
  if (queryNorm === entryNorm) return 100;
  if (entryNorm.includes(queryNorm) || queryNorm.includes(entryNorm)) {
    return 80;
  }

  const qTokens = tokenize(queryNorm);
  const eTokens = new Set(tokenize(entryNorm));
  if (qTokens.length === 0 || eTokens.size === 0) return 0;

  let overlap = 0;
  for (const t of qTokens) {
    if (eTokens.has(t)) overlap += 1;
  }
  const ratio = overlap / Math.max(qTokens.length, 1);
  if (overlap >= 2 && ratio >= 0.45) {
    return Math.round(50 + ratio * 30);
  }
  return 0;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const question =
      typeof body?.question === "string" ? body.question.trim() : "";
    const sessionId =
      typeof body?.sessionId === "string" && body.sessionId.trim()
        ? body.sessionId.trim().slice(0, 80)
        : "web-guest";

    if (!question || question.length < 2) {
      return NextResponse.json(
        { error: "Введите корректный вопрос." },
        { status: 400 }
      );
    }

    const norm = normalizeQuestion(question);
    const { content, services } = await getPublicSiteData({
      onlyActiveServices: true,
    });

    if (!isDatabaseConfigured()) {
      const localMatch = DEFAULT_QA_ENTRIES.find(
        (q) => scoreMatch(norm, normalizeQuestion(q.question)) >= 55
      );
      if (localMatch) {
        return NextResponse.json({
          answer: localMatch.answer,
          source: "admin_db",
        });
      }
      const reply = await generateAssistantReply({
        question,
        content,
        services,
      });
      return NextResponse.json({
        answer: reply.answer,
        source: reply.provider,
      });
    }

    await ensureSeeded();
    const db = getDb();

    const activeEntries = await db
      .select()
      .from(qaEntries)
      .where(eq(qaEntries.isActive, true));

    let bestEntry: (typeof activeEntries)[number] | null = null;
    let bestScore = 0;
    for (const entry of activeEntries) {
      const s = scoreMatch(norm, entry.normalizedQuestion);
      if (s > bestScore) {
        bestScore = s;
        bestEntry = entry;
      }
    }

    if (bestEntry && bestScore >= 55) {
      await db
        .update(qaEntries)
        .set({ hitCount: sql`${qaEntries.hitCount} + 1` })
        .where(eq(qaEntries.id, bestEntry.id));

      await db.insert(userMessages).values({
        sessionId,
        userQuestion: question,
        assistantAnswer: bestEntry.answer,
        answerSource: "admin_db",
        qaEntryId: bestEntry.id,
      });

      return NextResponse.json({
        answer: bestEntry.answer,
        source: "admin_db",
        qaEntryId: bestEntry.id,
      });
    }

    const aiReply = await generateAssistantReply({
      question,
      content,
      services,
    });

    const [createdQa] = await db
      .insert(qaEntries)
      .values({
        question,
        normalizedQuestion: norm || question.toLowerCase(),
        answer: aiReply.answer,
        source: "ai",
        isActive: true,
        hitCount: 1,
      })
      .returning();

    await db.insert(userMessages).values({
      sessionId,
      userQuestion: question,
      assistantAnswer: aiReply.answer,
      answerSource: aiReply.provider,
      qaEntryId: createdQa?.id ?? null,
    });

    return NextResponse.json({
      answer: aiReply.answer,
      source: aiReply.provider,
      qaEntryId: createdQa?.id ?? null,
    });
  } catch (error) {
    console.error("POST /api/assistant error:", error);
    return NextResponse.json(
      { error: "Не удалось обработать запрос ассистента." },
      { status: 500 }
    );
  }
}

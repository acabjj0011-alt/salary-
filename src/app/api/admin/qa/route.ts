import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { qaEntries } from "@/db/schema";
import { ensureSeeded, normalizeQuestion } from "@/db/seed";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  await ensureSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(qaEntries)
    .orderBy(desc(qaEntries.id));

  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const question =
      typeof body?.question === "string" ? body.question.trim() : "";
    const answer = typeof body?.answer === "string" ? body.answer.trim() : "";

    if (!question || !answer) {
      return NextResponse.json(
        { error: "Вопрос и ответ обязательны." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(qaEntries)
      .values({
        question,
        normalizedQuestion: normalizeQuestion(question),
        answer,
        source: body.source === "ai" ? "ai" : "admin",
        isActive: body.isActive !== false,
        hitCount: 0,
      })
      .returning();

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/qa error:", error);
    return NextResponse.json(
      { error: "Не удалось создать запись." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    const question =
      typeof body?.question === "string" ? body.question.trim() : "";
    const answer = typeof body?.answer === "string" ? body.answer.trim() : "";

    if (!Number.isFinite(id) || !question || !answer) {
      return NextResponse.json(
        { error: "Некорректные данные." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(qaEntries)
      .set({
        question,
        normalizedQuestion: normalizeQuestion(question),
        answer,
        source: body.source === "ai" ? "ai" : "admin",
        updatedAt: new Date(),
      })
      .where(eq(qaEntries.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/qa error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить запись." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "Некорректный ID." }, { status: 400 });
  }

  const db = getDb();
  await db.delete(qaEntries).where(eq(qaEntries.id, id));
  return NextResponse.json({ ok: true });
}

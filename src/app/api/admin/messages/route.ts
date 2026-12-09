import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { userMessages } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(userMessages)
    .orderBy(desc(userMessages.id));

  return NextResponse.json(rows);
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    const userQuestion =
      typeof body?.userQuestion === "string" ? body.userQuestion.trim() : "";
    const assistantAnswer =
      typeof body?.assistantAnswer === "string"
        ? body.assistantAnswer.trim()
        : "";

    if (!Number.isFinite(id) || !userQuestion || !assistantAnswer) {
      return NextResponse.json(
        { error: "Некорректные данные сообщения." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(userMessages)
      .set({
        userQuestion,
        assistantAnswer,
        updatedAt: new Date(),
      })
      .where(eq(userMessages.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/messages error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение." },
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
  await db.delete(userMessages).where(eq(userMessages.id, id));
  return NextResponse.json({ ok: true });
}

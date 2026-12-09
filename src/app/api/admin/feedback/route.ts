import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { feedbackRequests } from "@/db/schema";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const db = getDb();
  const rows = await db
    .select()
    .from(feedbackRequests)
    .orderBy(desc(feedbackRequests.id));

  return NextResponse.json(rows);
}

export async function PATCH(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const id = Number(body?.id);
    const status = body?.status;
    if (
      !Number.isFinite(id) ||
      !["new", "in_progress", "done"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Некорректный статус заявки." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(feedbackRequests)
      .set({ status })
      .where(eq(feedbackRequests.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/feedback error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить статус заявки." },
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
  await db.delete(feedbackRequests).where(eq(feedbackRequests.id, id));
  return NextResponse.json({ ok: true });
}

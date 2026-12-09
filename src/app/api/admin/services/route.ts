import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { services } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  await ensureSeeded();
  const db = getDb();
  const rows = await db
    .select()
    .from(services)
    .orderBy(asc(services.sortOrder), asc(services.id));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    if (!title) {
      return NextResponse.json(
        { error: "Название услуги обязательно." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(services)
      .values({
        code: String(body.code || "SRV-NEW").trim(),
        category: String(body.category || "Плановое ТО").trim(),
        title,
        description: String(body.description || "").trim(),
        priceUzs: Math.max(0, Math.round(Number(body.priceUzs) || 0)),
        durationText: String(body.durationText || "45 мин").trim(),
        isActive: body.isActive !== false,
        sortOrder: Number(body.sortOrder) || 0,
      })
      .returning();

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/services error:", error);
    return NextResponse.json(
      { error: "Не удалось добавить услугу." },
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
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Некорректный ID." }, { status: 400 });
    }

    const db = getDb();
    const [updated] = await db
      .update(services)
      .set({
        code: String(body.code || "").trim(),
        category: String(body.category || "").trim(),
        title: String(body.title || "").trim(),
        description: String(body.description || "").trim(),
        priceUzs: Math.max(0, Math.round(Number(body.priceUzs) || 0)),
        durationText: String(body.durationText || "45 мин").trim(),
        isActive: body.isActive !== false,
        sortOrder: Number(body.sortOrder) || 0,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/services error:", error);
    return NextResponse.json(
      { error: "Не удалось обновить услугу." },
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
  await db.delete(services).where(eq(services.id, id));
  return NextResponse.json({ ok: true });
}

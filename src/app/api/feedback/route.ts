import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { feedbackRequests } from "@/db/schema";
import { isValidUzPhone } from "@/lib/format";
import { sendTelegramFeedbackNotification } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const carModel =
      typeof body?.carModel === "string" ? body.carModel.trim() : "";
    const serviceTitle =
      typeof body?.serviceTitle === "string" ? body.serviceTitle.trim() : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";
    const source = body?.source === "tma" ? "tma" : "web";

    if (!name) {
      return NextResponse.json(
        { error: "Укажите ваше имя." },
        { status: 400 }
      );
    }

    if (!isValidUzPhone(phone)) {
      return NextResponse.json(
        { error: "Введите корректный номер Узбекистана (+998)." },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      const telegramSent = await sendTelegramFeedbackNotification({
        name,
        phone,
        carModel,
        serviceTitle,
        message,
        source,
      });
      return NextResponse.json({ ok: true, id: null, telegramSent });
    }

    const db = getDb();
    const [created] = await db
      .insert(feedbackRequests)
      .values({
        name,
        phone,
        carModel: carModel || "Не указано",
        serviceTitle,
        message,
        source,
        status: "new",
        telegramSent: false,
      })
      .returning();

    const telegramSent = await sendTelegramFeedbackNotification({
      id: created?.id,
      name,
      phone,
      carModel: carModel || "Не указано",
      serviceTitle,
      message,
      source,
    });

    if (telegramSent && created?.id) {
      await db
        .update(feedbackRequests)
        .set({ telegramSent: true })
        .where(eq(feedbackRequests.id, created.id));
    }

    return NextResponse.json(
      { ok: true, id: created?.id ?? null, telegramSent },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/feedback error:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить заявку." },
      { status: 500 }
    );
  }
}

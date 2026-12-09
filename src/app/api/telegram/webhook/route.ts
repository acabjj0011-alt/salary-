import { NextResponse } from "next/server";
import { sendTelegramMiniAppInvite } from "@/lib/telegram";

interface TelegramUpdate {
  message?: {
    text?: string;
    chat?: { id?: number };
  };
}

export async function POST(request: Request) {
  try {
    const update = (await request.json().catch(() => null)) as TelegramUpdate | null;
    const chatId = update?.message?.chat?.id;
    const text = update?.message?.text?.trim() || "";

    if (chatId && (text.startsWith("/start") || text.startsWith("/tma"))) {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        new URL(request.url).origin;
      await sendTelegramMiniAppInvite(chatId, appUrl);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/telegram/webhook error:", error);
    return NextResponse.json({ ok: true });
  }
}

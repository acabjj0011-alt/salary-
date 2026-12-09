export interface FeedbackNotificationPayload {
  id?: number;
  name: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  source: "web" | "tma";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramFeedbackNotification(
  payload: FeedbackNotificationPayload
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  const sourceLabel =
    payload.source === "tma" ? "Telegram Mini App" : "Сайт (Web)";

  const text = [
    `<b>Новая заявка UstaGarage</b>${payload.id ? ` (#${payload.id})` : ""}`,
    `Источник: <b>${escapeHtml(sourceLabel)}</b>`,
    `Клиент: <b>${escapeHtml(payload.name)}</b>`,
    `Телефон: <code>${escapeHtml(payload.phone)}</code>`,
    `Автомобиль: ${escapeHtml(payload.carModel || "Не указано")}`,
    `Услуга: ${escapeHtml(payload.serviceTitle || "Консультация")}`,
    payload.message
      ? `Комментарий: ${escapeHtml(payload.message)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML",
        }),
      }
    );
    return res.ok;
  } catch (error) {
    console.error("Telegram sendMessage failed:", error);
    return false;
  }
}

export async function sendTelegramMiniAppInvite(
  chatId: number | string,
  appUrl: string
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !appUrl) return false;

  const tmaUrl = `${appUrl.replace(/\/+$/, "")}/tma`;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: "Добро пожаловать в автосервис UstaGarage (Ташкент). Откройте Mini App, чтобы посмотреть прайс в сумах, задать вопрос ассистенту или записаться на ремонт.",
          reply_markup: {
            inline_keyboard: [
              [
                {
                  text: "Открыть UstaGarage Mini App",
                  web_app: { url: tmaUrl },
                },
              ],
            ],
          },
        }),
      }
    );
    return res.ok;
  } catch (error) {
    console.error("Telegram Mini App invite failed:", error);
    return false;
  }
}

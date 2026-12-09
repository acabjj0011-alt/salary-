/**
 * Configures the Telegram Bot webhook and Menu Button for UstaGarage Mini App (/tma).
 * Usage:
 *   node --env-file=.env.local scripts/setup-telegram-bot.mjs
 */
const token = process.env.TELEGRAM_BOT_TOKEN;
const appUrl = process.env.NEXT_PUBLIC_APP_URL;

if (!token || !appUrl) {
  console.error(
    "Missing TELEGRAM_BOT_TOKEN or NEXT_PUBLIC_APP_URL in environment."
  );
  process.exit(1);
}

const baseUrl = appUrl.replace(/\/+$/, "");

async function tgCall(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`${method} failed: ${JSON.stringify(data)}`);
  }
  return data;
}

await tgCall("setWebhook", {
  url: `${baseUrl}/api/telegram/webhook`,
});

await tgCall("setChatMenuButton", {
  menu_button: {
    type: "web_app",
    text: "UstaGarage",
    web_app: {
      url: `${baseUrl}/tma`,
    },
  },
});

console.log("Telegram webhook and Mini App menu button configured:", baseUrl);

import Script from "next/script";
import { TelegramMiniAppClient } from "@/components/tma/TelegramMiniAppClient";
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/lib/default-data";

export default function TelegramMiniAppPage() {
  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
      />
      <TelegramMiniAppClient
        content={DEFAULT_SITE_CONTENT}
        services={DEFAULT_SERVICES}
      />
    </>
  );
}

import Script from "next/script";
import { TelegramMiniAppClient } from "@/components/tma/TelegramMiniAppClient";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function TelegramMiniAppPage() {
  const { content, services } = await getPublicSiteData({
    onlyActiveServices: true,
  });

  return (
    <>
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
      />
      <TelegramMiniAppClient content={content} services={services} />
    </>
  );
}

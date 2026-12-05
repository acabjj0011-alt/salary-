import { PublicSiteClient } from "@/components/site/PublicSiteClient";
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/lib/default-data";

export default function HomePage() {
  return (
    <PublicSiteClient
      content={DEFAULT_SITE_CONTENT}
      services={DEFAULT_SERVICES}
    />
  );
}

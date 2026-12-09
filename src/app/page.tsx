import { PublicSiteClient } from "@/components/site/PublicSiteClient";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { content, services } = await getPublicSiteData({
    onlyActiveServices: true,
  });

  return <PublicSiteClient content={content} services={services} />;
}

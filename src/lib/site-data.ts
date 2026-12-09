import { asc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { services, siteContent } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  type ServiceItem,
  type SiteContentMap,
} from "./default-data";

export async function getPublicSiteData(options?: {
  onlyActiveServices?: boolean;
}): Promise<{
  content: SiteContentMap;
  services: ServiceItem[];
}> {
  if (!isDatabaseConfigured()) {
    return {
      content: DEFAULT_SITE_CONTENT,
      services: options?.onlyActiveServices
        ? DEFAULT_SERVICES.filter((s) => s.isActive)
        : DEFAULT_SERVICES,
    };
  }

  try {
    await ensureSeeded();
    const db = getDb();

    const [contentRows, serviceRows] = await Promise.all([
      db.select().from(siteContent),
      options?.onlyActiveServices
        ? db
            .select()
            .from(services)
            .where(eq(services.isActive, true))
            .orderBy(asc(services.sortOrder), asc(services.id))
        : db
            .select()
            .from(services)
            .orderBy(asc(services.sortOrder), asc(services.id)),
    ]);

    const content: SiteContentMap = { ...DEFAULT_SITE_CONTENT };
    for (const row of contentRows) {
      if (row.key in content) {
        content[row.key as keyof SiteContentMap] = row.value;
      }
    }

    const mappedServices: ServiceItem[] =
      serviceRows.length > 0
        ? serviceRows.map((s) => ({
            id: s.id,
            code: s.code,
            category: s.category,
            title: s.title,
            description: s.description,
            priceUzs: s.priceUzs,
            durationText: s.durationText,
            isActive: s.isActive,
            sortOrder: s.sortOrder,
          }))
        : DEFAULT_SERVICES;

    return {
      content,
      services: mappedServices,
    };
  } catch (error) {
    console.error("Failed to load public site data from Neon:", error);
    return {
      content: DEFAULT_SITE_CONTENT,
      services: options?.onlyActiveServices
        ? DEFAULT_SERVICES.filter((s) => s.isActive)
        : DEFAULT_SERVICES,
    };
  }
}

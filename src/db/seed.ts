import { count } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "./index";
import { siteContent, services, qaEntries } from "./schema";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/lib/default-data";

export function normalizeQuestion(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CONTENT_LABELS: Record<string, { label: string; groupName: string }> = {
  brand_name: { label: "Название автосервиса", groupName: "brand" },
  city: { label: "Город", groupName: "brand" },
  hero_title: { label: "Заголовок Hero", groupName: "hero" },
  hero_subtitle: { label: "Описание Hero", groupName: "hero" },
  hero_cta_primary: { label: "Основная кнопка Hero", groupName: "hero" },
  hero_cta_secondary: { label: "Вторичная кнопка Hero", groupName: "hero" },
  address: { label: "Адрес", groupName: "contacts" },
  phone_primary: { label: "Основной телефон (+998)", groupName: "contacts" },
  phone_secondary: { label: "Дополнительный телефон (+998)", groupName: "contacts" },
  work_hours: { label: "График работы", groupName: "contacts" },
  warranty_note: { label: "Гарантия", groupName: "general" },
  about_summary: { label: "О техцентре", groupName: "general" },
};

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed(): Promise<void> {
  const db = getDb();

  const [{ value: contentCount }] = await db
    .select({ value: count() })
    .from(siteContent);

  if (contentCount === 0) {
    const rows = Object.entries(DEFAULT_SITE_CONTENT).map(([key, value]) => ({
      key,
      label: CONTENT_LABELS[key]?.label || key,
      value,
      groupName: CONTENT_LABELS[key]?.groupName || "general",
    }));
    await db.insert(siteContent).values(rows).onConflictDoNothing();
  }

  const [{ value: servicesCount }] = await db
    .select({ value: count() })
    .from(services);

  if (servicesCount === 0) {
    await db.insert(services).values(
      DEFAULT_SERVICES.map((s) => ({
        code: s.code,
        category: s.category,
        title: s.title,
        description: s.description,
        priceUzs: s.priceUzs,
        durationText: s.durationText,
        isActive: s.isActive,
        sortOrder: s.sortOrder,
      }))
    );
  }

  const [{ value: qaCount }] = await db
    .select({ value: count() })
    .from(qaEntries);

  if (qaCount === 0) {
    await db.insert(qaEntries).values(
      DEFAULT_QA_ENTRIES.map((q) => ({
        question: q.question,
        normalizedQuestion: normalizeQuestion(q.question),
        answer: q.answer,
        source: q.source,
        isActive: q.isActive,
        hitCount: q.hitCount,
      }))
    );
  }
}

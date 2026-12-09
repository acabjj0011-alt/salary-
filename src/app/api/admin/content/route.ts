import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteContent } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { requireAdminApi } from "@/lib/auth";
import { DEFAULT_SITE_CONTENT, type SiteContentMap } from "@/lib/default-data";
import { getPublicSiteData } from "@/lib/site-data";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { content } = await getPublicSiteData();
  return NextResponse.json(content);
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  try {
    const body = (await request.json()) as Partial<SiteContentMap>;
    await ensureSeeded();
    const db = getDb();

    const keys = Object.keys(DEFAULT_SITE_CONTENT) as Array<keyof SiteContentMap>;
    await Promise.all(
      keys
        .filter((key) => typeof body[key] === "string")
        .map(async (key) => {
          const value = body[key] as string;
          const existing = await db
            .select({ id: siteContent.id })
            .from(siteContent)
            .where(eq(siteContent.key, key));

          if (existing.length > 0) {
            await db
              .update(siteContent)
              .set({ value, updatedAt: new Date() })
              .where(eq(siteContent.key, key));
          } else {
            await db.insert(siteContent).values({
              key,
              label: key,
              value,
              groupName: "general",
            });
          }
        })
    );

    const { content } = await getPublicSiteData();
    return NextResponse.json(content);
  } catch (error) {
    console.error("PUT /api/admin/content error:", error);
    return NextResponse.json(
      { error: "Не удалось сохранить контент сайта." },
      { status: 500 }
    );
  }
}

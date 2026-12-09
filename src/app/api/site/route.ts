import { NextResponse } from "next/server";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPublicSiteData({ onlyActiveServices: true });
  return NextResponse.json(data);
}

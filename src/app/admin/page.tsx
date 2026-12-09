import { redirect } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getDb, isDatabaseConfigured } from "@/db";
import { feedbackRequests, qaEntries, services, userMessages } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  type FeedbackItem,
  type QaEntryItem,
  type ServiceItem,
  type UserMessageItem,
} from "@/lib/default-data";
import { getPublicSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  let content = DEFAULT_SITE_CONTENT;
  let serviceList: ServiceItem[] = DEFAULT_SERVICES;
  let qaList: QaEntryItem[] = DEFAULT_QA_ENTRIES;
  let messageList: UserMessageItem[] = [];
  let feedbackList: FeedbackItem[] = [];

  if (isDatabaseConfigured()) {
    try {
      await ensureSeeded();
      const db = getDb();
      const [siteData, dbServices, dbQa, dbMessages, dbFeedback] =
        await Promise.all([
          getPublicSiteData(),
          db
            .select()
            .from(services)
            .orderBy(asc(services.sortOrder), asc(services.id)),
          db.select().from(qaEntries).orderBy(desc(qaEntries.id)),
          db.select().from(userMessages).orderBy(desc(userMessages.id)),
          db.select().from(feedbackRequests).orderBy(desc(feedbackRequests.id)),
        ]);

      content = siteData.content;
      serviceList = dbServices.map((s) => ({
        id: s.id,
        code: s.code,
        category: s.category,
        title: s.title,
        description: s.description,
        priceUzs: s.priceUzs,
        durationText: s.durationText,
        isActive: s.isActive,
        sortOrder: s.sortOrder,
      }));
      qaList = dbQa.map((q) => ({
        id: q.id,
        question: q.question,
        answer: q.answer,
        source: q.source === "ai" ? "ai" : "admin",
        isActive: q.isActive,
        hitCount: q.hitCount,
        createdAt: q.createdAt.toISOString(),
      }));
      messageList = dbMessages.map((m) => ({
        id: m.id,
        sessionId: m.sessionId,
        userQuestion: m.userQuestion,
        assistantAnswer: m.assistantAnswer,
        answerSource:
          m.answerSource === "groq"
            ? "groq"
            : m.answerSource === "gemini"
              ? "gemini"
              : "admin_db",
        createdAt: m.createdAt.toISOString(),
      }));
      feedbackList = dbFeedback.map((f) => ({
        id: f.id,
        name: f.name,
        phone: f.phone,
        carModel: f.carModel,
        serviceTitle: f.serviceTitle,
        message: f.message,
        source: f.source === "tma" ? "tma" : "web",
        status:
          f.status === "in_progress"
            ? "in_progress"
            : f.status === "done"
              ? "done"
              : "new",
        telegramSent: f.telegramSent,
        createdAt: f.createdAt.toISOString(),
      }));
    } catch (error) {
      console.error("Failed to load admin data from Neon:", error);
    }
  }

  return (
    <AdminDashboardClient
      initialContent={content}
      initialServices={serviceList}
      initialQa={qaList}
      initialMessages={messageList}
      initialFeedback={feedbackList}
    />
  );
}

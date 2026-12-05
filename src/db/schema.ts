import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

// 1. Editable public site content blocks
export const siteContent = pgTable("site_content", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  label: text("label").notNull(),
  value: text("value").notNull(),
  groupName: text("group_name").notNull().default("general"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. Autoservice catalog (prices strictly in UZS)
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  priceUzs: integer("price_uzs").notNull(),
  durationText: text("duration_text").notNull().default("45 мин"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. Knowledge base (admin-curated and AI-cached Q&A pairs)
export const qaEntries = pgTable("qa_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  answer: text("answer").notNull(),
  source: text("source").notNull().default("admin"), // 'admin' | 'ai'
  isActive: boolean("is_active").notNull().default(true),
  hitCount: integer("hit_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. User chat messages log (editable & deletable from /admin)
export const userMessages = pgTable("user_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  userQuestion: text("user_question").notNull(),
  assistantAnswer: text("assistant_answer").notNull(),
  answerSource: text("answer_source").notNull().default("admin_db"), // 'admin_db' | 'gemini' | 'groq'
  qaEntryId: integer("qa_entry_id").references(() => qaEntries.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. Feedback & booking requests from website & Telegram Mini App
export const feedbackRequests = pgTable("feedback_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  carModel: text("car_model").notNull().default(""),
  serviceTitle: text("service_title").notNull().default(""),
  message: text("message").notNull().default(""),
  source: text("source").notNull().default("web"), // 'web' | 'tma'
  status: text("status").notNull().default("new"), // 'new' | 'in_progress' | 'done'
  telegramSent: boolean("telegram_sent").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

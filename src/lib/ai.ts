import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";
import type { ServiceItem, SiteContentMap } from "./default-data";
import { formatUzs } from "./format";

export interface AiReplyResult {
  answer: string;
  provider: "gemini" | "groq";
}

function buildSystemPrompt(
  content: SiteContentMap,
  services: ServiceItem[]
): string {
  const priceList = services
    .filter((s) => s.isActive)
    .map(
      (s) =>
        `- [${s.code}] ${s.title} (${s.category}): ${formatUzs(s.priceUzs)}, ~${s.durationText}. ${s.description}`
    )
    .join("\n");

  return [
    `Ты вежливый и компетентный технический консультант автосервиса «${content.brand_name}» в г. ${content.city} (Узбекистан).`,
    `Отвечай строго на русском языке, кратко и по делу (2–4 предложения).`,
    `Все цены указывай строго в узбекских сумах (например: 180 000 сум).`,
    `Не выдумывай несуществующие цены; если точная работа требует осмотра, назови ближайшую диагностику или услугу из прайса.`,
    `Контакты сервиса: адрес ${content.address}, телефон ${content.phone_primary}, график ${content.work_hours}.`,
    `Гарантия: ${content.warranty_note}.`,
    ``,
    `Актуальный прайс-лист услуг:`,
    priceList,
  ].join("\n");
}

function buildLocalCatalogFallback(
  question: string,
  content: SiteContentMap,
  services: ServiceItem[]
): string {
  const lower = question.toLowerCase();
  const matchedService = services.find((s) => {
    const tokens = `${s.title} ${s.category} ${s.description}`
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 3);
    return tokens.some((t) => lower.includes(t));
  });

  if (matchedService) {
    return `${matchedService.title} в ${content.brand_name} стоит ${formatUzs(matchedService.priceUzs)} (ориентировочно ${matchedService.durationText}). ${matchedService.description} Записаться можно через форму на сайте или по телефону ${content.phone_primary}.`;
  }

  return `Для точной оценки рекомендуем компьютерную диагностику (220 000 сум, ~45 мин) или осмотр на подъёмнике (150 000 сум). Мы работаем в г. ${content.city}: ${content.address}, ${content.work_hours}, телефон ${content.phone_primary}.`;
}

async function askGemini(
  systemPrompt: string,
  question: string
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite",
    contents: question,
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.3,
      maxOutputTokens: 350,
    },
  });

  const text = response.text?.trim();
  return text || null;
}

async function askGroq(
  systemPrompt: string,
  question: string
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;

  const groq = new Groq({ apiKey });
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: question },
    ],
    temperature: 0.3,
    max_tokens: 350,
  });

  const text = completion.choices[0]?.message?.content?.trim();
  return text || null;
}

export async function generateAssistantReply(params: {
  question: string;
  content: SiteContentMap;
  services: ServiceItem[];
}): Promise<AiReplyResult> {
  const systemPrompt = buildSystemPrompt(params.content, params.services);
  const preferred = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  const order: Array<"gemini" | "groq"> =
    preferred === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];

  for (const provider of order) {
    try {
      const answer =
        provider === "gemini"
          ? await askGemini(systemPrompt, params.question)
          : await askGroq(systemPrompt, params.question);
      if (answer) {
        return { answer, provider };
      }
    } catch (err) {
      console.error(`AI provider ${provider} failed:`, err);
    }
  }

  return {
    answer: buildLocalCatalogFallback(
      params.question,
      params.content,
      params.services
    ),
    provider: preferred === "groq" ? "groq" : "gemini",
  };
}

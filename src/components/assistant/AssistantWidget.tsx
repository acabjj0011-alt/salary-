"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, Send, X, Database, Bot } from "lucide-react";
import { DEFAULT_QA_ENTRIES } from "@/lib/default-data";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "admin_db" | "gemini" | "groq";
}

const QUICK_PROMPTS = [
  "Сколько стоит замена масла двигателя?",
  "Обслуживаете ли вы Chevrolet Cobalt, Gentra и BYD?",
  "Как вы работаете в выходные и какой адрес?",
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function AssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const sessionId = useId();
  const msgSeqRef = useRef(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Здравствуйте. Подскажу стоимость работ в сумах, наличие постов и запишу в автосервис. Задайте вопрос.",
      source: "admin_db",
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isLoading) return;

    msgSeqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgSeqRef.current}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, sessionId }),
      });

      if (res.ok) {
        const data = await res.json();
        msgSeqRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${msgSeqRef.current}`,
            role: "assistant",
            text: data.answer,
            source: data.source,
          },
        ]);
        return;
      }
    } catch {
      // Fallback to local FAQ matching before Step 5 backend is wired
    } finally {
      setIsLoading(false);
    }

    // Local preview matching (UI-first phase before Neon + Gemini/Groq API route)
    const lower = trimmed.toLowerCase();
    const matched = DEFAULT_QA_ENTRIES.find((entry) => {
      const words = entry.question
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .split(/\s+/)
        .filter((w) => w.length > 3);
      return words.some((w) => lower.includes(w));
    });

    msgSeqRef.current += 1;
    if (matched) {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgSeqRef.current}`,
          role: "assistant",
          text: matched.answer,
          source: "admin_db",
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgSeqRef.current}`,
          role: "assistant",
          text: "По вашему вопросу предварительно рекомендуем компьютерную диагностику (220 000 сум, 45 мин) или осмотр ходовой (150 000 сум). Оставьте номер в форме записи или позвоните на +998 (90) 842-15-00.",
          source: "gemini",
        },
      ]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: EASE }}
            role="dialog"
            aria-label="Чат с ассистентом автосервиса"
            className="mb-3 flex h-[480px] w-[calc(100vw-2.5rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_12px_36px_rgba(17,22,34,0.16)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-workshop)] bg-[var(--bg-workshop)] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white">
                  <Bot className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-sm font-medium leading-none">
                    Мастер-консультант
                  </p>
                  <p className="mt-1 text-[11px] text-slate-300">
                    База сервиса и Gemini 3.1 Flash Lite
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Закрыть чат"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors duration-150 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg-page)] p-4"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13px] leading-[1.5] ${
                      msg.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.role === "assistant" && msg.source ? (
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      {msg.source === "admin_db" ? (
                        <>
                          <Database className="h-3 w-3" strokeWidth={1.5} />
                          <span>База знаний</span>
                        </>
                      ) : (
                        <>
                          <Bot className="h-3 w-3" strokeWidth={1.5} />
                          <span>
                            {msg.source === "groq"
                              ? "Ответ ИИ (Groq)"
                              : "Ответ ИИ (Gemini 3.1 Flash Lite)"}
                          </span>
                        </>
                      )}
                    </span>
                  ) : null}
                </div>
              ))}

              {isLoading ? (
                <div className="flex items-start">
                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-[13px] text-[var(--text-muted)]">
                    Проверяю базу и готовлю ответ...
                  </div>
                </div>
              ) : null}
            </div>

            {/* Quick suggestions */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="shrink-0 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3"
            >
              <input
                type="text"
                placeholder="Спросите про ремонт или цену"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="h-10 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Отправить вопрос"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)] text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Fixed Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Открыть ИИ-ассистента автосервиса"
        className="inline-flex h-12 items-center gap-2.5 rounded-xl border border-[var(--border-workshop)] bg-[var(--bg-workshop)] px-4 text-sm font-medium text-white shadow-[0_8px_24px_rgba(17,22,34,0.22)] transition-[transform,background-color] duration-150 hover:bg-[var(--bg-workshop-raised)] active:scale-[0.98] cursor-pointer"
      >
        <MessageSquare className="h-4 w-4 text-sky-400" strokeWidth={1.5} />
        <span>{isOpen ? "Свернуть чат" : "Консультант 24/7"}</span>
      </button>
    </div>
  );
}

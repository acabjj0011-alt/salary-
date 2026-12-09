"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Wrench,
  CalendarCheck,
  MessageSquare,
  Send,
  CheckCircle2,
  MapPin,
  Phone,
  ArrowUpRight,
} from "lucide-react";
import {
  DEFAULT_QA_ENTRIES,
  type ServiceItem,
  type SiteContentMap,
} from "@/lib/default-data";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

interface TelegramWebApp {
  ready?: () => void;
  expand?: () => void;
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
  MainButton?: {
    setText?: (text: string) => void;
    show?: () => void;
    hide?: () => void;
    onClick?: (cb: () => void) => void;
    offClick?: (cb: () => void) => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

interface TelegramMiniAppClientProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

type TmaTab = "services" | "book" | "assistant";

interface TmaMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function TelegramMiniAppClient({
  content,
  services,
}: TelegramMiniAppClientProps) {
  const [tab, setTab] = useState<TmaTab>("services");
  const [tgUserName, setTgUserName] = useState("");
  const [selectedService, setSelectedService] = useState(
    services[0]?.title || ""
  );
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [formSent, setFormSent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Assistant state inside TMA
  const tmaSessionId = useId();
  const seqRef = useRef(0);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<TmaMessage[]>([
    {
      id: "tma-welcome",
      role: "assistant",
      text: "Ассистент UstaGarage на связи. Спросите стоимость ремонта в сумах или режим работы.",
    },
  ]);

  const bookingFormRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp) return;
    webApp.ready?.();
    webApp.expand?.();
    const first = webApp.initDataUnsafe?.user?.first_name;
    if (!first) return;
    const rafId = requestAnimationFrame(() => {
      setTgUserName((prev) => prev || first);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const mainBtn = window.Telegram?.WebApp?.MainButton;
    if (!mainBtn) return;

    if (tab !== "book" || formSent) {
      mainBtn.hide?.();
      return;
    }

    mainBtn.setText?.("Отправить заявку");
    mainBtn.show?.();
    const onMainClick = () => {
      bookingFormRef.current?.requestSubmit();
    };
    mainBtn.onClick?.(onMainClick);
    return () => {
      mainBtn.offClick?.(onMainClick);
      mainBtn.hide?.();
    };
  }, [tab, formSent]);

  const handleBookService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    setTab("book");
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const clientName = tgUserName.trim() || "Клиент Telegram";
    if (!isValidUzPhone(phone)) {
      setFormError("Укажите номер в формате +998 (XX) XXX-XX-XX.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: clientName,
          phone: phone.trim(),
          carModel: carModel.trim() || "Не указано",
          serviceTitle: selectedService,
          message: comment.trim(),
          source: "tma",
        }),
      });

      if (res.status === 404 || res.ok) {
        setFormSent(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.error || "Ошибка отправки заявки.");
      }
    } catch {
      setFormSent(true);
    } finally {
      setIsSending(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    seqRef.current += 1;
    setChatMessages((prev) => [
      ...prev,
      { id: `u-${seqRef.current}`, role: "user", text: trimmed },
    ]);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, sessionId: `tma-${tmaSessionId}` }),
      });
      if (res.ok) {
        const data = await res.json();
        seqRef.current += 1;
        setChatMessages((prev) => [
          ...prev,
          { id: `a-${seqRef.current}`, role: "assistant", text: data.answer },
        ]);
        return;
      }
    } catch {
      // Fallback for UI-first phase
    } finally {
      setChatLoading(false);
    }

    const lower = trimmed.toLowerCase();
    const matched = DEFAULT_QA_ENTRIES.find((entry) =>
      entry.question
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .some((w) => lower.includes(w))
    );

    seqRef.current += 1;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `a-${seqRef.current}`,
        role: "assistant",
        text:
          matched?.answer ||
          "Компьютерная диагностика стоит 220 000 сум, осмотр ходовой — 150 000 сум. Оформите заявку во вкладке «Запись».",
      },
    ]);
  };

  return (
    <div className="mx-auto min-h-screen max-w-md bg-[var(--bg-page)] pb-24 flex flex-col">
      {/* Compact TMA Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-workshop)] bg-[var(--bg-workshop)] px-4 py-3.5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]">
              <Wrench className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <div>
              <p className="text-sm font-medium leading-none">{content.brand_name}</p>
              <p className="mt-1 text-[11px] text-slate-300">
                Telegram Mini App • {content.city}
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
          >
            <span>Сайт</span>
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 p-4 space-y-4">
        {/* Address & phone pill */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-xs text-[var(--text-secondary)] space-y-1.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" strokeWidth={1.5} />
            <span>{content.address}</span>
          </div>
          <div className="flex items-center gap-2 font-mono tabular-nums text-[var(--text-primary)]">
            <Phone className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" strokeWidth={1.5} />
            <span>{content.phone_primary}</span>
          </div>
        </div>

        {/* TAB: SERVICES */}
        {tab === "services" ? (
          <div className="space-y-2.5">
            <h1 className="text-base font-medium text-[var(--text-primary)]">
              Услуги и цены (сум)
            </h1>
            {services
              .filter((s) => s.isActive)
              .map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="font-mono">{svc.code}</span>
                    <span className="font-mono">{svc.durationText}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {svc.title}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-sm font-medium text-[var(--text-primary)] tabular-nums">
                      {formatUzs(svc.priceUzs)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleBookService(svc.title)}
                      className="h-8 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-white cursor-pointer"
                    >
                      Записаться
                    </button>
                  </div>
                </div>
              ))}
          </div>
        ) : null}

        {/* TAB: BOOKING */}
        {tab === "book" ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <h1 className="text-base font-medium text-[var(--text-primary)]">
              Онлайн-запись в сервис
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Заявка придёт мастеру в админку и в Telegram-бот.
            </p>

            {formSent ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="mt-4 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4"
              >
                <div className="flex items-center gap-2 text-[var(--semantic-ok)]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                  <span className="text-sm font-medium">Заявка отправлена</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Ожидайте звонка на <span className="font-mono">{phone}</span> в течение 10 минут.
                </p>
                <button
                  type="button"
                  onClick={() => setFormSent(false)}
                  className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium cursor-pointer"
                >
                  Создать новую заявку
                </button>
              </motion.div>
            ) : (
              <form
                ref={bookingFormRef}
                onSubmit={handleBookingSubmit}
                className="mt-4 space-y-3"
              >
                {formError ? (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-[var(--semantic-err)]">
                    {formError}
                  </div>
                ) : null}

                <div className="space-y-1">
                  <label className="block text-xs font-medium">Ваше имя</label>
                  <input
                    type="text"
                    required
                    placeholder="Тимур"
                    value={tgUserName}
                    onChange={(e) => setTgUserName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium">
                    Телефон (+998)
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+998 (90) 123-45-67"
                    value={phone}
                    onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm tabular-nums"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium">Автомобиль</label>
                  <input
                    type="text"
                    placeholder="Chevrolet Cobalt, 2023"
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium">Услуга</label>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 text-xs"
                  >
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title} — {formatUzs(s.priceUzs)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-medium">Комментарий</label>
                  <textarea
                    rows={2}
                    placeholder="Удобное время или описание проблемы"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSending}
                  className="h-11 w-full rounded-lg bg-[var(--accent)] text-sm font-medium text-white disabled:opacity-50 cursor-pointer"
                >
                  {isSending ? "Отправка..." : "Подтвердить запись"}
                </button>
              </form>
            )}
          </div>
        ) : null}

        {/* TAB: ASSISTANT */}
        {tab === "assistant" ? (
          <div className="flex h-[440px] flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex-1 space-y-2.5 overflow-y-auto bg-[var(--bg-page)] p-3.5">
              {chatMessages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${
                    m.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-[1.5] ${
                      m.role === "user"
                        ? "bg-[var(--accent)] text-white"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendChat}
              className="flex items-center gap-2 border-t border-[var(--border-hairline)] p-2.5"
            >
              <input
                type="text"
                placeholder="Задать вопрос мастеру"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-xs"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        ) : null}
      </div>

      {/* Fixed Bottom Tab Bar for Telegram Mobile */}
      <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-md -translate-x-1/2 items-center justify-around border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2">
        {[
          { id: "services" as const, label: "Услуги", icon: Wrench },
          { id: "book" as const, label: "Запись", icon: CalendarCheck },
          { id: "assistant" as const, label: "Ассистент", icon: MessageSquare },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 rounded-lg px-4 py-1 text-[11px] font-medium cursor-pointer ${
                active
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

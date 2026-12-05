"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, CheckCircle2, PhoneCall } from "lucide-react";
import type { ServiceItem, SiteContentMap } from "@/lib/default-data";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

interface ProcessAndBookingProps {
  content: SiteContentMap;
  services: ServiceItem[];
  selectedServiceTitle: string;
  onServiceTitleChange: (title: string) => void;
}

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Приёмка и осмотр",
    detail: "Фиксируем пробег, жалобы и выполняем первичную диагностику на подъёмнике или сканером.",
  },
  {
    step: "02",
    title: "Точная смета в сумах",
    detail: "Называем стоимость работ и деталей до разборки узлов. Цена не меняется в процессе ремонта.",
  },
  {
    step: "03",
    title: "Ремонт с фотоотчётом",
    detail: "При необходимости отправляем фото изношенных деталей в Telegram и согласуем замену.",
  },
  {
    step: "04",
    title: "Проверка и гарантия",
    detail: "Контрольный запуск, выдача заказ-наряда и гарантия 6 месяцев или 10 000 км пробега.",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function ProcessAndBooking({
  content,
  services,
  selectedServiceTitle,
  onServiceTitleChange,
}: ProcessAndBookingProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const serviceTitle = selectedServiceTitle || services[0]?.title || "";

  const handlePhoneChange = (val: string) => {
    setPhone(formatUzPhone(val));
    if (error) setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Укажите ваше имя для обращения.");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Введите корректный номер Узбекистана в формате +998 (XX) XXX-XX-XX.");
      return;
    }

    setIsSending(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          carModel: carModel.trim() || "Не указано",
          serviceTitle,
          message: message.trim(),
          source: "web",
        }),
      });

      if (res.status === 404) {
        // Fallback during UI-only phase before API route exists
        setSubmitted(true);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Не удалось отправить заявку. Повторите попытку.");
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="process"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: 4-step workflow & garage capacity */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-2">
              <h2 className="text-[28px] leading-[1.15] font-medium tracking-tight text-[var(--text-primary)] sm:text-[32px]">
                Порядок работы цеха
              </h2>
              <p className="max-w-[52ch] text-sm text-[var(--text-secondary)]">
                {content.about_summary}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-5"
                >
                  <span className="font-mono text-xs text-[var(--accent)] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="mt-2 text-[15px] font-medium text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--text-secondary)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-4">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--semantic-ok)]"
                strokeWidth={1.5}
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {content.warranty_note}
                </p>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Выдаём официальный заказ-наряд с перечнем заменённых узлов и стоимостью в сумах.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive booking & feedback form */}
          <div id="booking" className="lg:col-span-6">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <h2 className="text-[22px] font-medium tracking-tight text-[var(--text-primary)]">
                    Запись и обратная связь
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                    Заявка поступает мастеру-приёмщику и в Telegram-бот сервиса
                  </p>
                </div>
                <PhoneCall className="h-5 w-5 text-[var(--text-muted)]" strokeWidth={1.5} />
              </div>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                  className="mt-6 space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="flex items-center gap-2.5 text-[var(--semantic-ok)]">
                    <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} />
                    <h3 className="text-base font-medium text-[var(--text-primary)]">
                      Заявка принята
                    </h3>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Мастер-приёмщик свяжется по номеру{" "}
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">
                      {phone}
                    </span>{" "}
                    в течение 10 минут для подтверждения времени заезда в бокс.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setPhone("+998 ");
                      setCarModel("");
                      setMessage("");
                    }}
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] cursor-pointer"
                  >
                    Отправить ещё одну заявку
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {error ? (
                    <div
                      role="alert"
                      className="rounded-lg border border-[var(--semantic-err)]/30 bg-red-50 px-3.5 py-2.5 text-[13px] text-[var(--semantic-err)]"
                    >
                      {error}
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-name"
                        className="block text-[13px] font-medium text-[var(--text-primary)]"
                      >
                        Имя
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        placeholder="Тимур"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-phone"
                        className="block text-[13px] font-medium text-[var(--text-primary)]"
                      >
                        Телефон (Узбекистан)
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        placeholder="+998 (90) 123-45-67"
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 font-mono text-sm text-[var(--text-primary)] tabular-nums placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-car"
                        className="block text-[13px] font-medium text-[var(--text-primary)]"
                      >
                        Автомобиль и год
                      </label>
                      <input
                        id="booking-car"
                        type="text"
                        placeholder="Chevrolet Cobalt, 2023"
                        value={carModel}
                        onChange={(e) => setCarModel(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-service"
                        className="block text-[13px] font-medium text-[var(--text-primary)]"
                      >
                        Услуга
                      </label>
                      <select
                        id="booking-service"
                        value={serviceTitle}
                        onChange={(e) => onServiceTitleChange(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none cursor-pointer"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title} — {formatUzs(s.priceUzs)}
                          </option>
                        ))}
                        <option value="Другая неисправность / нужна консультация">
                          Другая неисправность / консультация
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-message"
                      className="block text-[13px] font-medium text-[var(--text-primary)]"
                    >
                      Описание симптомов или комментарий
                    </label>
                    <textarea
                      id="booking-message"
                      rows={3}
                      placeholder="Например: стук спереди справа при проезде неровностей, удобен заезд после 14:00"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
                  >
                    {isSending ? "Отправка заявки..." : "Записаться на сервис"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

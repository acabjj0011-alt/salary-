"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Gauge, ShieldCheck, MapPin, Clock } from "lucide-react";
import { WORKSHOP_BAYS, type SiteContentMap } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface HeroWorkshopProps {
  content: SiteContentMap;
  minServicePrice: number;
  servicesCount: number;
}

const BAY_DETAILS = [
  {
    bay: "Бокс 01",
    lift: "Подъёмник 4.0 т",
    state: "Свободен сейчас",
    isReady: true,
    note: "Готов к приёмке автомобиля на ТО или осмотр ходовой части.",
    nextSlot: "Через 15 мин",
  },
  {
    bay: "Бокс 02",
    lift: "Подъёмник 4.0 т",
    state: "Chevrolet Tracker",
    isReady: false,
    note: "Выполняется регламент ТО-01: замена масла ДВС, фильтров и проверка подвески.",
    nextSlot: "Освободится в 15:30",
  },
  {
    bay: "Бокс 03",
    lift: "Стенд 3D развал",
    state: "Kia K5",
    isReady: false,
    note: "Калибровка углов установки передней и задней оси по заводским допускам.",
    nextSlot: "Освободится в 16:00",
  },
  {
    bay: "Бокс 04",
    lift: "Компьютерный пост",
    state: "Свободен сейчас",
    isReady: true,
    note: "Дилерские сканеры Launch и GDS доступны для экспресс-диагностики без очереди.",
    nextSlot: "Без ожидания",
  },
];

export function HeroWorkshop({
  content,
  minServicePrice,
  servicesCount,
}: HeroWorkshopProps) {
  const rootRef = useRef<HTMLElement>(null);
  const [selectedBayIdx, setSelectedBayIdx] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 12,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const activeBay = BAY_DETAILS[selectedBayIdx] ?? BAY_DETAILS[0];

  return (
    <section
      ref={rootRef}
      className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: clear headline, concise service sheet copy, primary + secondary action */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 text-[13px] text-[var(--text-muted)]">
              <MapPin className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
              <span>{content.city}, Мирзо-Улугбекский район</span>
            </div>

            <h1 className="hero-stagger max-w-[18ch] text-[36px] leading-[1.06] font-medium tracking-[-0.025em] text-[var(--text-primary)] sm:text-[48px] lg:text-[56px]">
              {content.hero_title}
            </h1>

            <p className="hero-stagger max-w-[54ch] text-[17px] leading-[1.6] text-[var(--text-secondary)]">
              {content.hero_subtitle}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#booking"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
              >
                {content.hero_cta_primary}
              </a>
              <a
                href="#services"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-5 text-[15px] font-medium text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)]"
              >
                {content.hero_cta_secondary}
              </a>
            </div>

            <div className="hero-stagger grid grid-cols-1 gap-4 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Работы от</p>
                <p className="mt-1 font-mono text-[18px] font-medium text-[var(--text-primary)] tabular-nums">
                  {formatUzs(minServicePrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Услуг в прайсе</p>
                <p className="mt-1 font-mono text-[18px] font-medium text-[var(--text-primary)] tabular-nums">
                  {servicesCount} позиций
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)]">Гарантия</p>
                <p className="mt-1 font-mono text-[18px] font-medium text-[var(--text-primary)] tabular-nums">
                  6 мес / 10 тыс км
                </p>
              </div>
            </div>
          </div>

          {/* Right column: The signature Workshop Bay Telemetry Card */}
          <div className="hero-stagger lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-workshop)] bg-[var(--bg-workshop)] text-white shadow-[0_12px_32px_rgba(17,22,34,0.12)]">
              <div className="flex items-center justify-between border-b border-[var(--border-workshop)] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Gauge className="h-4 w-4 text-slate-300" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-slate-100">
                    Состояние постов цеха
                  </span>
                </div>
                <span className="flex items-center gap-2 font-mono text-xs text-slate-300 tabular-nums">
                  <span className="h-2 w-2 rounded-full bg-[#4cc38a]" />
                  2 поста свободны
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {WORKSHOP_BAYS.map((bay, idx) => {
                    const isSelected = idx === selectedBayIdx;
                    const isReady = bay.code === "READY";
                    return (
                      <button
                        key={bay.bay}
                        type="button"
                        onClick={() => setSelectedBayIdx(idx)}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors duration-150 cursor-pointer ${
                          isSelected
                            ? "border-white/25 bg-[var(--bg-workshop-raised)]"
                            : "border-white/8 bg-white/[0.02] hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="font-mono text-xs text-slate-300 tabular-nums">
                            {bay.bay}
                          </span>
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              isReady ? "text-[#4cc38a]" : "text-amber-300"
                            }`}
                          >
                            {bay.status}
                          </span>
                        </div>
                        <span className="mt-2 text-sm font-medium text-white">
                          {bay.vehicle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected bay diagnostic readout */}
                <div className="rounded-xl border border-[var(--border-workshop)] bg-[var(--bg-workshop-raised)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-300 tabular-nums">
                        {activeBay.bay}
                      </span>
                      <span className="text-slate-500">/</span>
                      <span className="text-sm font-medium text-white">
                        {activeBay.lift}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300 tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.5} />
                      {activeBay.nextSlot}
                    </span>
                  </div>

                  <p className="mt-2 text-[13px] leading-[1.55] text-slate-300">
                    {activeBay.note}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#4cc38a]" strokeWidth={1.5} />
                      {content.warranty_note}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

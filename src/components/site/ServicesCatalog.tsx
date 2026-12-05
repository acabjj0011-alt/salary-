"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Check } from "lucide-react";
import type { ServiceItem } from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

interface ServicesCatalogProps {
  services: ServiceItem[];
  selectedServiceTitle: string;
  onSelectService: (service: ServiceItem) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function ServicesCatalog({
  services,
  selectedServiceTitle,
  onSelectService,
}: ServicesCatalogProps) {
  const [activeCategory, setActiveCategory] = useState("Все услуги");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ["Все услуги", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    const activeOnly = services.filter((s) => s.isActive);
    if (activeCategory === "Все услуги") return activeOnly;
    return activeOnly.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  return (
    <section id="services" className="mx-auto max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 md:flex-row md:items-end">
        <div className="space-y-2">
          <h2 className="text-[28px] leading-[1.15] font-medium tracking-tight text-[var(--text-primary)] sm:text-[32px]">
            Прайс-лист на работы
          </h2>
          <p className="max-w-[54ch] text-sm text-[var(--text-secondary)]">
            Все расценки указаны в узбекских сумах за работу мастера. Итоговая смета утверждается до начала ремонта.
          </p>
        </div>
        <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
          Показано позиций: {filtered.length}
        </span>
      </div>

      {/* Category tabs */}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Категории услуг">
        {categories.map((cat) => {
          const isActive = cat === activeCategory;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(cat)}
              className={`h-9 rounded-lg border px-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                isActive
                  ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Service table-style cards */}
      <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_1px_2px_rgba(17,22,34,0.04)]">
        <div className="divide-y divide-[var(--border-hairline)]">
          {filtered.map((service) => {
            const isSelected = selectedServiceTitle === service.title;
            return (
              <motion.div
                key={service.id}
                layout="position"
                transition={{ duration: 0.22, ease: EASE }}
                className={`grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors duration-150 md:grid-cols-12 ${
                  isSelected
                    ? "bg-[var(--accent-tint)]"
                    : "hover:bg-[var(--bg-page)]/60"
                }`}
              >
                <div className="md:col-span-2 flex items-center gap-3">
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                    {service.code}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {service.category}
                  </span>
                </div>

                <div className="md:col-span-5 space-y-1">
                  <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                    {service.title}
                  </h3>
                  <p className="text-[13px] leading-[1.45] text-[var(--text-secondary)]">
                    {service.description}
                  </p>
                </div>

                <div className="md:col-span-2 flex items-center gap-1.5 text-[13px] text-[var(--text-muted)]">
                  <Clock className="h-4 w-4" strokeWidth={1.5} />
                  <span className="font-mono tabular-nums">{service.durationText}</span>
                </div>

                <div className="md:col-span-3 flex items-center justify-between gap-4 md:justify-end">
                  <span className="font-mono text-[16px] font-medium text-[var(--text-primary)] tabular-nums">
                    {formatUzs(service.priceUzs)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Выбрано</span>
                      </>
                    ) : (
                      <span>Записаться</span>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

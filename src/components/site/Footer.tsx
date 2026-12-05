import Link from "next/link";
import { MapPin, Phone, Clock, Wrench } from "lucide-react";
import type { SiteContentMap } from "@/lib/default-data";

interface FooterProps {
  content: SiteContentMap;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer
      id="contacts"
      className="border-t border-[var(--border-workshop)] bg-[var(--bg-workshop)] text-slate-300"
    >
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Wrench className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span className="text-[17px] font-medium">{content.brand_name}</span>
            </div>
            <p className="max-w-[42ch] text-sm leading-[1.6] text-slate-400">
              {content.about_summary}
            </p>
          </div>

          <div className="md:col-span-4 space-y-3 text-sm">
            <h3 className="font-medium text-white">Контакты в Ташкенте</h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span>{content.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono tabular-nums">
                <a
                  href={`tel:${content.phone_primary.replace(/[^\d+]/g, "")}`}
                  className="hover:text-white transition-colors duration-150"
                >
                  {content.phone_primary}
                </a>
                <a
                  href={`tel:${content.phone_secondary.replace(/[^\d+]/g, "")}`}
                  className="hover:text-white transition-colors duration-150"
                >
                  {content.phone_secondary}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.5} />
              <span>{content.work_hours}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm">
            <h3 className="font-medium text-white">Разделы</h3>
            <ul className="space-y-2 text-slate-400">
              <li>
                <a href="#services" className="hover:text-white transition-colors duration-150">
                  Прайс-лист в сумах
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-white transition-colors duration-150">
                  Запись на диагностику
                </a>
              </li>
              <li>
                <Link href="/tma" className="hover:text-white transition-colors duration-150">
                  Telegram Mini App
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors duration-150">
                  Панель администратора
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>
            {content.brand_name} — Ташкент, Узбекистан. Все цены в сумах (UZS).
          </span>
          <span className="font-mono tabular-nums">{content.phone_primary}</span>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { useState } from "react";
import type { ServiceItem, SiteContentMap } from "@/lib/default-data";
import { Header } from "./Header";
import { HeroWorkshop } from "./HeroWorkshop";
import { ServicesCatalog } from "./ServicesCatalog";
import { ProcessAndBooking } from "./ProcessAndBooking";
import { Footer } from "./Footer";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";

interface PublicSiteClientProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

export function PublicSiteClient({ content, services }: PublicSiteClientProps) {
  const [selectedServiceTitle, setSelectedServiceTitle] = useState(
    services[0]?.title || ""
  );

  const activeServices = services.filter((s) => s.isActive);
  const minPrice =
    activeServices.length > 0
      ? Math.min(...activeServices.map((s) => s.priceUzs))
      : 150000;

  const handleSelectService = (service: ServiceItem) => {
    setSelectedServiceTitle(service.title);
    const el = document.getElementById("booking");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-page)]">
      <Header content={content} />

      <main className="flex-1">
        <HeroWorkshop
          content={content}
          minServicePrice={minPrice}
          servicesCount={activeServices.length}
        />

        <ServicesCatalog
          services={services}
          selectedServiceTitle={selectedServiceTitle}
          onSelectService={handleSelectService}
        />

        <ProcessAndBooking
          content={content}
          services={activeServices}
          selectedServiceTitle={selectedServiceTitle}
          onServiceTitleChange={setSelectedServiceTitle}
        />
      </main>

      <Footer content={content} />

      <AssistantWidget />
    </div>
  );
}

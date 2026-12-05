"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  Wrench,
  Database,
  MessageSquare,
  Inbox,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  LogOut,
  ExternalLink,
  Send,
} from "lucide-react";
import {
  DEFAULT_QA_ENTRIES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  type FeedbackItem,
  type QaEntryItem,
  type ServiceItem,
  type SiteContentMap,
  type UserMessageItem,
} from "@/lib/default-data";
import { formatUzs } from "@/lib/format";

type AdminTab = "content" | "services" | "qa" | "messages" | "feedback";

interface AdminDashboardClientProps {
  initialContent?: SiteContentMap;
  initialServices?: ServiceItem[];
  initialQa?: QaEntryItem[];
  initialMessages?: UserMessageItem[];
  initialFeedback?: FeedbackItem[];
}

const INITIAL_DEMO_MESSAGES: UserMessageItem[] = [
  {
    id: 1,
    sessionId: "web-84a1",
    userQuestion: "Сколько стоит компьютерная диагностика на BYD Song Plus?",
    assistantAnswer:
      "Компьютерная диагностика всех блоков стоит 220 000 сум и занимает 45 минут. Для гибридов BYD используем дилерский сканер.",
    answerSource: "gemini",
    createdAt: "2026-12-05T11:20:00Z",
  },
  {
    id: 2,
    sessionId: "web-99c4",
    userQuestion: "Сколько стоит замена масла двигателя?",
    assistantAnswer:
      "Работа по замене моторного масла и фильтра стоит 180 000 сум и занимает около 40 минут. Расходники можно привезти свои или подобрать на нашем складе.",
    answerSource: "admin_db",
    createdAt: "2026-12-05T13:45:00Z",
  },
];

const INITIAL_DEMO_FEEDBACK: FeedbackItem[] = [
  {
    id: 1,
    name: "Сардор",
    phone: "+998 (90) 512-33-44",
    carModel: "Chevrolet Gentra, 2022",
    serviceTitle: "Замена масла двигателя и масляного фильтра",
    message: "Нужна замена масла и проверка тормозных колодок сегодня после 16:00.",
    source: "web",
    status: "new",
    telegramSent: true,
    createdAt: "2026-12-05T14:10:00Z",
  },
  {
    id: 2,
    name: "Азиз",
    phone: "+998 (93) 701-88-12",
    carModel: "Kia K5, 2023",
    serviceTitle: "3D развал-схождение передней и задней оси",
    message: "Тянет руль вправо на скорости.",
    source: "tma",
    status: "in_progress",
    telegramSent: true,
    createdAt: "2026-12-05T12:30:00Z",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function AdminDashboardClient({
  initialContent = DEFAULT_SITE_CONTENT,
  initialServices = DEFAULT_SERVICES,
  initialQa = DEFAULT_QA_ENTRIES,
  initialMessages = INITIAL_DEMO_MESSAGES,
  initialFeedback = INITIAL_DEMO_FEEDBACK,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("content");
  const [notice, setNotice] = useState<string>("");

  // State: Site Content
  const [content, setContent] = useState<SiteContentMap>(initialContent);

  // State: Services
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [newService, setNewService] = useState({
    code: "",
    category: "Плановое ТО",
    title: "",
    description: "",
    priceUzs: "200000",
    durationText: "45 мин",
  });

  // State: QA Knowledge Base
  const [qaEntries, setQaEntries] = useState<QaEntryItem[]>(initialQa);
  const [qaFilter, setQaFilter] = useState<"all" | "admin" | "ai">("all");
  const [newQa, setNewQa] = useState({ question: "", answer: "" });
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editQaDraft, setEditQaDraft] = useState({ question: "", answer: "" });

  // State: User Messages
  const [userMessages, setUserMessages] = useState<UserMessageItem[]>(initialMessages);
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editMsgDraft, setEditMsgDraft] = useState({
    userQuestion: "",
    assistantAnswer: "",
  });

  // State: Feedback Requests
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(initialFeedback);

  const showNotice = (text: string) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  };

  // --- Handlers: Content ---
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (res.ok || res.status === 404) {
        showNotice("Контент сайта сохранён");
      } else {
        showNotice("Ошибка сохранения контента");
      }
    } catch {
      showNotice("Контент сайта обновлён локально");
    }
  };

  // --- Handlers: Services ---
  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim()) return;

    const payload = {
      code: newService.code.trim() || `SRV-${services.length + 1}`,
      category: newService.category.trim(),
      title: newService.title.trim(),
      description: newService.description.trim(),
      priceUzs: Number(newService.priceUzs) || 0,
      durationText: newService.durationText.trim() || "45 мин",
      isActive: true,
      sortOrder: services.length + 1,
    };

    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setServices((prev) => [...prev, created]);
      } else {
        setServices((prev) => [...prev, { id: Date.now(), ...payload }]);
      }
    } catch {
      setServices((prev) => [...prev, { id: Date.now(), ...payload }]);
    }

    setNewService({
      code: "",
      category: "Плановое ТО",
      title: "",
      description: "",
      priceUzs: "200000",
      durationText: "45 мин",
    });
    showNotice("Услуга добавлена");
  };

  const handleUpdateService = async (svc: ServiceItem) => {
    setServices((prev) => prev.map((s) => (s.id === svc.id ? svc : s)));
    setEditingServiceId(null);
    try {
      await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svc),
      });
    } catch {
      // UI-only phase
    }
    showNotice("Услуга обновлена");
  };

  const handleDeleteService = async (id: number) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
    try {
      await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    } catch {
      // UI-only phase
    }
    showNotice("Услуга удалена");
  };

  // --- Handlers: QA ---
  const handleAddQa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQa.question.trim() || !newQa.answer.trim()) return;

    const payload = {
      question: newQa.question.trim(),
      answer: newQa.answer.trim(),
      source: "admin" as const,
      isActive: true,
    };

    try {
      const res = await fetch("/api/admin/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setQaEntries((prev) => [created, ...prev]);
      } else {
        setQaEntries((prev) => [
          {
            id: Date.now(),
            ...payload,
            hitCount: 0,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } catch {
      setQaEntries((prev) => [
        {
          id: Date.now(),
          ...payload,
          hitCount: 0,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setNewQa({ question: "", answer: "" });
    showNotice("Запись добавлена в базу знаний");
  };

  const handleSaveQaEdit = async (id: number) => {
    setQaEntries((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              question: editQaDraft.question,
              answer: editQaDraft.answer,
              source: "admin",
            }
          : q
      )
    );
    setEditingQaId(null);
    try {
      await fetch("/api/admin/qa", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          question: editQaDraft.question,
          answer: editQaDraft.answer,
          source: "admin",
        }),
      });
    } catch {
      // UI-only phase
    }
    showNotice("Ответ в базе знаний обновлён");
  };

  const handleDeleteQa = async (id: number) => {
    setQaEntries((prev) => prev.filter((q) => q.id !== id));
    try {
      await fetch(`/api/admin/qa?id=${id}`, { method: "DELETE" });
    } catch {
      // UI-only phase
    }
    showNotice("Запись удалена из базы знаний");
  };

  // --- Handlers: User Messages ---
  const handleSaveMsgEdit = async (id: number) => {
    setUserMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              userQuestion: editMsgDraft.userQuestion,
              assistantAnswer: editMsgDraft.assistantAnswer,
            }
          : m
      )
    );
    setEditingMsgId(null);
    try {
      await fetch("/api/admin/messages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...editMsgDraft }),
      });
    } catch {
      // UI-only phase
    }
    showNotice("Сообщение пользователя обновлено");
  };

  const handleDeleteMsg = async (id: number) => {
    setUserMessages((prev) => prev.filter((m) => m.id !== id));
    try {
      await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
    } catch {
      // UI-only phase
    }
    showNotice("Сообщение удалено");
  };

  // --- Handlers: Feedback ---
  const handleStatusChange = async (
    id: number,
    status: "new" | "in_progress" | "done"
  ) => {
    setFeedbackList((prev) =>
      prev.map((f) => (f.id === id ? { ...f, status } : f))
    );
    try {
      await fetch("/api/admin/feedback", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
    } catch {
      // UI-only phase
    }
    showNotice("Статус заявки обновлён");
  };

  const handleDeleteFeedback = async (id: number) => {
    setFeedbackList((prev) => prev.filter((f) => f.id !== id));
    try {
      await fetch(`/api/admin/feedback?id=${id}`, { method: "DELETE" });
    } catch {
      // UI-only phase
    }
    showNotice("Заявка удалена");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // ignore
    }
    router.push("/admin/login");
  };

  const filteredQa = qaEntries.filter((q) =>
    qaFilter === "all" ? true : q.source === qaFilter
  );

  const navTabs: {
    id: AdminTab;
    label: string;
    icon: typeof FileText;
    count?: number;
  }[] = [
    { id: "content", label: "Контент сайта", icon: FileText },
    { id: "services", label: "Услуги и цены", icon: Wrench, count: services.length },
    { id: "qa", label: "База знаний ИИ", icon: Database, count: qaEntries.length },
    {
      id: "messages",
      label: "Сообщения клиентов",
      icon: MessageSquare,
      count: userMessages.length,
    },
    { id: "feedback", label: "Заявки с сайта", icon: Inbox, count: feedbackList.length },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-page)]">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-workshop)] bg-[var(--bg-workshop)] text-white p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]">
                <Wrench className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-medium leading-none">UstaGarage</p>
                <p className="mt-1 text-[11px] text-slate-400">Админ-панель</p>
              </div>
            </div>
            <Link
              href="/"
              title="Открыть сайт"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors duration-150"
            >
              <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
            </Link>
          </div>

          <nav className="flex flex-wrap gap-1 lg:flex-col">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex h-9 items-center justify-between rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? "bg-[var(--bg-workshop-raised)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.count === "number" ? (
                    <span className="ml-2 font-mono text-xs text-slate-400 tabular-nums">
                      {tab.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 hidden border-t border-white/10 pt-4 lg:flex flex-col gap-2">
          <Link
            href="/tma"
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-slate-300 hover:bg-white/5"
          >
            <Send className="h-4 w-4" strokeWidth={1.5} />
            <span>Telegram Mini App</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 items-center gap-2 rounded-lg px-3 text-[13px] text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px]">
        {/* Top stats strip */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Услуги в прайсе</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums">
              {services.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-muted)]">База знаний ИИ</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums">
              {qaEntries.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Вопросов клиентов</p>
            <p className="mt-1 font-mono text-2xl font-medium tabular-nums">
              {userMessages.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs text-[var(--text-muted)]">Новые заявки</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[var(--accent)] tabular-nums">
              {feedbackList.filter((f) => f.status === "new").length}
            </p>
          </div>
        </div>

        {notice ? (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="mb-4 rounded-lg border border-[var(--semantic-ok)]/30 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-[var(--semantic-ok)]"
          >
            {notice}
          </motion.div>
        ) : null}

        {/* TAB 1: SITE CONTENT */}
        {activeTab === "content" ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <h1 className="text-xl font-medium text-[var(--text-primary)]">
              Редактирование контента сайта
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Изменения обновляют главную страницу и Telegram Mini App.
            </p>

            <form onSubmit={handleSaveContent} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">Название сервиса</label>
                  <input
                    type="text"
                    value={content.brand_name}
                    onChange={(e) =>
                      setContent({ ...content, brand_name: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">Город</label>
                  <input
                    type="text"
                    value={content.city}
                    onChange={(e) => setContent({ ...content, city: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium">Главный заголовок</label>
                <input
                  type="text"
                  value={content.hero_title}
                  onChange={(e) =>
                    setContent({ ...content, hero_title: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium">Описание в Hero</label>
                <textarea
                  rows={2}
                  value={content.hero_subtitle}
                  onChange={(e) =>
                    setContent({ ...content, hero_subtitle: e.target.value })
                  }
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">
                    Основной телефон (+998)
                  </label>
                  <input
                    type="text"
                    value={content.phone_primary}
                    onChange={(e) =>
                      setContent({ ...content, phone_primary: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">
                    Дополнительный телефон (+998)
                  </label>
                  <input
                    type="text"
                    value={content.phone_secondary}
                    onChange={(e) =>
                      setContent({ ...content, phone_secondary: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">Адрес в Ташкенте</label>
                  <input
                    type="text"
                    value={content.address}
                    onChange={(e) => setContent({ ...content, address: e.target.value })}
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium">Режим работы</label>
                  <input
                    type="text"
                    value={content.work_hours}
                    onChange={(e) =>
                      setContent({ ...content, work_hours: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium">Гарантийная строка</label>
                <input
                  type="text"
                  value={content.warranty_note}
                  onChange={(e) =>
                    setContent({ ...content, warranty_note: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                Сохранить изменения
              </button>
            </form>
          </div>
        ) : null}

        {/* TAB 2: SERVICES */}
        {activeTab === "services" ? (
          <div className="space-y-6">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-lg font-medium">Добавить услугу (цены в сумах)</h2>
              <form
                onSubmit={handleAddService}
                className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  placeholder="Код (TO-09)"
                  value={newService.code}
                  onChange={(e) => setNewService({ ...newService, code: e.target.value })}
                  className="sm:col-span-2 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm"
                />
                <input
                  type="text"
                  placeholder="Категория"
                  value={newService.category}
                  onChange={(e) =>
                    setNewService({ ...newService, category: e.target.value })
                  }
                  className="sm:col-span-3 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Название услуги"
                  value={newService.title}
                  onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                  className="sm:col-span-4 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Цена (сум)"
                  value={newService.priceUzs}
                  onChange={(e) =>
                    setNewService({ ...newService, priceUzs: e.target.value })
                  }
                  className="sm:col-span-3 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm"
                />
                <input
                  type="text"
                  placeholder="Описание работ"
                  value={newService.description}
                  onChange={(e) =>
                    setNewService({ ...newService, description: e.target.value })
                  }
                  className="sm:col-span-8 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Время (45 мин)"
                  value={newService.durationText}
                  onChange={(e) =>
                    setNewService({ ...newService, durationText: e.target.value })
                  }
                  className="sm:col-span-2 h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  <span>Добавить</span>
                </button>
              </form>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="divide-y divide-[var(--border-hairline)]">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    {editingServiceId === svc.id ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={svc.title}
                          onChange={(e) =>
                            setServices((prev) =>
                              prev.map((s) =>
                                s.id === svc.id ? { ...s, title: e.target.value } : s
                              )
                            )
                          }
                          className="h-9 flex-1 min-w-[200px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                        />
                        <input
                          type="number"
                          value={svc.priceUzs}
                          onChange={(e) =>
                            setServices((prev) =>
                              prev.map((s) =>
                                s.id === svc.id
                                  ? { ...s, priceUzs: Number(e.target.value) || 0 }
                                  : s
                              )
                            )
                          }
                          className="h-9 w-36 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 font-mono text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateService(svc)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-white cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Сохранить</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingServiceId(null)}
                          className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-2.5 text-xs cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-[var(--text-muted)]">
                              {svc.code}
                            </span>
                            <span className="text-xs text-[var(--text-muted)]">
                              {svc.category}
                            </span>
                          </div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            {svc.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-medium tabular-nums">
                            {formatUzs(svc.priceUzs)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingServiceId(svc.id)}
                            aria-label="Редактировать услугу"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--bg-raised)] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(svc.id)}
                            aria-label="Удалить услугу"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--semantic-err)] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* TAB 3: QA KNOWLEDGE BASE */}
        {activeTab === "qa" ? (
          <div className="space-y-6">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
              <h2 className="text-lg font-medium">Добавить вопрос-ответ в базу знаний</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Ассистент в первую очередь ищет готовый ответ в этой базе, и только при его отсутствии вызывает Gemini 3.1 Flash Lite / Groq.
              </p>
              <form onSubmit={handleAddQa} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Вопрос клиента (например: Делаете ли вы развал-схождение?)"
                  value={newQa.question}
                  onChange={(e) => setNewQa({ ...newQa, question: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Точный ответ администратора с ценой в сумах"
                  value={newQa.answer}
                  onChange={(e) => setNewQa({ ...newQa, answer: e.target.value })}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3.5 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.5} />
                  <span>Добавить в базу</span>
                </button>
              </form>
            </div>

            <div className="flex gap-2">
              {[
                { id: "all", label: "Все записи" },
                { id: "admin", label: "Добавлены админом" },
                { id: "ai", label: "Сохранены ИИ-агентом" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQaFilter(f.id as typeof qaFilter)}
                  className={`h-9 rounded-lg border px-3 text-xs font-medium cursor-pointer ${
                    qaFilter === f.id
                      ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-white"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filteredQa.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  {editingQaId === entry.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editQaDraft.question}
                        onChange={(e) =>
                          setEditQaDraft({ ...editQaDraft, question: e.target.value })
                        }
                        className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm font-medium"
                      />
                      <textarea
                        rows={3}
                        value={editQaDraft.answer}
                        onChange={(e) =>
                          setEditQaDraft({ ...editQaDraft, answer: e.target.value })
                        }
                        className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveQaEdit(entry.id)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-medium text-white cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Сохранить ответ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingQaId(null)}
                          className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs cursor-pointer"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span className="font-mono">
                            {entry.source === "admin" ? "Админ-БД" : "Авто-ИИ"}
                          </span>
                          <span>•</span>
                          <span className="font-mono tabular-nums">
                            Обращений: {entry.hitCount}
                          </span>
                        </div>
                        <h3 className="text-sm font-medium text-[var(--text-primary)]">
                          {entry.question}
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">
                          {entry.answer}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQaId(entry.id);
                            setEditQaDraft({
                              question: entry.question,
                              answer: entry.answer,
                            });
                          }}
                          aria-label="Редактировать вопрос"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--bg-raised)] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQa(entry.id)}
                          aria-label="Удалить вопрос"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--semantic-err)] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* TAB 4: USER MESSAGES */}
        {activeTab === "messages" ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-medium">Сообщения от пользователей</h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                История вопросов из чат-виджета с возможностью редактировать и удалять записи.
              </p>
            </div>

            <div className="space-y-3">
              {userMessages.length === 0 ? (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                  Сообщений пока нет
                </div>
              ) : (
                userMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    {editingMsgId === msg.id ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-1">
                            Вопрос пользователя
                          </label>
                          <input
                            type="text"
                            value={editMsgDraft.userQuestion}
                            onChange={(e) =>
                              setEditMsgDraft({
                                ...editMsgDraft,
                                userQuestion: e.target.value,
                              })
                            }
                            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-[var(--text-muted)] mb-1">
                            Ответ ассистента
                          </label>
                          <textarea
                            rows={3}
                            value={editMsgDraft.assistantAnswer}
                            onChange={(e) =>
                              setEditMsgDraft({
                                ...editMsgDraft,
                                assistantAnswer: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 text-sm"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveMsgEdit(msg.id)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-xs font-medium text-white cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Сохранить</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMsgId(null)}
                            className="inline-flex h-9 items-center rounded-lg border border-[var(--border-hairline)] px-3 text-xs cursor-pointer"
                          >
                            Отмена
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                            <span>Сессия: {msg.sessionId}</span>
                            <span>•</span>
                            <span>Источник: {msg.answerSource}</span>
                          </div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            Вопрос: {msg.userQuestion}
                          </p>
                          <p className="text-sm text-[var(--text-secondary)]">
                            Ответ: {msg.assistantAnswer}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsgId(msg.id);
                              setEditMsgDraft({
                                userQuestion: msg.userQuestion,
                                assistantAnswer: msg.assistantAnswer,
                              });
                            }}
                            aria-label="Редактировать сообщение"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] hover:bg-[var(--bg-raised)] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMsg(msg.id)}
                            aria-label="Удалить сообщение"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--semantic-err)] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {/* TAB 5: FEEDBACK REQUESTS */}
        {activeTab === "feedback" ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-medium">Заявки обратной связи</h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Все обращения с сайта и Telegram Mini App дублируются в Telegram-бота сервиса.
              </p>
            </div>

            <div className="space-y-3">
              {feedbackList.length === 0 ? (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
                  Заявок пока нет
                </div>
              ) : (
                feedbackList.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span className="font-mono">
                            {fb.source === "tma" ? "Telegram Mini App" : "Веб-сайт"}
                          </span>
                          <span>•</span>
                          <span className="font-mono text-[var(--text-primary)] tabular-nums">
                            {fb.phone}
                          </span>
                          {fb.telegramSent ? (
                            <>
                              <span>•</span>
                              <span className="text-[var(--semantic-ok)]">
                                Отправлено в бота
                              </span>
                            </>
                          ) : null}
                        </div>
                        <h3 className="text-sm font-medium text-[var(--text-primary)]">
                          {fb.name} — {fb.carModel}
                        </h3>
                        <p className="text-xs text-[var(--accent)]">{fb.serviceTitle}</p>
                        {fb.message ? (
                          <p className="text-sm text-[var(--text-secondary)]">
                            {fb.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={fb.status}
                          onChange={(e) =>
                            handleStatusChange(
                              fb.id,
                              e.target.value as FeedbackItem["status"]
                            )
                          }
                          className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-2.5 text-xs font-medium cursor-pointer"
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В работе</option>
                          <option value="done">Выполнена</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteFeedback(fb.id)}
                          aria-label="Удалить заявку"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[var(--semantic-err)] hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}

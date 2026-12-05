"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Wrench, ArrowLeft } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!password.trim()) {
      setError("Введите пароль администратора.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.status === 404) {
        // UI-only phase before Step 5 auth endpoint
        router.push("/admin");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Неверный пароль. Проверьте ввод и повторите.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Сетевая ошибка при входе.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-page)] px-4 py-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>На сайт</span>
        </Link>
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
          <Wrench className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.5} />
          <span>UstaGarage</span>
        </div>
      </div>

      <div className="mx-auto my-auto w-full max-w-md py-8">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[0_8px_24px_rgba(17,22,34,0.06)] sm:p-8">
          <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] pb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-workshop)] text-white">
              <Lock className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <div>
              <h1 className="text-xl font-medium tracking-tight text-[var(--text-primary)]">
                Панель управления
              </h1>
              <p className="text-[13px] text-[var(--text-secondary)]">
                Контент сайта, база знаний ИИ и заявки
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error ? (
              <div
                role="alert"
                className="rounded-lg border border-[var(--semantic-err)]/30 bg-red-50 px-3.5 py-2.5 text-[13px] text-[var(--semantic-err)]"
              >
                {error}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium text-[var(--text-primary)]"
              >
                Пароль администратора
              </label>
              <input
                id="admin-password"
                type="password"
                required
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? "Проверка..." : "Войти в админ-панель"}
            </button>
          </form>
        </div>
      </div>

      <div className="text-center text-xs text-[var(--text-muted)]">
        UstaGarage — Ташкент, служебный доступ
      </div>
    </div>
  );
}

# PROGRESS & Context Handoff — UstaGarage

## Текущий статус
- **Текущий этап:** Этап 1 завершён; далее — Этап 2 (Визуальная часть сайта).
- **Папка проекта:** `c:\Timur\games\autoservice`
- **Локальные скиллы:** `.agents/skills/frontend-design`, `.agents/skills/unslop`
- **GitHub:** локальный репозиторий инициализирован (`main`), удалённый `origin` ещё не привязан. Активный аккаунт `gh`: `h82830904-dot` (также авторизован `taskulovsaidamir-ops`).

## Ключевые решения и архитектура
- **Бренд:** UstaGarage (Автосервис полного цикла, г. Ташкент).
- **Валюта:** Узбекские сумы (`сум` / `UZS`), табличные числа (`tabular-nums`).
- **Телефоны:** Строгий формат Узбекистана `+998 (XX) XXX-XX-XX`.
- **Дизайн-система:** Machined Aluminum (`#f4f5f7`), Surface (`#ffffff`), Workshop Steel (`#14181f`), Cobalt Accent (`#0f52ba`), шрифты `IBM Plex Sans` + `IBM Plex Mono`, без эмодзи-спама и фиолетовых градиентов (по `unslop` + `frontend-design`).
- **База данных:** Neon PostgreSQL через CLI (`neonctl`), Drizzle ORM (`@neondatabase/serverless`).
- **ИИ-ассистент:** Фиксированный справа внизу; приоритет ответа из БД `qa_entries` (админка), fallback на `gemini-3.1-flash-lite` / `Groq` с автосохранением вопроса и ответа в БД.
- **Telegram:** `/tma` Mini App + отправка обратной связи с сайта и Mini App в одного и того же Telegram-бота и в `/admin`.

## Выполненные шаги
- [x] 1.1 Создана папка и установлены скиллы `frontend-design`, `unslop`
- [x] 1.2 Созданы `PRD.md`, `SPEC.md`, `TASKS.md`, `PROGRESS.md`
- [x] 1.3 Инициализация Next.js + Tailwind + Framer Motion + GSAP + Lucide
- [x] 1.4 Настройка дизайн-токенов и шрифтов (`IBM Plex Sans` + `IBM Plex Mono`)
- [x] 1.5 Git init, первый коммит и проверка подключённого GitHub

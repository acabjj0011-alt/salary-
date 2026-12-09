# PROGRESS & Context Handoff — UstaGarage

## Текущий статус
- **Текущий этап:** Все этапы (1–7) завершены! Проект готов к продакшену.
- **Папка проекта:** `c:\Timur\games\autoservice`
- **Локальные скиллы:** `.agents/skills/frontend-design`, `.agents/skills/unslop`
- **База данных Neon:** проект `summer-lake-74130069` (`DATABASE_URL` в `.env.local`), схема применена (`drizzle-kit push`), начальные данные загружены (`ensureSeeded`).
- **GitHub:** привязан `origin` -> `https://github.com/acabjj0011-alt/salary-.git`, активный аккаунт `acabjj0011-alt`.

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
- [x] 2.1 Header & Footer с контактами в Ташкенте (`+998`)
- [x] 2.2 HeroWorkshop с GSAP-анимацией и интерактивной телеметрией постов 01–04
- [x] 2.3 Каталог услуг с фильтрацией и ценами в сумах (`UZS`)
- [x] 2.4 Блок порядка работы, гарантии и форма записи с маской `+998`
- [x] 2.5 Фиксированный виджет ИИ-ассистента справа внизу (Framer Motion)
- [x] 2.6 Коммит и push в GitHub
- [x] 3.1 Страница входа `/admin/login` и каркас админ-панели `/admin`
- [x] 3.2 Вкладки админки (Контент, Услуги, База знаний ИИ, Сообщения с редактированием/удалением, Заявки)
- [x] 3.3 Интерфейс Telegram Mini App `/tma` (Прайс, Запись `+998`, Чат)
- [x] 3.4 Коммит и push в GitHub
- [x] 4.1 Создана база Neon (`summer-lake-74130069`) и обновлён `.env.local`
- [x] 4.2 Описана схема Drizzle ORM в `src/db/schema.ts`
- [x] 4.3 Применена схема (`drizzle-kit push`) и выполнен seed в Neon
- [x] 4.4 Подключён публичный сайт (`/`, `/tma`, `GET /api/site`) к Neon
- [x] 4.5 Коммит и push в GitHub
- [x] 5.1 Сервис ИИ-агента (`src/lib/ai.ts` — Gemini 3.1 Flash Lite / Groq / локальный fallback)
- [x] 5.2 Маршрут `POST /api/assistant` с приоритетом `qa_entries` и автосохранением ИИ-ответов и `user_messages`
- [x] 5.3 Авторизация админа (`src/lib/auth.ts`, `/api/admin/auth`) и CRUD API (`/api/admin/content`, `services`, `qa`, `messages`, `feedback`)
- [x] 5.4 Подключена серверная загрузка и защита `/admin` из Neon
- [x] 5.5 Коммит и push в GitHub
- [x] 6.1 Интеграция `telegram-web-app.js` и `MainButton` в `/tma`
- [x] 6.2 Реализован `POST /api/feedback` (сохранение в Neon + уведомление в Telegram Bot API)
- [x] 6.3 Добавлен `/api/telegram/webhook` и скрипт `scripts/setup-telegram-bot.mjs`
- [x] 6.4 Коммит и push в GitHub
- [x] 7.1 Установлен и настроен `@playwright/test` (`playwright.config.ts`)
- [x] 7.2 Написаны 5 сквозных E2E-тестов в `tests/e2e.spec.ts`
- [x] 7.3 Пройдены `npm run lint`, `tsc --noEmit`, `npm run build` и `npx playwright test` (5/5 passed)
- [x] 7.4 Обновлён `PROGRESS.md`, выполнен финальный коммит и push в GitHub

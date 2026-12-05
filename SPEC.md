# Technical Specification (SPEC) — Автосервис «UstaGarage»

## 1. Стек технологий
| Слой | Технология | Назначение |
|---|---|---|
| **Фреймворк** | Next.js 16+ (App Router, TypeScript) | SSR/RSC, Route Handlers API, единая кодовая база для сайта, админки и Mini App |
| **Стилизация** | Tailwind CSS v4 | Токены дизайн-системы, адаптивная сетка 4px |
| **Анимации** | `framer-motion` + `gsap` | Оркестрованная загрузка Hero-секции (GSAP), диалоги/переходы/чат-виджет (Framer Motion) |
| **Иконки** | `lucide-react` | Единый набор линейных иконок (16/18px, stroke 1.5) |
| **База данных** | **Neon (PostgreSQL)** | Облачная serverless PostgreSQL, управление через Neon CLI (`neonctl`) |
| **ORM / Драйвер** | `drizzle-orm` + `@neondatabase/serverless` + `drizzle-kit` | Типобезопасные запросы, миграции схемы в Neon |
| **ИИ-провайдеры** | `@google/genai` (`gemini-3.1-flash-lite`) + `groq-sdk` | Основной агент Gemini 3.1 Flash Lite и резервный Groq |
| **Telegram** | Telegram Bot API + `@twa-dev/sdk` / `telegram-web-app.js` | Telegram Mini App (`/tma`) + отправка заявок в Telegram-бота |
| **E2E-тестирование** | `@playwright/test` | Сквозные браузерные тесты сайта, виджета ИИ, админки и Mini App |

---

## 2. Дизайн-система (по скиллам `frontend-design` + `unslop`)

### 2.1. Цветовая палитра (Machined Aluminum & Workshop Cobalt)
* `--bg-page`: `#f4f5f7` (светлый фон технического листа)
* `--bg-surface`: `#ffffff` (карточки услуг, формы)
* `--bg-raised`: `#e9ecf0` (вторичные панели, активные строки)
* `--bg-workshop`: `#14181f` (тёмный стальной блок шапки / статусной панели / подвала)
* `--text-primary`: `#111622`
* `--text-secondary`: `#475569`
* `--text-muted`: `#64748b`
* `--accent`: `#0f52ba` (Cobalt Workshop Blue — основной акцент действий, высокий контраст > 4.5:1)
* `--accent-hover`: `#0a3d8f`
* `--border-hairline`: `rgba(17, 22, 34, 0.1)`
* Семантика: успех `#15803d`, ошибка `#dc2626`, предупреждение `#b45309`.

### 2.2. Типографика
* **Основной шрифт:** `Space Grotesk` (или `IBM Plex Sans`) — веса `400`, `500`, `600`.
* **Моноширинный шрифт (цены в сумах, коды услуг, телефоны `+998`):** `IBM Plex Mono` с `font-variant-numeric: tabular-nums`.
* Никакого `font-weight: 800/900`, никаких заглавных лейблов с широким трекингом, никаких эмодзи в навигации и заголовках.

---

## 3. Схема базы данных Neon (PostgreSQL / Drizzle)

```typescript
// src/db/schema.ts
// 1. site_content: редактируемые блоки контента сайта
//   id (serial PK), key (text unique), label (text), value (text), groupName (text), updatedAt (timestamp)
//
// 2. services: каталог услуг автосервиса (цены строго в UZS)
//   id (serial PK), code (text), category (text), title (text), description (text),
//   priceUzs (integer), durationText (text), isActive (boolean), sortOrder (integer), updatedAt (timestamp)
//
// 3. qa_entries: база знаний (вопросы и ответы для ИИ-ассистента)
//   id (serial PK), question (text), normalizedQuestion (text), answer (text),
//   source (text: 'admin' | 'ai'), isActive (boolean), hitCount (integer),
//   createdAt (timestamp), updatedAt (timestamp)
//
// 4. user_messages: история сообщений пользователей в чат-ассистенте (редактируемая/удаляемая в админке)
//   id (serial PK), sessionId (text), userQuestion (text), assistantAnswer (text),
//   answerSource (text: 'admin_db' | 'gemini' | 'groq'), qaEntryId (integer nullable FK),
//   createdAt (timestamp), updatedAt (timestamp)
//
// 5. feedback_requests: заявки обратной связи с сайта и Telegram Mini App
//   id (serial PK), name (text), phone (text), carModel (text), serviceTitle (text),
//   message (text), source (text: 'web' | 'tma'), status (text: 'new' | 'in_progress' | 'done'),
//   telegramSent (boolean), createdAt (timestamp)
```

---

## 4. Архитектура маршрутов и API

### Страницы (App Router)
* `/` — Главная страница автосервиса (данные подтягиваются из Neon БД, при отсутствии БД/пустой БД — безопасный fallback/seed).
* `/admin` — Защищённая панель администратора (вкладки: Контент сайта, Услуги и цены, База знаний ИИ, Сообщения пользователей, Заявки обратной связи).
* `/admin/login` — Страница входа в админку.
* `/tma` — Telegram Mini App (оптимизированный мобильный интерфейс для Telegram с каталогом услуг, быстрой записью и чатом).

### API Route Handlers
* `GET /api/site` — получение публичного контента сайта и активных услуг.
* `POST /api/assistant` — обработка вопроса пользователя:
  1. Поиск релевантного ответа в `qa_entries` (PostgreSQL `ILIKE` + нормализованное совпадение токенов).
  2. Если найден — возврат ответа (`source: "admin_db"`), увеличение `hitCount`, запись в `user_messages`.
  3. Если не найден — запрос к `gemini-3.1-flash-lite` (или fallback к `groq` `llama-3.3-70b-versatile`) с системным промптом, содержащим актуальные услуги и цены в сумах из БД. Сохранение пары в `qa_entries` (`source: "ai"`) и лога в `user_messages`.
* `POST /api/feedback` — валидация телефона (`+998...`), сохранение заявки в `feedback_requests`, отправка сообщения в Telegram Bot API (`sendMessage`).
* `POST /api/admin/auth` & `DELETE /api/admin/auth` — вход/выход администратора (signed HttpOnly cookie через `jose`).
* `GET/PUT /api/admin/content` — обновление блоков контента сайта.
* `GET/POST/PUT/DELETE /api/admin/services` — CRUD услуг.
* `GET/POST/PUT/DELETE /api/admin/qa` — CRUD базы вопросов-ответов.
* `GET/PUT/DELETE /api/admin/messages` — просмотр, редактирование и удаление сообщений пользователей.
* `GET/PATCH/DELETE /api/admin/feedback` — управление заявками.
* `POST /api/telegram/webhook` — опциональный вебхук для Telegram-бота (`/start` -> кнопка открытия WebApp Mini App `/tma`).

---

## 5. Форматы данных для Узбекистана
* **Валюта:** целые числа в `UZS`, форматирование `180 000 сум`.
* **Телефон:** регулярное выражение `^\+998\s?\(?\d{2}\)?\s?\d{3}[-\s]?\d{2}[-\s]?\d{2}$`. Интерактивная маска `+998 (__) ___-__-__` на всех формах.

---

## 6. Переменные окружения (`.env.local`)
* `DATABASE_URL` — строка подключения Neon PostgreSQL (получается через Neon CLI).
* `GEMINI_API_KEY` — ключ Google AI Studio для модели `gemini-3.1-flash-lite`.
* `GROQ_API_KEY` — ключ Groq API (резервный / переключаемый провайдер).
* `AI_PROVIDER` — `gemini` (по умолчанию) или `groq`.
* `ADMIN_PASSWORD` — пароль доступа к админ-панели.
* `SESSION_SECRET` — секрет для подписи cookie-сессии.
* `TELEGRAM_BOT_TOKEN` — токен Telegram-бота (для Mini App и отправки заявок).
* `TELEGRAM_CHAT_ID` — ID чата/группы или администратора в Telegram для получения заявок.
* `NEXT_PUBLIC_APP_URL` — публичный URL приложения (для кнопки Mini App в боте).

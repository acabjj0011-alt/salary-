import { test, expect } from "@playwright/test";

test.describe.serial("UstaGarage E2E", () => {
  const uniqueTag = `e2e-${Date.now()}`;
  const testFeedbackName = `Тимур ${uniqueTag}`;
  const testCustomQuestion = `Сколько стоит полировка фар ${uniqueTag}?`;

  test("1. Главная страница: цены в сумах и номера +998", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("UstaGarage").first()).toBeVisible();
    await expect(page.getByText(/\d+\s\d+\sсум/).first()).toBeVisible();
    await expect(page.getByText(/\+998\s\(\d{2}\)\s\d{3}-\d{2}-\d{2}/).first()).toBeVisible();
  });

  test("2. Фиксированный ИИ-ассистент: ответ из БД и новый ответ ИИ с записью в БД", async ({
    page,
  }) => {
    await page.goto("/");

    const launcher = page.getByRole("button", {
      name: "Открыть ИИ-ассистента автосервиса",
    });
    await launcher.click();

    const dialog = page.getByRole("dialog", {
      name: "Чат с ассистентом автосервиса",
    });
    await expect(dialog).toBeVisible();

    // Known question from seeded qa_entries
    await dialog
      .getByRole("button", { name: "Сколько стоит замена масла двигателя?" })
      .click();
    await expect(dialog.getByText("180 000 сум").first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(dialog.getByText("База знаний").first()).toBeVisible();

    // New question -> falls back to AI and saves into qa_entries & user_messages
    const input = dialog.getByPlaceholder("Спросите про ремонт или цену");
    await input.fill(testCustomQuestion);
    await dialog.getByRole("button", { name: "Отправить вопрос" }).click();

    await expect(dialog.getByText(testCustomQuestion)).toBeVisible();
    await expect(
      dialog.getByText(/Ответ ИИ \((Gemini 3\.1 Flash Lite|Groq)\)/).first()
    ).toBeVisible({ timeout: 15_000 });
  });

  test("3. Форма обратной связи (+998) сохраняет заявку в Neon", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByLabel("Имя").fill(testFeedbackName);
    await page.getByLabel("Телефон (Узбекистан)").fill("901234567");
    await page.getByLabel("Автомобиль и год").fill("Chevrolet Cobalt 2023");
    await page
      .getByLabel("Описание симптомов или комментарий")
      .fill("Тестовая запись Playwright");

    await page.getByRole("button", { name: "Записаться на сервис" }).click();
    await expect(
      page.getByText("Заявка принята", { exact: false })
    ).toBeVisible({ timeout: 15_000 });
  });

  test("4. Админ-панель: вход, просмотр заявки, редактирование и удаление сообщений и QA", async ({
    page,
  }) => {
    // Unauthenticated access redirects to /admin/login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.locator("#admin-password").fill("ustagarage-admin-2026");
    await page
      .getByRole("button", { name: "Войти в админ-панель" })
      .click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: "Редактирование контента сайта" })
    ).toBeVisible();

    // Save content works against Neon
    await page.getByRole("button", { name: "Сохранить изменения" }).click();
    await expect(page.getByText("Контент сайта сохранён")).toBeVisible();

    // Check feedback tab has our submitted request, then delete it to clean up
    await page.getByRole("button", { name: /Заявки с сайта/ }).click();
    await expect(page.getByText(testFeedbackName)).toBeVisible();
    const feedbackCard = page
      .locator("div")
      .filter({ hasText: testFeedbackName })
      .filter({ has: page.getByRole("button", { name: "Удалить" }) })
      .last();
    await feedbackCard.getByRole("button", { name: "Удалить" }).click();
    await expect(page.getByText("Заявка удалена")).toBeVisible();

    // Check user messages tab: edit and delete our AI message
    await page.getByRole("button", { name: /Сообщения клиентов/ }).click();
    await expect(page.getByText(testCustomQuestion)).toBeVisible();

    const msgCard = page
      .locator("div")
      .filter({ hasText: testCustomQuestion })
      .filter({ has: page.getByRole("button", { name: "Редактировать" }) })
      .last();
    await msgCard.getByRole("button", { name: "Редактировать" }).click();

    const editedText = `Отредактированный ответ ${uniqueTag}`;
    await page.locator("textarea").last().fill(editedText);
    await page.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText(editedText)).toBeVisible();

    const editedCard = page
      .locator("div")
      .filter({ hasText: editedText })
      .filter({ has: page.getByRole("button", { name: "Удалить" }) })
      .last();
    await editedCard.getByRole("button", { name: "Удалить" }).click();
    await expect(page.getByText("Сообщение удалено")).toBeVisible();

    // Check QA tab: delete the AI-generated QA entry to keep DB clean
    await page.getByRole("button", { name: /База знаний ИИ/ }).click();
    await expect(page.getByText(testCustomQuestion)).toBeVisible();
    const qaCard = page
      .locator("div")
      .filter({ hasText: testCustomQuestion })
      .filter({ has: page.getByRole("button", { name: "Удалить" }) })
      .last();
    await qaCard.getByRole("button", { name: "Удалить" }).click();
    await expect(
      page.getByText("Запись удалена из базы знаний")
    ).toBeVisible();
  });

  test("5. Telegram Mini App (/tma): прайс в сумах, запись +998 и мини-чат", async ({
    page,
  }) => {
    await page.goto("/tma");
    await expect(page.getByText("Telegram Mini App • Ташкент")).toBeVisible();
    await expect(page.getByText(/\d+\s\d+\sсум/).first()).toBeVisible();

    await page.getByRole("button", { name: "Запись" }).click();
    await expect(page.getByPlaceholder("+998 (90) 123-45-67")).toBeVisible();

    await page.getByRole("button", { name: "Ассистент" }).click();
    await expect(
      page.getByText("Ассистент UstaGarage на связи", { exact: false })
    ).toBeVisible();
  });
});

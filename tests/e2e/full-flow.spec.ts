import { test, expect, type Page } from '@playwright/test';

const BASE = 'http://138.124.15.60:3000';
const TS = Date.now();

const WORKER = {
  firstName: 'Тест',
  lastName: 'Работник',
  email: `worker_${TS}@test.ru`,
  password: 'Test1234!',
};

const EMPLOYER = {
  firstName: 'Тест',
  lastName: 'Работодатель',
  email: `employer_${TS}@test.ru`,
  password: 'Test1234!',
  companyName: `ТестКомпания_${TS}`,
};

const RESUME = {
  title: 'Frontend Developer',
  desiredPosition: 'Senior React Developer',
  salaryMin: '150000',
  salaryMax: '250000',
  skill: 'React',
};

const VACANCY = {
  title: 'React Разработчик',
  description: 'Ищем опытного React-разработчика для создания современных веб-приложений. Работа в команде, интересные задачи.',
  salaryMin: '180000',
  salaryMax: '300000',
};

const TEST_MESSAGE = `Привет! Это тестовое сообщение ${TS}`;

// ─── Хелперы ────────────────────────────────────────────────

async function registerUser(
  page: Page,
  role: 'worker' | 'employer',
  user: typeof WORKER | typeof EMPLOYER,
) {
  await page.goto(`${BASE}/register`);
  await page.waitForLoadState('networkidle');

  // Шаг 1: выбор роли
  if (role === 'worker') {
    await page.getByText('Я ищу работу').click();
  } else {
    await page.getByText('Я работодатель').click();
  }

  // Шаг 2: заполнение формы
  await page.getByPlaceholder('Имя').fill(user.firstName);
  await page.getByPlaceholder('Фамилия').fill(user.lastName);
  await page.getByPlaceholder('Email').fill(user.email);
  await page.getByPlaceholder('Пароль').fill(user.password);

  if (role === 'employer' && 'companyName' in user) {
    await page.getByPlaceholder('Название компании').fill(user.companyName);
  }

  await page.getByRole('button', { name: 'Создать' }).click();

  // Ждём редирект после успешной регистрации
  if (role === 'worker') {
    await page.waitForURL(`${BASE}/dashboard`, { timeout: 15000 });
  } else {
    await page.waitForURL(`${BASE}/employer`, { timeout: 15000 });
  }
}

async function loginUser(page: Page, email: string, password: string) {
  await page.goto(`${BASE}/login`);
  await page.waitForLoadState('networkidle');

  await page.getByPlaceholder('Email').fill(email);
  await page.getByPlaceholder('Пароль').fill(password);

  // Кликаем именно по кнопке формы (большая оранжевая), а не по навбару
  await page.locator('main button, .max-w-md button').filter({ hasText: 'Войти' }).first().click();

  // Ждём редирект после логина
  await page.waitForURL(/\/(dashboard|employer)/, { timeout: 15000 });
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Выйти' }).click();
  await page.waitForURL(`${BASE}/`, { timeout: 10000 });
}

// ─── Тесты ──────────────────────────────────────────────────

test.describe.serial('Полный E2E: регистрация → резюме → вакансия → мэтч → сообщения', () => {
  test('1. Регистрация работника', async ({ page }) => {
    await registerUser(page, 'worker', WORKER);

    // Проверяем, что имя отображается в навбаре
    await expect(page.getByText(WORKER.firstName)).toBeVisible({ timeout: 10000 });
    console.log(`✓ Worker зарегистрирован: ${WORKER.email}`);
  });

  test('2. Создание резюме', async ({ page }) => {
    await loginUser(page, WORKER.email, WORKER.password);

    // Переходим в профиль
    await page.goto(`${BASE}/profile`);
    await page.waitForLoadState('networkidle');

    // Нажимаем "Создать резюме"
    await page.getByRole('button', { name: /Создать резюме/i }).click();
    await page.waitForTimeout(500);

    // Заполняем форму резюме через input[name]
    await page.locator('input[name="last_name"]').fill(WORKER.lastName);
    await page.locator('input[name="first_name"]').fill(WORKER.firstName);
    await page.locator('input[name="title"]').fill(RESUME.title);

    const desiredPos = page.locator('input[name="desired_position"]');
    if (await desiredPos.isVisible().catch(() => false)) {
      await desiredPos.fill(RESUME.desiredPosition);
    }

    const salaryMin = page.locator('input[name="desired_salary_min"]');
    const salaryMax = page.locator('input[name="desired_salary_max"]');
    if (await salaryMin.isVisible().catch(() => false)) {
      await salaryMin.fill(RESUME.salaryMin);
    }
    if (await salaryMax.isVisible().catch(() => false)) {
      await salaryMax.fill(RESUME.salaryMax);
    }

    // Навык
    const skillInput = page.getByPlaceholder(/Введите навык/i);
    if (await skillInput.isVisible().catch(() => false)) {
      await skillInput.fill(RESUME.skill);
      await skillInput.press('Enter');
    }

    // Сохраняем
    await page.getByRole('button', { name: /Создать резюме|Сохранить/i }).click();

    // Ждём успешного создания — должно появиться резюме в режиме просмотра
    await expect(
      page.getByText(RESUME.title).or(page.getByText(/Резюме успешно создано/i))
    ).toBeVisible({ timeout: 15000 });

    console.log('✓ Резюме создано');
    await logout(page);
  });

  test('3. Регистрация работодателя', async ({ page }) => {
    await registerUser(page, 'employer', EMPLOYER);

    await expect(page.getByText(EMPLOYER.firstName)).toBeVisible({ timeout: 10000 });
    console.log(`✓ Employer зарегистрирован: ${EMPLOYER.email}`);
  });

  test('4. Создание вакансии', async ({ page }) => {
    await loginUser(page, EMPLOYER.email, EMPLOYER.password);

    // Переходим в профиль работодателя
    await page.goto(`${BASE}/profile`);
    await page.waitForLoadState('networkidle');

    // Нажимаем "Создать вакансию" (первая кнопка на странице)
    await page.getByRole('button', { name: /Создать вакансию/i }).first().click();
    await page.waitForTimeout(500);

    // Ждём появления модала
    const modal = page.locator('div.fixed.inset-0, [class*="fixed"][class*="inset"]').last();
    await expect(modal).toBeVisible({ timeout: 5000 });

    // Заполняем модал вакансии
    await page.locator('input[name="title"]').fill(VACANCY.title);
    await page.locator('textarea[name="description"]').fill(VACANCY.description);

    const vacSalaryMin = page.locator('input[name="salary_min"]');
    const vacSalaryMax = page.locator('input[name="salary_max"]');
    if (await vacSalaryMin.isVisible().catch(() => false)) {
      await vacSalaryMin.fill(VACANCY.salaryMin);
    }
    if (await vacSalaryMax.isVisible().catch(() => false)) {
      await vacSalaryMax.fill(VACANCY.salaryMax);
    }

    // Находим кнопку сабмита внутри модального окна
    const overlay = page.locator('.fixed.inset-0');
    // Прокручиваем модал вниз
    await overlay.evaluate(el => el.scrollTop = el.scrollHeight);
    await page.waitForTimeout(300);
    // Кликаем кнопку "Создать вакансию" внутри модала
    await overlay.getByRole('button', { name: /Создать вакансию/i }).click();

    // Ждём появления вакансии в списке
    await expect(
      page.getByRole('heading', { name: VACANCY.title })
    ).toBeVisible({ timeout: 15000 });

    console.log('✓ Вакансия создана');
    await logout(page);
  });

  test('5. Worker свайпает вакансию вправо', async ({ page }) => {
    await loginUser(page, WORKER.email, WORKER.password);

    await page.goto(`${BASE}/swipe`);
    await page.waitForLoadState('networkidle');

    // Ждём загрузки ленты
    await page.waitForTimeout(2000);

    // Проверяем, что карточка вакансии появилась
    const feedLoaded = await page.getByText(VACANCY.title).isVisible().catch(() => false)
      || await page.locator('[class*="rounded-2xl"]').first().isVisible().catch(() => false);

    if (!feedLoaded) {
      // Если лента пуста или не загрузилась, попробуем обновить
      const refreshBtn = page.getByRole('button', { name: /Обновить ленту/i });
      if (await refreshBtn.isVisible().catch(() => false)) {
        await refreshBtn.click();
        await page.waitForTimeout(2000);
      }
    }

    // Нажимаем кнопку лайка (сердце) — вторая кнопка действий, большая круглая
    // Ищем кнопку с иконкой Heart (лайк) — это правая кнопка
    const likeButton = page.locator('button').filter({ has: page.locator('svg.lucide-heart') }).last();

    if (await likeButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await likeButton.click();
    } else {
      // Альтернатива: кликаем на правую кнопку из пары action-кнопок
      // Кнопки идут: X (пропуск), Heart (лайк)
      const actionButtons = page.locator('button.rounded-full, button[class*="rounded-full"]');
      const count = await actionButtons.count();
      if (count >= 2) {
        await actionButtons.last().click();
      }
    }

    await page.waitForTimeout(1000);
    console.log('✓ Worker свайпнул вакансию вправо');
    await logout(page);
  });

  test('6. Employer свайпает резюме вправо → мэтч', async ({ page }) => {
    await loginUser(page, EMPLOYER.email, EMPLOYER.password);

    await page.goto(`${BASE}/swipe`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Нажимаем лайк на резюме worker'а
    const likeButton = page.locator('button').filter({ has: page.locator('svg.lucide-heart') }).last();

    if (await likeButton.isVisible({ timeout: 5000 }).catch(() => false)) {
      await likeButton.click();
    } else {
      const actionButtons = page.locator('button.rounded-full, button[class*="rounded-full"]');
      const count = await actionButtons.count();
      if (count >= 2) {
        await actionButtons.last().click();
      }
    }

    // Ожидаем модал "Взаимный интерес!"
    const matchModal = page.getByText('Взаимный интерес!');
    await expect(matchModal).toBeVisible({ timeout: 10000 });
    console.log('✓ Мэтч произошёл — "Взаимный интерес!"');

    // Нажимаем "Перейти в чат"
    const chatButton = page.getByRole('button', { name: /Перейти в чат/i });
    if (await chatButton.isVisible({ timeout: 3000 }).catch(() => false)) {
      await chatButton.click();
      await page.waitForURL(`${BASE}/messages`, { timeout: 10000 });
    } else {
      // Закрываем модал и идём в сообщения вручную
      await page.getByRole('button', { name: /Продолжить просмотр/i }).click();
      await page.goto(`${BASE}/messages`);
    }

    await page.waitForLoadState('networkidle');
    console.log('✓ Перешли в сообщения');
  });

  test('7. Employer отправляет сообщение', async ({ page }) => {
    await loginUser(page, EMPLOYER.email, EMPLOYER.password);

    await page.goto(`${BASE}/messages`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Кликаем на диалог с worker'ом
    const conversationItem = page.getByText(`${WORKER.firstName} ${WORKER.lastName}`).first();
    await expect(conversationItem).toBeVisible({ timeout: 10000 });
    await conversationItem.click();
    await page.waitForTimeout(1000);

    // Вводим и отправляем сообщение
    const messageInput = page.getByPlaceholder('Введите сообщение...');
    await expect(messageInput).toBeVisible({ timeout: 5000 });
    await messageInput.fill(TEST_MESSAGE);

    // Нажимаем кнопку отправки (Send)
    const sendButton = page.locator('button').filter({ has: page.locator('svg.lucide-send') }).last();
    await sendButton.click();

    // Проверяем, что сообщение отображается в чате (в области сообщений, не в sidebar)
    await expect(page.locator('p.leading-relaxed').filter({ hasText: TEST_MESSAGE })).toBeVisible({ timeout: 10000 });

    console.log(`✓ Employer отправил сообщение: "${TEST_MESSAGE}"`);
    await logout(page);
  });

  test('8. Worker видит полученное сообщение', async ({ page }) => {
    await loginUser(page, WORKER.email, WORKER.password);

    await page.goto(`${BASE}/messages`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Должен быть диалог с работодателем
    const conversationItem = page.getByText(`${EMPLOYER.firstName} ${EMPLOYER.lastName}`).first();
    await expect(conversationItem).toBeVisible({ timeout: 10000 });
    await conversationItem.click();
    await page.waitForTimeout(1500);

    // Проверяем, что сообщение от employer'а видно в области чата
    await expect(page.locator('p.leading-relaxed').filter({ hasText: TEST_MESSAGE })).toBeVisible({ timeout: 10000 });

    console.log('✓ Worker видит сообщение от Employer — тест пройден!');
  });
});

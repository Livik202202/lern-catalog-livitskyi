import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

const API = 'https://learn-catalog-api.earlold.deno.net';
const APP_URL = 'http://127.0.0.1:8098';
const code = process.env.CATALOG_ACCESS_CODE;

function isState(url: string, method: string, requestMethod: string) {
  return (
    url.startsWith(API) &&
    new URL(url).pathname === '/me/state' &&
    requestMethod === method
  );
}

async function signIn(page: Page) {
  const stateResponse = page.waitForResponse(
    (r) => isState(r.url(), 'GET', r.request().method()) && r.status() === 200
  );
  await page.getByLabel('Індивідуальний код студента').fill(code as string);
  await page.getByRole('button', { name: 'Увійти' }).click();
  await stateResponse;
  await expect(page.getByText('Стан відновлено з сервера')).toBeVisible();
}

async function openResource(page: Page, index: number) {
  await page
    .getByRole('button', { name: 'Відкрити деталі' })
    .nth(index)
    .click();
}

async function saveNote(page: Page, text: string, expectPut: boolean) {
  await page.getByLabel('Власна примітка').fill(text);
  const put = expectPut
    ? page.waitForResponse(
        (r) =>
          isState(r.url(), 'PUT', r.request().method()) && r.status() === 200
      )
    : null;
  await page.getByRole('button', { name: 'Зберегти примітку' }).click();
  if (put) {
    await put;
    await expect(page.getByText('Синхронізовано')).toBeVisible();
  }
}

async function ensureNote(page: Page, index: number, initial: string) {
  await openResource(page, index);
  const current = await page.getByTestId('saved-note').innerText();
  if (current !== initial) {
    await saveNote(page, initial, true);
  }
  await expect(page.getByTestId('saved-note')).toHaveText(initial);
  await page.getByRole('button', { name: 'Назад' }).click();
}

test.beforeEach(() => {
  if (!code) {
    throw new Error('Налаштуйте CATALOG_ACCESS_CODE');
  }
});

test('успіх: примітка відновлюється в чистому контексті', async ({
  page,
  browser,
}) => {
  const target = 'Готово для E2E';
  await page.goto('/');
  await signIn(page);
  await ensureNote(page, 0, 'Чернетка для E2E');
  await openResource(page, 0);
  await saveNote(page, target, true);
  await page.reload();
  await openResource(page, 0);
  await expect(page.getByTestId('saved-note')).toHaveText(target);

  const context = await browser.newContext();
  try {
    const freshPage = await context.newPage();
    await freshPage.goto(APP_URL);
    await signIn(freshPage);
    await openResource(freshPage, 0);
    await expect(freshPage.getByTestId('saved-note')).toHaveText(target);
  } finally {
    await context.close();
  }
});

test('відмова: некоректний текст не змінює попередню примітку', async ({
  page,
  browser,
}) => {
  const previous = 'Попередня примітка B';
  let puts = 0;
  page.on('request', (request) => {
    if (isState(request.url(), 'PUT', request.method())) {
      puts += 1;
    }
  });
  await page.goto('/');
  await signIn(page);
  await ensureNote(page, 1, previous);
  await openResource(page, 1);
  puts = 0;
  await saveNote(page, '   ', false);
  await expect(page.getByText('Введіть текст примітки.')).toBeVisible();
  await saveNote(page, 'а'.repeat(121), false);
  await expect(page.getByText('Примітка задовга')).toBeVisible();

  const context = await browser.newContext();
  try {
    const freshPage = await context.newPage();
    await freshPage.goto(APP_URL);
    await signIn(freshPage);
    await openResource(freshPage, 1);
    await expect(freshPage.getByTestId('saved-note')).toHaveText(previous);
  } finally {
    await context.close();
  }
  expect(puts).toBe(0);
});

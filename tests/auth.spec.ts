import { test, expect } from "@playwright/test";

const EMAIL = "demo@namahost.test";
const PASSWORD = "namahost123";

test("API tanpa cookie ditolak 401", async ({ playwright, baseURL }) => {
  const ctx = await playwright.request.newContext({ baseURL });
  const res = await ctx.get("/api/vps");
  expect(res.status()).toBe(401);
  await ctx.dispose();
});

test("halaman /vps redirect ke /login", async ({ page }) => {
  await page.goto("/vps");
  await expect(page).toHaveURL(/\/login\?next=%2Fvps/);
  await expect(
    page.getByRole("heading", { name: "Masuk ke NamaHost" }),
  ).toBeVisible();
});

test("login salah menampilkan error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill("salah");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page.locator("#login-error")).toContainText(
    "Email atau password salah.",
  );
  await expect(page).toHaveURL(/\/login/);
});

test("login benar masuk ke panel", async ({ page }) => {
  await page.goto("/login?next=%2Fvps");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(/\/vps$/);
  await expect(
    page.getByRole("heading", { name: "VPS", exact: true }),
  ).toBeVisible();
});

test("logout mengunci panel lagi", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(/\/vps$/);
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/vps");
  await expect(page).toHaveURL(/\/login\?next=%2Fvps/);
});

test("next eksternal diabaikan", async ({ page }) => {
  await page.goto("/login?next=//evil.example");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(page).toHaveURL(/\/vps$/);
});

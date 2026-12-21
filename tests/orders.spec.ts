import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  const login = await page.request.post("/api/login", {
    data: { email: "demo@namahost.test", password: "namahost123" },
  });
  expect(login.ok()).toBeTruthy();
  await page.request.post("/api/reset");
});

test("beli VPS lewat QRIS sampai lunas", async ({ page }) => {
  await page.goto("/vps");
  await page.getByRole("button", { name: "Get VPS" }).click();
  const dialog = page.getByRole("dialog", { name: "Create VPS" });
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByRole("button", { name: "Continue" }).click();
  await dialog.getByLabel("Server name").fill("srv-qris-01");
  await dialog.getByRole("button", { name: "Lanjut bayar" }).click();

  await expect(page).toHaveURL(/\/bayar\/ord_\d+$/);
  await expect(page.getByRole("heading", { name: "Pembayaran order" })).toBeVisible();
  await expect(page.getByAltText("QRIS pembayaran Hostinger")).toBeVisible();
  await expect(page.getByText("Rp89.900")).toBeVisible();
  await expect(page.getByText("Menunggu pembayaran")).toBeVisible();

  await page.getByRole("button", { name: "Saya sudah bayar" }).click();
  await expect(page.getByText("Menunggu verifikasi")).toBeVisible();

  await page.goto("/vps");
  const orders = page.getByRole("region", { name: "Order pembayaran" });
  await expect(orders.getByText("srv-qris-01 · KVM 2")).toBeVisible();
  await orders.getByRole("button", { name: "Tandai lunas" }).click();
  await expect(orders.getByText("Lunas")).toBeVisible();
  await expect(page.locator("#vps-list").getByText("srv-qris-01")).toBeVisible();
});

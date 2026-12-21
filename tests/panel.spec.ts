import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  const login = await page.request.post("/api/login", {
    data: { email: "demo@namahost.test", password: "namahost123" },
  });
  expect(login.ok()).toBeTruthy();
  await page.request.post("/api/reset");
});

test("panel VPS: tabel, detail, stop/start", async ({ page }) => {
  await page.goto("/vps");
  await expect(page.getByRole("heading", { name: "VPS", exact: true })).toBeVisible();
  await expect(page.getByAltText("Hostinger")).toBeVisible();
  await expect(page.locator("#vps-list > li")).toHaveCount(2);

  const row = page.locator("#vps-1926845");
  await expect(row.getByText("srv1926845.hostinger.example")).toBeVisible();
  await expect(row.getByText("203.0.113.190")).toBeVisible();
  await expect(row.getByText("Aktif")).toBeVisible();

  await row
    .getByRole("button", { name: "Detail srv1926845.hostinger.example" })
    .click();
  await expect(
    row.getByRole("button", { name: "Hentikan srv1926845.hostinger.example" }),
  ).toBeVisible();
  await row
    .getByRole("button", { name: "Hentikan srv1926845.hostinger.example" })
    .click();
  await expect(row.getByText("Berhenti")).toBeVisible();

  await row
    .getByRole("button", { name: "Mulai srv1926845.hostinger.example", exact: true })
    .click();
  await expect(row.getByText("Aktif")).toBeVisible();
});

test("panel VPS: restart menampilkan status sementara", async ({ page }) => {
  await page.goto("/vps");
  const row = page.locator("#vps-1926845");
  await row
    .getByRole("button", { name: "Detail srv1926845.hostinger.example" })
    .click();
  await row
    .getByRole("button", { name: "Mulai ulang srv1926845.hostinger.example" })
    .click();
  await expect(row.getByText("Memulai ulang…")).toBeVisible();
  await expect(row.getByText("Aktif")).toBeVisible({ timeout: 4000 });
});

test("panel VPS: buat order lalu ke halaman bayar", async ({ page }) => {
  await page.goto("/vps");
  await page.getByRole("button", { name: "Pesan VPS" }).click();
  const dialog = page.getByRole("dialog", { name: "Buat VPS" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Lanjut" }).click();
  await dialog.getByRole("button", { name: "Lanjut" }).click();
  await dialog.getByLabel("Nama server").fill("srv-bandung-01");
  await dialog.getByRole("button", { name: "Lanjut bayar" }).click();
  await expect(page).toHaveURL(/\/bayar\/ord_\d+$/);
  await expect(page.getByAltText("QRIS pembayaran Hostinger")).toBeVisible();
});

test("panel VPS: pencarian cepat", async ({ page }) => {
  await page.goto("/vps");
  await page.getByRole("button", { name: "Buka pencarian cepat" }).click();
  const search = page.getByRole("dialog", { name: "Pencarian cepat" });
  await expect(search).toBeVisible();
  await search.getByLabel("Cari menu atau server").fill("singapore");
  await expect(
    search.getByRole("button", { name: /srv1926846\.hostinger\.example/ }),
  ).toBeVisible();
  await expect(
    search.getByRole("button", { name: /srv1926845\.hostinger\.example/ }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(search).toHaveCount(0);
});

test("Manage membuka halaman overview VPS", async ({ page }) => {
  await page.goto("/vps");
  await page
    .locator("#vps-1926845")
    .getByRole("link", { name: "Kelola" })
    .click();

  await expect(page).toHaveURL(/\/vps\/1926845\/overview$/);
  await expect(
    page.getByRole("heading", { name: "Ikhtisar", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Penggunaan CPU")).toBeVisible();
  await expect(page.getByText("203.0.113.190")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Konsol web" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Pengaturan", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ikhtisar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Ikhtisar", exact: true }),
  ).toBeVisible();
});

test("semua menu sidebar bisa diklik dan Ask Agent terbuka", async ({
  page,
}) => {
  await page.goto("/vps");

  await page.getByRole("button", { name: "Domain", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Domain", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Beranda", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Beranda", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "VPS", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "VPS", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Tanya AI", exact: true }).click();
  const agent = page.getByRole("dialog", { name: "Tanya AI" });
  await expect(agent).toBeVisible();
  await agent.getByLabel("Pesan untuk agen").fill("Hello");
  await agent.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(
    agent.getByText("Baik, pesan Anda sudah diterima. Buka halaman VPS untuk melihat daftar server dan statusnya."),
  ).toBeVisible({ timeout: 3000 });
  await agent.getByRole("button", { name: "Tutup panel" }).click();
  await expect(agent).toHaveCount(0);
});

test("dialog konfirmasi reboot tampil dan bisa dibatalkan", async ({ page }) => {
  await page.goto("/vps/1926845/overview");
  await page.getByRole("button", { name: "Mulai ulang", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Mulai ulang server?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/akan dimulai ulang sekarang/)).toBeVisible();
  await dialog.getByRole("button", { name: "Batal" }).click();
  await expect(dialog).toHaveCount(0);
});

test("Web console interaktif dan bisa ditutup", async ({ page }) => {
  await page.goto("/vps/1926845/overview");
  await page.getByRole("button", { name: "Konsol web" }).click();

  const consoleDialog = page.getByRole("dialog", { name: "Konsol web" });
  await expect(consoleDialog).toBeVisible();
  const input = consoleDialog.getByLabel("Terminal input");

  await input.fill("whoami");
  await input.press("Enter");
  await expect(consoleDialog.getByText("root", { exact: true })).toBeVisible();

  await input.fill("df -h");
  await input.press("Enter");
  await expect(consoleDialog.getByText(/\/dev\/vda1/)).toBeVisible();

  await input.fill("clear");
  await input.press("Enter");
  await expect(consoleDialog.getByText("root", { exact: true })).toHaveCount(0);

  await page.keyboard.press("Escape");
  await expect(consoleDialog).toHaveCount(0);
});

test("Settings tersimpan ke backend", async ({ page }) => {
  await page.goto("/vps/1926845/overview");
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await page.getByLabel("Hostname").fill("srv-demo-01");
  await page.getByRole("button", { name: "Simpan perubahan" }).click();
  await expect(page.getByText("Pengaturan tersimpan.")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Pengaturan", exact: true }).click();
  await expect(page.getByLabel("Hostname")).toHaveValue("srv-demo-01");
});

test("menu akun bisa sign out", async ({ page }) => {
  await page.goto("/vps");
  await page.getByRole("button", { name: "Akun" }).click();
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test.describe("panel mobile 375px", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("drawer sidebar buka dan tutup", async ({ page }) => {
    await page.goto("/vps");
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(
      page.getByRole("button", { name: "VPS", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Close menu" })
      .click({ position: { x: 340, y: 300 } });
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveCount(0);
  });
});

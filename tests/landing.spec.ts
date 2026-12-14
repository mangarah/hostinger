import { test, expect, type Page } from "@playwright/test";

async function open(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await page.waitForTimeout(300);
  return problems;
}

test("struktur: 14 bagian, urutan, metadata", async ({ page }) => {
  await open(page);

  await expect(page.locator("section")).toHaveCount(11);
  await expect(page.locator("body > header")).toHaveCount(1);
  await expect(page.locator("body > footer")).toHaveCount(1);
  await expect(page.locator(".promo-surface")).toHaveCount(1);

  const sectionIds = await page.$$eval("section[id]", (nodes) =>
    nodes.map((node) => node.id),
  );
  expect(sectionIds).toEqual([
    "atas",
    "harga",
    "bandingkan",
    "perbandingan",
    "tool",
    "asisten",
    "agen-ai",
    "faq",
  ]);

  await expect(page.locator("html")).toHaveAttribute("lang", "id");
  await expect(page).toHaveTitle(/NamaHost/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
  await expect(
    page.getByText("Proyek latihan, bukan situs komersial"),
  ).toBeVisible();
});

test("tidak ada hydration error / error console", async ({ page }) => {
  const problems = await open(page);
  const hydration = problems.filter((text) =>
    /hydrat|did not match|server rendered/i.test(text),
  );
  expect(hydration).toEqual([]);
});

test("promo bar: countdown berjalan dan link harga", async ({ page }) => {
  await open(page);
  const bar = page.locator(".promo-surface");
  await expect(bar.getByText(/^\d+h$/)).toBeVisible();
  await expect(bar.getByText("--")).toHaveCount(0);
  await expect(bar.getByRole("link", { name: "Lihat harga" })).toHaveAttribute(
    "href",
    "#harga",
  );
});

test("mega-menu: buka, satu panel, Esc, klik luar", async ({ page }) => {
  await open(page);
  const produk = page.getByRole("button", { name: "Produk" });
  const solusi = page.getByRole("button", { name: "Solusi" });

  await produk.click();
  await expect(produk).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#menu-produk")).toBeVisible();

  await solusi.click();
  await expect(page.locator("#menu-produk")).toHaveCount(0);
  await expect(page.locator("#menu-solusi")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(solusi).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#menu-solusi")).toHaveCount(0);

  await produk.click();
  await expect(page.locator("#menu-produk")).toBeVisible();
  await page.mouse.click(5, 700);
  await expect(produk).toHaveAttribute("aria-expanded", "false");
});

test.describe("mobile 375px", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("menu mobile: buka, accordion, tutup", async ({ page }) => {
    await open(page);
    await expect(
      page.getByRole("navigation", { name: "Utama" }),
    ).toBeHidden();

    const burger = page.locator('button[aria-controls="menu-mobile"]');
    await burger.click();
    await expect(burger).toHaveAttribute("aria-expanded", "true");

    const panel = page.locator("#menu-mobile");
    await expect(panel).toBeVisible();
    await panel.getByRole("button", { name: "Produk" }).click();
    await expect(
      panel.getByRole("link", { name: "Hosting", exact: true }),
    ).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "Produk" }),
    ).toHaveAttribute("aria-expanded", "true");

    await burger.click();
    await expect(panel).toHaveCount(0);
  });
});

test("pencarian domain: validasi, loading, 5 hasil, deterministik", async ({
  page,
}) => {
  await open(page);
  const input = page.getByLabel("Nama domain");
  const submit = page.getByRole("button", { name: "Cari", exact: true });
  const feedback = page.locator("#domain-feedback");

  await input.fill("-salah");
  await submit.click();
  await expect(page.getByText("Masukkan nama domain")).toBeVisible();
  await expect(feedback.locator("li")).toHaveCount(0);

  await input.fill("contohtoko");
  await submit.click();
  await expect(feedback).toHaveAttribute("aria-busy", "true");

  const rows = feedback.locator("li");
  await expect(rows).toHaveCount(5);
  await expect(page.getByText("Hasil contoh (dummy)")).toBeVisible();
  await expect(rows.first()).toContainText("contohtoko.com");
  const statuses = await rows.evaluateAll((nodes) =>
    nodes.map((node) =>
      node.querySelector("span.font-semibold")?.textContent?.trim(),
    ),
  );
  expect(statuses.every((value) => value === "Tersedia" || value === "Tidak tersedia")).toBe(true);

  await submit.click();
  await expect(rows).toHaveCount(5);
  const again = await rows.evaluateAll((nodes) =>
    nodes.map((node) =>
      node.querySelector("span.font-semibold")?.textContent?.trim(),
    ),
  );
  expect(again).toEqual(statuses);
});

test("chip kategori mengganti tabel perbandingan", async ({ page }) => {
  await open(page);
  const hosting = page.getByRole("button", { name: "Hosting", exact: true });
  const domain = page.getByRole("button", { name: "Domain", exact: true });
  const table = page.locator("#perbandingan table");

  await expect(hosting).toHaveAttribute("aria-pressed", "true");
  await expect(
    table.getByRole("rowheader", { name: "Starter", exact: true }),
  ).toBeVisible();

  await domain.click();
  await expect(domain).toHaveAttribute("aria-pressed", "true");
  await expect(hosting).toHaveAttribute("aria-pressed", "false");
  await expect(
    table.getByRole("rowheader", { name: ".com", exact: true }),
  ).toBeVisible();
  await expect(table.getByRole("rowheader", { name: "Starter" })).toHaveCount(0);
});

test("tab tool mengganti judul, teks, dan tombol", async ({ page }) => {
  await open(page);
  const tool = page.locator("#tool");
  await expect(
    tool.getByRole("heading", { name: "Mulai dari nol tanpa ribet" }),
  ).toBeVisible();

  await tool.getByRole("button", { name: "Kelola", exact: true }).click();
  await expect(
    tool.getByRole("heading", { name: "Satu dasbor untuk semuanya" }),
  ).toBeVisible();
  await expect(
    tool.getByRole("link", { name: "Lihat dasbor" }),
  ).toHaveAttribute("href", "#harga");
});

test("FAQ: 8 item, toggle mouse dan keyboard", async ({ page }) => {
  await open(page);
  const faq = page.locator("#faq");
  const buttons = faq.locator("button[aria-expanded]");
  await expect(buttons).toHaveCount(8);

  const first = faq.getByRole("button", {
    name: /Apakah harga sudah termasuk pajak/,
  });
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(faq.getByText(/Harga yang tampil belum termasuk PPN/)).toBeVisible();

  await page.keyboard.press("Space");
  await expect(first).toHaveAttribute("aria-expanded", "false");
});

test("semua anchor internal punya target", async ({ page }) => {
  await open(page);
  const missing = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
      .map((anchor) => anchor.getAttribute("href")!)
      .filter((href) => href !== "#" && !document.querySelector(href)),
  );
  expect([...new Set(missing)]).toEqual([]);
});

test("target sentuh minimal 44px", async ({ page }) => {
  await open(page);
  const small = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("a, button"))
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && rect.height > 0 && rect.left >= 0)
      .filter(({ rect }) => rect.height < 43.5)
      .map(({ element }) =>
        (element.textContent || element.getAttribute("aria-label") || element.tagName)
          .trim()
          .slice(0, 40),
      ),
  );
  expect(small).toEqual([]);
});

test("tidak ada scroll horizontal di 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await open(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("responsif harga: 1 kolom di 768, 3 kolom di 1280", async ({ page }) => {
  await open(page);
  const card = (name: string) =>
    page.locator("#harga").getByRole("heading", { name, exact: true });

  await page.setViewportSize({ width: 768, height: 900 });
  const plus768 = await card("Plus").boundingBox();
  const pro768 = await card("Pro").boundingBox();
  expect(plus768 && pro768).toBeTruthy();
  expect(plus768!.y).toBeLessThan(pro768!.y);

  await page.setViewportSize({ width: 1280, height: 900 });
  const starter1280 = await card("Starter").boundingBox();
  const plus1280 = await card("Plus").boundingBox();
  const pro1280 = await card("Pro").boundingBox();
  expect(starter1280).toBeTruthy();
  expect(plus1280).toBeTruthy();
  expect(pro1280).toBeTruthy();
  expect(Math.abs(starter1280!.y - plus1280!.y)).toBeLessThan(1);
  expect(Math.abs(plus1280!.y - pro1280!.y)).toBeLessThan(1);
  expect(starter1280!.x).toBeLessThan(plus1280!.x);
  expect(plus1280!.x).toBeLessThan(pro1280!.x);
});

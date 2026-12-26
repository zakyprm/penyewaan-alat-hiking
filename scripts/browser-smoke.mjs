import assert from "node:assert/strict";
import { chromium } from "playwright-core";

// Mutating test: only a locally seeded, disposable database is allowed.
const base = new URL(process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000");
const database = new URL(process.env.DATABASE_URL ?? "postgresql://invalid/invalid");
assert(base.protocol === "http:" && ["localhost", "127.0.0.1"].includes(base.hostname), "Run against localhost only");
assert(["localhost", "127.0.0.1"].includes(database.hostname) && database.pathname.endsWith("_test"), "Use an isolated local _test database");
assert(process.env.MIDTRANS_IS_PRODUCTION === "false" && !process.env.MIDTRANS_SERVER_KEY, "Disable online payments for smoke tests");

const url = path => new URL(path, base).href;
const start = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10) + "T10:00";
const end = new Date(Date.now() + 4 * 86_400_000).toISOString().slice(0, 10) + "T10:00";
const password = "Smoke-test-only-1234";

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(url("/"), { signal: AbortSignal.timeout(5000) });
      if (response.ok) return;
    } catch { /* Next dev may still be starting. */ }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error("Local app not ready");
}
async function heading(page, name) {
  await page.getByRole("heading", { name, exact: true }).waitFor({ state: "visible" });
}
async function noOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "Horizontal page overflow");
}
async function register(page, suffix) {
  await page.goto(url("/daftar"));
  await page.locator("#name").fill("Pelanggan Demo");
  await page.locator("#email").fill(`browser-${Date.now()}-${suffix}@example.test`);
  await page.locator("#phone").fill("081234567890");
  await page.locator("#password").fill(password);
  await page.locator("#confirmPassword").fill(password);
  await page.getByRole("button", { name: "Buat Akun", exact: true }).click();
  await page.waitForURL(url("/"));
  await page.getByRole("link", { name: "Pesanan saya" }).waitFor({ state: "visible" });
}

await waitForServer();
const browser = await chromium.launch({ headless: true });
try {
  const customer = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Asia/Jakarta" });
  const page = await customer.newPage();
  page.setDefaultTimeout(45_000);

  await page.goto(url("/"));
  await page.getByRole("complementary", { name: "Informasi demo" }).waitFor({ state: "visible" });
  await page.goto(url("/alat"));
  await heading(page, "Katalog alat");
  await noOverflow(page);
  assert.equal((await page.request.get(url("/api/v1/admin/dashboard"))).status(), 401);
  await page.goto(url("/admin"));
  assert.equal(new URL(page.url()).pathname, "/masuk");

  await register(page, "owner");
  await page.goto(url("/admin"));
  await heading(page, "Akses ditolak");
  assert.equal((await page.request.get(url("/api/v1/admin/dashboard"))).status(), 403);

  await page.goto(url("/alat/lampu-tenda"));
  await heading(page, "Lampu Tenda");
  await page.getByLabel("Ambil", { exact: true }).fill(start);
  await page.getByLabel("Kembali", { exact: true }).fill(end);
  await page.getByRole("button", { name: "Tambah ke Keranjang", exact: true }).click();
  await page.goto(url("/keranjang"));
  await heading(page, "Keranjang");
  await page.getByRole("link", { name: "Lanjut ke Checkout" }).click();
  await heading(page, "Checkout");
  await noOverflow(page);
  await page.getByRole("button", { name: "Buat Pesanan", exact: true }).click();
  await page.waitForURL(/\/pesanan\/HK-/);
  const code = new URL(page.url()).pathname.split("/").pop();
  const order = await page.request.get(url(`/api/v1/orders/${code}`));
  assert.equal(order.status(), 200);
  assert.equal((await order.json()).data.paymentMethod, "BAYAR_DI_TOKO");
  console.log("PASS: customer registration, authorization, mobile catalog, booking and checkout");

  const other = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const otherPage = await other.newPage();
  otherPage.setDefaultTimeout(45_000);
  await register(otherPage, "other");
  assert.equal((await otherPage.request.get(url(`/api/v1/orders/${code}`))).status(), 404);
  console.log("PASS: other customer's order rejected");

  const admin = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Asia/Jakarta" });
  const adminPage = await admin.newPage();
  adminPage.setDefaultTimeout(45_000);
  assert(process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD, "Seed admin required");
  await adminPage.goto(url("/masuk?next=%2Fadmin"));
  await adminPage.locator("#email").fill(process.env.SEED_ADMIN_EMAIL);
  await adminPage.locator("#password").fill(process.env.SEED_ADMIN_PASSWORD);
  await adminPage.getByRole("button", { name: "Masuk", exact: true }).click();
  await heading(adminPage, "Dashboard");
  await adminPage.getByRole("heading", { name: "Nilai pemesanan" }).waitFor();
  await adminPage.getByRole("heading", { name: "Penerimaan tercatat" }).waitFor();
  await noOverflow(adminPage);
  const report = await adminPage.request.get(url("/api/v1/admin/dashboard"));
  assert.equal(report.status(), 200);
  const { data } = await report.json();
  assert(data.bookings.unpaidCount >= 1);
  assert(data.bookings.unpaidRentalValue > 0);
  assert.equal(data.recordedCash.totalReceived, 0);
  await adminPage.setViewportSize({ width: 390, height: 844 });
  await noOverflow(adminPage);
  console.log("PASS: admin dashboard role, KPI and mobile layout");
} finally {
  await browser.close();
}

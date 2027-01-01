/*
 * Smoke test browser untuk mintools-web.
 *
 * Pemakaian normal:
 *   1) npm run build && npm run start -- -p 4310   (terminal A)
 *   2) npm run smoke                                (terminal B)
 *
 * Variabel lingkungan:
 *   SMOKE_BASE_URL   default http://127.0.0.1:4310
 *   SMOKE_OUT_DIR    default test-output
 *   SMOKE_BROWSER_CHANNEL  default msedge (dipakai saat meluncurkan browser sendiri)
 *   SMOKE_CDP_URL    opsional; bila diisi, connectOverCDP ke Edge/Chrome yang sudah
 *                    berjalan (mis. di sandbox yang memblokir spawn browser dari Node).
 *
 * Skrip ini tidak bagian dari `npm test` (unit test) dan tidak dijalankan di build.
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE_URL = (process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:4310').replace(/\/+$/, '');
const OUT_DIR = path.resolve(process.env.SMOKE_OUT_DIR ?? 'test-output');
const CDP_URL = process.env.SMOKE_CDP_URL;
const DRAFT_KEY = 'fakturin.invoice.draft.v2';
const LEGACY_KEY = 'fakturin.invoice.v1';
const QUOTATION_DRAFT_KEY = 'mintools.penawaran.draft.v1';
const KWITANSI_DRAFT_KEY = 'mintools.kwitansi.draft.v1';
const CV_DRAFT_KEY = 'mintools.cv.draft.v1';
mkdirSync(OUT_DIR, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitFor(check, label, timeout = 8000) {
  const started = Date.now();
  let lastError;
  while (Date.now() - started < timeout) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw new Error(`Timeout menunggu: ${label}${lastError ? ` (${lastError.message.split('\n')[0]})` : ''}`);
}

let passed = 0;
async function step(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ok ${String(passed).padStart(2, '0')} - ${name}`);
}

const browser = CDP_URL
  ? await chromium.connectOverCDP(CDP_URL)
  : await chromium.launch({
      channel: process.env.SMOKE_BROWSER_CHANNEL ?? 'msedge',
      headless: true,
    });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  locale: 'id-ID',
});
const page = await context.newPage();
const consoleErrors = [];
const pageErrors = [];
const requestUrls = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('request', (request) => requestUrls.push(request.url()));

const textOf = async (locator) => (await locator.innerText()).trim();
// Beberapa teks museum-zine memakai text-transform: uppercase; innerText
// mengembalikan hasil transformasi CSS, jadi bandingkan secara case-insensitive.
const normalizeText = (value) => value.replace(/\s+/g, ' ').trim().toUpperCase();
const waitText = (locator, expected, label) =>
  waitFor(async () => normalizeText(await locator.innerText()) === normalizeText(expected), label);
const waitValue = (locator, expected, label) =>
  waitFor(async () => (await locator.inputValue()) === expected, label);
const readDraft = () =>
  page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, DRAFT_KEY);
const waitDraft = (predicate, label) =>
  waitFor(async () => {
    const draft = await readDraft();
    return draft && predicate(draft) ? draft : null;
  }, label);
const waitSaved = () =>
  waitFor(
    async () => (await page.locator('.save-state').getAttribute('data-state')) === 'saved',
    'status simpan kembali "saved"',
  );
const readQuotationDraft = () =>
  page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, QUOTATION_DRAFT_KEY);
const waitQuotationDraft = (predicate, label) =>
  waitFor(async () => {
    const draft = await readQuotationDraft();
    return draft && predicate(draft) ? draft : null;
  }, label);
const readKwitansiDraft = () =>
  page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, KWITANSI_DRAFT_KEY);
const waitKwitansiDraft = (predicate, label) =>
  waitFor(async () => {
    const draft = await readKwitansiDraft();
    return draft && predicate(draft) ? draft : null;
  }, label);
const readCvDraft = () =>
  page.evaluate((key) => {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }, CV_DRAFT_KEY);
const waitCvDraft = (predicate, label) =>
  waitFor(async () => {
    const draft = await readCvDraft();
    return draft && predicate(draft) ? draft : null;
  }, label);
async function assertNoHorizontalOverflow(label) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    scrollWidth <= innerWidth + 1,
    `${label}: lebar dokumen ${scrollWidth}px melebihi viewport ${innerWidth}px`,
  );
}
async function screenshot(name, options = {}) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(OUT_DIR, name), ...options });
}

const total = page.locator('.doc__grand-total span').last();
const previewRows = page.locator('.doc__table tbody tr');
const itemBlocks = page.locator('#items-list .item-block');

try {
  console.log(`Smoke test ${BASE_URL} (${CDP_URL ? `CDP ${CDP_URL}` : 'launch browser'})`);

  /* ------------------------------ landing / ------------------------------ */
  await step('landing: judul, hero, CTA, dan 4 kartu alat live dalam 2 kategori ter-render', async () => {
    const response = await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.match(await page.title(), /mintools/);
    assert.match(await textOf(page.locator('h1')), /alat rapi\./i);
    await waitText(page.locator('.hero__big'), 'Alat rapi.', 'hero big');
    assert.equal(await page.locator('.tool-card').count(), 4);
    assert.equal(await page.locator('.tool-card--live').count(), 4);
    assert.equal(await page.locator('.tool-card--soon').count(), 0);
    assert.match(await textOf(page.locator('.tool-card--live').first()), /Fakturin Invoice/i);
    assert.match(await textOf(page.locator('.tool-card--live').last()), /CV/i);
    // Dua grup kategori berurutan dari registry: dokumen-administrasi (3) lalu karier (1, CV).
    assert.equal(await page.locator('.tool-category').count(), 2);
    assert.match(await textOf(page.locator('.tool-category__title').nth(0)), /Dokumen & administrasi/i);
    assert.equal(normalizeText(await textOf(page.locator('.tool-category__title').nth(1))), 'KARIER');
    assert.equal(await page.locator('.tool-category').nth(0).locator('.tool-card').count(), 3);
    assert.equal(await page.locator('.tool-category').nth(1).locator('.tool-card').count(), 1);
    assert.equal(
      await page.locator('.tool-card--live a.btn', { hasText: 'Surat Penawaran' }).getAttribute('href'),
      '/penawaran',
    );
    assert.equal(
      await page.locator('.tool-card--live a.btn', { hasText: 'Kwitansi' }).getAttribute('href'),
      '/kwitansi',
    );
    assert.equal(
      await page.locator('.tool-card--live a.btn', { hasText: 'Buka CV' }).getAttribute('href'),
      '/cv',
    );
    assert.match(await textOf(page.locator('.tool-card--live a.btn', { hasText: 'Buka CV' })), /Buka CV/i);
    assert.equal(await page.locator('.tool-card__status--soon').count(), 0);
    const cta = page.locator('a.btn', { hasText: 'Buka Fakturin Invoice' }).first();
    assert.equal(await cta.getAttribute('href'), '/invoice');
    assert.equal(await page.locator('.site-nav a.nav-link').count(), 4);
    await screenshot('01-home-desktop.png', { fullPage: true });
  });

  await step('landing: responsif mobile tanpa overflow horizontal + screenshot', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('landing mobile');
    assert.equal(await page.locator('.site-nav').evaluate((el) => getComputedStyle(el).display), 'none');
    assert.ok(await page.locator('.tool-card').first().isVisible());
    await screenshot('02-home-mobile.png', { fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
  });

  /* ------------------------------ /invoice ------------------------------ */
  await step('navigasi client-side CTA landing → /invoice', async () => {
    await page.locator('a.btn', { hasText: 'Buka Fakturin Invoice' }).first().click();
    await page.waitForURL('**/invoice');
    await page.waitForSelector('#invoice-form');
  });

  await step('kunjungan pertama: contoh tampil, total Rp 3.552.000, belum ada draf tersimpan', async () => {
    assert.ok(await page.locator('.sample-banner').isVisible());
    await waitText(total, 'Rp 3.552.000', 'total contoh');
    assert.equal(await page.locator('.item-block').count(), 2);
    assert.equal(await page.locator('#from-name').inputValue(), 'Raka Pratama');
    assert.match(await page.locator('#invoice-number').inputValue(), /^INV-\d{4}-0001$/);
    assert.equal(await readDraft(), null);
    await screenshot('03-invoice-desktop.png', { fullPage: true });
  });

  await step('mengedit data usaha → pratinjau live, banner contoh hilang, auto-save localStorage v2', async () => {
    await page.locator('#from-name').fill('Studio Uji');
    await waitText(page.locator('.doc__sender-name'), 'Studio Uji', 'nama penerbit di pratinjau');
    const draft = await waitDraft(
      (value) => value.from?.name === 'Studio Uji' && value.sampleMode === false,
      'draf v2 berisi perubahan',
    );
    assert.equal(draft.version, 1);
    await waitSaved();
    assert.equal(await page.locator('.sample-banner').count(), 0);
  });

  await step('qty desimal koma (1,5) dihitung benar, lalu kembali ke 2', async () => {
    const qty = itemBlocks.first().locator('input[inputmode="decimal"]');
    const rowTotal = itemBlocks.first().locator('.item-block__foot strong');
    await qty.fill('1,5');
    await waitText(rowTotal, 'Rp 3.750.000', 'total baris qty 1,5');
    await waitText(total, 'Rp 4.939.500', 'total dengan qty desimal');
    assert.equal(await previewRows.first().locator('td').nth(1).innerText(), '1,5');
    await qty.fill('2');
    await waitText(rowTotal, 'Rp 5.000.000', 'total baris qty 2');
    await waitText(total, 'Rp 6.327.000', 'total qty 2');
  });

  await step('chip preset pajak mengubah tarif; input dijepit 100%', async () => {
    const withoutTax = page.getByRole('button', { name: 'Tanpa pajak', exact: true });
    const withTax = page.getByRole('button', { name: 'PPN 11%', exact: true });
    await withoutTax.click();
    await waitText(total, 'Rp 5.700.000', 'total tanpa pajak');
    assert.equal(await withoutTax.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.doc__summary').getByText(/PPN 11%/).count(), 0);

    await withTax.click();
    await waitText(total, 'Rp 6.327.000', 'total dengan PPN 11%');
    assert.equal(await withTax.getAttribute('aria-pressed'), 'true');
    assert.equal(await withTax.getAttribute('aria-pressed'), 'true');

    const taxRate = page.locator('#tax-rate');
    await taxRate.fill('150');
    await waitValue(taxRate, '100', 'tarif dijepit 100');
    await waitText(
      page.locator('.doc__summary .doc__sum-row').filter({ hasText: 'PPN 100%' }),
      'PPN 100%\nRp 5.700.000',
      'baris pajak 100%',
    );
    await withTax.click();
    await waitValue(taxRate, '11', 'tarif kembali 11');
    await waitText(total, 'Rp 6.327.000', 'total kembali PPN 11%');
  });

  await step('diskon Rp 100.000 dikurangkan sebelum pajak', async () => {
    const discount = page.locator('#discount');
    await discount.fill('100000');
    await waitText(total, 'Rp 6.216.000', 'total setelah diskon');
    await waitText(
      page.locator('.doc__summary .doc__sum-row').filter({ hasText: 'Diskon' }),
      'Diskon\n− Rp 100.000',
      'baris diskon di pratinjau',
    );
    await discount.fill('0');
    await waitText(total, 'Rp 6.327.000', 'total tanpa diskon');
  });

  await step('nomor invoice kosong diisi ulang saat blur; nomor kustom tampil di pratinjau', async () => {
    const number = page.locator('#invoice-number');
    await number.fill('');
    await number.blur();
    await waitFor(async () => /^INV-\d{4}-0001$/.test(await number.inputValue()), 'nomor otomatis');
    const fallback = await number.inputValue();
    await waitText(page.locator('.doc__number'), fallback, 'nomor fallback di pratinjau');
    await number.fill('INV-UJI-0042');
    await waitText(page.locator('.doc__number'), 'INV-UJI-0042', 'nomor kustom di pratinjau');
  });

  await step('tanggal terbit menggeser jatuh tempo +14 hari; manual tidak digeser lagi', async () => {
    await page.locator('#issue-date').fill('2027-02-10');
    await waitValue(page.locator('#due-date'), '2027-02-24', 'jatuh tempo ikut bergeser');
    await page.locator('#due-date').fill('2027-03-01');
    await page.locator('#issue-date').fill('2027-02-12');
    await waitValue(page.locator('#issue-date'), '2027-02-12', 'tanggal terbit baru');
    assert.equal(await page.locator('#due-date').inputValue(), '2027-03-01');
    const dates = await textOf(page.locator('.doc__dates'));
    assert.match(dates, /12 Februari 2027/);
    assert.match(dates, /1 Maret 2027/);
  });

  await step('tambah item (fokus otomatis) dan total diperbarui', async () => {
    await page.getByRole('button', { name: 'Tambah item' }).click();
    await waitFor(async () => (await itemBlocks.count()) === 3, 'tiga item');
    await waitFor(
      async () =>
        /^item-desc-/.test(
          await page.evaluate(() => document.activeElement?.id ?? ''),
        ),
      'fokus pindah ke deskripsi item baru',
    );
    const third = itemBlocks.nth(2);
    await third.locator('input[type="text"]').first().fill('Desain logo');
    await third.locator('input[inputmode="numeric"]').fill('750000');
    await waitText(third.locator('.item-block__foot strong'), 'Rp 750.000', 'total baris item baru');
    await waitText(total, 'Rp 7.159.500', 'total tiga item');
    assert.equal(await previewRows.count(), 3);
    assert.match(await textOf(previewRows.last()), /Desain logo/);
  });

  await step('hapus item: fokus pindah ke tetangga, total kembali', async () => {
    const neighborId = await itemBlocks.nth(1).locator('input[type="text"]').first().getAttribute('id');
    await page.getByRole('button', { name: 'Hapus item 3', exact: true }).click();
    await waitFor(async () => (await itemBlocks.count()) === 2, 'dua item tersisa');
    await waitFor(
      async () => (await page.evaluate(() => document.activeElement?.id ?? '')) === neighborId,
      'fokus ke deskripsi item tetangga',
    );
    await waitText(total, 'Rp 6.327.000', 'total setelah hapus');
    assert.equal(await previewRows.count(), 2);
  });

  await step('tombol Unduh PDF memanggil window.print dengan judul berkas benar', async () => {
    await page.evaluate(() => {
      window.__originalTitle = document.title;
      window.__printedTitle = null;
      window.print = () => {
        window.__printedTitle = document.title;
      };
    });
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Unduh PDF' }).click();
    const printed = await waitFor(
      async () => page.evaluate(() => window.__printedTitle),
      'window.print terpanggil',
    );
    assert.equal(printed, 'INV-UJI-0042 - PT Nusantara Kopi');
    await page.evaluate(() => {
      document.title = window.__originalTitle;
    });
  });

  await step('semua perubahan tersimpan di localStorage v2', async () => {
    await waitSaved();
    const draft = await waitDraft(
      (value) =>
        value.invoice?.number === 'INV-UJI-0042' &&
        value.invoice?.issueDate === '2027-02-12' &&
        value.invoice?.dueDate === '2027-03-01' &&
        value.from?.name === 'Studio Uji' &&
        value.items?.length === 2 &&
        value.items[0]?.qty === 2 &&
        value.items[0]?.unitPrice === 2500000 &&
        value.taxRate === 11 &&
        value.discount === 0,
      'draf final berisi semua perubahan',
    );
    assert.equal(draft.sampleMode, false);
    assert.equal(draft.notes.length > 0, true);
  });

  await step('Mulai baru → nomor naik dari draf yang diedit, form kosong, toast + Urungkan memulihkan', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Mulai baru' }).click();
    await waitFor(async () => (await page.locator('#from-name').inputValue()) === '', 'form kosong');
    await waitValue(page.locator('#invoice-number'), 'INV-UJI-0043', 'nomor invoice naik dari draf yang diedit');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    assert.equal(await itemBlocks.count(), 1);
    const toast = page.locator('.toast');
    await waitFor(async () => (await toast.count()) === 1, 'toast muncul');
    assert.match(await textOf(toast), /Invoice baru dibuat\. Nomor invoice sudah dinaikkan\./);
    await toast.getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#invoice-number'), 'INV-UJI-0042', 'nomor lama dipulihkan');
    assert.equal(await page.locator('#from-name').inputValue(), 'Studio Uji');
    assert.equal(await itemBlocks.count(), 2);
    await waitFor(async () => /Kembali ke invoice sebelumnya\./.test(await textOf(toast)), 'toast undo');
    await waitFor(async () => (await toast.count()) === 0, 'toast menghilang', 9000);
  });

  await step('Muat contoh memulihkan data contoh; Mulai dari kosong mengosongkan & bisa di-undo', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Muat contoh' }).click();
    await waitValue(page.locator('#from-name'), 'Raka Pratama', 'nama contoh');
    await waitText(total, 'Rp 3.552.000', 'total contoh');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await page.getByRole('button', { name: 'Mulai dari kosong' }).click();
    await waitFor(async () => (await page.locator('#from-name').inputValue()) === '', 'kosong dari banner');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await page.locator('.toast').getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#from-name'), 'Raka Pratama', 'contoh dipulihkan via undo');
    await waitFor(async () => (await page.locator('.toast').count()) === 0, 'toast hilang', 9000);
  });

  await step('reload mempertahankan draf dari localStorage v2', async () => {
    await page.locator('#from-name').fill('Studio Persisten');
    await waitDraft((value) => value.from?.name === 'Studio Persisten', 'draf persisten tersimpan');
    await waitSaved();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#invoice-form');
    await waitValue(page.locator('#from-name'), 'Studio Persisten', 'nama bertahan setelah reload');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(total, 'Rp 3.552.000', 'total bertahan setelah reload');
  });

  await step('migrasi otomatis dari kunci lama fakturin.invoice.v1 → v2', async () => {
    await page.evaluate(
      ({ legacyKey, draftKey }) => {
        window.localStorage.removeItem(draftKey);
        window.localStorage.setItem(
          legacyKey,
          JSON.stringify({
            invoice: { number: 'INV-2025-0042', issueDate: '2025-12-29', dueDate: '2026-01-12' },
            from: { name: 'Studio Lama' },
            to: { name: 'Klien Lama' },
            items: [{ description: 'Jasa lama', qty: 1, unitPrice: 100000 }],
            taxRate: 11,
          }),
        );
      },
      { legacyKey: LEGACY_KEY, draftKey: DRAFT_KEY },
    );
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#invoice-form');
    await waitValue(page.locator('#from-name'), 'Studio Lama', 'draf v1 terbaca');
    await waitValue(page.locator('#invoice-number'), 'INV-2025-0042', 'nomor dari v1');
    await waitText(total, 'Rp 111.000', 'total dari v1');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await page.locator('#from-name').fill('Studio Baru');
    await waitDraft((value) => value.from?.name === 'Studio Baru', 'v1 ditulis ulang ke v2');
    assert.equal(
      await page.evaluate((key) => window.localStorage.getItem(key) !== null, LEGACY_KEY),
      true,
    );
    await waitSaved();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#invoice-form');
    await waitValue(page.locator('#from-name'), 'Studio Baru', 'v2 dipakai setelah migrasi');
  });

  await step('cetak: media print hanya menampilkan dokumen; PDF A4 terbentuk', async () => {
    await page.emulateMedia({ media: 'print' });
    const displays = await page.evaluate(() => {
      const read = (selector) => {
        const el = document.querySelector(selector);
        return el ? getComputedStyle(el).display : null;
      };
      return {
        header: read('.site-header'),
        ticker: read('.ticker'),
        footer: read('.site-footer'),
        form: read('.form-col'),
        intro: read('.tool-intro'),
        mobileActions: read('.mobile-actions'),
        preview: read('.preview-col'),
        doc: read('.doc'),
      };
    });
    assert.equal(displays.header, 'none');
    assert.equal(displays.ticker, 'none');
    assert.equal(displays.footer, 'none');
    assert.equal(displays.form, 'none');
    assert.equal(displays.intro, 'none');
    assert.equal(displays.mobileActions, 'none');
    assert.equal(displays.preview, 'block');
    assert.equal(displays.doc, 'block');
    await page.screenshot({ path: path.join(OUT_DIR, '05-invoice-print-preview.png'), fullPage: true });
    const pdfPath = path.join(OUT_DIR, 'invoice-print.pdf');
    await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true });
    assert.ok(existsSync(pdfPath) && statSync(pdfPath).size > 5000, 'PDF A4 harus terbentuk');
    await page.emulateMedia({ media: 'screen' });
  });

  await step('invoice mobile: tanpa overflow, bottom bar tampil, tautan pratinjau bekerja', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('invoice mobile');
    const mobileActions = page.locator('.mobile-actions');
    assert.equal(await mobileActions.evaluate((el) => getComputedStyle(el).display), 'flex');
    assert.ok(await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).isVisible());
    await screenshot('04-invoice-mobile.png', { fullPage: true });
    await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).click();
    await waitFor(async () => (await page.evaluate(() => window.location.hash)) === '#invoice-preview', 'hash pratinjau');
  });

  /* ------------------------------ /penawaran ------------------------------ */
  await step('penawaran: kunjungan pertama contoh tampil, total Rp 3.552.000, belum ada draf', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto(`${BASE_URL}/penawaran`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.match(await page.title(), /Surat Penawaran/);
    await page.waitForSelector('#quotation-form');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 3.552.000', 'total contoh penawaran');
    assert.equal(await page.locator('#items-list .item-block').count(), 2);
    assert.match(await page.locator('#quotation-number').inputValue(), /^SP-\d{4}-0001$/);
    assert.equal(await page.locator('#from-name').inputValue(), 'Raka Pratama');
    assert.equal(await page.locator('#to-name').inputValue(), 'PT Nusantara Kopi');
    await waitText(page.locator('.doc__title'), 'Surat Penawaran', 'judul dokumen penawaran');
    assert.equal(await readQuotationDraft(), null);
    await screenshot('08-penawaran-desktop.png', { fullPage: true });
  });

  await step('penawaran: edit data & qty koma → pratinjau live + auto-save kunci draf', async () => {
    await page.locator('#from-name').fill('Studio Uji');
    await waitText(page.locator('.doc__sender-name'), 'Studio Uji', 'nama usaha di pratinjau penawaran');
    const firstBlock = page.locator('#items-list .item-block').first();
    await firstBlock.locator('input[inputmode="decimal"]').fill('1,5');
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.939.500', 'total dengan qty 1,5');
    const draft = await waitQuotationDraft(
      (value) => value.from?.name === 'Studio Uji' && value.items?.[0]?.qty === 1.5 && value.sampleMode === false,
      'draf penawaran tersimpan',
    );
    assert.equal(draft.version, 1);
    await waitSaved();
    await screenshot('09-penawaran-terisi-desktop.png', { fullPage: true });
  });

  await step('penawaran: tanggal terbit menggeser berlaku sampai +14 hari; manual tidak digeser', async () => {
    await page.locator('#issue-date').fill('2027-02-10');
    await waitValue(page.locator('#valid-until'), '2027-02-24', 'berlaku sampai ikut bergeser');
    await page.locator('#valid-until').fill('2027-03-01');
    await page.locator('#issue-date').fill('2027-02-12');
    await waitValue(page.locator('#issue-date'), '2027-02-12', 'tanggal terbit baru');
    assert.equal(await page.locator('#valid-until').inputValue(), '2027-03-01');
    const dates = await textOf(page.locator('.doc__dates'));
    assert.match(dates, /12 Februari 2027/);
    assert.match(dates, /1 Maret 2027/);
  });

  await step('penawaran: preset pajak, diskon, dan nomor kustom memperbarui total/pratinjau', async () => {
    const withoutTax = page.getByRole('button', { name: 'Tanpa pajak', exact: true });
    const withTax = page.getByRole('button', { name: 'PPN 11%', exact: true });
    assert.equal(await withTax.getAttribute('aria-pressed'), 'true');
    await withoutTax.click();
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.450.000', 'total tanpa pajak');
    await withTax.click();
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.939.500', 'total PPN 11%');
    await page.locator('#discount').fill('100000');
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.828.500', 'total setelah diskon');
    await page.locator('#discount').fill('0');
    const number = page.locator('#quotation-number');
    await number.fill('SP-UJI-0042');
    await waitText(page.locator('.doc__number'), 'SP-UJI-0042', 'nomor kustom di pratinjau penawaran');
  });

  await step('penawaran: tambah item (fokus otomatis) lalu hapus; total kembali', async () => {
    const itemBlocks = page.locator('#items-list .item-block');
    await page.getByRole('button', { name: 'Tambah item' }).click();
    await waitFor(async () => (await itemBlocks.count()) === 3, 'tiga item penawaran');
    await waitFor(
      async () => /^item-desc-/.test(await page.evaluate(() => document.activeElement?.id ?? '')),
      'fokus pindah ke deskripsi item penawaran baru',
    );
    const third = itemBlocks.nth(2);
    await third.locator('input[type="text"]').first().fill('Desain logo');
    await third.locator('input[inputmode="numeric"]').fill('750000');
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 5.772.000', 'total tiga item penawaran');
    await page.getByRole('button', { name: 'Hapus item 3', exact: true }).click();
    await waitFor(async () => (await itemBlocks.count()) === 2, 'dua item penawaran tersisa');
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.939.500', 'total setelah hapus item');
  });

  await step('penawaran: Unduh PDF memanggil window.print dengan judul berkas benar', async () => {
    await page.evaluate(() => {
      window.__originalTitle = document.title;
      window.__printedTitle = null;
      window.print = () => {
        window.__printedTitle = document.title;
      };
    });
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Unduh PDF' }).click();
    const printed = await waitFor(
      async () => page.evaluate(() => window.__printedTitle),
      'window.print penawaran terpanggil',
    );
    assert.equal(printed, 'SP-UJI-0042 - PT Nusantara Kopi');
    await page.evaluate(() => {
      document.title = window.__originalTitle;
    });
  });

  await step('penawaran: Mulai baru menaikkan nomor dari draf yang diedit, toast + Urungkan memulihkan', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Mulai baru' }).click();
    await waitFor(async () => (await page.locator('#from-name').inputValue()) === '', 'form penawaran kosong');
    await waitValue(page.locator('#quotation-number'), 'SP-UJI-0043', 'nomor penawaran naik dari draf yang diedit');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    assert.equal(await page.locator('#items-list .item-block').count(), 1);
    assert.equal(await page.locator('#tax-rate').inputValue(), '11');
    const toast = page.locator('.toast');
    await waitFor(async () => (await toast.count()) === 1, 'toast penawaran muncul');
    assert.match(await textOf(toast), /Penawaran baru dibuat\. Nomor penawaran sudah dinaikkan\./);
    await toast.getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#quotation-number'), 'SP-UJI-0042', 'nomor penawaran lama dipulihkan');
    assert.equal(await page.locator('#from-name').inputValue(), 'Studio Uji');
    await waitFor(async () => /Kembali ke penawaran sebelumnya\./.test(await textOf(toast)), 'toast undo penawaran');
    await waitFor(async () => (await toast.count()) === 0, 'toast penawaran menghilang', 9000);
  });

  await step('penawaran: Muat contoh memulihkan data contoh & bisa di-undo', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Muat contoh' }).click();
    await waitValue(page.locator('#from-name'), 'Raka Pratama', 'nama contoh penawaran');
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 3.552.000', 'total contoh penawaran');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await page.locator('.toast').getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#from-name'), 'Studio Uji', 'data sebelumnya dipulihkan via undo');
    await waitFor(async () => (await page.locator('.toast').count()) === 0, 'toast penawaran hilang', 9000);
  });

  await step('penawaran: reload mempertahankan draf dari localStorage', async () => {
    await page.locator('#from-name').fill('Studio Persisten');
    await waitQuotationDraft((value) => value.from?.name === 'Studio Persisten', 'draf penawaran persisten tersimpan');
    await waitSaved();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#quotation-form');
    await waitValue(page.locator('#from-name'), 'Studio Persisten', 'nama bertahan setelah reload');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(page.locator('.doc__grand-total span').last(), 'Rp 4.939.500', 'total bertahan setelah reload');
  });

  await step('penawaran cetak: media print hanya menampilkan dokumen penawaran', async () => {
    await page.emulateMedia({ media: 'print' });
    const displays = await page.evaluate(() => {
      const read = (selector) => {
        const el = document.querySelector(selector);
        return el ? getComputedStyle(el).display : null;
      };
      return {
        header: read('.site-header'),
        ticker: read('.ticker'),
        footer: read('.site-footer'),
        form: read('.form-col'),
        intro: read('.tool-intro'),
        mobileActions: read('.mobile-actions'),
        preview: read('.preview-col'),
        doc: read('#quotation-preview'),
      };
    });
    assert.equal(displays.header, 'none');
    assert.equal(displays.ticker, 'none');
    assert.equal(displays.footer, 'none');
    assert.equal(displays.form, 'none');
    assert.equal(displays.intro, 'none');
    assert.equal(displays.mobileActions, 'none');
    assert.equal(displays.preview, 'block');
    assert.equal(displays.doc, 'block');
    await screenshot('10-penawaran-print-preview.png', { fullPage: true });
    await page.emulateMedia({ media: 'screen' });
  });

  await step('penawaran mobile: tanpa overflow, bottom bar tampil, tautan pratinjau bekerja', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('penawaran mobile');
    const mobileActions = page.locator('.mobile-actions');
    assert.equal(await mobileActions.evaluate((el) => getComputedStyle(el).display), 'flex');
    assert.ok(await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).isVisible());
    await screenshot('11-penawaran-mobile.png', { fullPage: true });
    await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).click();
    await waitFor(
      async () => (await page.evaluate(() => window.location.hash)) === '#quotation-preview',
      'hash pratinjau penawaran',
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  });

  /* ------------------------------ /kwitansi ------------------------------ */
  await step('kwitansi: kunjungan pertama contoh tampil, terbilang benar, belum ada draf', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto(`${BASE_URL}/kwitansi`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.match(await page.title(), /Kwitansi/);
    await page.waitForSelector('#kwitansi-form');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await waitText(page.locator('.doc__title'), 'Kwitansi', 'judul dokumen kwitansi');
    assert.match(await page.locator('#kwitansi-number').inputValue(), /^KW-\d{4}-0001$/);
    assert.equal(await page.locator('#payer-name').inputValue(), 'PT Nusantara Kopi');
    assert.equal(await page.locator('#amount').inputValue(), '2500000');
    await waitText(page.locator('.kw__amount-value'), 'Rp 2.500.000', 'jumlah contoh kwitansi');
    await waitText(page.locator('.kw__words'), 'Dua juta lima ratus ribu rupiah', 'terbilang contoh kwitansi');
    assert.ok(await page.locator('.kw__stamp').isVisible());
    assert.equal(await readKwitansiDraft(), null);
    await screenshot('12-kwitansi-desktop.png', { fullPage: true });
  });

  await step('kwitansi: edit pembayar & jumlah → pratinjau live, terbilang ikut berubah, auto-save', async () => {
    await page.locator('#payer-name').fill('PT Uji Sejahtera');
    await waitText(page.locator('.kw__payer'), 'PT Uji Sejahtera', 'pembayar di pratinjau kwitansi');
    await page.locator('#amount').fill('1250000');
    await waitText(page.locator('.kw__amount-value'), 'Rp 1.250.000', 'jumlah kwitansi berubah');
    await waitText(page.locator('.kw__words'), 'Satu juta dua ratus lima puluh ribu rupiah', 'terbilang ikut berubah');
    const draft = await waitKwitansiDraft(
      (value) =>
        value.payerName === 'PT Uji Sejahtera' &&
        value.amount === 1250000 &&
        value.sampleMode === false,
      'draf kwitansi tersimpan',
    );
    assert.equal(draft.version, 1);
    await waitSaved();
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await screenshot('13-kwitansi-terisi-desktop.png', { fullPage: true });
  });

  await step('kwitansi: metode QRIS, detail, referensi, tujuan, penerima, tempat, tanggal & catatan tampil di pratinjau', async () => {
    const qris = page.getByRole('button', { name: 'QRIS', exact: true });
    await qris.click();
    await waitFor(async () => (await qris.getAttribute('aria-pressed')) === 'true', 'QRIS terpilih');
    await page.locator('#payment-detail').fill('QRIS BCA · Ref 8891');
    await page.locator('#reference').fill('INV-2027-0007');
    await page.locator('#purpose').fill('Pelunasan jasa pembuatan landing page');
    await page.locator('#recipient-name').fill('Raka Pratama');
    await page.locator('#recipient-title').fill('Pemilik Studio Raka');
    await page.locator('#place').fill('Bandung');
    await page.locator('#notes').fill('Terima kasih atas pembayaran.');
    await page.locator('#received-date').fill('2027-02-10');
    await waitText(page.locator('.kw__purpose'), 'Pelunasan jasa pembuatan landing page', 'tujuan pembayaran kwitansi');
    await waitText(page.locator('.kw__pay dd').nth(0), 'QRIS', 'metode QRIS di pratinjau kwitansi');
    await waitText(page.locator('.kw__pay dd').nth(1), 'QRIS BCA · Ref 8891', 'detail pembayaran di pratinjau kwitansi');
    await waitText(page.locator('.kw__pay dd').nth(2), 'INV-2027-0007', 'referensi invoice di pratinjau kwitansi');
    await waitText(page.locator('.doc__dates dd'), '10 Februari 2027', 'tanggal terima di pratinjau kwitansi');
    await waitText(page.locator('.kw__sign-place'), 'Bandung, 10 Februari 2027', 'tempat & tanggal tanda tangan kwitansi');
    await waitText(page.locator('.kw__sign-name'), 'Raka Pratama', 'nama penerima kwitansi');
    await waitText(page.locator('.kw__sign-title'), 'Pemilik Studio Raka', 'jabatan penerima kwitansi');
    await waitText(page.locator('.kw__notes p'), 'Terima kasih atas pembayaran.', 'catatan kwitansi');
  });

  await step('kwitansi: nomor kosong diisi ulang saat blur; nomor kustom tampil di pratinjau', async () => {
    const number = page.locator('#kwitansi-number');
    await number.fill('');
    await number.blur();
    await waitFor(async () => /^KW-\d{4}-0001$/.test(await number.inputValue()), 'nomor kwitansi otomatis');
    const fallback = await number.inputValue();
    await waitText(page.locator('.doc__number'), fallback, 'nomor fallback di pratinjau kwitansi');
    await number.fill('KW-UJI-0042');
    await waitText(page.locator('.doc__number'), 'KW-UJI-0042', 'nomor kustom di pratinjau kwitansi');
  });

  await step('kwitansi: Unduh PDF memanggil window.print dengan judul berkas benar', async () => {
    await page.evaluate(() => {
      window.__originalTitle = document.title;
      window.__printedTitle = null;
      window.print = () => {
        window.__printedTitle = document.title;
      };
    });
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Unduh PDF' }).click();
    const printed = await waitFor(
      async () => page.evaluate(() => window.__printedTitle),
      'window.print kwitansi terpanggil',
    );
    assert.equal(printed, 'KW-UJI-0042 - PT Uji Sejahtera');
    await page.evaluate(() => {
      document.title = window.__originalTitle;
    });
  });

  await step('kwitansi: Mulai baru menaikkan nomor dari draf yang diedit, toast + Urungkan memulihkan', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Mulai baru' }).click();
    await waitFor(async () => (await page.locator('#payer-name').inputValue()) === '', 'form kwitansi kosong');
    await waitValue(page.locator('#kwitansi-number'), 'KW-UJI-0043', 'nomor kwitansi naik dari draf yang diedit');
    assert.equal(await page.locator('#amount').inputValue(), '0');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(page.locator('.kw__amount-value'), 'Rp 0', 'jumlah kembali nol');
    await waitText(page.locator('.kw__words'), 'Nol rupiah', 'terbilang nol aman');
    const toast = page.locator('.toast');
    await waitFor(async () => (await toast.count()) === 1, 'toast kwitansi muncul');
    assert.match(await textOf(toast), /Kwitansi baru dibuat\. Nomor kwitansi sudah dinaikkan\./);
    await toast.getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#kwitansi-number'), 'KW-UJI-0042', 'nomor kwitansi lama dipulihkan');
    assert.equal(await page.locator('#payer-name').inputValue(), 'PT Uji Sejahtera');
    await waitFor(async () => /Kembali ke kwitansi sebelumnya\./.test(await textOf(toast)), 'toast undo kwitansi');
    await waitFor(async () => (await toast.count()) === 0, 'toast kwitansi menghilang', 9000);
  });

  await step('kwitansi: Muat contoh memulihkan data contoh & bisa di-undo', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Muat contoh' }).click();
    await waitValue(page.locator('#payer-name'), 'PT Nusantara Kopi', 'nama contoh kwitansi');
    await waitText(page.locator('.kw__amount-value'), 'Rp 2.500.000', 'jumlah contoh kwitansi');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await page.locator('.toast').getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#payer-name'), 'PT Uji Sejahtera', 'data sebelumnya dipulihkan via undo');
    await waitFor(async () => (await page.locator('.toast').count()) === 0, 'toast kwitansi hilang', 9000);
  });

  await step('kwitansi: reload mempertahankan draf dari localStorage', async () => {
    await page.locator('#payer-name').fill('PT Persisten');
    await waitKwitansiDraft((value) => value.payerName === 'PT Persisten', 'draf kwitansi persisten tersimpan');
    await waitSaved();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#kwitansi-form');
    await waitValue(page.locator('#payer-name'), 'PT Persisten', 'nama pembayar bertahan setelah reload');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(page.locator('.kw__amount-value'), 'Rp 1.250.000', 'jumlah kwitansi bertahan setelah reload');
  });

  await step('kwitansi cetak: media print hanya menampilkan dokumen kwitansi', async () => {
    await page.emulateMedia({ media: 'print' });
    const displays = await page.evaluate(() => {
      const read = (selector) => {
        const el = document.querySelector(selector);
        return el ? getComputedStyle(el).display : null;
      };
      return {
        header: read('.site-header'),
        ticker: read('.ticker'),
        footer: read('.site-footer'),
        form: read('.form-col'),
        intro: read('.tool-intro'),
        mobileActions: read('.mobile-actions'),
        preview: read('.preview-col'),
        doc: read('#kwitansi-preview'),
        amountBox: read('.kw__amount-box'),
      };
    });
    assert.equal(displays.header, 'none');
    assert.equal(displays.ticker, 'none');
    assert.equal(displays.footer, 'none');
    assert.equal(displays.form, 'none');
    assert.equal(displays.intro, 'none');
    assert.equal(displays.mobileActions, 'none');
    assert.equal(displays.preview, 'block');
    assert.equal(displays.doc, 'block');
    assert.notEqual(displays.amountBox, 'none');
    await screenshot('14-kwitansi-print-preview.png', { fullPage: true });
    await page.emulateMedia({ media: 'screen' });
  });

  await step('kwitansi mobile: tanpa overflow, bottom bar tampil, tautan pratinjau bekerja', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('kwitansi mobile');
    const mobileActions = page.locator('.mobile-actions');
    assert.equal(await mobileActions.evaluate((el) => getComputedStyle(el).display), 'flex');
    assert.ok(await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).isVisible());
    await screenshot('15-kwitansi-mobile.png', { fullPage: true });
    await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).click();
    await waitFor(
      async () => (await page.evaluate(() => window.location.hash)) === '#kwitansi-preview',
      'hash pratinjau kwitansi',
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  });

  /* ------------------------------ /cv ------------------------------ */
  await step('cv: kunjungan pertama contoh tampil (Raka Pratama), belum ada draf', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto(`${BASE_URL}/cv`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.match(await page.title(), /CV/);
    await page.waitForSelector('#cv-form');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await waitText(page.locator('.cv__name'), 'Raka Pratama', 'nama contoh CV');
    await waitText(page.locator('.cv__headline'), 'Frontend Developer', 'headline contoh CV');
    assert.equal(await page.locator('#cv-full-name').inputValue(), 'Raka Pratama');
    assert.equal(await page.locator('#cv-experiences .cv-entry').count(), 2);
    assert.equal(await page.locator('#cv-educations .cv-entry').count(), 1);
    assert.match(await textOf(page.locator('.cv__entry-period').first()), /Sekarang/);
    assert.match(await textOf(page.locator('.cv__entry-period').nth(1)), /Jul 2021 — Jan 2023/);
    assert.ok(await page.locator('.cv__bullets li').first().isVisible());
    assert.equal(await readCvDraft(), null);
    await screenshot('16-cv-desktop.png', { fullPage: true });
  });

  await step('cv: edit nama & ringkasan → pratinjau live, banner contoh hilang, auto-save kunci draf', async () => {
    await page.locator('#cv-full-name').fill('Raka Uji');
    await waitText(page.locator('.cv__name'), 'Raka Uji', 'nama di pratinjau CV');
    await page.locator('#cv-summary').fill('Ringkasan profil untuk pengujian.');
    await waitText(page.locator('.cv__summary'), 'Ringkasan profil untuk pengujian.', 'ringkasan di pratinjau CV');
    const draft = await waitCvDraft(
      (value) =>
        value.personal?.fullName === 'Raka Uji' &&
        value.personal?.summary === 'Ringkasan profil untuk pengujian.' &&
        value.sampleMode === false,
      'draf CV tersimpan',
    );
    assert.equal(draft.version, 1);
    await waitSaved();
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await screenshot('17-cv-terisi-desktop.png', { fullPage: true });
  });

  await step('cv: pengalaman — tambah, isi, "Masih bekerja" menonaktifkan bulan selesai, hapus', async () => {
    const entries = page.locator('#cv-experiences .cv-entry');
    await page.getByRole('button', { name: 'Tambah pengalaman' }).click();
    await waitFor(async () => (await entries.count()) === 3, 'tiga pengalaman CV');
    const third = entries.nth(2);
    await third.locator('input[type="text"]').nth(0).fill('QA Engineer');
    await third.locator('input[type="text"]').nth(1).fill('PT Uji Sejahtera');
    await third.locator('input[type="month"]').nth(0).fill('2025-01');
    await waitText(
      page.locator('.cv__entry-title').nth(2),
      'QA Engineer',
      'posisi pengalaman baru di pratinjau CV',
    );
    assert.match(await textOf(page.locator('.cv__entry-period').nth(2)), /Jan 2025/);
    await third.locator('input[type="checkbox"]').check();
    const endMonth = third.locator('input[type="month"]').nth(1);
    await waitFor(async () => endMonth.isDisabled(), 'bulan selesai nonaktif saat masih bekerja');
    await waitText(
      page.locator('.cv__entry-period').nth(2),
      'Jan 2025 — Sekarang',
      'periode "Sekarang" di pratinjau CV',
    );
    await page.getByRole('button', { name: 'Hapus pengalaman 3', exact: true }).click();
    await waitFor(async () => (await entries.count()) === 2, 'dua pengalaman CV tersisa');
    await waitFor(async () => (await page.locator('.cv__entry-title').count()) === 3, 'dua pengalaman + satu pendidikan di pratinjau');
    await waitCvDraft(
      (value) => value.experiences?.length === 2,
      'draf CV berisi dua pengalaman setelah hapus',
    );
  });

  await step('cv: pendidikan, keahlian, bahasa & sertifikasi memperbarui pratinjau', async () => {
    const edu = page.locator('#cv-educations .cv-entry').first();
    await edu.locator('input[type="text"]').nth(0).fill('S2 Teknik Informatika');
    await edu.locator('input[id^="edu-grade-"]').fill('IPK 3,74/4,00');
    await waitText(page.locator('.cv__entry-grade').first(), 'IPK 3,74/4,00', 'IPK pendidikan di pratinjau CV');
    await waitText(
      page.locator('.cv__entry-title').nth(2),
      'S2 Teknik Informatika',
      'gelar pendidikan di pratinjau CV',
    );
    await page.locator('#cv-skills').fill('React\nTypeScript\nFigma');
    await page.locator('#cv-languages').fill('Indonesia — Native\nInggris — Profesional');
    await page.locator('#cv-certifications').fill('Sertifikasi Front-End Developer — Dicoding (2022)');
    await waitFor(async () => (await page.locator('.cv__skills li').count()) === 3, 'tiga keahlian di pratinjau CV');
    assert.match(await textOf(page.locator('.cv__skills li').first()), /React/);
    assert.equal(await page.locator('.cv__inline-list li').count(), 2);
    assert.match(await textOf(page.locator('.cv__contacts')), /halo@rakapratama\.id/);
    const draft = await waitCvDraft(
      (value) =>
        value.educations?.[0]?.degree === 'S2 Teknik Informatika' &&
        value.educations?.[0]?.grade === 'IPK 3,74/4,00' &&
        Array.isArray(value.skills) &&
        value.skills.length === 3 &&
        value.languages?.length === 2 &&
        value.certifications?.length === 1,
      'draf CV berisi pendidikan & daftar',
    );
    assert.deepEqual(draft.skills, ['React', 'TypeScript', 'Figma']);
    await waitSaved();
  });

  await step('cv: Unduh PDF memanggil window.print dengan judul berkas benar', async () => {
    await page.evaluate(() => {
      window.__originalTitle = document.title;
      window.__printedTitle = null;
      window.print = () => {
        window.__printedTitle = document.title;
      };
    });
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Unduh PDF' }).click();
    const printed = await waitFor(
      async () => page.evaluate(() => window.__printedTitle),
      'window.print CV terpanggil',
    );
    assert.equal(printed, 'CV — Raka Uji — mintools');
    await page.evaluate(() => {
      document.title = window.__originalTitle;
    });
  });

  await step('cv: Mulai baru mengosongkan form (tanpa nomor) & bisa di-undo', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Mulai baru' }).click();
    await waitFor(async () => (await page.locator('#cv-full-name').inputValue()) === '', 'form CV kosong');
    assert.equal(await page.locator('#cv-experiences .cv-entry').count(), 1);
    assert.equal(await page.locator('#cv-educations .cv-entry').count(), 1);
    assert.equal(await page.locator('#cv-skills').inputValue(), '');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(page.locator('.cv__name'), 'Nama lengkap', 'nama placeholder CV kosong');
    assert.equal(await page.locator('.cv__empty').count(), 1);
    const toast = page.locator('.toast');
    await waitFor(async () => (await toast.count()) === 1, 'toast CV muncul');
    assert.match(await textOf(toast), /Formulir CV kosong siap diisi\./);
    await toast.getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#cv-full-name'), 'Raka Uji', 'nama dipulihkan via undo CV');
    await waitText(page.locator('.cv__name'), 'Raka Uji', 'pratinjau CV dipulihkan');
    await waitFor(async () => /Kembali ke CV sebelumnya\./.test(await textOf(toast)), 'toast undo CV');
    await waitFor(async () => (await toast.count()) === 0, 'toast CV menghilang', 9000);
  });

  await step('cv: Muat contoh memulihkan data contoh & bisa di-undo', async () => {
    await page.locator('.preview-toolbar').getByRole('button', { name: 'Muat contoh' }).click();
    await waitValue(page.locator('#cv-full-name'), 'Raka Pratama', 'nama contoh CV');
    await waitText(page.locator('.cv__name'), 'Raka Pratama', 'pratinjau contoh CV');
    assert.ok(await page.locator('.sample-banner').isVisible());
    await page.locator('.toast').getByRole('button', { name: 'Urungkan' }).click();
    await waitValue(page.locator('#cv-full-name'), 'Raka Uji', 'data sebelumnya dipulihkan via undo CV');
    await waitFor(async () => (await page.locator('.toast').count()) === 0, 'toast CV hilang', 9000);
  });

  await step('cv: reload mempertahankan draf dari localStorage', async () => {
    await page.locator('#cv-full-name').fill('Raka Persisten');
    await waitCvDraft((value) => value.personal?.fullName === 'Raka Persisten', 'draf CV persisten tersimpan');
    await waitSaved();
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#cv-form');
    await waitValue(page.locator('#cv-full-name'), 'Raka Persisten', 'nama bertahan setelah reload CV');
    assert.equal(await page.locator('.sample-banner').count(), 0);
    await waitText(page.locator('.cv__name'), 'Raka Persisten', 'pratinjau CV bertahan setelah reload');
    assert.equal(await page.locator('#cv-experiences .cv-entry').count(), 2);
    await waitText(page.locator('.cv__entry-grade').first(), 'IPK 3,74/4,00', 'IPK pendidikan bertahan setelah reload');
  });

  await step('cv cetak: media print hanya menampilkan dokumen CV', async () => {
    await page.emulateMedia({ media: 'print' });
    const displays = await page.evaluate(() => {
      const read = (selector) => {
        const el = document.querySelector(selector);
        return el ? getComputedStyle(el).display : null;
      };
      return {
        header: read('.site-header'),
        ticker: read('.ticker'),
        footer: read('.site-footer'),
        form: read('.form-col'),
        intro: read('.tool-intro'),
        mobileActions: read('.mobile-actions'),
        preview: read('.preview-col'),
        doc: read('#cv-preview'),
      };
    });
    assert.equal(displays.header, 'none');
    assert.equal(displays.ticker, 'none');
    assert.equal(displays.footer, 'none');
    assert.equal(displays.form, 'none');
    assert.equal(displays.intro, 'none');
    assert.equal(displays.mobileActions, 'none');
    assert.equal(displays.preview, 'block');
    assert.equal(displays.doc, 'block');
    await screenshot('18-cv-print-preview.png', { fullPage: true });
    await page.emulateMedia({ media: 'screen' });
  });

  await step('cv mobile: tanpa overflow, bottom bar tampil, tautan pratinjau bekerja', async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('cv mobile');
    const mobileActions = page.locator('.mobile-actions');
    assert.equal(await mobileActions.evaluate((el) => getComputedStyle(el).display), 'flex');
    assert.ok(await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).isVisible());
    await screenshot('19-cv-mobile.png', { fullPage: true });
    await mobileActions.getByRole('link', { name: 'Lihat pratinjau' }).click();
    await waitFor(
      async () => (await page.evaluate(() => window.location.hash)) === '#cv-preview',
      'hash pratinjau CV',
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
  });

  /* ------------------------------ /privasi ------------------------------ */
  await step('privasi: 8 bagian, kunci storage faktual, tanpa link hotlink', async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const response = await page.goto(`${BASE_URL}/privasi`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    assert.match(await page.title(), /Kebijakan Privasi/);
    assert.equal(await page.locator('.legal__body section').count(), 8);
    const bodyText = await textOf(page.locator('.legal__body'));
    assert.match(bodyText, /fakturin\.invoice\.draft\.v2/);
    assert.match(bodyText, /fakturin\.invoice\.v1/);
    assert.match(bodyText, /mintools\.penawaran\.draft\.v1/);
    assert.match(bodyText, /mintools\.kwitansi\.draft\.v1/);
    assert.match(bodyText, /mintools\.cv\.draft\.v1/);
    assert.match(bodyText, /tanpa hotlink/);
    assert.match(bodyText, /tidak memasang cookie pelacak/);
    assert.equal(await page.locator('.legal a[href^="http"]').count(), 0);
    await screenshot('06-privasi-desktop.png', { fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoHorizontalOverflow('privasi mobile');
    await screenshot('07-privasi-mobile.png', { fullPage: true });
  });

  await step('rute tak dikenal menampilkan halaman 404 berbahasa Indonesia', async () => {
    const response = await page.goto(`${BASE_URL}/tidak-ada-halaman`, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 404);
    assert.match(await textOf(page.locator('h1')), /Nggak ketemu\./i);
    assert.equal(await page.locator('.legal__back a[href="/cv"]').count(), 1);
  });

  await step('nol request eksternal dan nol error konsol/halaman', async () => {
    const external = [
      ...new Set(
        requestUrls.filter(
          (url) =>
            !url.startsWith(BASE_URL) &&
            !url.startsWith('data:') &&
            !url.startsWith('blob:') &&
            !url.startsWith('about:'),
        ),
      ),
    ];
    assert.deepEqual(external, [], `request eksternal: ${external.join(', ')}`);
    // Langkah sebelumnya sengaja membuka rute tak dikenal; browser mencatat
    // resource 404 untuk navigasi itu. Hanya error itu yang diabaikan.
    const unexpectedConsoleErrors = consoleErrors.filter(
      (message) => !message.includes('status of 404'),
    );
    assert.deepEqual(unexpectedConsoleErrors, [], `console error: ${unexpectedConsoleErrors.join(' | ')}`);
    assert.deepEqual(pageErrors, [], `page error: ${pageErrors.join(' | ')}`);
  });

  console.log(`\nSMOKE PASS: ${passed} langkah. Screenshot & PDF di ${OUT_DIR}`);
} catch (error) {
  console.error('\nSMOKE FAIL:', error.message);
  console.error('consoleErrors:', consoleErrors);
  console.error('pageErrors:', pageErrors);
  process.exitCode = 1;
} finally {
  await context.close().catch(() => {});
  if (CDP_URL) {
    // Jangan matikan browser milik pemanggil; cukup putuskan koneksi.
    await browser.close().catch(() => {});
  } else {
    await browser.close().catch(() => {});
  }
}

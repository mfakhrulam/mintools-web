# mintools-web

Frontend **mintools** — alat bantu rapi yang jalan di browser untuk siapa saja: pekerja lepas, usaha kecil, pelajar, tim, sampai kebutuhan harian. Dua tool yang sudah live: **Fakturin Invoice** (generator invoice A4) dan **Surat Penawaran** (generator penawaran A4), keduanya berjalan penuh di browser (tamu, tanpa akun, localStorage).

Stack: **Next.js 16.5.3 (App Router) + React 19.3.1 + TypeScript 5.9 strict + TanStack Query 5.109 + Tailwind CSS v4.3.5 + shadcn/ui 4.24.1 (base-nova, Base UI)**. Desain museum-zine diambil dari prototipe `fakturin`: token 3 tier tetap sumber nilai, dipetakan ke utilitas Tailwind lewat `@theme inline`, sedangkan komponen generik memakai komponen shadcn/ui yang di-theme ulang.

> Status backend: **belum tersambung**. Semua fitur inti Fakturin Invoice dan Surat Penawaran berjalan tanpa `mintools-api` dan tanpa request eksternal. Lapisan API + QueryClientProvider sudah disiapkan untuk server state nanti.

## Menjalankan

Prasyarat: Node.js >= 20.9 (diuji dengan Node 24.22.1, npm 11.19.1, Windows). Package manager yang dipakai: **npm** (`package-lock.json` dikomit).

```bash
npm install
npm run dev          # http://localhost:3000
```

Build produksi:

```bash
npm run check        # lint + typecheck + unit test
npm run build
npm run start -- -p 4310   # http://127.0.0.1:4310
```

Opsional, smoke test browser terhadap server yang sedang berjalan:

```bash
npm run smoke        # default menembak http://127.0.0.1:4310, butuh Microsoft Edge
```

Catatan instalasi di sandbox: cache npm bawaan tidak writable, jadi instalasi diverifikasi memakai cache lokal workspace (`npm install --cache <workspace>/.cache/npm-cache`). TypeScript dipilih 5.9.3 karena `eslint-config-next@16.5.3` mensyaratkan `typescript <6.1`; ESLint 9.39.5 dipakai sesuai peer range tersebut. CLI `shadcn init` di sandbox ini gagal saat memanggil `npm install` dari dalam prosesnya (`spawn EPERM`); `components.json` tetap ditulis CLI, lalu dependency-nya dipasang manual dengan `npm install cn class-variance-authority tw-animate-css @base-ui/react lucide-react` dan `npm install -D shadcn@latest`.

### Scripts

| Script | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan Next.js |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | ESLint 9 flat config, termasuk aturan arsitektur `boundaries/dependencies` |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm test` | Vitest (unit test, environment Node, pool threads) |
| `npm run test:watch` | Vitest watch |
| `npm run smoke` | Smoke test browser end-to-end opsional (`scripts/smoke.mjs`, Playwright Core + Edge) |
| `npm run check` | `lint` → `typecheck` → `test` |

Variabel lingkungan untuk `smoke`: `SMOKE_BASE_URL` (default `http://127.0.0.1:4310`), `SMOKE_OUT_DIR` (default `test-output`), `SMOKE_BROWSER_CHANNEL` (default `msedge`), atau `SMOKE_CDP_URL` untuk menempel ke Edge/Chrome yang sudah berjalan via CDP. Di sandbox Windows, menjalankan Edge headless butuh akses proses yang tidak tersedia di sandbox workspace.

## Halaman & fitur

- **`/` — hub mintools.** Hero museum-zine, strip audiens untuk siapa saja, bab **Koleksi alat** yang dirender per kategori dari registry `TOOL_CATEGORIES` di `src/features/tool-catalog/model/tools.ts` (saat ini satu kategori **Dokumen & administrasi** berisi Fakturin Invoice dan Surat Penawaran berstatus *Live* dengan CTA `/invoice` dan `/penawaran`, serta kandidat **Kwitansi** berstatus *Segera hadir*), bab **Cara kerja**, bab **Prinsip**, **FAQ**, CTA band. Navigasi memakai anchor `/#alat`, `/#cara-kerja`, `/#prinsip`, `/#faq`.
- **`/invoice` — Fakturin Invoice.**
  - Form 6 kartu: info invoice; data usaha; data klien; item dinamis (tambah/hapus, **maks. 60 item**, item terakhir yang dihapus diganti item kosong baru, fokus otomatis pindah ke deskripsi item baru/tetangga); diskon & pajak (chip cepat Tanpa pajak / PPN 11%, label pajak); pembayaran & catatan.
  - Perhitungan Rp format Indonesia: subtotal per baris, **diskon (Rp) dikurangkan sebelum pajak** dan tidak bisa melebihi subtotal, pajak 0–100%, total; qty desimal koma (`1,5`) didukung; angka negatif/rusak dianggap nol.
  - Tanggal terbit menggeser jatuh tempo **+14 hari** selama jatuh tempo belum diubah manual; nomor invoice kosong diisi ulang saat blur; label pajak kosong kembali ke `PPN`.
  - **Pratinjau A4 live** (`InvoiceDocument` entity-aware) yang ikut berubah setiap ketikan.
  - **Draf localStorage otomatis** (debounce 350 ms, flush saat tab disembunyikan/ditutup). Kunjungan pertama menampilkan data contoh; data contoh tidak ditulis ke storage sampai ada perubahan. Status penyimpanan tampil di toolbar (`Tersimpan otomatis…` / `Menyimpan…` / `Penyimpanan browser tidak tersedia`).
  - **Mulai baru**: nomor invoice naik berurutan (`INV-2026-0009` → `INV-2026-0010`), kecuali sebelumnya masih contoh → mulai dari `INV-<tahun>-0001`. Bisa **Urungkan** dari toast (8 detik, sekarang Base UI Toast lewat shadcn). **Muat contoh** memuat ulang data contoh dan juga bisa di-undo. Perubahan lain membatalkan undo. *(Muat contoh adalah tambahan kecil di luar prototipe agar data contoh bisa dipanggil lagi.)*
  - **Unduh PDF** = `window.print()`; judul dokumen sementara diubah menjadi `<nomor> - <klien>` agar nama berkas PDF rapi, lalu dikembalikan setelah `afterprint`. CSS cetak memakai `@page { size: A4; margin: 14mm 14mm 16mm }` dan menyembunyikan semua shell/form; hanya dokumen invoice yang tercetak.
  - Bottom action bar khusus mobile (≤900 px): "Lihat pratinjau" + "Unduh PDF".
- **`/penawaran` — Surat Penawaran (tool #02).** Mengikuti pola dan bahasa visual Fakturin Invoice.
  - Form 6 kartu: info penawaran (nomor, tanggal terbit, berlaku sampai); data usaha (nama, email, WhatsApp/telepon, alamat); data calon klien (nama, email, WhatsApp/telepon, alamat); item dinamis (tambah/hapus, **maks. 60 item**, item terakhir yang dihapus diganti item kosong baru, fokus otomatis pindah); diskon & pajak (chip cepat Tanpa pajak / PPN 11%, label pajak); syarat & ketentuan + catatan. Default pajak **PPN 11%** dan syarat bawaan (harga berlaku sampai tanggal tertera, DP 50%/pelunasan 50%, harga di luar lingkup).
  - Perhitungan Rupiah format Indonesia sama dengan invoice: subtotal per baris, **diskon (Rp) dikurangkan sebelum pajak** dan tidak melebihi subtotal, pajak 0–100%, total; qty desimal koma (`1,5`) didukung; angka negatif/rusak menjadi nol.
  - Nomor otomatis **`SP-<tahun>-<4 digit>`** (mis. `SP-2027-0001`, tahun dinamis); **Mulai baru** menaikkan nomor berikutnya, kecuali sebelumnya masih data contoh → mulai dari `0001`. Tanggal terbit default hari ini; berlaku sampai default **+14 hari** dan ikut bergeser otomatis saat tanggal terbit diubah selama belum diubah manual.
  - **Pratinjau A4 live** (`QuotationDocument` entity-aware): kop nama usaha, judul **SURAT PENAWARAN**, nomor, tanggal terbit, berlaku sampai, "Kepada Yth." + calon klien, tabel item, subtotal/diskon/pajak/total, blok syarat & ketentuan, catatan, dan tanda tangan "Hormat kami," + nama usaha.
  - **Draf localStorage otomatis** kunci `mintools.penawaran.draft.v1` (debounce 350 ms, flush saat tab disembunyikan/ditutup). Kunjungan pertama memakai data contoh dan tidak menulis ke storage sampai ada perubahan; data rusak/bukan objek/versi asing (bukan `version: 1`) aman fallback ke contoh. Status di toolbar: `Tersimpan otomatis di browser ini` / `Menyimpan…` / `Penyimpanan browser tidak tersedia`.
  - **Mulai baru** (nomor naik, form kosong) dan **Muat contoh** bisa di-**Urungkan** lewat toast Base UI selama 8 detik; perubahan lain membatalkan undo. **Unduh PDF** = `window.print()` dengan judul dokumen sementara `<nomor> - <nama klien>` lalu dikembalikan setelah `afterprint`.
  - CSS cetak sendiri (`quotation-print.css`) memakai `@page { size: A4; margin: 14mm 14mm 16mm }` dan `@media print` menyembunyikan shell/form/chrome pratinjau; hanya dokumen penawaran yang tercetak. Bottom action bar mobile (≤900 px): "Lihat pratinjau" + "Unduh PDF"; responsif tanpa overflow horizontal di 390 px.
- **`/privasi` — Kebijakan Privasi.** 8 bagian, disesuaikan dengan fakta teknis sekarang: lokal-first, kunci `fakturin.invoice.draft.v2` + migrasi `fakturin.invoice.v1` dan kunci draf Surat Penawaran `mintools.penawaran.draft.v1`, belum ada akun/login/daftar minat/sinkronisasi, tanpa cookie pelacak, tanpa hotlink aset, kontak lewat kanal komunitas.
- **404** berbahasa Indonesia dengan tautan ke beranda, Fakturin, dan Surat Penawaran.
- Shell bersama di root layout: skip-link, ticker, header sticky (logo mintools, nav, CTA "Bikin invoice"), footer. Font lokal dimuat via `next/font/local`; tidak ada request eksternal (dibuktikan smoke test baseline). Footer "Produk" memuat tautan Buka Fakturin dan Surat Penawaran.

### Menambah tool atau kategori

- **Tool baru:** tambahkan entri ke `CATALOG_TOOLS` di `src/features/tool-catalog/model/tools.ts`, isi `category` dengan id yang terdaftar di `TOOL_CATEGORIES`, lalu siapkan file/halaman fiturnya. Landing otomatis mengelompokkan tool ke kategorinya tanpa mengubah `LandingPage.tsx`.
- **Kategori baru:** tambahkan `{ id, label, blurb }` ke `TOOL_CATEGORIES`; urutan array menentukan urutan grup, `label` jadi judul grup, `blurb` jadi deskripsi singkat. `ToolCategoryId` mengikuti registry secara otomatis, dan kategori kosong tidak dirender sampai ada tool yang memakainya.

## Tailwind CSS v4 + shadcn/ui

### Konfigurasi & tema

- **Tailwind v4**: `tailwindcss@4.3.5` + `@tailwindcss/postcss@4.3.5` + `postcss@8.5.35`, dikonfigurasi di `postcss.config.mjs`.
- **Satu CSS global utama**: `src/app/styles/globals.css`. Hanya file ini yang memuat `@import "tailwindcss";` dan `@import "tw-animate-css";`; file ini diimpor **paling awal** oleh `src/app/styles/load-styles.ts` (titik masuk CSS app layer) sebelum token/base/CSS fitur.
- **Token museum-zine tetap sumber nilai.** `globals.css` tidak mendefinisikan palet baru; blok `@theme inline` hanya memetakan peran:
  - peran shadcn: `--color-background` → `--color-surface`, `--color-foreground` → `--color-ink`, `--color-primary` → `--color-accent-yellow`, `--color-destructive` → `--color-accent-magenta`, `--color-border`/`--color-input` → `--color-ink`, `--color-ring` → `--color-focus-ring`, dst.;
  - peran khas zine dengan prefiks `zine-` (mis. `zine-magenta`, `zine-blue`, `zine-yellow-hover`, `zine-on-dark-muted`) agar tidak bertabrakan dengan nama token semantic lama;
  - font: `font-sans` → `--font-primitive-body` (Manrope), `font-mono` → JetBrains Mono, `font-heading` → Archivo Black, `font-hand` → Permanent Marker — semuanya tetap diisi `next/font/local` di `app/layout.tsx`;
  - radius `xs`–`4xl` = 0 px (sudut tegas museum-zine); `@custom-variant dark (&:is(.dark *))` mematikan kelas `dark:` bawaan karena tema selalu terang.
- **Base global** (`src/shared/styles/base.css`) dibungkus `@layer base` supaya utilitas Tailwind (`@layer utilities`) bisa menimpa aturan elemen `a`, `h1`, `:focus-visible`, dll.
- **shadcn/ui**: terinisialisasi dengan CLI resmi `npx shadcn@latest init --base base --preset nova --no-monorepo -y`. Hasil: `components.json` dengan `style: "base-nova"` (base **Base UI**, preset **nova**; bukan Radix — gunakan prop `render`, bukan `asChild`), `iconLibrary: "lucide"`, `rsc: true`, `cssVariables: true`.
- **Alias di `components.json`** (disesuaikan ke struktur FSD/atomic proyek):
  - `ui` → `@/shared/ui/shadcn` (semua komponen hasil generate, domain-agnostic)
  - `components` → `@/shared/ui`, `lib` → `@/shared/lib`, `utils` → `@/shared/lib/utils`, `hooks` → `@/shared/hooks`
  - `src/shared/lib/utils.ts` hanya me-re-export `cn` dari paket `cn@0.5.2` (pengganti clsx + tailwind-merge yang dipasang CLI); komponen generated mengimpor `cn` langsung dari paket itu.
- Dependency pendukung shadcn: `@base-ui/react@1.10.0`, `class-variance-authority@0.7.1`, `cn@0.5.2`, `lucide-react@1.98.0`, `tw-animate-css@1.5.0`; CLI `shadcn@4.24.1` sebagai devDependency.

### Komponen shadcn terpasang (`src/shared/ui/shadcn/`)

Semua file hasil `npx shadcn@latest add ...` dan sudah di-theme ulang di sumbernya (variant CVA + utilitas token semantic, tanpa hex mentah):

| File | Dipakai oleh |
| --- | --- |
| `button.tsx` (Base UI Button) | atom `Button`/`ButtonLink` (varian zine: primary/accent/ink/magenta/ghost/outline/dashed/onDark/tool/link; ukuran small/medium/large/icon; hook `btn`, `btn--*` dipertahankan), `IconButton`, `ToastAction` |
| `badge.tsx` (Base UI `useRender`) | atom `Badge` dengan varian `tone` (yellow/magenta/blue/green/orange/ink/cream) |
| `input.tsx`, `textarea.tsx`, `label.tsx`, `field.tsx` | molekul `LabeledInput`, `LabeledTextarea` (dan `NumberField` lewat `LabeledInput`); `FieldGroup`/`Field`/`FieldLabel` dipakai di `InvoiceForm`, `QuotationForm`, `TaxSection` (invoice & penawaran), `PaymentSection`, `TermsSection` |
| `toggle.tsx`, `toggle-group.tsx` (Base UI ToggleGroup) | chip preset pajak di `TaxSection` invoice dan penawaran (`ToggleGroup` + `ToggleGroupItem`, `aria-pressed` tetap benar) |
| `toast.tsx` (Base UI Toast, `toast.add()`) | `Toaster` dipasang di `AppProviders`; organism `Toast` menjadi jembatan state editor → toast manager untuk undo "Mulai baru"/"Muat contoh" di kedua tool |
| `tooltip.tsx` (Base UI Tooltip) | `IconButton` (tombol hapus item); `TooltipProvider` dipasang di `AppProviders` |
| `separator.tsx` | dipakai internal `field.tsx` (`FieldSeparator`) |

`AppProviders` sekarang membungkus aplikasi dengan `QueryClientProvider` → `TooltipProvider` → `Toaster`.

### Yang memakai Tailwind/shaped shadcn vs yang tetap CSS

- **Dimigrasi ke Tailwind + shadcn**: `Button`/`ButtonLink`, `IconButton` (+ Tooltip), `Badge`, `Eyebrow`, `Logo`, `TapeLabel` (baru; pengganti `.tape-label`), `LabeledInput`/`LabeledTextarea`/`NumberField`, chip pajak (`ToggleGroup`; molekul `ToggleChip` lama dihapus), `Toast` (Base UI Toast manager), `SiteHeader`, `SiteFooter`, `TickerBar`, `FieldGroup` di form. Hook class lama yang masih dirujuk aturan kontekstual fitur (`btn`, `btn--small`, `btn--large`, `tool-card--live .btn`, `eyebrow`, `badge`, `site-header`, `ticker`, dst.) dipertahankan.
- **Tetap CSS kustom (khas museum-zine/cetak)**: `features/tool-catalog/ui/landing.css` (hero, bab, kartu pameran, FAQ, CTA), `entities/invoice/ui/invoice-document.css` (dokumen A4), `entities/quotation/ui/quotation-document.css` (blok syarat/catatan/tanda tangan penawaran; kelas dasar `.doc*` dipinjam dari dokumen invoice), `features/invoice-editor/ui/invoice-editor.css` (kartu form, item, ringkasan, panel pratinjau, override responsif tombol toolbar/mobile), `features/quotation-editor/ui/quotation-editor.css` (grid info penawaran, warna nomor bab, tinggi textarea syarat; kerangka memakai kelas bersama invoice-editor.css), `features/privacy-policy/ui/legal.css`, `shared/styles/base.css` (`@layer base`: reset tipografi, `.container`, skip-link, `.script`), `shared/styles/responsive.css` (bagian fitur), `features/invoice-editor/ui/invoice-print.css` dan `features/quotation-editor/ui/quotation-print.css` (`@page` A4 + `@media print`).
- **`src/shared/ui/ui.css` dihapus** — seluruh isinya (ticker/header/logo/tombol/badge/eyebrow/tape/field/chip/icon-btn/toast) sudah pindah ke Tailwind + shadcn; `.field-note` pindah ke `invoice-editor.css`.

### Menambah komponen shadcn baru

Jalankan dari `mintools-web/` memakai runner proyek (CLI sudah ada sebagai devDependency):

```bash
npx shadcn@latest docs button dialog       # lihat URL docs + contoh API (Base UI)
npx shadcn@latest add dialog               # generate ke src/shared/ui/shadcn/ sesuai components.json
npx shadcn@latest add dialog --dry-run     # pratinjau sebelum menimpa
```

Aturan yang diikuti: baca file hasil generate; biarkan impor memakai alias `@/shared/ui/shadcn/...` dan `cn` dari paket `cn`; theme ulang lewat varian CVA/utilitas token semantic (bukan `className` override warna/typografi atau hex mentah); form memakai `FieldGroup`/`Field`/`FieldLabel`/`FieldControl`; opsi 2–7 pilihan memakai `ToggleGroup`; ikon memakai `lucide-react`; jangan decode preset manual. Komponen baru otomatis bertipe boundaries `shadcn` dan hanya boleh mengimpor sesama `shadcn` + `shared`. Bila CLI gagal di tahap `npm install` karena sandbox (`spawn EPERM`), pasang dependency yang disebut CLI dengan `npm install` biasa lalu jalankan ulang `add`.

## Struktur folder

```text
mintools-web/
  components.json                     # konfigurasi shadcn/ui (base-nova, Base UI, alias @/shared/...)
  postcss.config.mjs                  # @tailwindcss/postcss
  app/                                # route tipis (Next App Router)
    layout.tsx                        # font lokal, metadata, AppProviders + AppShell, impor styles
    page.tsx                          # -> <LandingPage />
    invoice/page.tsx                  # -> <InvoiceEditorPage />
    penawaran/page.tsx                # -> <QuotationEditorPage />
    privasi/page.tsx                  # -> <PrivacyPolicyPage />
    not-found.tsx
    icon.svg
  src/
    app/                              # FSD app layer (bukan folder route Next)
      providers/AppProviders.tsx      # QueryClientProvider + TooltipProvider + Toaster
      layouts/AppShell.tsx            # template: Ticker + Header + <main> + Footer
      styles/load-styles.ts           # satu-satunya tempat impor CSS global
      styles/globals.css              # CSS global utama: @import "tailwindcss" + @theme inline + tw-animate-css
    shared/
      tokens/{primitives,semantic,components}.css   # token 3 tier (sumber nilai)
      styles/{base,responsive}.css    # base (@layer base), responsif fitur
      lib/number.ts                   # toNumber gaya Indonesia, clamp (domain-agnostic)
      lib/money.ts, date.ts, totals.ts # helper generik: Rupiah/qty/persen, tanggal ISO lokal + format Indonesia, calcTotals/taxDisplayLabel
      lib/utils.ts                    # re-export cn() dari paket "cn"
      api/{http.ts,query-client.ts}   # fetch wrapper + ApiError + factory QueryClient
      ui/
        atoms/                        # Button/ButtonLink (shadcn), Badge (shadcn), Eyebrow, Icon,
                                      # IconButton (shadcn Tooltip), Logo, TapeLabel
        molecules/                    # LabeledInput/LabeledTextarea (shadcn Field+Input/Textarea),
                                      # NumberField
        organisms/                    # SiteHeader, SiteFooter, TickerBar, Toast (jembatan toast shadcn)
        shadcn/                       # komponen resmi hasil CLI: button, badge, input, textarea,
                                      # label, field, toggle, toggle-group, tooltip, toast, separator
      assets/fonts/                   # woff2 + lisensi OFL (disalin dari fakturin/assets/fonts)
    entities/
      invoice/
        model/                        # types, limits, number, date, totals, state (logika murni; helper generik di-re-export dari shared/lib)
        ui/InvoiceDocument.tsx + .css # UI entity-aware pratinjau A4 (CSS kustom)
        index.ts                      # public API entity
      quotation/
        model/                        # types, limits, number, date, totals, state (nomor SP-<tahun>-<4 digit>, masa berlaku 14 hari, default PPN 11%)
        ui/QuotationDocument.tsx + quotation-document.css  # pratinjau A4 penawaran (kelas dasar .doc* + blok syarat & tanda tangan)
        index.ts                      # public API entity
    features/
      tool-catalog/                   # landing hub: model/tools.ts (registry kategori + grouping) + ui/LandingPage.tsx + landing.css
      invoice-editor/
        model/                        # editor-reducer, draft-storage, print-invoice, use-invoice-editor
        ui/                           # InvoiceEditorPage (client container), InvoiceForm,
                                        # ItemsSection, TaxSection, PaymentSection, InvoicePreviewPanel
        ui/invoice-editor.css, invoice-print.css
        index.ts                      # public API: InvoiceEditorPage
      quotation-editor/
        model/                        # editor-reducer, draft-storage (mintools.penawaran.draft.v1), print-quotation, use-quotation-editor
        ui/                           # QuotationEditorPage (client container), QuotationForm,
                                        # ItemsSection, TaxSection, TermsSection, QuotationPreviewPanel
        ui/quotation-editor.css, quotation-print.css
        index.ts                      # public API: QuotationEditorPage
      privacy-policy/
      invoice-sync/                   # api/{invoice-api,invoice-queries}.ts + model/query-keys.ts
  tests/                              # Vitest: 10 berkas, 92 tes
  scripts/smoke.mjs                   # smoke browser opsional
```

### Atomic design & batas dependensi

Dependencies mengalir satu arah:

```text
app/ (route)  →  src/app (provider, shell, CSS loader)
route / app   →  features  →  entities  →  shared/ui (shadcn/atom → molecule → organism) + shared/lib|api
```

- **`shared/ui/shadcn`** (tipe boundaries sendiri, `shadcn`): primitive hasil generate shadcn/ui, domain-agnostic, hanya boleh mengimpor sesama `shadcn` + `shared/lib|api`.
- **Atoms** domain-agnostic dan presentasional: `Button`/`ButtonLink` (membungkus Button shadcn/Base UI; varian primary/accent/ink/magenta/ghost/outline/dashed/onDark ukuran small/medium/large, default `type="button"`), `IconButton` (label wajib; Tooltip shadcn), `Badge` (Badge shadcn), `Eyebrow`, `Icon` (SVG inline), `Logo`, `TapeLabel`. `ButtonLink`/`Logo` memakai `next/link` agar navigasi client-side; ini satu-satunya "pengetahuan navigasi" di atom.
- **Molecules**: `LabeledInput`/`LabeledTextarea` (Field + FieldLabel + Input/Textarea shadcn, `htmlFor`/`id`, penanda opsional), `NumberField` (buffer teks lokal agar ketikan `1,5`/string kosong tidak dipaksa balik; nilai final tetap di reducer pemilik; sinkron saat blur/perubahan eksternal).
- **Organisms generik**: `SiteHeader`, `SiteFooter`, `TickerBar`, `Toast` — menerima data lewat props; konten/nav milik app layer.
- **Domain organisms** tinggal di feature: `InvoiceForm`, `ItemsSection`, `TaxSection`, `PaymentSection`, `InvoicePreviewPanel` (invoice) dan `QuotationForm`, `ItemsSection`, `TaxSection`, `TermsSection`, `QuotationPreviewPanel` (penawaran); sedangkan `InvoiceDocument` dan `QuotationDocument` ada di entity karena merupakan representasi model dokumen yang dipakai ulang.
- **Template/app shell** ada di `src/app/layouts/AppShell.tsx`; **route** di `app/` hanya metadata + memanggil satu feature screen.
- **Public API per slice**: `index.ts` di setiap level `shared/ui/*`, `entities/invoice`, `entities/quotation`, `features/*`. Fitur hanya mengimpor entity lewat `entities/<nama>/index.ts`.
- **Ditegakkan otomatis** lewat `eslint-plugin-boundaries@7.4.5` (`boundaries/dependencies`, alias `@/*` lewat `import/resolver` TypeScript). Kebijakan: shadcn → shadcn+shared; atom → shadcn+shared; molecule → atom+shadcn+shared; organism → atom+molecule+shadcn+shared; entity → shared UI (termasuk shadcn) + entity sendiri; feature → shared UI (termasuk shadcn) + entity **hanya `index.ts`** + fitur sendiri; route → app/shared UI (termasuk shadcn) + feature & entity **hanya `index.ts`**; app layer adalah composition root (boleh menyentuh CSS fitur). Impor CSS global dikumpulkan di `src/app/styles/load-styles.ts` agar route tidak perlu deep-import ke fitur.
- **Token 3 tier**:
  1. `primitives.css` — nilai mentah palet museum-zine (krem `#FFF5DD`, tinta `#111111`, biru listrik `#0000F4`, hijau `#64A852`, magenta `#B82297`, oranye `#D35B2B`, kuning `#F4F242`, dll.), keluarga font, skala spasi/garis/gerak/z-index.
  2. `semantic.css` — peran: `--color-surface`, `--color-paper`, `--color-ink`, `--color-accent-*`, `--color-rule-*`, `--color-on-dark-*`, `--field-*`, `--font-display`, `--font-body`, `--font-script`, `--font-mono`, dsb. `@theme inline` di `globals.css` memetakan peran shadcn/Tailwind ke lapisan ini.
  3. `components.css` — slot theming publik: `--button-*`, `--field-*`, `--card-*`, `--header-*`, `--footer-*`, `--doc-*`, `--toast-*`.
  CSS komponen tidak memakai hex mentah; komponen Tailwind memakai token semantic lewat utilitas (mis. `bg-primary` → `var(--color-accent-yellow)`, `bg-zine-magenta` → `var(--color-accent-magenta)`) atau arbitrary value yang menunjuk variabel token.
- **Font lokal**: Archivo Black, Manrope (variable 400–800), JetBrains Mono (variable 400–700), Permanent Marker — disalin dari `fakturin/assets/fonts/*.woff2` ke `src/shared/assets/fonts/` beserta lisensi OFL (`licenses/`). `next/font/local` di `app/layout.tsx` mengisi variabel `--font-archivo-black`, dst. yang dirujuk token primitif. Tidak ada hotlink Google Fonts.

Pragmatisme: komponen generik kini berbasis Tailwind v4 + shadcn/ui; desain khas museum-zine dan cetak A4 dipertahankan sebagai CSS per pemilik lapisan (bukan CSS Modules) supaya hasil port prototipe tetap konsisten. Batas arsitektur ditegakkan di impor TS, sedangkan impor CSS dipusatkan di app layer. Beberapa kelas prototipe untuk fitur yang tidak diport (modal waitlist, kartu harga) tidak dibawa; `.site-footer--compact` dan CSS `preview-mock/feature-exhibit` yang tidak terpakai masih ada di stylesheet hasil port (tidak mengganggu).

## State & data lokal

- **Form memakai React state/`useReducer`** (`src/features/invoice-editor/model/editor-reducer.ts` dan `src/features/quotation-editor/model/editor-reducer.ts`), bukan TanStack Form/Query. Reducer murni menerima action creator yang sudah menghitung `Date`/item baru; reducer tidak melakukan fetch/IO. Helper generik angka/tanggal/total kini di `src/shared/lib/{money,date,totals}.ts`; entity invoice hanya me-re-export sehingga public API dan perilakunya tidak berubah. Batas panjang teks, clamp pajak 0–100, diskon/harga non-negatif, item maks. 60, auto-shift jatuh tempo (invoice) / masa berlaku +14 hari (penawaran), dan invalidasi undo ada di reducer dan diuji.
- **LocalStorage**: invoice memakai kunci utama `fakturin.invoice.draft.v2` (JSON `version: 1`); bila belum ada/rusak, kunci lama `fakturin.invoice.v1` dibaca dan dinormalisasi lalu ditulis ulang ke v2 saat ada perubahan (kunci lama tidak dihapus). Surat Penawaran memakai kunci `mintools.penawaran.draft.v1`; hanya state `version: 1` yang diterima, sedangkan JSON rusak/bukan objek/versi asing diabaikan dan editor fallback ke data contoh. Tidak ada data server/palsu yang disimpan seolah-olah di backend.
- **Hydration aman SSR**: `useSyncExternalStore` membedakan snapshot server (`false`, placeholder "Menyiapkan editor …") dan klien (`true`); pembacaan localStorage terjadi di inisialisasi state klien setelah hidrasi, sehingga tidak ada mismatch tanggal/ID. Bila storage diblokir/penuh, aplikasi tetap jalan dengan contoh dan status error.
- **Undo** disimpan di state editor (`undo: { snapshot, message }`) untuk "Mulai baru"/"Muat contoh" di kedua tool; `Toast` meneruskan pesan + aksi ke Base UI Toast manager (8 detik untuk undo, 3,4 detik untuk pemberitahuan). Perubahan lain menutup toast tanpa memanggil `onDismiss`.

## Integrasi API & TanStack Query

**Belum tersambung.** Tidak ada halaman yang memanggil API; smoke test baseline memastikan nol request eksternal dan nol request ke `127.0.0.1:8080`.

- `NEXT_PUBLIC_API_URL` default `http://127.0.0.1:8080` (lihat `.env.example`; salin ke `.env.local` bila perlu). Dibaca lewat `getApiBaseUrl()` di `src/shared/api/http.ts`.
- `apiFetch<T>(path, options)` — fetch wrapper: gabung base URL, body JSON otomatis + header `Content-Type`, hormati header pemanggil, parse JSON/teks, lempar `ApiError { message, status, body }`; error jaringan → `ApiError` status 0; `AbortError` diteruskan agar bisa diabaikan TanStack Query.
- `AppProviders` (`src/app/providers/AppProviders.tsx`) memasang `QueryClientProvider` dengan `QueryClient` per pohon React dari `createQueryClient()` (default: `staleTime` 30 detik, `gcTime` 5 menit, `retry` 1 untuk query, `retry` 0 untuk mutation, `refetchOnWindowFocus` false).
- `src/features/invoice-sync/` berisi contoh server state yang **belum dipanggil halaman**: `invoiceApi.getApiHealth('/health')`, `listSavedInvoices('/invoices')`, `getSavedInvoice('/invoices/:id')`, `invoiceKeys`, `apiHealthQueryOptions`, `savedInvoicesQueryOptions`, `useApiHealth`, `useSavedInvoices`. **Path dan bentuk respons (`SavedInvoiceSummary`, `SavedInvoiceList`) adalah kontrak awal yang belum diverifikasi terhadap `mintools-api`** — sesuaikan dengan OpenAPI backend saat benar-benar disambungkan.
- **Orval** bersifat opsional dan belum dipasang/dikonfigurasi agar tidak mengunci kontrak yang belum final. Saat backend punya OpenAPI stabil: `npm i -D orval`, buat `orval.config.ts` dengan `input.target` spec backend dan `output.client: 'react-query'` ke folder `src/features/invoice-sync/api/generated/`, lalu ganti panggilan manual di `invoice-api.ts` dengan client hasil generate. Jangan arahkan halaman ke API sebelum kontrak & autentikasi siap; Fakturin tetap lokal-first.

### Catatan belajar TanStack Query (singkat)

- Query hanya untuk **server state** (data milik backend), bukan state form atau localStorage. Draf invoice dan surat penawaran tetap di reducer + localStorage.
- `queryKey` = alamat cache (contoh `['invoices','list']`); semua key dikumpulkan di `invoiceKeys`. `queryFn` menerima `{ signal }` untuk abort; `apiFetch` meneruskan `signal` ke `fetch`.
- `staleTime` = berapa lama data dianggap segar; `gcTime` = berapa lama data tak terpakai disimpan di memori; `retry` = percobaan ulang saat gagal.
- `queryOptions(...)` membuat definisi query yang bisa dipakai ulang oleh `useQuery` dan prefetch/invalidasi. `useQuery` mengembalikan `data`, `isPending`/`isLoading`, `isError`, `error`, `refetch`.
- Nanti untuk menyimpan ke server: `useMutation` lalu `queryClient.invalidateQueries({ queryKey: invoiceKeys.list() })` agar daftar di-refetch.
- Untuk sekarang provider sudah terpasang tetapi tidak ada query yang dijalankan halaman, jadi tidak ada request jaringan dari fitur inti.

## Pengujian & verifikasi

Status setelah Surat Penawaran menjadi tool live #2 (1 Januari 2027):

- `npm run lint` — bersih (0 error, 0 warning), termasuk boundaries.
- `npm run typecheck` — bersih (`tsc --noEmit`, strict).
- `npm test` — **10 berkas, 92 tes lulus**: 16 tes inti invoice, 13 reducer editor invoice, 5 penyimpanan/migrasi draf invoice, 7 `apiFetch`, 2 judul cetak invoice, 8 katalog alat (dua tool live dengan tautan masing-masing, Kwitansi tetap kandidat, total tetap 3, grouping mengikuti urutan registry, kategori kosong dilewati), 18 tes inti penawaran (nomor `SP-<tahun>-<4 digit>`, tanggal & masa berlaku +14 hari, total/diskon/pajak/qty koma, normalisasi, versi asing), 6 penyimpanan draf penawaran, 13 reducer editor penawaran, 4 judul cetak penawaran (termasuk pemulihan `document.title` setelah `afterprint`/timeout). Tes unit tidak bergantung pada markup.
- `npm run build` — sukses (Next 16.5.3 Turbopack): `/`, `/_not-found`, `/icon.svg`, `/invoice`, `/penawaran`, `/privasi` ter-prerender statis.
- `npm run smoke` — **belum diverifikasi di sandbox ini**: Edge headless gagal dijalankan karena sandbox memblokir pipe/mojo proses (`FATAL ... Access is denied (0x5)` / `spawn EPERM`), dan approval akses penuh tidak tersedia. Skrip smoke kini **34 langkah**: 23 langkah `/invoice` lama + 11 langkah `/penawaran` baru (contoh, edit + draf, tanggal, pajak/diskon, item, judul cetak, mulai baru/undo, muat contoh, reload, media cetak, mobile), dan assertion katalog sudah disesuaikan ke dua tool live; **semuanya belum dijalankan di sandbox ini**. Hook class yang dipakai selector (`a.btn`, `.site-nav .nav-link`, `#invoice-form`, `#quotation-form`, `input[inputmode="decimal"]`, `.doc__*`, `.save-state`, `.toast`, `.mobile-actions`, `.legal__body section`, dll.) dipertahankan. Pada mesin dengan Edge normal, jalankan `npm run build && npm run start -- -p 4310` lalu `npm run smoke`; verifikasi visual `/penawaran` (desktop & 390 px) serta dialog cetak/Simpan sebagai PDF juga belum dijalankan di sandbox ini.

### Catatan khusus sandbox pada konfigurasi

- `next.config.ts` menyetel `typescript.ignoreBuildErrors: true` karena sandbox workspace memblokir `spawn` proses `tsc` dari `next build` (`EPERM`). **Typecheck tetap wajib lewat `npm run typecheck` / `npm run check`**; build tetap mengompilasi seluruh bundel. Di mesin/CI normal, opsi ini boleh dihapus agar build ikut mengecek tipe.
- `experimental.workerThreads: true` + `experimental.cpus: 1` menghindari pool worker Next berbasis `fork` yang juga kena `EPERM`. Bisa dikembalikan ke default di luar sandbox.
- Vitest memakai `pool: 'threads'` dengan alasan serupa (default `forks` gagal `spawn EPERM`).
- CLI shadcn memanggil `npm install` sebagai child process; di sandbox ini langkah itu `EPERM`. `components.json` dan file komponen ditulis CLI, dependency dipasang manual via PowerShell `npm install`.

## Yang disederhanakan / diubah dari prototipe

- **Harga/Pro, waitlist, dan modal daftar minat tidak diport** — belum ada backend, pembayaran, atau komitmen harga; landing memakai katalog alat mintools dengan Fakturin Invoice dan Surat Penawaran sebagai tool live #1/#2, sedangkan Kwitansi kandidat soon. FAQ disesuaikan.
- **Halaman privasi** diperbarui: tanpa Supabase, tanpa formulir daftar minat, tanpa email kontak fiktif; kunci storage faktual (`fakturin.invoice.draft.v2` + migrasi v1 dan `mintools.penawaran.draft.v1`); menjelaskan belum ada akun/sinkronisasi dan bahwa halaman tidak memanggil API.
- **Surat Penawaran** mengikuti pola Fakturin: entity + feature editor sendiri, localStorage sendiri, CSS dokumen/cetak sendiri (kelas dasar dokumen `.doc*` dipinjam agar visual selaras), dan nomor `SP-<tahun>-<4 digit>` yang naik saat "Mulai baru". Tidak ada sinkronisasi data antar-tool atau pengiriman ke API.
- **Ticker dan footer bersama** untuk semua halaman (prototipe punya ticker/footer varian per halaman); skip-link mengarah ke `#main` (bukan langsung ke form invoice). Footer penuh juga tampil di `/invoice` dan `/penawaran` (disembunyikan saat cetak).
- **Input angka** memakai teks + `inputMode` (`decimal`/`numeric`) bukan `type="number"`, agar koma desimal Indonesia dan ketikan antara tetap nyaman; nilai tetap dinormalisasi di reducer. Tanggal memakai input `date` native (format tampilan tanggal mengikuti locale browser; pratinjau selalu format Indonesia).
- **"Muat contoh"** ditambahkan di toolbar pratinjau; prototipe hanya menampilkan contoh saat kunjungan pertama. Semua aksi mulai baru/muat contoh punya undo.
- **State ditulis ulang** dari manipulasi DOM prototipe menjadi reducer + React; `escapeHTML` tidak diperlukan lagi (JSX meng-escape), sedangkan normalisasi ID item diuji. Fokus otomatis setelah tambah/hapus item dipertahankan.
- **CSS/UI**: migrasi ke Tailwind CSS v4 + shadcn/ui (Base UI, base-nova). Komponen generik memakai shadcn yang di-theme ulang; `ui.css` dihapus; `ToggleChip` diganti `ToggleGroup`; toast kustom diganti Base UI Toast (`toast.add()`) dengan jembatan `Toast`; tombol ikon hapus kini memakai Tooltip. Blok harga & modal prototipe tidak dibawa; kelas khas landing/dokumen/form/legal/cetak tetap CSS. `@font-face` diganti `next/font/local`, tanpa hotlink.
- **Cetak**: aturan cetak prototipe dipertahankan (A4, hanya `.doc`). Invoice maupun Surat Penawaran dengan item sangat banyak (hingga 60) bisa berlanjut ke halaman berikutnya—tidak ada pemaksaan skala agar selalu satu halaman; dokumen wajar (mis. contoh 2 item) muat satu halaman. Judul sementara `<nomor> - <nama klien>` dipulihkan setelah `afterprint` dengan timeout pengaman 60 detik untuk browser mobile.
- **API**: `invoice-sync` hanya contoh belum terpakai; tidak ada data server palsu.

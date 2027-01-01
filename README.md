# mintools-web

Frontend **mintools** — toolbox rapi untuk freelancer Indonesia. Alat pertama yang sudah live: **Fakturin Invoice**, generator invoice A4 yang berjalan penuh di browser (tamu, tanpa akun, localStorage).

Stack: **Next.js 16.5.3 (App Router) + React 19.3.1 + TypeScript 5.9 strict + TanStack Query 5.109**. Tanpa UI kit; desain museum-zine diambil dari prototipe `fakturin` dan dipecah menjadi token + CSS per lapisan.

> Status backend: **belum tersambung**. Semua fitur inti Fakturin berjalan tanpa `mintools-api` dan tanpa request eksternal. Lapisan API + QueryClientProvider sudah disiapkan untuk server state nanti.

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

Catatan instalasi di sandbox: cache npm bawaan tidak writable, jadi instalasi diverifikasi memakai cache lokal workspace (`npm install --cache <workspace>/.npm-cache`). Hasilnya sukses (389 paket). TypeScript dipilih 5.9.3 karena `eslint-config-next@16.5.3` mensyaratkan `typescript <6.1`; ESLint 9.39.5 dipakai sesuai peer range tersebut.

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

Variabel lingkungan untuk `smoke`: `SMOKE_BASE_URL` (default `http://127.0.0.1:4310`), `SMOKE_OUT_DIR` (default `test-output`), `SMOKE_BROWSER_CHANNEL` (default `msedge`), atau `SMOKE_CDP_URL` untuk menempel ke Edge/Chrome yang sudah berjalan via CDP (dipakai di sandbox ini karena Node dilarang `spawn` browser). Di sandbox Windows, menjalankan Edge headless butuh akses proses yang tidak tersedia di sandbox workspace.

## Halaman & fitur

- **`/` — hub mintools.** Hero museum-zine, strip audiens, bab **Koleksi alat** (Fakturin Invoice status *Live* + CTA `/invoice`; kandidat **Surat Penawaran** dan **Kwitansi** berstatus *Segera hadir*), bab **Cara kerja**, bab **Prinsip**, **FAQ**, CTA band. Navigasi memakai anchor `/#alat`, `/#cara-kerja`, `/#prinsip`, `/#faq`.
- **`/invoice` — Fakturin Invoice.**
  - Form 6 kartu: info invoice; data usaha; data klien; item dinamis (tambah/hapus, **maks. 60 item**, item terakhir yang dihapus diganti item kosong baru, fokus otomatis pindah ke deskripsi item baru/tetangga); diskon & pajak (chip cepat Tanpa pajak / PPN 11%, label pajak); pembayaran & catatan.
  - Perhitungan Rp format Indonesia: subtotal per baris, **diskon (Rp) dikurangkan sebelum pajak** dan tidak bisa melebihi subtotal, pajak 0–100%, total; qty desimal koma (`1,5`) didukung; angka negatif/rusak dianggap nol.
  - Tanggal terbit menggeser jatuh tempo **+14 hari** selama jatuh tempo belum diubah manual; nomor invoice kosong diisi ulang saat blur; label pajak kosong kembali ke `PPN`.
  - **Pratinjau A4 live** (`InvoiceDocument` entity-aware) yang ikut berubah setiap ketikan.
  - **Draf localStorage otomatis** (debounce 350 ms, flush saat tab disembunyikan/ditutup). Kunjungan pertama menampilkan data contoh; data contoh tidak ditulis ke storage sampai ada perubahan. Status penyimpanan tampil di toolbar (`Tersimpan otomatis…` / `Menyimpan…` / `Penyimpanan browser tidak tersedia`).
  - **Mulai baru**: nomor invoice naik berurutan (`INV-2026-0009` → `INV-2026-0010`), kecuali sebelumnya masih contoh → mulai dari `INV-<tahun>-0001`. Bisa **Urungkan** dari toast (8 detik). **Muat contoh** memuat ulang data contoh dan juga bisa di-undo. Perubahan lain membatalkan undo. *(Muat contoh adalah tambahan kecil di luar prototipe agar data contoh bisa dipanggil lagi.)*
  - **Unduh PDF** = `window.print()`; judul dokumen sementara diubah menjadi `<nomor> - <klien>` agar nama berkas PDF rapi, lalu dikembalikan setelah `afterprint`. CSS cetak memakai `@page { size: A4; margin: 14mm 14mm 16mm }` dan menyembunyikan semua shell/form; hanya dokumen invoice yang tercetak.
  - Bottom action bar khusus mobile (≤900 px): "Lihat pratinjau" + "Unduh PDF".
- **`/privasi` — Kebijakan Privasi.** 8 bagian, disesuaikan dengan fakta teknis sekarang: lokal-first, kunci `fakturin.invoice.draft.v2` + migrasi `fakturin.invoice.v1`, belum ada akun/login/daftar minat/sinkronisasi, tanpa cookie pelacak, tanpa hotlink aset, kontak lewat kanal komunitas.
- **404** berbahasa Indonesia dengan tautan ke beranda dan Fakturin.
- Shell bersama di root layout: skip-link, ticker, header sticky (logo mintools, nav, CTA "Bikin invoice"), footer. Font lokal dimuat via `next/font/local`; tidak ada request eksternal (dibuktikan smoke test).

## Struktur folder

```text
app/                                  # route tipis (Next App Router)
  layout.tsx                          # font lokal, metadata, AppProviders + AppShell, impor styles
  page.tsx                            # -> <LandingPage />
  invoice/page.tsx                    # -> <InvoiceEditorPage />
  privasi/page.tsx                    # -> <PrivacyPolicyPage />
  not-found.tsx
  icon.svg
src/
  app/                                # FSD app layer (bukan folder route Next)
    providers/AppProviders.tsx        # QueryClientProvider
    layouts/AppShell.tsx              # template: Ticker + Header + <main> + Footer
    styles/load-styles.ts             # satu-satunya tempat impor CSS global
  shared/
    tokens/{primitives,semantic,components}.css   # token 3 tier
    styles/{base,responsive}.css
    lib/number.ts                     # toNumber gaya Indonesia, clamp (domain-agnostic)
    api/{http.ts,query-client.ts}     # fetch wrapper + ApiError + factory QueryClient
    ui/
      atoms/                          # Button/ButtonLink, Badge, Eyebrow, Icon, IconButton, Logo
      molecules/                      # LabeledInput, LabeledTextarea, NumberField, ToggleChip
      organisms/                      # SiteHeader, SiteFooter, TickerBar, Toast
      ui.css                          # gaya UI bersama (domain-agnostic)
    assets/fonts/                     # woff2 + lisensi OFL (disalin dari fakturin/assets/fonts)
  entities/
    invoice/
      model/                          # types, limits, number, date, totals, state (logika murni)
      ui/InvoiceDocument.tsx + .css   # UI entity-aware pratinjau A4
      index.ts                        # public API entity
  features/
    tool-catalog/                     # landing hub: model/tools.ts + ui/LandingPage.tsx + landing.css
    invoice-editor/
      model/                          # editor-reducer, draft-storage, print-invoice, use-invoice-editor
      ui/                             # InvoiceEditorPage (client container), InvoiceForm,
                                      # ItemsSection, TaxSection, PaymentSection, InvoicePreviewPanel
      ui/invoice-editor.css, invoice-print.css
      index.ts                        # public API: InvoiceEditorPage
    privacy-policy/
    invoice-sync/                     # api/{invoice-api,invoice-queries}.ts + model/query-keys.ts
  app/styles/load-styles.ts           # (lihat di atas)
tests/                                # Vitest: 5 berkas, 43 tes
scripts/smoke.mjs                     # smoke browser opsional
```

### Atomic design & batas dependensi

Dependencies mengalir satu arah:

```text
app/ (route)  →  src/app (provider, shell, CSS loader)
route / app   →  features  →  entities  →  shared/ui (atom → molecule → organism) + shared/lib|api
```

- **Atoms** domain-agnostic dan presentasional: `Button`/`ButtonLink` (varian primary/accent/ink/magenta/ghost/outline/dashed ukuran small/medium/large, default `type="button"`), `IconButton` (label aksesibel wajib), `Badge`, `Eyebrow`, `Icon` (SVG inline), `Logo`. `ButtonLink`/`Logo` memakai `next/link` agar navigasi client-side; ini satu-satunya "pengetahuan navigasi" di atom.
- **Molecules**: `LabeledInput`/`LabeledTextarea` (label + kontrol native + `htmlFor`, penanda opsional), `NumberField` (buffer teks lokal agar ketikan `1,5`/string kosong tidak dipaksa balik; nilai final tetap di reducer pemilik; sinkron saat blur/perubahan eksternal), `ToggleChip` (`aria-pressed`).
- **Organisms generik**: `SiteHeader`, `SiteFooter`, `TickerBar`, `Toast` — menerima data lewat props; konten/nav milik app layer.
- **Domain organisms** tinggal di feature: `InvoiceForm`, `ItemsSection`, `TaxSection`, `PaymentSection`, `InvoicePreviewPanel`; sedangkan `InvoiceDocument` ada di entity karena merupakan representasi model invoice yang dipakai ulang.
- **Template/app shell** ada di `src/app/layouts/AppShell.tsx`; **route** di `app/` hanya metadata + memanggil satu feature screen.
- **Public API per slice**: `index.ts` di setiap level `shared/ui/*`, `entities/invoice`, `features/*`. Fitur hanya mengimpor entity lewat `entities/invoice/index.ts`.
- **Ditegakkan otomatis** lewat `eslint-plugin-boundaries@7.4.5` (`boundaries/dependencies`, alias `@/*` lewat `import/resolver` TypeScript). Kebijakan: atom → shared; molecule → atom+shared; organism → atom+molecule+shared; entity → shared UI + entity sendiri; feature → shared UI + entity **hanya `index.ts`** + fitur sendiri; route → app/shared + feature & entity **hanya `index.ts`**; app layer adalah composition root (boleh menyentuh CSS fitur). Saya sudah memverifikasi aturan ini dengan dua pelanggaran sengaja (atom mengimpor feature; route mengimpor file internal feature) dan keduanya ditolak ESLint. Impor CSS global dikumpulkan di `src/app/styles/load-styles.ts` agar route tidak perlu deep-import ke fitur.
- **Token 3 tier**:
  1. `primitives.css` — nilai mentah palet museum-zine (krem `#FFF5DD`, tinta `#111111`, biru listrik `#0000F4`, hijau `#64A852`, magenta `#B82297`, oranye `#D35B2B`, kuning `#F4F242`, dll.), keluarga font, skala spasi/garis/gerak/z-index.
  2. `semantic.css` — peran: `--color-surface`, `--color-paper`, `--color-ink`, `--color-accent-*`, `--color-rule-*`, `--color-on-dark-*`, `--field-*`, `--font-display`, `--font-body`, `--font-script`, `--font-mono`, dsb.
  3. `components.css` — slot theming publik: `--button-*`, `--field-*`, `--card-*`, `--header-*`, `--footer-*`, `--doc-*`, `--toast-*`.
  CSS komponen tidak memakai hex mentah; semua sudah dipetakan ke token semantic/component. File CSS diimpor sekali di app layer dengan urutan cascade: token → base → UI bersama → landing → entity doc → invoice editor → legal → responsif → cetak.
- **Font lokal**: Archivo Black, Manrope (variable 400–800), JetBrains Mono (variable 400–700), Permanent Marker — disalin dari `fakturin/assets/fonts/*.woff2` ke `src/shared/assets/fonts/` beserta lisensi OFL (`licenses/`). `next/font/local` di `app/layout.tsx` mengisi variabel `--font-archivo-black`, dst. yang dirujuk token primitif. Tidak ada hotlink Google Fonts.

Pragmatisme: gaya UI tetap berupa CSS global per pemilik lapisan (bukan CSS Modules per komponen) supaya hasil port prototipe konsisten dan mudah dibandingkan; batas arsitektur ditegakkan di impor TS, sedangkan impor CSS dipusatkan di app layer. Beberapa kelas prototipe untuk fitur yang tidak diport (modal waitlist, kartu harga) tidak dibawa; `.site-footer--compact` dan CSS `preview-mock/feature-exhibit` yang tidak terpakai masih ada di stylesheet hasil port (tidak mengganggu).

## State & data lokal

- **Form memakai React state/`useReducer`** (`src/features/invoice-editor/model/editor-reducer.ts`), bukan TanStack Form/Query. Reducer murni menerima action creator yang sudah menghitung `Date`/item baru; reducer tidak melakukan fetch/IO. Batas panjang teks, clamp pajak 0–100, diskon/harga non-negatif, item maks. 60, auto-shift jatuh tempo, dan invalidasi undo ada di sini dan diuji.
- **LocalStorage**: kunci utama `fakturin.invoice.draft.v2` (JSON berisi state berbentuk `version: 1`, sama seperti prototipe). Bila v2 belum ada/rusak, kunci lama `fakturin.invoice.v1` dibaca dan dinormalisasi lalu otomatis ditulis ulang ke v2 saat ada perubahan; kunci lama tidak dihapus. Tidak ada data server/palsu yang disimpan seolah-olah di backend.
- **Hydration aman SSR**: `useSyncExternalStore` membedakan snapshot server (`false`, placeholder "Menyiapkan editor invoice…") dan klien (`true`); pembacaan localStorage terjadi di inisialisasi state klien setelah hidrasi, sehingga tidak ada mismatch tanggal/ID. Bila storage diblokir/penuh, aplikasi tetap jalan dengan contoh dan status error.
- **Undo** disimpan di state editor (`undo: { snapshot, message }`) untuk "Mulai baru"/"Muat contoh"; toast menampilkan tombol Urungkan.

## Integrasi API & TanStack Query

**Belum tersambung.** Tidak ada halaman yang memanggil API; smoke test memastikan nol request eksternal dan nol request ke `127.0.0.1:8080`.

- `NEXT_PUBLIC_API_URL` default `http://127.0.0.1:8080` (lihat `.env.example`; salin ke `.env.local` bila perlu). Dibaca lewat `getApiBaseUrl()` di `src/shared/api/http.ts`.
- `apiFetch<T>(path, options)` — fetch wrapper: gabung base URL, body JSON otomatis + header `Content-Type`, hormati header pemanggil, parse JSON/teks, lempar `ApiError { message, status, body }`; error jaringan → `ApiError` status 0; `AbortError` diteruskan agar bisa diabaikan TanStack Query.
- `AppProviders` (`src/app/providers/AppProviders.tsx`) memasang `QueryClientProvider` dengan `QueryClient` per pohon React dari `createQueryClient()` (default: `staleTime` 30 detik, `gcTime` 5 menit, `retry` 1 untuk query, `retry` 0 untuk mutation, `refetchOnWindowFocus` false).
- `src/features/invoice-sync/` berisi contoh server state yang **belum dipanggil halaman**: `invoiceApi.getApiHealth('/health')`, `listSavedInvoices('/invoices')`, `getSavedInvoice('/invoices/:id')`, `invoiceKeys`, `apiHealthQueryOptions`, `savedInvoicesQueryOptions`, `useApiHealth`, `useSavedInvoices`. **Path dan bentuk respons (`SavedInvoiceSummary`, `SavedInvoiceList`) adalah kontrak awal yang belum diverifikasi terhadap `mintools-api`** — sesuaikan dengan OpenAPI backend saat benar-benar disambungkan.
- **Orval** bersifat opsional dan belum dipasang/dikonfigurasi agar tidak mengunci kontrak yang belum final. Saat backend punya OpenAPI stabil: `npm i -D orval`, buat `orval.config.ts` dengan `input.target` spec backend dan `output.client: 'react-query'` ke folder `src/features/invoice-sync/api/generated/`, lalu ganti panggilan manual di `invoice-api.ts` dengan client hasil generate. Jangan arahkan halaman ke API sebelum kontrak & autentikasi siap; Fakturin tetap lokal-first.

### Catatan belajar TanStack Query (singkat)

- Query hanya untuk **server state** (data milik backend), bukan state form atau localStorage. Draf invoice tetap di reducer + localStorage.
- `queryKey` = alamat cache (contoh `['invoices','list']`); semua key dikumpulkan di `invoiceKeys`. `queryFn` menerima `{ signal }` untuk abort; `apiFetch` meneruskan `signal` ke `fetch`.
- `staleTime` = berapa lama data dianggap segar; `gcTime` = berapa lama data tak terpakai disimpan di memori; `retry` = percobaan ulang saat gagal.
- `queryOptions(...)` membuat definisi query yang bisa dipakai ulang oleh `useQuery` dan prefetch/invalidasi. `useQuery` mengembalikan `data`, `isPending`/`isLoading`, `isError`, `error`, `refetch`.
- Nanti untuk menyimpan ke server: `useMutation` lalu `queryClient.invalidateQueries({ queryKey: invoiceKeys.list() })` agar daftar di-refetch.
- Untuk sekarang provider sudah terpasang tetapi tidak ada query yang dijalankan halaman, jadi tidak ada request jaringan dari fitur inti.

## Pengujian & verifikasi

- `npm run lint` — bersih (0 error, 0 warning).
- `npm run typecheck` — bersih (`tsc --noEmit`, strict).
- `npm test` — **5 berkas, 43 tes lulus**: 16 tes inti invoice (port 15 tes `fakturin/tests/core.test.cjs`; tes `escapeHTML` diganti uji validasi ID item karena React JSX meng-escape teks otomatis), 13 reducer editor, 5 penyimpanan/migrasi draf, 7 `apiFetch`, 2 judul cetak.
- `npm run build` — sukses (Next 16.5.3 Turbopack): `/`, `/_not-found`, `/icon.svg`, `/invoice`, `/privasi` ter-prerender statis.
- `npm run smoke` — **23 langkah lulus** terhadap server produksi port 4310 di Edge headless 1440 px & 390 px: landing, CTA, contoh awal, edit, qty `1,5`, chip pajak, clamp 100%, diskon, nomor otomatis, tanggal +14, tambah/hapus item + fokus, `window.print` + judul berkas, semua tersimpan v2, Mulai baru + undo, Muat contoh, reload, migrasi v1→v2, media cetak + PDF A4 (94 KB), mobile, privasi, 404, nol request eksternal, nol error konsol/halaman. Artefak (7 screenshot + PDF) ditulis ke `test-output/` dan **di-gitignore**.
- `scripts/smoke.mjs` dengan CDP dijalankan di sandbox ini; secara normal cukup `npm run smoke` dengan Edge terpasang (atau `SMOKE_BROWSER_CHANNEL=chrome`).

### Catatan khusus sandbox pada konfigurasi

- `next.config.ts` menyetel `typescript.ignoreBuildErrors: true` karena sandbox workspace memblokir `spawn` proses `tsc` dari `next build` (`EPERM`). **Typecheck tetap wajib lewat `npm run typecheck` / `npm run check`**; build tetap mengompilasi seluruh bundel. Di mesin/CI normal, opsi ini boleh dihapus agar build ikut mengecek tipe.
- `experimental.workerThreads: true` + `experimental.cpus: 1` menghindari pool worker Next berbasis `fork` yang juga kena `EPERM`. Bisa dikembalikan ke default di luar sandbox.
- Vitest memakai `pool: 'threads'` dengan alasan serupa (default `forks` gagal `spawn EPERM`).

## Yang disederhanakan / diubah dari prototipe

- **Harga/Pro, waitlist, dan modal daftar minat tidak diport** — belum ada backend, pembayaran, atau komitmen harga; landing diganti katalog alat mintools dengan Fakturin sebagai tool live dan dua kandidat soon. FAQ disesuaikan.
- **Halaman privasi** diperbarui: tanpa Supabase, tanpa formulir daftar minat, tanpa email kontak fiktif; kunci storage faktual (`fakturin.invoice.draft.v2` + migrasi v1); menjelaskan belum ada akun/sinkronisasi dan bahwa halaman tidak memanggil API.
- **Ticker dan footer bersama** untuk semua halaman (prototipe punya ticker/footer varian per halaman); skip-link mengarah ke `#main` (bukan langsung ke form invoice). Footer penuh juga tampil di `/invoice` (disembunyikan saat cetak).
- **Input angka** memakai teks + `inputMode` (`decimal`/`numeric`) bukan `type="number"`, agar koma desimal Indonesia dan ketikan antara tetap nyaman; nilai tetap dinormalisasi di reducer. Tanggal memakai input `date` native (format tampilan tanggal mengikuti locale browser; pratinjau selalu format Indonesia).
- **"Muat contoh"** ditambahkan di toolbar pratinjau; prototipe hanya menampilkan contoh saat kunjungan pertama. Semua aksi mulai baru/muat contoh punya undo.
- **State ditulis ulang** dari manipulasi DOM prototipe menjadi reducer + React; `escapeHTML` tidak diperlukan lagi (JSX meng-escape), sedangkan normalisasi ID item diuji. Fokus otomatis setelah tambah/hapus item dipertahankan.
- **CSS**: blok harga & modal tidak dibawa; kelas yang tidak terpakai dari bagian landing (mis. `preview-mock`, `feature-exhibit`) masih tersisa. Semua warna/font dipetakan ke token, `@font-face` diganti `next/font/local`.
- **Cetak**: aturan cetak prototipe dipertahankan (A4, hanya `.doc`). Invoice dengan item sangat banyak (hingga 60) bisa berlanjut ke halaman berikutnya—tidak ada pemaksaan skala agar selalu satu halaman; invoice wajar (mis. contoh 2 item) muat satu halaman.
- **API**: `invoice-sync` hanya contoh belum terpakai; tidak ada data server palsu.

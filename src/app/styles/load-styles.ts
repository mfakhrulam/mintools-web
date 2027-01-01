/*
 * Titik masuk CSS global (app layer). Urutan impor = urutan cascade:
 * Tailwind v4 (global utama) → token → base → UI bersama → fitur → entity →
 * responsif → cetak.
 * Dikumpulkan di app layer supaya route tidak perlu deep-import CSS fitur.
 * Catatan: komponen generik (Button, Badge, Field/Input, chip ToggleGroup,
 * Toast, Tooltip, Header/Footer/Ticker) kini memakai utilitas Tailwind v4 +
 * shadcn/ui; ui.css lama sudah dihapus. CSS yang tersisa di bawah adalah
 * lapisan khas museum-zine: landing, dokumen A4, form invoice, form kwitansi,
 * form CV, legal, cetak.
 */
import '@/app/styles/globals.css';
import '@/shared/tokens/primitives.css';
import '@/shared/tokens/semantic.css';
import '@/shared/tokens/components.css';
import '@/shared/styles/base.css';
import '@/features/tool-catalog/ui/landing.css';
import '@/entities/invoice/ui/invoice-document.css';
import '@/entities/quotation/ui/quotation-document.css';
import '@/entities/kwitansi/ui/kwitansi-document.css';
import '@/entities/cv/ui/cv-document.css';
import '@/features/invoice-editor/ui/invoice-editor.css';
import '@/features/quotation-editor/ui/quotation-editor.css';
import '@/features/kwitansi-editor/ui/kwitansi-editor.css';
import '@/features/cv-editor/ui/cv-editor.css';
import '@/features/privacy-policy/ui/legal.css';
import '@/shared/styles/responsive.css';
import '@/features/invoice-editor/ui/invoice-print.css';
import '@/features/quotation-editor/ui/quotation-print.css';
import '@/features/kwitansi-editor/ui/kwitansi-print.css';
import '@/features/cv-editor/ui/cv-print.css';

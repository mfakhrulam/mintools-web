/*
 * Titik masuk CSS global (app layer). Urutan impor = urutan cascade:
 * token → base → UI bersama → fitur → entity → responsif → cetak.
 * Dikumpulkan di app layer supaya route tidak perlu deep-import CSS fitur.
 */
import '@/shared/tokens/primitives.css';
import '@/shared/tokens/semantic.css';
import '@/shared/tokens/components.css';
import '@/shared/styles/base.css';
import '@/shared/ui/ui.css';
import '@/features/tool-catalog/ui/landing.css';
import '@/entities/invoice/ui/invoice-document.css';
import '@/features/invoice-editor/ui/invoice-editor.css';
import '@/features/privacy-policy/ui/legal.css';
import '@/shared/styles/responsive.css';
import '@/features/invoice-editor/ui/invoice-print.css';

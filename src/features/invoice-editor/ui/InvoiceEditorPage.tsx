'use client';

import { Button, ButtonLink, Icon } from '@/shared/ui/atoms';
import { Toast } from '@/shared/ui/organisms';
import { useInvoiceEditor } from '../model';
import { InvoiceForm } from './InvoiceForm';
import { InvoicePreviewPanel } from './InvoicePreviewPanel';

/**
 * Route screen Fakturin. Route `app/invoice/page.tsx` hanya memanggil ini.
 * Semua state ada di useInvoiceEditor; komponen di bawahnya presentasional.
 */
export function InvoiceEditorPage() {
  const editor = useInvoiceEditor();
  const { invoice, totals, hydrated, actions } = editor;

  return (
    <div className="page-app">
      <div className="tool-shell container">
        <section className="tool-intro">
          <div className="tool-intro__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span className="eyebrow__hl">Fakturin Invoice · Tool #01 mintools</span>
            </p>
            <h1>
              Bikin invoice profesional, <em>langsung jadi.</em>
            </h1>
          </div>
          <div className="tool-intro__side">
            <p className="tool-intro__lead">
              Isi formulirnya, lihat hasilnya langsung di pratinjau. Kalau sudah pas, klik{' '}
              <strong>Unduh PDF</strong>. Gratis, tanpa daftar, dan datamu tetap di browser ini.
            </p>
            <ul className="tool-facts" role="list">
              <li>Tanpa daftar</li>
              <li>Auto-save</li>
              <li>PDF A4</li>
            </ul>
          </div>
        </section>

        <noscript>
          <div className="noscript-note">
            Fakturin butuh JavaScript untuk menghitung total dan menampilkan pratinjau invoice.
            Aktifkan JavaScript di browser ini, lalu muat ulang halaman.
          </div>
        </noscript>

        {hydrated ? (
          <>
            {invoice.sampleMode ? (
              <div className="sample-banner" id="sample-banner">
                <p>
                  <span className="sample-banner__dot" aria-hidden="true" />
                  <span>
                    <strong>Ini contoh data.</strong> Edit langsung untuk mencoba, atau mulai dari
                    formulir kosong.
                  </span>
                </p>
                <Button variant="outline" size="small" onClick={actions.startNew}>
                  Mulai dari kosong
                </Button>
              </div>
            ) : null}

            <div className="tool-layout">
              <section className="form-col" aria-labelledby="form-heading">
                <h2 className="sr-only" id="form-heading">
                  Formulir invoice
                </h2>
                <InvoiceForm invoice={invoice} totals={totals} actions={actions} />
              </section>
              <aside className="preview-col" aria-labelledby="preview-heading">
                <InvoicePreviewPanel
                  invoice={invoice}
                  saveStatus={editor.saveStatus}
                  actions={actions}
                />
              </aside>
            </div>
          </>
        ) : (
          <p className="noscript-note" role="status" aria-live="polite">
            Menyiapkan editor invoice…
          </p>
        )}
      </div>

      {hydrated ? (
        <>
          <div className="mobile-actions">
            <ButtonLink href="#invoice-preview" variant="outline">
              Lihat pratinjau
            </ButtonLink>
            <Button variant="primary" onClick={actions.downloadPdf}>
              <Icon name="download" size={17} />
              Unduh PDF
            </Button>
          </div>
          <Toast
            message={editor.toastMessage}
            actionLabel={editor.toastActionLabel}
            onAction={editor.undo ? actions.undoNew : undefined}
            onDismiss={actions.dismissToast}
            duration={editor.toastDuration}
          />
        </>
      ) : null}
    </div>
  );
}

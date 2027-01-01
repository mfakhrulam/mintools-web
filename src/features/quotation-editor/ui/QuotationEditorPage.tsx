'use client';

import { Button, ButtonLink, Icon } from '@/shared/ui/atoms';
import { Toast } from '@/shared/ui/organisms';
import { useQuotationEditor } from '../model';
import { QuotationForm } from './QuotationForm';
import { QuotationPreviewPanel } from './QuotationPreviewPanel';

/**
 * Route screen Surat Penawaran. Route `app/penawaran/page.tsx` hanya memanggil
 * ini. Semua state ada di useQuotationEditor; komponen di bawahnya presentasional.
 */
export function QuotationEditorPage() {
  const editor = useQuotationEditor();
  const { quotation, totals, hydrated, actions } = editor;

  return (
    <div className="page-app">
      <div className="tool-shell container">
        <section className="tool-intro">
          <div className="tool-intro__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span className="eyebrow__hl">Surat Penawaran · Tool #02 mintools</span>
            </p>
            <h1>
              Kirim penawaran rapi, <em>langsung siap dikirim.</em>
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
            Surat Penawaran butuh JavaScript untuk menghitung total dan menampilkan pratinjau
            penawaran. Aktifkan JavaScript di browser ini, lalu muat ulang halaman.
          </div>
        </noscript>

        {hydrated ? (
          <>
            {quotation.sampleMode ? (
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
                  Formulir surat penawaran
                </h2>
                <QuotationForm quotation={quotation} totals={totals} actions={actions} />
              </section>
              <aside className="preview-col" aria-labelledby="preview-heading">
                <QuotationPreviewPanel
                  quotation={quotation}
                  saveStatus={editor.saveStatus}
                  actions={actions}
                />
              </aside>
            </div>
          </>
        ) : (
          <p className="noscript-note" role="status" aria-live="polite">
            Menyiapkan editor surat penawaran…
          </p>
        )}
      </div>

      {hydrated ? (
        <>
          <div className="mobile-actions">
            <ButtonLink href="#quotation-preview" variant="outline">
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

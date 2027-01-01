'use client';

import { Button, ButtonLink, Icon } from '@/shared/ui/atoms';
import { Toast } from '@/shared/ui/organisms';
import { useKwitansiEditor } from '../model';
import { KwitansiForm } from './KwitansiForm';
import { KwitansiPreviewPanel } from './KwitansiPreviewPanel';

/**
 * Route screen Kwitansi. Route `app/kwitansi/page.tsx` hanya memanggil ini.
 * Semua state ada di useKwitansiEditor; komponen di bawahnya presentasional.
 */
export function KwitansiEditorPage() {
  const editor = useKwitansiEditor();
  const { kwitansi, hydrated, actions } = editor;

  return (
    <div className="page-app">
      <div className="tool-shell container">
        <section className="tool-intro">
          <div className="tool-intro__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span className="eyebrow__hl">Kwitansi · Tool #03 mintools</span>
            </p>
            <h1>
              Bukti bayar rapi, <em>langsung siap diserahkan.</em>
            </h1>
          </div>
          <div className="tool-intro__side">
            <p className="tool-intro__lead">
              Sudah terima pembayaran? Isi formulirnya, lihat terbilang dan pratinjaunya langsung.
              Kalau sudah pas, klik <strong>Unduh PDF</strong>. Gratis, tanpa daftar, dan datamu
              tetap di browser ini.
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
            Kwitansi butuh JavaScript untuk menulis terbilang otomatis dan menampilkan pratinjau
            kwitansi. Aktifkan JavaScript di browser ini, lalu muat ulang halaman.
          </div>
        </noscript>

        {hydrated ? (
          <>
            {kwitansi.sampleMode ? (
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
                  Formulir kwitansi
                </h2>
                <KwitansiForm kwitansi={kwitansi} actions={actions} />
              </section>
              <aside className="preview-col" aria-labelledby="preview-heading">
                <KwitansiPreviewPanel
                  kwitansi={kwitansi}
                  saveStatus={editor.saveStatus}
                  actions={actions}
                />
              </aside>
            </div>
          </>
        ) : (
          <p className="noscript-note" role="status" aria-live="polite">
            Menyiapkan editor kwitansi…
          </p>
        )}
      </div>

      {hydrated ? (
        <>
          <div className="mobile-actions">
            <ButtonLink href="#kwitansi-preview" variant="outline">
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

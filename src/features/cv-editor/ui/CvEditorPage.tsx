'use client';

import { Button, ButtonLink, Icon } from '@/shared/ui/atoms';
import { Toast } from '@/shared/ui/organisms';
import { useCvEditor } from '../model';
import { CvForm } from './CvForm';
import { CvPreviewPanel } from './CvPreviewPanel';

/**
 * Route screen CV. Route `app/cv/page.tsx` hanya memanggil ini.
 * Semua state ada di useCvEditor; komponen di bawahnya presentasional.
 */
export function CvEditorPage() {
  const editor = useCvEditor();
  const { cv, hydrated, actions } = editor;

  return (
    <div className="page-app">
      <div className="tool-shell container">
        <section className="tool-intro">
          <div className="tool-intro__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span className="eyebrow__hl">CV · Tool #04 mintools</span>
            </p>
            <h1>
              CV rapi, <em>siap dikirim.</em>
            </h1>
          </div>
          <div className="tool-intro__side">
            <p className="tool-intro__lead">
              Susun daftar riwayat hidup satu kolom yang bersih dan mudah dibaca mesin—cocok untuk
              pelajar, fresh graduate, dan profesional. Isi formulirnya, lihat pratinjaunya
              langsung, lalu klik <strong>Unduh PDF</strong>. Gratis, tanpa daftar, dan datamu tetap
              di browser ini.
            </p>
            <ul className="tool-facts" role="list">
              <li>Tanpa daftar</li>
              <li>Auto-save</li>
              <li>PDF A4</li>
              <li>Ramah ATS</li>
            </ul>
          </div>
        </section>

        <noscript>
          <div className="noscript-note">
            CV butuh JavaScript untuk menyusun pratinjau dan menyimpan draf di browser ini.
            Aktifkan JavaScript di browser ini, lalu muat ulang halaman.
          </div>
        </noscript>

        {hydrated ? (
          <>
            {cv.sampleMode ? (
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
                  Formulir CV
                </h2>
                <CvForm cv={cv} actions={actions} />
              </section>
              <aside className="preview-col" aria-labelledby="preview-heading">
                <CvPreviewPanel cv={cv} saveStatus={editor.saveStatus} actions={actions} />
              </aside>
            </div>
          </>
        ) : (
          <p className="noscript-note" role="status" aria-live="polite">
            Menyiapkan editor CV…
          </p>
        )}
      </div>

      {hydrated ? (
        <>
          <div className="mobile-actions">
            <ButtonLink href="#cv-preview" variant="outline">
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

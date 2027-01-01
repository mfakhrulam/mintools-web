import type { KwitansiState } from '@/entities/kwitansi';
import { KwitansiDocument } from '@/entities/kwitansi';
import { Button, Icon } from '@/shared/ui/atoms';
import type { KwitansiEditorActions, SaveStatus } from '../model';

const SAVE_LABEL: Record<SaveStatus, string> = {
  saved: 'Tersimpan otomatis di browser ini',
  saving: 'Menyimpan…',
  error: 'Penyimpanan browser tidak tersedia',
};

export interface KwitansiPreviewPanelProps {
  kwitansi: KwitansiState;
  saveStatus: SaveStatus;
  actions: Pick<KwitansiEditorActions, 'downloadPdf' | 'startNew' | 'loadSample'>;
}

/** Domain organism: kepala panel, toolbar status/aksi, dan dokumen A4 live. */
export function KwitansiPreviewPanel({
  kwitansi,
  saveStatus,
  actions,
}: KwitansiPreviewPanelProps) {
  return (
    <>
      <div className="preview-head">
        <div>
          <p className="preview-kicker">Live preview</p>
          <h2 className="preview-title" id="preview-heading">
            Pratinjau kwitansi.
          </h2>
        </div>
        <span className="preview-sticker" aria-hidden="true">
          A4 · PDF
        </span>
      </div>

      <div className="preview-toolbar">
        <span className="save-state" data-state={saveStatus} role="status" aria-live="polite">
          <span className="save-state__dot" aria-hidden="true" />
          <span>{SAVE_LABEL[saveStatus]}</span>
        </span>
        <div className="preview-toolbar__actions">
          <Button variant="onDark" size="small" onClick={actions.loadSample}>
            Muat contoh
          </Button>
          <Button variant="onDark" size="small" onClick={actions.startNew}>
            Mulai baru
          </Button>
          <Button variant="primary" onClick={actions.downloadPdf}>
            <Icon name="download" size={17} />
            Unduh PDF
          </Button>
        </div>
      </div>
      <p className="toolbar-note">
        Draf lokal · kunci mintools.kwitansi.draft.v1 · tanpa akun
      </p>

      <div className="paper-wrap">
        <KwitansiDocument kwitansi={kwitansi} />
      </div>

      <p className="preview-hint">
        <span className="preview-hint__icon" aria-hidden="true">
          i
        </span>
        <span>
          <strong>Mau jadi PDF?</strong> Klik <em>Unduh PDF</em>, lalu di dialog cetak pilih tujuan{' '}
          <em>Simpan sebagai PDF</em>.
        </span>
      </p>
    </>
  );
}

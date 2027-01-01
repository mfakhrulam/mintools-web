import type { QuotationState } from '@/entities/quotation';
import { QuotationDocument } from '@/entities/quotation';
import { Button, Icon } from '@/shared/ui/atoms';
import type { QuotationEditorActions, SaveStatus } from '../model';

const SAVE_LABEL: Record<SaveStatus, string> = {
  saved: 'Tersimpan otomatis di browser ini',
  saving: 'Menyimpan…',
  error: 'Penyimpanan browser tidak tersedia',
};

export interface QuotationPreviewPanelProps {
  quotation: QuotationState;
  saveStatus: SaveStatus;
  actions: Pick<QuotationEditorActions, 'downloadPdf' | 'startNew' | 'loadSample'>;
}

/** Domain organism: kepala panel, toolbar status/aksi, dan dokumen A4 live. */
export function QuotationPreviewPanel({
  quotation,
  saveStatus,
  actions,
}: QuotationPreviewPanelProps) {
  return (
    <>
      <div className="preview-head">
        <div>
          <p className="preview-kicker">Live preview</p>
          <h2 className="preview-title" id="preview-heading">
            Pratinjau penawaran.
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
        Draf lokal · kunci mintools.penawaran.draft.v1 · tanpa akun
      </p>

      <div className="paper-wrap">
        <QuotationDocument quotation={quotation} />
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

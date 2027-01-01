import type { QuotationState } from '@/entities/quotation';
import { LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { QuotationEditorActions } from '../model';

export interface TermsSectionProps {
  quotation: QuotationState;
  actions: QuotationEditorActions;
}

/** Domain organism: syarat & ketentuan serta catatan penawaran. */
export function TermsSection({ quotation, actions }: TermsSectionProps) {
  return (
    <section className="form-card" aria-labelledby="card-terms-title">
      <h3 className="form-card__title" id="card-terms-title">
        <span className="step-num" aria-hidden="true">
          6
        </span>
        Syarat &amp; ketentuan
      </h3>
      <FieldGroup className="field-grid">
        <LabeledTextarea
          id="terms"
          label="Syarat & ketentuan"
          rows={5}
          maxLength={2000}
          placeholder="Harga berlaku sampai tanggal tertera, skema pembayaran, hal di luar lingkup…"
          fieldClassName="field--full"
          value={quotation.terms}
          onChange={(event) => actions.setField('terms', event.target.value)}
        />
        <LabeledTextarea
          id="notes"
          label="Catatan"
          optional
          rows={3}
          maxLength={1500}
          placeholder="Ucapan terima kasih, kontak lanjutan, atau hal lain yang perlu disampaikan."
          fieldClassName="field--full"
          value={quotation.notes}
          onChange={(event) => actions.setField('notes', event.target.value)}
        />
      </FieldGroup>
      <p className="field-note">
        Tulis satu poin per baris. Blok syarat &amp; catatan muncul di pratinjau dan ikut tercetak.
      </p>
    </section>
  );
}

import type { InvoiceState } from '@/entities/invoice';
import { LabeledInput, LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { InvoiceEditorActions } from '../model';

export interface PaymentSectionProps {
  invoice: InvoiceState;
  actions: InvoiceEditorActions;
}

export function PaymentSection({ invoice, actions }: PaymentSectionProps) {
  return (
    <section className="form-card" aria-labelledby="card-payment-title">
      <h3 className="form-card__title" id="card-payment-title">
        <span className="step-num" aria-hidden="true">
          6
        </span>
        Pembayaran &amp; catatan
      </h3>
      <FieldGroup className="field-grid field-grid--payment">
        <LabeledInput
          id="pay-bank"
          label="Bank / e-wallet"
          type="text"
          maxLength={80}
          placeholder="BCA, Mandiri, QRIS…"
          value={invoice.payment.bank}
          onChange={(event) => actions.setField('payment.bank', event.target.value)}
        />
        <LabeledInput
          id="pay-name"
          label="Atas nama"
          type="text"
          maxLength={120}
          placeholder="Nama pemilik rekening"
          value={invoice.payment.accountName}
          onChange={(event) => actions.setField('payment.accountName', event.target.value)}
        />
        <LabeledInput
          id="pay-number"
          label="Nomor rekening / e-wallet"
          type="text"
          maxLength={80}
          placeholder="1234567890"
          spellCheck={false}
          value={invoice.payment.accountNumber}
          onChange={(event) => actions.setField('payment.accountNumber', event.target.value)}
        />
        <LabeledTextarea
          id="notes"
          label="Catatan"
          optional
          rows={3}
          maxLength={1500}
          placeholder="Cara pembayaran, termin, atau ucapan terima kasih."
          fieldClassName="field--full"
          value={invoice.notes}
          onChange={(event) => actions.setField('notes', event.target.value)}
        />
      </FieldGroup>
    </section>
  );
}

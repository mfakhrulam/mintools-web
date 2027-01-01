import type { QuotationState, QuotationTotals } from '@/entities/quotation';
import { Button, Icon } from '@/shared/ui/atoms';
import { LabeledInput, LabeledTextarea } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import type { QuotationEditorActions } from '../model';
import { ItemsSection } from './ItemsSection';
import { TaxSection } from './TaxSection';
import { TermsSection } from './TermsSection';

export interface QuotationFormProps {
  quotation: QuotationState;
  totals: QuotationTotals;
  actions: QuotationEditorActions;
}

/** Domain organism: formulir surat penawaran 6 bab. State & persistensi milik hook induk. */
export function QuotationForm({ quotation, totals, actions }: QuotationFormProps) {
  const { from, to, quotation: info } = quotation;

  return (
    <form
      id="quotation-form"
      autoComplete="off"
      noValidate
      onSubmit={(event) => event.preventDefault()}
    >
      <section className="form-card" aria-labelledby="card-info-title">
        <h3 className="form-card__title" id="card-info-title">
          <span className="step-num" aria-hidden="true">
            1
          </span>
          Info penawaran
        </h3>
        <FieldGroup className="field-grid field-grid--quotation">
          <LabeledInput
            id="quotation-number"
            label="Nomor penawaran"
            type="text"
            maxLength={80}
            placeholder="SP-2027-0001"
            spellCheck={false}
            value={info.number}
            onChange={(event) => actions.setField('quotation.number', event.target.value)}
            onBlur={actions.fillDefaultNumber}
          />
          <LabeledInput
            id="issue-date"
            label="Tanggal terbit"
            type="date"
            value={info.issueDate}
            onChange={(event) => actions.setField('quotation.issueDate', event.target.value)}
          />
          <LabeledInput
            id="valid-until"
            label="Berlaku sampai"
            type="date"
            value={info.validUntil}
            onChange={(event) => actions.setField('quotation.validUntil', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Berlaku sampai ikut bergeser +14 hari dari tanggal terbit selama belum kamu ubah manual.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-from-title">
        <h3 className="form-card__title" id="card-from-title">
          <span className="step-num" aria-hidden="true">
            2
          </span>
          Data usaha
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="from-name"
            label="Nama atau nama usaha"
            type="text"
            maxLength={120}
            placeholder="Contoh: Raka Pratama / Studio Raka"
            fieldClassName="field--full"
            value={from.name}
            onChange={(event) => actions.setField('from.name', event.target.value)}
          />
          <LabeledInput
            id="from-email"
            label="Email"
            type="email"
            maxLength={160}
            placeholder="nama@email.com"
            spellCheck={false}
            autoCapitalize="off"
            value={from.email}
            onChange={(event) => actions.setField('from.email', event.target.value)}
          />
          <LabeledInput
            id="from-phone"
            label="WhatsApp / telepon"
            optional
            type="tel"
            maxLength={60}
            placeholder="+62 812-0000-0000"
            value={from.phone}
            onChange={(event) => actions.setField('from.phone', event.target.value)}
          />
          <LabeledTextarea
            id="from-address"
            label="Alamat"
            optional
            rows={2}
            maxLength={400}
            placeholder="Jalan, kota, kode pos"
            fieldClassName="field--full"
            value={from.address}
            onChange={(event) => actions.setField('from.address', event.target.value)}
          />
        </FieldGroup>
      </section>

      <section className="form-card" aria-labelledby="card-to-title">
        <h3 className="form-card__title" id="card-to-title">
          <span className="step-num" aria-hidden="true">
            3
          </span>
          Data calon klien
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="to-name"
            label="Nama calon klien atau perusahaan"
            type="text"
            maxLength={120}
            placeholder="Contoh: PT Nusantara Kopi"
            fieldClassName="field--full"
            value={to.name}
            onChange={(event) => actions.setField('to.name', event.target.value)}
          />
          <LabeledInput
            id="to-email"
            label="Email calon klien"
            optional
            type="email"
            maxLength={160}
            placeholder="finance@klien.co.id"
            spellCheck={false}
            autoCapitalize="off"
            value={to.email}
            onChange={(event) => actions.setField('to.email', event.target.value)}
          />
          <LabeledInput
            id="to-phone"
            label="WhatsApp / telepon"
            optional
            type="tel"
            maxLength={60}
            placeholder="+62 812-0000-0000"
            value={to.phone}
            onChange={(event) => actions.setField('to.phone', event.target.value)}
          />
          <LabeledTextarea
            id="to-address"
            label="Alamat calon klien"
            optional
            rows={2}
            maxLength={400}
            placeholder="Alamat untuk dicantumkan di surat penawaran"
            fieldClassName="field--full"
            value={to.address}
            onChange={(event) => actions.setField('to.address', event.target.value)}
          />
        </FieldGroup>
      </section>

      <ItemsSection quotation={quotation} actions={actions} />
      <TaxSection quotation={quotation} totals={totals} actions={actions} />
      <TermsSection quotation={quotation} actions={actions} />

      <div className="form-actions">
        <p className="form-actions__hint">
          <Icon name="lock" size={16} />
          Data tersimpan otomatis di browser ini.
        </p>
        <Button variant="primary" size="large" onClick={actions.downloadPdf}>
          <Icon name="download" />
          Unduh PDF
        </Button>
      </div>
    </form>
  );
}

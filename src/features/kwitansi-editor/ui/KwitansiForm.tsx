import {
  MAX_NOTES,
  MAX_PAYER_NAME,
  MAX_PAYMENT_DETAIL,
  MAX_PLACE,
  MAX_PURPOSE,
  MAX_RECIPIENT_NAME,
  MAX_RECIPIENT_TITLE,
  MAX_REFERENCE,
  PAYMENT_METHODS,
  formatIDR,
  terbilangRupiahDisplay,
  type KwitansiState,
} from '@/entities/kwitansi';
import { Button, Icon } from '@/shared/ui/atoms';
import { LabeledInput, LabeledTextarea, NumberField } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/shadcn/toggle-group';
import type { KwitansiEditorActions } from '../model';

export interface KwitansiFormProps {
  kwitansi: KwitansiState;
  actions: KwitansiEditorActions;
}

/** Domain organism: formulir kwitansi 6 bab. State & persistensi milik hook induk. */
export function KwitansiForm({ kwitansi, actions }: KwitansiFormProps) {
  const info = kwitansi.kwitansi;

  return (
    <form
      id="kwitansi-form"
      autoComplete="off"
      noValidate
      onSubmit={(event) => event.preventDefault()}
    >
      <section className="form-card" aria-labelledby="card-info-title">
        <h3 className="form-card__title" id="card-info-title">
          <span className="step-num" aria-hidden="true">
            1
          </span>
          Informasi kwitansi
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="kwitansi-number"
            label="Nomor kwitansi"
            type="text"
            maxLength={80}
            placeholder="KW-2027-0001"
            spellCheck={false}
            value={info.number}
            onChange={(event) => actions.setField('kwitansi.number', event.target.value)}
            onBlur={actions.fillDefaultNumber}
          />
          <LabeledInput
            id="received-date"
            label="Tanggal terima"
            type="date"
            value={info.receivedDate}
            onChange={(event) => actions.setField('kwitansi.receivedDate', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Nomor kosong diisi ulang otomatis saat kamu meninggalkan kolom. Nomor naik berurutan
          saat memakai <strong>Mulai baru</strong>.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-payer-title">
        <h3 className="form-card__title" id="card-payer-title">
          <span className="step-num" aria-hidden="true">
            2
          </span>
          Sudah terima dari
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="payer-name"
            label="Nama pembayar"
            type="text"
            maxLength={MAX_PAYER_NAME}
            placeholder="Contoh: PT Nusantara Kopi atau nama orang"
            fieldClassName="field--full"
            value={kwitansi.payerName}
            onChange={(event) => actions.setField('payerName', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Tulis siapa yang menyerahkan uang agar kwitansi jelas sebagai bukti pembayaran.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-amount-title">
        <h3 className="form-card__title" id="card-amount-title">
          <span className="step-num" aria-hidden="true">
            3
          </span>
          Jumlah &amp; terbilang
        </h3>
        <FieldGroup className="field-grid">
          <NumberField
            id="amount"
            label="Jumlah diterima (Rp)"
            inputMode="numeric"
            fieldClassName="field--full"
            placeholder="2500000"
            value={kwitansi.amount}
            onValueChange={(value) => actions.setField('amount', value)}
          />
        </FieldGroup>
        <p className="field-note">
          Terbilang dihitung otomatis dari jumlah. Nominal dibulatkan ke rupiah penuh; angka
          kosong atau tidak valid dianggap Rp 0.
        </p>
        <div className="mini-totals kw-terbilang">
          <div className="mini-totals__row">
            <span>Jumlah diterima</span>
            <span>{formatIDR(kwitansi.amount)}</span>
          </div>
          <p className="kw-terbilang__label">Terbilang</p>
          <p className="kw-terbilang__words" role="status" aria-live="polite">
            {terbilangRupiahDisplay(kwitansi.amount)}
          </p>
        </div>
      </section>

      <section className="form-card" aria-labelledby="card-purpose-title">
        <h3 className="form-card__title" id="card-purpose-title">
          <span className="step-num" aria-hidden="true">
            4
          </span>
          Untuk pembayaran &amp; metode
        </h3>
        <FieldGroup className="field-grid">
          <LabeledTextarea
            id="purpose"
            label="Untuk pembayaran"
            rows={2}
            maxLength={MAX_PURPOSE}
            placeholder="Contoh: Pelunasan jasa pembuatan landing page"
            fieldClassName="field--full"
            value={kwitansi.purpose}
            onChange={(event) => actions.setField('purpose', event.target.value)}
          />
        </FieldGroup>
        <div className="mt-4 mb-4 flex flex-wrap items-center gap-2">
          <span
            id="payment-method-label"
            className="mr-0.5 font-mono text-[.6rem] leading-normal font-semibold tracking-[.05em] text-zine-ink-muted uppercase"
          >
            Metode pembayaran
          </span>
          <ToggleGroup
            aria-labelledby="payment-method-label"
            className="flex-wrap"
            value={[kwitansi.paymentMethod]}
            onValueChange={(groupValue) => {
              const next = groupValue[0];
              if (next === undefined) return;
              const preset = PAYMENT_METHODS.find((method) => method === next);
              if (preset) actions.setField('paymentMethod', preset);
            }}
          >
            {PAYMENT_METHODS.map((method) => (
              <ToggleGroupItem key={method} value={method}>
                {method}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="payment-detail"
            label="Detail pembayaran"
            optional
            type="text"
            maxLength={MAX_PAYMENT_DETAIL}
            placeholder="Bank, e-wallet, atau nomor referensi"
            value={kwitansi.paymentDetail}
            onChange={(event) => actions.setField('paymentDetail', event.target.value)}
          />
          <LabeledInput
            id="reference"
            label="Referensi invoice"
            optional
            type="text"
            maxLength={MAX_REFERENCE}
            placeholder="INV-2027-0007"
            spellCheck={false}
            value={kwitansi.reference}
            onChange={(event) => actions.setField('reference', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Pilih metode yang benar-benar dipakai. Detail dan referensi invoice boleh dikosongkan
          bila tidak ada.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-recipient-title">
        <h3 className="form-card__title" id="card-recipient-title">
          <span className="step-num" aria-hidden="true">
            5
          </span>
          Penerima &amp; tanda tangan
        </h3>
        <FieldGroup className="field-grid">
          <LabeledInput
            id="recipient-name"
            label="Nama penerima"
            type="text"
            maxLength={MAX_RECIPIENT_NAME}
            placeholder="Nama yang menerima uang"
            fieldClassName="field--full"
            value={kwitansi.recipientName}
            onChange={(event) => actions.setField('recipientName', event.target.value)}
          />
          <LabeledInput
            id="recipient-title"
            label="Jabatan penerima"
            optional
            type="text"
            maxLength={MAX_RECIPIENT_TITLE}
            placeholder="Contoh: Pemilik usaha / freelancer"
            value={kwitansi.recipientTitle}
            onChange={(event) => actions.setField('recipientTitle', event.target.value)}
          />
          <LabeledInput
            id="place"
            label="Tempat tanda tangan"
            optional
            type="text"
            maxLength={MAX_PLACE}
            placeholder="Bandung"
            value={kwitansi.place}
            onChange={(event) => actions.setField('place', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Tempat dan tanggal terima tercetak di atas tanda tangan. Kalau tempat dikosongkan, hanya
          tanggal yang tampil.
        </p>
      </section>

      <section className="form-card" aria-labelledby="card-notes-title">
        <h3 className="form-card__title" id="card-notes-title">
          <span className="step-num" aria-hidden="true">
            6
          </span>
          Catatan
        </h3>
        <FieldGroup className="field-grid">
          <LabeledTextarea
            id="notes"
            label="Catatan"
            optional
            rows={3}
            maxLength={MAX_NOTES}
            placeholder="Ucapan terima kasih atau keterangan tambahan."
            fieldClassName="field--full"
            value={kwitansi.notes}
            onChange={(event) => actions.setField('notes', event.target.value)}
          />
        </FieldGroup>
        <p className="field-note">
          Catatan muncul di pratinjau dan ikut tercetak bila diisi.
        </p>
      </section>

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

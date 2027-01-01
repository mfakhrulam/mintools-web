import {
  formatIDR,
  taxDisplayLabel,
  toNumber,
  type QuotationState,
  type QuotationTotals,
} from '@/entities/quotation';
import { LabeledInput, NumberField } from '@/shared/ui/molecules';
import { FieldGroup } from '@/shared/ui/shadcn/field';
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/shadcn/toggle-group';
import type { QuotationEditorActions } from '../model';

const TAX_PRESETS = [
  { rate: 0, label: 'Tanpa pajak' },
  { rate: 11, label: 'PPN 11%' },
] as const;

export interface TaxSectionProps {
  quotation: QuotationState;
  totals: QuotationTotals;
  actions: QuotationEditorActions;
}

/** Domain organism: pilihan cepat pajak, diskon, dan ringkasan angka. */
export function TaxSection({ quotation, totals, actions }: TaxSectionProps) {
  const activePreset = TAX_PRESETS.find(
    (preset) => Math.abs(toNumber(quotation.taxRate, 0) - preset.rate) < 0.0001,
  );

  return (
    <section className="form-card" aria-labelledby="card-tax-title">
      <h3 className="form-card__title" id="card-tax-title">
        <span className="step-num" aria-hidden="true">
          5
        </span>
        Diskon &amp; pajak
      </h3>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="mr-0.5 font-mono text-[.6rem] leading-normal font-semibold tracking-[.05em] text-zine-ink-muted uppercase">
          Pilihan cepat
        </span>
        <ToggleGroup
          aria-label="Pilihan cepat tarif pajak"
          className="flex-wrap"
          value={activePreset ? [String(activePreset.rate)] : []}
          onValueChange={(groupValue) => {
            const next = groupValue[0];
            if (next === undefined) return;
            const preset = TAX_PRESETS.find((item) => String(item.rate) === next);
            if (preset) actions.applyTaxPreset(preset.rate);
          }}
        >
          {TAX_PRESETS.map((preset) => (
            <ToggleGroupItem key={preset.rate} value={String(preset.rate)}>
              {preset.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <FieldGroup className="field-grid field-grid--tax">
        <LabeledInput
          id="tax-label"
          label="Label pajak"
          type="text"
          maxLength={30}
          placeholder="PPN"
          value={quotation.taxLabel}
          onChange={(event) => actions.setField('taxLabel', event.target.value)}
          onBlur={actions.fillDefaultTaxLabel}
        />
        <NumberField
          id="tax-rate"
          label="Pajak (%)"
          inputMode="decimal"
          value={quotation.taxRate}
          onValueChange={(value) => actions.setField('taxRate', value)}
        />
        <NumberField
          id="discount"
          label="Diskon (Rp)"
          inputMode="numeric"
          value={quotation.discount}
          onValueChange={(value) => actions.setField('discount', value)}
        />
      </FieldGroup>
      <p className="field-note">
        Diskon dikurangkan dulu, baru pajak dihitung dari sisa subtotal. Tarif PPN 11% hanya
        contoh—sesuaikan dengan status usaha dan ketentuan pajak yang berlaku.
      </p>
      <div className="mini-totals">
        <div className="mini-totals__row">
          <span>Subtotal</span>
          <span>{formatIDR(totals.subtotal)}</span>
        </div>
        <div className="mini-totals__row">
          <span>Diskon</span>
          <span>{totals.discount > 0 ? `− ${formatIDR(totals.discount)}` : formatIDR(0)}</span>
        </div>
        <div className="mini-totals__row">
          <span>{taxDisplayLabel(quotation.taxLabel, quotation.taxRate)}</span>
          <span>{formatIDR(totals.taxAmount)}</span>
        </div>
        <div className="mini-totals__row mini-totals__row--grand">
          <span>Total</span>
          <span>{formatIDR(totals.total)}</span>
        </div>
      </div>
    </section>
  );
}

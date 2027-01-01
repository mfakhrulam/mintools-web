import {
  MAX_ITEMS,
  formatIDR,
  lineTotal,
  type QuotationState,
} from '@/entities/quotation';
import { Button, Icon, IconButton } from '@/shared/ui/atoms';
import { LabeledInput, NumberField } from '@/shared/ui/molecules';
import type { QuotationEditorActions } from '../model';

export interface ItemsSectionProps {
  quotation: QuotationState;
  actions: QuotationEditorActions;
}

/** Domain organism: daftar item dinamis (maks. 60) + total per baris. */
export function ItemsSection({ quotation, actions }: ItemsSectionProps) {
  const atLimit = quotation.items.length >= MAX_ITEMS;

  return (
    <section className="form-card" aria-labelledby="card-items-title">
      <h3 className="form-card__title" id="card-items-title">
        <span className="step-num" aria-hidden="true">
          4
        </span>
        Item &amp; harga
      </h3>
      <div className="items" id="items-list">
        {quotation.items.map((item, index) => {
          const n = index + 1;
          return (
            <div className="item-block" data-item-id={item.id} key={item.id}>
              <div className="item-row">
                <LabeledInput
                  id={`item-desc-${item.id}`}
                  label="Deskripsi"
                  fieldClassName="item-row__desc"
                  type="text"
                  maxLength={300}
                  placeholder="Contoh: Jasa pembuatan landing page"
                  value={item.description}
                  onChange={(event) =>
                    actions.setItemField(item.id, 'description', event.target.value)
                  }
                  aria-label={`Deskripsi item ${n}`}
                />
                <NumberField
                  id={`item-qty-${item.id}`}
                  label="Qty"
                  fieldClassName="item-row__qty"
                  inputMode="decimal"
                  value={item.qty}
                  onValueChange={(value) => actions.setItemField(item.id, 'qty', value)}
                  aria-label={`Jumlah item ${n}`}
                />
                <NumberField
                  id={`item-price-${item.id}`}
                  label="Harga (Rp)"
                  fieldClassName="item-row__price"
                  inputMode="numeric"
                  value={item.unitPrice}
                  onValueChange={(value) => actions.setItemField(item.id, 'unitPrice', value)}
                  aria-label={`Harga satuan item ${n}`}
                />
                <IconButton
                  label={`Hapus item ${n}`}
                  className="item-row__remove"
                  onClick={() => actions.removeItem(item.id)}
                >
                  <Icon name="trash" />
                </IconButton>
              </div>
              <div className="item-block__foot">
                <span>Jumlah baris</span>
                <strong>{formatIDR(lineTotal(item))}</strong>
              </div>
            </div>
          );
        })}
      </div>
      <div className="items-actions">
        <Button variant="dashed" onClick={actions.addItem} disabled={atLimit}>
          <Icon name="plus" />
          Tambah item
        </Button>
        <span className="items-count" aria-live="polite">
          {atLimit ? `Maksimal ${MAX_ITEMS} item tercapai.` : ''}
        </span>
      </div>
    </section>
  );
}

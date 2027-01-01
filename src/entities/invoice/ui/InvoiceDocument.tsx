import { Fragment } from 'react';
import {
  calcTotals,
  formatDateID,
  formatIDR,
  formatQty,
  lineTotal,
  taxDisplayLabel,
  type InvoiceState,
} from '../model';

function compact(parts: Array<string | undefined>): string[] {
  return parts.map((part) => (part ?? '').trim()).filter(Boolean);
}

/** Email/telepon dipisah titik tengah, sama seperti prototipe. */
function MetaLine({ parts }: { parts: string[] }) {
  if (parts.length === 0) return null;
  return (
    <div className="doc__contact">
      {parts.map((part, index) => (
        <Fragment key={`${part}-${index}`}>
          {index > 0 ? (
            <span className="doc__dot" aria-hidden="true">
              ·
            </span>
          ) : null}
          <span>{part}</span>
        </Fragment>
      ))}
    </div>
  );
}

export interface InvoiceDocumentProps {
  invoice: InvoiceState;
}

/**
 * Pratinjau dokumen A4. Entity-aware & presentational: menerima InvoiceState
 * dan menghitung total lewat model entity, tanpa state/fetch lokal fitur.
 * Teks dirender sebagai React nodes sehingga otomatis ter-escape.
 */
export function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  const totals = calcTotals(invoice.items, invoice.discount, invoice.taxRate);
  const number = invoice.invoice.number.trim();
  const fromName = invoice.from.name.trim();
  const clientName = invoice.to.name.trim();
  const fromMeta = compact([invoice.from.email, invoice.from.phone]);
  const clientMeta = compact([invoice.to.email]);
  const fromAddress = invoice.from.address.trim();
  const clientAddress = invoice.to.address.trim();
  const bank = invoice.payment.bank.trim();
  const accountName = invoice.payment.accountName.trim();
  const accountNumber = invoice.payment.accountNumber.trim();
  const notes = invoice.notes.trim();
  const hasPayment = Boolean(bank || accountName || accountNumber);
  const hasBottom = hasPayment || Boolean(notes);

  return (
    <article id="invoice-preview" className="doc" aria-label="Pratinjau invoice">
      <header className="doc__header">
        <div className="doc__sender">
          <div className={`doc__sender-name${fromName ? '' : ' is-placeholder'}`}>
            {fromName || 'Nama usahamu'}
          </div>
          <MetaLine parts={fromMeta} />
          {fromAddress ? <div className="doc__address doc__multiline">{fromAddress}</div> : null}
        </div>
        <div className="doc__meta">
          <div className="doc__title">Invoice</div>
          <div className="doc__number">{number || '—'}</div>
          <dl className="doc__dates">
            <div>
              <dt>Terbit</dt>
              <dd>{formatDateID(invoice.invoice.issueDate)}</dd>
            </div>
            <div>
              <dt>Jatuh tempo</dt>
              <dd>{formatDateID(invoice.invoice.dueDate)}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="doc__billto">
        <h3 className="doc__label">Ditagihkan kepada</h3>
        <div className={`doc__client-name${clientName ? '' : ' is-placeholder'}`}>
          {clientName || 'Nama klien'}
        </div>
        <MetaLine parts={clientMeta} />
        {clientAddress ? (
          <div className="doc__address doc__multiline">{clientAddress}</div>
        ) : null}
      </section>

      <section className="doc__items" aria-label="Rincian item">
        <table className="doc__table">
          <thead>
            <tr>
              <th scope="col">Deskripsi</th>
              <th scope="col" className="num col-qty">
                Qty
              </th>
              <th scope="col" className="num col-price">
                Harga satuan
              </th>
              <th scope="col" className="num">
                Jumlah
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => {
              const description = item.description.trim();
              return (
                <tr key={item.id}>
                  <td className={`doc__desc${description ? '' : ' is-placeholder'}`}>
                    {description || 'Deskripsi pekerjaan'}
                  </td>
                  <td className="num col-qty">{formatQty(item.qty)}</td>
                  <td className="num col-price">{formatIDR(item.unitPrice)}</td>
                  <td className="num">{formatIDR(lineTotal(item))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="doc__summary" aria-label="Ringkasan pembayaran">
        <div className="doc__sum-row">
          <span>Subtotal</span>
          <span>{formatIDR(totals.subtotal)}</span>
        </div>
        {totals.discount > 0 ? (
          <div className="doc__sum-row">
            <span>Diskon</span>
            <span>− {formatIDR(totals.discount)}</span>
          </div>
        ) : null}
        {totals.taxRate > 0 ? (
          <div className="doc__sum-row">
            <span>{taxDisplayLabel(invoice.taxLabel, invoice.taxRate)}</span>
            <span>{formatIDR(totals.taxAmount)}</span>
          </div>
        ) : null}
        <div className="doc__grand-total">
          <span>Total</span>
          <span>{formatIDR(totals.total)}</span>
        </div>
      </section>

      {hasBottom ? (
        <section className="doc__bottom">
          {hasPayment ? (
            <div className="doc__payment">
              <h3 className="doc__label">Pembayaran</h3>
              {bank ? <div className="doc__pay-bank">{bank}</div> : null}
              {accountNumber ? <div className="doc__pay-number">{accountNumber}</div> : null}
              {accountName ? <div className="doc__pay-name">a.n. {accountName}</div> : null}
            </div>
          ) : null}
          {notes ? (
            <div className="doc__notes">
              <h3 className="doc__label">Catatan</h3>
              <p className="doc__multiline">{notes}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      <footer className="doc__footer">
        <span>Dibuat dengan Fakturin · mintools</span>
        <span>{number}</span>
      </footer>
    </article>
  );
}

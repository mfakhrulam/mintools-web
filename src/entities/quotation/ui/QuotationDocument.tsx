import { Fragment } from 'react';
import {
  calcTotals,
  formatDateID,
  formatIDR,
  formatQty,
  lineTotal,
  taxDisplayLabel,
  type QuotationState,
} from '../model';

function compact(parts: Array<string | undefined>): string[] {
  return parts.map((part) => (part ?? '').trim()).filter(Boolean);
}

/** Email/telepon dipisah titik tengah, sama seperti dokumen invoice. */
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

export interface QuotationDocumentProps {
  quotation: QuotationState;
}

/**
 * Pratinjau dokumen Surat Penawaran A4. Entity-aware & presentasional:
 * menerima QuotationState dan menghitung total lewat model entity, tanpa
 * state/fetch lokal fitur. Kelas dasar `.doc*` dipinjam dari dokumen invoice
 * agar bahasa visual museum-zine-nya sama; bagian khas penawaran (blok
 * syarat & tanda tangan) diatur di `quotation-document.css`.
 */
export function QuotationDocument({ quotation }: QuotationDocumentProps) {
  const totals = calcTotals(quotation.items, quotation.discount, quotation.taxRate);
  const info = quotation.quotation;
  const number = info.number.trim();
  const fromName = quotation.from.name.trim();
  const clientName = quotation.to.name.trim();
  const fromMeta = compact([quotation.from.email, quotation.from.phone]);
  const clientMeta = compact([quotation.to.email, quotation.to.phone]);
  const fromAddress = quotation.from.address.trim();
  const clientAddress = quotation.to.address.trim();
  const terms = quotation.terms.trim();
  const notes = quotation.notes.trim();
  const hasClosing = Boolean(terms || notes);

  return (
    <article
      id="quotation-preview"
      className="doc doc--quotation"
      aria-label="Pratinjau surat penawaran"
    >
      <header className="doc__header">
        <div className="doc__sender">
          <div className={`doc__sender-name${fromName ? '' : ' is-placeholder'}`}>
            {fromName || 'Nama usahamu'}
          </div>
          <MetaLine parts={fromMeta} />
          {fromAddress ? <div className="doc__address doc__multiline">{fromAddress}</div> : null}
        </div>
        <div className="doc__meta">
          <div className="doc__title">Surat Penawaran</div>
          <div className="doc__number">{number || '—'}</div>
          <dl className="doc__dates">
            <div>
              <dt>Terbit</dt>
              <dd>{formatDateID(info.issueDate)}</dd>
            </div>
            <div>
              <dt>Berlaku sampai</dt>
              <dd>{formatDateID(info.validUntil)}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="doc__billto">
        <h3 className="doc__label">Kepada Yth.</h3>
        <div className={`doc__client-name${clientName ? '' : ' is-placeholder'}`}>
          {clientName || 'Nama calon klien'}
        </div>
        <MetaLine parts={clientMeta} />
        {clientAddress ? (
          <div className="doc__address doc__multiline">{clientAddress}</div>
        ) : null}
      </section>

      <section className="doc__items" aria-label="Rincian penawaran">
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
            {quotation.items.map((item) => {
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

      <section className="doc__summary" aria-label="Ringkasan penawaran">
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
            <span>{taxDisplayLabel(quotation.taxLabel, quotation.taxRate)}</span>
            <span>{formatIDR(totals.taxAmount)}</span>
          </div>
        ) : null}
        <div className="doc__grand-total">
          <span>Total</span>
          <span>{formatIDR(totals.total)}</span>
        </div>
      </section>

      <div className="doc__closing">
        {hasClosing ? (
          <div className="doc__closing-main">
            {terms ? (
              <section className="doc__terms">
                <h3 className="doc__label">Syarat &amp; Ketentuan</h3>
                <p className="doc__terms-text doc__multiline">{terms}</p>
              </section>
            ) : null}
            {notes ? (
              <section className="doc__notes">
                <h3 className="doc__label">Catatan</h3>
                <p className="doc__multiline">{notes}</p>
              </section>
            ) : null}
          </div>
        ) : null}
        <section className="doc__sign" aria-label="Tanda tangan">
          <p className="doc__sign-place">Hormat kami,</p>
          <div className="doc__sign-space" aria-hidden="true" />
          <p className={`doc__sign-name${fromName ? '' : ' is-placeholder'}`}>
            {fromName || 'Nama usahamu'}
          </p>
        </section>
      </div>

      <footer className="doc__footer">
        <span>Dibuat dengan mintools</span>
        <span>{number || 'Surat Penawaran'}</span>
      </footer>
    </article>
  );
}

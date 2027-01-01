import {
  formatDateID,
  formatIDR,
  terbilangRupiahDisplay,
  type KwitansiState,
} from '../model';

export interface KwitansiDocumentProps {
  kwitansi: KwitansiState;
}

/**
 * Pratinjau dokumen Kwitansi A4. Entity-aware & presentasional: menerima
 * KwitansiState dan menghitung terbilang lewat model entity, tanpa state/fetch
 * lokal fitur. Kelas dasar `.doc*` dipinjam dari dokumen invoice agar bahasa
 * visual museum-zine-nya sama; bagian khas kwitansi (stempel LUNAS, blok
 * "Sudah terima dari", jumlah besar, tanda tangan) diatur di
 * `kwitansi-document.css`. Teks dirender sebagai React nodes (ter-escape).
 */
export function KwitansiDocument({ kwitansi }: KwitansiDocumentProps) {
  const info = kwitansi.kwitansi;
  const number = info.number.trim();
  const payerName = kwitansi.payerName.trim();
  const purpose = kwitansi.purpose.trim();
  const paymentDetail = kwitansi.paymentDetail.trim();
  const reference = kwitansi.reference.trim();
  const place = kwitansi.place.trim();
  const recipientName = kwitansi.recipientName.trim();
  const recipientTitle = kwitansi.recipientTitle.trim();
  const notes = kwitansi.notes.trim();
  const amount = kwitansi.amount;
  const terbilang = terbilangRupiahDisplay(amount);
  const method = kwitansi.paymentMethod;
  const signaturePlace = [place, formatDateID(info.receivedDate)]
    .map((part) => part.trim())
    .filter((part) => part && part !== '—')
    .join(', ');

  return (
    <article
      id="kwitansi-preview"
      className="doc doc--kwitansi"
      aria-label="Pratinjau kwitansi"
    >
      <header className="doc__header doc__header--kwitansi">
        <div className="doc__sender">
          <div className="kw__brand">mintools</div>
          <div className="doc__title">Kwitansi</div>
          <div className="doc__number">{number || '—'}</div>
        </div>
        <div className="doc__meta kw__meta">
          <dl className="doc__dates">
            <div>
              <dt>Tanggal terima</dt>
              <dd>{formatDateID(info.receivedDate)}</dd>
            </div>
          </dl>
          {amount > 0 ? (
            <span className="kw__stamp" aria-hidden="true">
              Lunas
            </span>
          ) : null}
        </div>
      </header>

      <section className="kw__row" aria-label="Sudah terima dari">
        <h3 className="doc__label">Sudah terima dari</h3>
        <div className={`kw__payer${payerName ? '' : ' is-placeholder'}`}>
          {payerName || 'Nama pembayar'}
        </div>
      </section>

      <section className="kw__row" aria-label="Uang sejumlah">
        <h3 className="doc__label">Uang sejumlah</h3>
        <p className="kw__words">{terbilang}</p>
      </section>

      <section className="kw__row" aria-label="Untuk pembayaran">
        <h3 className="doc__label">Untuk pembayaran</h3>
        <p className={`kw__purpose doc__multiline${purpose ? '' : ' is-placeholder'}`}>
          {purpose || 'Keperluan pembayaran'}
        </p>
      </section>

      <section className="kw__amount" aria-label="Jumlah pembayaran">
        <div className="kw__amount-box">
          <span className="kw__amount-label">Jumlah</span>
          <span className="kw__amount-value">{formatIDR(amount)}</span>
        </div>
        <dl className="kw__pay">
          <div>
            <dt>Metode</dt>
            <dd>{method}</dd>
          </div>
          {paymentDetail ? (
            <div>
              <dt>Detail</dt>
              <dd>{paymentDetail}</dd>
            </div>
          ) : null}
          {reference ? (
            <div>
              <dt>Referensi</dt>
              <dd>{reference}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <div className="kw__closing">
        {notes ? (
          <section className="kw__notes">
            <h3 className="doc__label">Catatan</h3>
            <p className="doc__multiline">{notes}</p>
          </section>
        ) : null}
        <section className="kw__sign" aria-label="Tanda tangan penerima">
          <p className="kw__sign-place">{signaturePlace || 'Tempat, tanggal'}</p>
          <p className="kw__sign-role">Penerima,</p>
          <div className="kw__sign-space" aria-hidden="true" />
          <p className={`kw__sign-name${recipientName ? '' : ' is-placeholder'}`}>
            {recipientName || 'Nama penerima'}
          </p>
          {recipientTitle ? <p className="kw__sign-title">{recipientTitle}</p> : null}
        </section>
      </div>

      <footer className="doc__footer">
        <span>Dibuat dengan mintools</span>
        <span>{number || 'Kwitansi'}</span>
      </footer>
    </article>
  );
}

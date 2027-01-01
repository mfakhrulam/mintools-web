import { ButtonLink, Eyebrow, Icon } from '@/shared/ui/atoms';

export default function NotFound() {
  return (
    <div className="legal container">
      <div className="legal__head">
        <Eyebrow highlight>404 · halaman hilang</Eyebrow>
        <h1>Nggak ketemu.</h1>
        <p className="script">mungkin salah ketik alamat.</p>
        <p className="legal__lead">
          Halaman yang kamu cari tidak ada. Kembali ke beranda mintools atau langsung buka Fakturin
          Invoice, Surat Penawaran, Kwitansi, atau CV.
        </p>
      </div>
      <div className="legal__back">
        <ButtonLink href="/" variant="ink">
          <Icon name="arrow-left" size={17} />
          Kembali ke beranda
        </ButtonLink>
        <ButtonLink href="/invoice" variant="primary">
          Buka Fakturin
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/penawaran" variant="ink">
          Buka Surat Penawaran
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/kwitansi" variant="primary">
          Buka Kwitansi
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/cv" variant="ink">
          Buka CV
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
      </div>
    </div>
  );
}

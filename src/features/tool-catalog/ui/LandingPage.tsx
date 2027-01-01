import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge, ButtonLink, Eyebrow, Icon, TapeLabel } from '@/shared/ui/atoms';
import { CATALOG_TOOLS, groupToolsByCategory } from '../model/tools';

const TOOL_GROUPS = groupToolsByCategory(CATALOG_TOOLS);

const FAQ_ITEMS: readonly { question: string; answer: ReactNode }[] = [
  {
    question: 'mintools itu apa?',
    answer: (
      <p>
         mintools adalah kumpulan alat bantu rapi yang jalan di browser untuk siapa saja—pekerja
         lepas, usaha kecil, pelajar, fresh graduate, profesional, tim, sampai kebutuhan harian.
         Alat yang sudah live adalah <strong>Fakturin Invoice</strong>,{' '}
         <strong>Surat Penawaran</strong>, <strong>Kwitansi</strong>, dan <strong>CV</strong>
         —semuanya lokal-first dan bisa dipakai gratis.
      </p>
    ),
  },
  {
    question: 'Fakturin beneran gratis?',
    answer: (
      <p>
        Ya. Kamu bisa membuat dan mengunduh invoice PDF tanpa bayar dan tanpa daftar. Saat ini belum
        ada akun, langganan, atau kartu kredit yang diminta.
      </p>
    ),
  },
  {
    question: 'Apakah datanya aman?',
    answer: (
      <p>
         Data yang kamu isi—nama, kontak, item, nomor rekening, sampai riwayat kerja dan pendidikan
         untuk CV—disimpan di penyimpanan browser perangkatmu dan tidak dikirim ke server mintools.
         Karena itu, kalau memakai komputer bersama, jangan tinggalkan datanya dan bersihkan data
         browser kalau perlu.
      </p>
    ),
  },
  {
    question: 'Bagaimana cara mengunduh PDF?',
    answer: (
      <p>
        Klik tombol <strong>Unduh PDF</strong>. Di dialog cetak yang muncul, pilih tujuan{' '}
        <strong>Simpan sebagai PDF</strong> (atau <em>Save as PDF</em>), lalu klik Simpan. Di
        ponsel, pilih <em>Cetak</em> lalu <em>Simpan sebagai PDF</em>.
      </p>
    ),
  },
  {
    question: 'Apakah invoice ini sah untuk keperluan pajak?',
    answer: (
      <p>
        Invoice Fakturin adalah dokumen komersial, bukan faktur pajak resmi atau pengganti laporan
        pajak. Untuk keperluan pajak, sesuaikan dengan ketentuan dan status usahamu—misalnya apakah
        kamu sudah terdaftar PKP. Kolom pajak bisa diubah atau dikosongkan.
      </p>
    ),
  },
  {
    question: 'Bagaimana diskon dan pajak dihitung?',
    answer: (
      <p>
        Subtotal dijumlahkan dari semua item. Diskon (dalam Rupiah) dikurangkan dari subtotal, lalu
        pajak dihitung dari sisa tersebut. Contoh: subtotal Rp 3.200.000, diskon Rp 0, PPN 11% →
        total Rp 3.552.000.
      </p>
    ),
  },
  {
    question: 'Apakah datanya bisa dipakai di perangkat lain?',
    answer: (
      <p>
         Draf invoice, surat penawaran, kwitansi, dan CV tersimpan per browser dan perangkat, jadi
         tidak otomatis pindah perangkat atau muncul di mode penyamaran. Sinkronisasi lewat akun
         opsional masih direncanakan; fitur inti akan tetap bisa dipakai tanpa login.
      </p>
    ),
  },
];

const AUDIENCE = [
  'Pekerja lepas',
  'Usaha kecil',
  'Tim & komunitas',
  'Pelajar & mahasiswa',
  'Pengurus acara',
  'Kebutuhan harian',
] as const;

const PRINCIPLES = [
  {
    num: '01',
    tone: 'yellow',
    glyph: 'Rp',
    badge: { label: 'Lokal', tone: 'cream' },
    title: 'Format Indonesia.',
    body: 'Rupiah pakai pemisah ribuan, tanggal pakai nama bulan Indonesia. Tinggal isi, nggak perlu atur format.',
  },
  {
    num: '02',
    tone: 'blue',
    glyph: 'Save',
    badge: { label: 'Auto', tone: 'yellow' },
    title: 'Tersimpan otomatis.',
    body: 'Draf invoice, surat penawaran, kwitansi, dan CV disimpan di browser. Salah ketik atau belum selesai? Tinggal lanjut nanti.',
  },
  {
    num: '03',
    tone: 'magenta',
    glyph: 'lock',
    badge: { label: 'Privat', tone: 'yellow' },
    title: 'Data tetap di perangkatmu.',
    body: 'Data invoice, penawaran, kwitansi, dan CV nggak dikirim ke server. Nggak ada akun, nggak ada pelacak.',
  },
  {
    num: '04',
    tone: 'orange',
    glyph: 'Free',
    badge: { label: 'Gratis', tone: 'ink' },
    title: 'Tanpa daftar.',
    body: 'Buka halamannya, isi, unduh. Nggak ada verifikasi email, kartu kredit, atau langganan tersembunyi.',
  },
] as const;

/** Route screen `/`. Konten katalog berasal dari model lokal, bukan server. */
export function LandingPage() {
  return (
    <div className="page-home">
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <Eyebrow highlight className="hero__eyebrow">
              Toolbox rapi buat siapa saja
            </Eyebrow>
            <h1>
              <span className="hero__big">Alat rapi.</span>
              <span className="hero__script">kerja tanpa ribet.</span>
            </h1>
            <p className="hero__lead">
              mintools mengumpulkan alat bantu kecil yang jalan di browser untuk siapa saja—pekerja
               lepas, usaha kecil, pelajar, fresh graduate, profesional, tim, sampai kebutuhan
               harian. Mulai dari Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV: bikin
               invoice, penawaran, kwitansi, sampai riwayat hidup yang rapi dan profesional dalam
               hitungan menit, langsung dari browser—gratis, tanpa daftar, dan datamu tetap di
               perangkatmu.
            </p>
            <div className="hero__actions">
              <ButtonLink href="/invoice" variant="ink" size="large">
                Buka Fakturin Invoice
                <Icon name="arrow-right" />
              </ButtonLink>
              <ButtonLink href="#alat" variant="ghost" size="large">
                Lihat koleksi alat
              </ButtonLink>
            </div>
            <ul className="hero__checks" role="list">
              <li>
                <span className="check-dot" aria-hidden="true">
                  ✓
                </span>
                Fakturin, Surat Penawaran, Kwitansi &amp; CV sudah live
              </li>
              <li>
                <span className="check-dot" aria-hidden="true">
                  ✓
                </span>
                Tanpa daftar
              </li>
              <li>
                <span className="check-dot" aria-hidden="true">
                  ✓
                </span>
                Data tetap di browser
              </li>
            </ul>
            <nav className="chapter-nav" aria-label="Lompat ke bab">
              <a className="is-active" href="#alat">
                <span className="chapter-nav__num">01</span>Alat
              </a>
              <a href="#cara-kerja">
                <span className="chapter-nav__num">02</span>Cara kerja
              </a>
              <a href="#prinsip">
                <span className="chapter-nav__num">03</span>Prinsip
              </a>
              <a href="#faq">
                <span className="chapter-nav__num">04</span>FAQ
              </a>
            </nav>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <span className="hero__dots" />
            <span className="hero__shape" />
            <div className="hero-exhibit">
              <span className="hero-exhibit__tag">Fakturin · Tool #01 · live</span>
              <div className="hero-paper">
                <div className="hero-paper__top">
                  <div>
                    <div className="hero-paper__brand">Fakturin Invoice</div>
                    <div className="hero-paper__mini">mintools · Studio Raka</div>
                  </div>
                  <div className="hero-paper__inv">
                    <span>Invoice</span>
                    <strong>#INV-2026-0001</strong>
                  </div>
                </div>
                <div className="hero-paper__to">
                  <span className="hero-paper__label">Ditagihkan kepada</span>
                  <strong>PT Nusantara Kopi</strong>
                  <span>finance@nusantarakopi.co.id</span>
                </div>
                <div className="hero-paper__table">
                  <div className="hero-paper__row hero-paper__row--head">
                    <span>Deskripsi</span>
                    <span>Jumlah</span>
                  </div>
                  <div className="hero-paper__row">
                    <span>Jasa pembuatan landing page</span>
                    <span>Rp 2.500.000</span>
                  </div>
                  <div className="hero-paper__row">
                    <span>
                      Revisi desain tambahan <small>2 × Rp 350.000</small>
                    </span>
                    <span>Rp 700.000</span>
                  </div>
                </div>
                <div className="hero-paper__totals">
                  <div>
                    <span>Subtotal</span>
                    <span>Rp 3.200.000</span>
                  </div>
                  <div>
                    <span>PPN 11%</span>
                    <span>Rp 352.000</span>
                  </div>
                </div>
                <div className="hero-paper__grand">
                  <span>Total</span>
                  <span>Rp 3.552.000</span>
                </div>
                <div className="hero-paper__foot">
                  <span>Jatuh tempo 12 Januari 2027</span>
                  <span>Terima kasih!</span>
                </div>
              </div>
              <div className="hero-exhibit__meta">
                <span>A4 · 1 halaman</span>
                <span>PDF siap kirim</span>
              </div>
              <span className="hero-sticker hero-sticker--pdf">Live sekarang →</span>
            </div>
          </div>
        </div>
      </section>

      <section className="audience" aria-label="Cocok untuk berbagai kebutuhan">
        <div className="container audience__inner">
          <span className="audience__label">Cocok untuk</span>
          <ul className="audience__list" role="list">
            {AUDIENCE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="chapter chapter--green" id="alat">
        <div className="container">
          <header className="chapter__header">
            <TapeLabel>Bab 01 · Koleksi alat</TapeLabel>
            <h2 className="chapter__title">
              Satu toolbox.
              <br />
              Banyak beres.
            </h2>
            <p className="chapter__script">mulai dari invoice sampai CV.</p>
            <p className="chapter__lead">
              Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV sudah live dan gratis untuk siapa
              saja. Semuanya dibuat dengan prinsip yang sama: rapi, lokal-first, tanpa ribet.
            </p>
          </header>

          {TOOL_GROUPS.map((group) => (
            <section
              className="tool-category"
              key={group.category.id}
              aria-labelledby={`kategori-${group.category.id}`}
            >
              <header className="tool-category__header">
                <h3 className="tool-category__title" id={`kategori-${group.category.id}`}>
                  {group.category.label}
                </h3>
                <p className="tool-category__blurb">{group.category.blurb}</p>
              </header>

              <div className="tool-grid">
                {group.tools.map((tool) => {
                  const live = tool.status === 'live';
                  return (
                    <article
                      className={`tool-card ${live ? 'tool-card--live' : 'tool-card--soon'}`}
                      key={tool.id}
                    >
                      <div className={`tool-card__art tool-card__art--${tool.artTone}`}>
                        <span className="tool-card__num">#{tool.index}</span>
                        <Badge tone={live ? 'green' : 'yellow'}>{live ? 'Live' : 'Segera'}</Badge>
                        <span className="tool-card__glyph" aria-hidden="true">
                          {tool.glyph}
                        </span>
                      </div>
                      <div className="tool-card__body">
                        <p className="tool-card__kicker">{tool.kicker}</p>
                        <h4 className="tool-card__title">{tool.name}</h4>
                        <p className="tool-card__desc">{tool.description}</p>
                        <ul className="tool-card__list" role="list">
                          {tool.bullets.map((bullet) => (
                            <li key={bullet}>{bullet}</li>
                          ))}
                        </ul>
                        <div className="tool-card__foot">
                          {live && tool.href ? (
                            <ButtonLink href={tool.href} variant="ink" size="small">
                              {tool.ctaLabel ?? `Buka ${tool.name}`}
                              <Icon name="arrow-right" size={16} />
                            </ButtonLink>
                          ) : (
                            <span className="tool-card__status tool-card__status--soon">
                              Segera hadir
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

          <p className="note-strip">
            <Badge tone="ink">Catatan</Badge>
            <span>
              Semua alat nanti tetap lokal-first: data inti di browser, akun cuma opsional untuk
              sinkronisasi.
            </span>
          </p>
        </div>
      </section>

      <section className="chapter chapter--blue" id="cara-kerja">
        <div className="container">
          <header className="chapter__header">
            <TapeLabel>Bab 02 · Cara kerja</TapeLabel>
            <h2 className="chapter__title">
              Tiga langkah.
              <br />
              Satu invoice.
            </h2>
            <p className="chapter__script">nggak sampai dua menit.</p>
            <p className="chapter__lead">
              Nggak perlu buka Excel atau pusing urus format. Isi, cek, unduh.
            </p>
          </header>

          <ol className="steps" role="list">
            <li className="step-card">
              <div className="step-card__top">
                <span className="step-card__num">01</span>
                <Badge tone="magenta">Isi</Badge>
              </div>
              <span className="step-card__icon" aria-hidden="true">
                <Icon name="edit" size={24} strokeWidth={2} />
              </span>
              <h3>Isi datamu &amp; klien.</h3>
              <p>
                Nama, kontak, dan alamat. Cukup isi sekali di formulir—langsung muncul rapi di
                invoice.
              </p>
            </li>
            <li className="step-card">
              <div className="step-card__top">
                <span className="step-card__num">02</span>
                <Badge tone="blue">Hitung</Badge>
              </div>
              <span className="step-card__icon" aria-hidden="true">
                <Icon name="calculator" size={24} strokeWidth={2} />
              </span>
              <h3>Tambah item &amp; atur pajak.</h3>
              <p>
                Masukkan jasa, jumlah, dan harga. Diskon dan pajak dihitung otomatis—nggak perlu
                kalkulator lagi.
              </p>
            </li>
            <li className="step-card">
              <div className="step-card__top">
                <span className="step-card__num">03</span>
                <Badge tone="green">Kirim</Badge>
              </div>
              <span className="step-card__icon" aria-hidden="true">
                <Icon name="download" size={24} strokeWidth={2} />
              </span>
              <h3>Unduh PDF &amp; kirim.</h3>
              <p>
                Klik Unduh PDF, pilih “Simpan sebagai PDF”, lalu kirim lewat email atau WhatsApp.
                Selesai.
              </p>
            </li>
          </ol>

          <div className="chapter__cta">
            <ButtonLink href="/invoice" variant="primary" size="large">
              Coba Fakturin sekarang
              <Icon name="arrow-right" />
            </ButtonLink>
            <span className="script">tanpa daftar. tanpa kartu kredit.</span>
          </div>
        </div>
      </section>

      <section className="chapter chapter--magenta" id="prinsip">
        <div className="container">
          <header className="chapter__header">
            <TapeLabel>Bab 03 · Prinsip</TapeLabel>
            <h2 className="chapter__title">
              Kecil, cepat,
              <br />
              nggak bikin ribet.
            </h2>
            <p className="chapter__script">yang penting beres.</p>
            <p className="chapter__lead">
              Prinsip yang sama untuk semua alat mintools: fokus ke yang kamu butuhkan biar kerjaan
              beres, dengan hasil yang kelihatan profesional dan angkanya nggak salah.
            </p>
          </header>

          <div className="feature-grid">
            {PRINCIPLES.map((item) => (
              <article className="feature-card" key={item.num}>
                <div className={`feature-card__art feature-card__art--${item.tone}`}>
                  <span className="feature-card__num">{item.num}</span>
                  <Badge tone={item.badge.tone}>{item.badge.label}</Badge>
                  <span className="feature-card__glyph" aria-hidden="true">
                    {item.glyph === 'lock' ? (
                      <Icon name="lock" size={56} strokeWidth={2.1} />
                    ) : (
                      item.glyph
                    )}
                  </span>
                </div>
                <div className="feature-card__body">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="chapter chapter--orange" id="faq">
        <div className="container faq-layout">
          <div className="faq-intro">
            <TapeLabel>Bab 04 · FAQ</TapeLabel>
            <h2 className="chapter__title">Pertanyaan yang sering muncul.</h2>
            <p className="chapter__script">masih penasaran?</p>
            <p className="chapter__lead">
              Belum nemu jawabannya? Cek <Link href="/privasi">kebijakan privasi</Link> atau tanyakan lewat
              kanal komunitas tempat kamu menemukan mintools.
            </p>
          </div>

          <div className="faq-list">
            {FAQ_ITEMS.map((item, index) => (
              <details className="faq-item" key={item.question} open={index === 0}>
                <summary>{item.question}</summary>
                <div className="faq-answer">{item.answer}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <Eyebrow>Siap mulai?</Eyebrow>
          <h2>Invoice pertamamu bisa jadi sebelum kopimu dingin.</h2>
          <p className="script">gratis. tanpa daftar. tanpa drama.</p>
          <ButtonLink href="/invoice" variant="accent" size="large">
            Bikin invoice gratis
            <Icon name="arrow-right" />
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

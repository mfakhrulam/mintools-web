import { ButtonLink, Eyebrow, Icon } from '@/shared/ui/atoms';

/** Halaman kebijakan privasi yang mencerminkan fakta teknis lokal-first. */
export function PrivacyPolicyPage() {
  return (
    <div className="legal container">
      <div className="legal__head">
        <Eyebrow highlight>Privasi itu penting</Eyebrow>
        <h1>Kebijakan Privasi</h1>
        <p className="script">versi singkatnya: data kamu tetap di browser kamu.</p>
        <p className="legal__meta">
          Terakhir diperbarui: <time dateTime="2027-01-01">1 Januari 2027</time>
        </p>
        <p className="legal__lead">
          Data yang kamu isi di Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV tetap di
          browser perangkatmu. Saat ini mintools belum punya akun, tidak memasang cookie pelacak,
          dan tidak mengirim data dokumenmu ke server.
        </p>
      </div>

      <div className="legal__body">
        <section>
          <h2>1. Data yang kamu masukkan ke invoice, surat penawaran, kwitansi, dan CV</h2>
          <p>
            Saat memakai Fakturin Invoice, kamu bisa mengisi nama, nama usaha, email, nomor telepon,
            alamat, data klien, rincian item, harga, diskon, pajak, informasi rekening, dan catatan.
            Saat memakai Surat Penawaran, kamu bisa mengisi data usaha, data calon klien, nomor,
            tanggal terbit, masa berlaku, rincian item, harga, diskon, pajak, syarat &amp; ketentuan,
            dan catatan. Saat memakai Kwitansi, kamu bisa mengisi nomor, tanggal terima, nama
            pembayar, jumlah uang, keperluan pembayaran, metode dan detail pembayaran, referensi
            invoice, tempat, nama dan jabatan penerima, serta catatan. Saat memakai CV, kamu bisa
            mengisi nama lengkap, headline, email, telepon, kota/domisili, tautan portofolio atau
            LinkedIn, ringkasan profil, riwayat pengalaman kerja (posisi, perusahaan, lokasi, bulan
            mulai/selesai, poin pencapaian), riwayat pendidikan (jenjang &amp; jurusan, institusi,
            lokasi, bulan mulai/selesai, keterangan), keahlian, bahasa, serta sertifikasi dan
            penghargaan. Data tersebut kamu masukkan sendiri dan kamu tentukan siapa yang
            menerimanya lewat PDF atau salinan dokumen yang kamu kirim.
          </p>
        </section>

        <section>
          <h2>2. Disimpan di browser, bukan di server kami</h2>
          <p>
            Data invoice disimpan di <em>local storage</em> browser dengan kunci{' '}
            <code>fakturin.invoice.draft.v2</code>, draf Surat Penawaran disimpan dengan kunci{' '}
            <code>mintools.penawaran.draft.v1</code>, draf Kwitansi disimpan dengan kunci{' '}
            <code>mintools.kwitansi.draft.v1</code>, dan draf CV disimpan dengan kunci{' '}
            <code>mintools.cv.draft.v1</code>, di perangkat yang kamu pakai. Data ini tidak dikirim
            ke server mintools dan tidak bisa kami lihat. Draf invoice dari kunci versi lama{' '}
            <code>fakturin.invoice.v1</code> dibaca otomatis lalu ditulis ulang ke kunci baru, juga
            tanpa dikirim ke mana pun. Karena tersimpan per browser dan perangkat, datamu tidak
            otomatis tersedia di browser atau perangkat lain.
          </p>
          <p>
            Kalau kamu membersihkan data situs, memakai mode penyamaran, atau menghapus data browser,
            draf tersebut bisa hilang. Kalau memakai komputer bersama, biasakan membersihkan data
            situs setelah selesai.
          </p>
        </section>

        <section>
          <h2>3. Akun, sinkronisasi, dan fitur mendatang</h2>
          <p>
            Fakturin Invoice, Surat Penawaran, Kwitansi, dan CV versi ini dapat dipakai penuh tanpa
            akun. Belum ada login, formulir daftar minat, atau sinkronisasi ke server.
            Halaman-halaman ini tidak memanggil API mintools; semua fitur inti berjalan di browser.
          </p>
          <p>
            Bila nanti fitur akun atau sinkronisasi opsional tersedia, data hanya dikirim setelah
            kamu memilih memakainya, dan kebijakan ini akan diperbarui lebih dulu.
          </p>
        </section>

        <section>
          <h2>4. Cookie, analitik, dan pelacakan</h2>
          <p>
            mintools tidak memasang cookie pelacak, tidak memakai iklan, dan tidak memasang alat
            analitik pihak ketiga. Semua font dan aset disajikan dari situs ini sendiri, tanpa
            hotlink ke layanan lain. Bila situs di-host oleh penyedia layanan hosting, penyedia
            tersebut dapat mencatat log akses standar (seperti alamat IP, jenis browser, waktu
            akses, dan halaman yang diminta) untuk keperluan keamanan dan operasional server.
          </p>
        </section>

        <section>
          <h2>5. Pihak ketiga</h2>
          <p>
            Kami tidak menjual atau menyewakan data pribadimu. Pihak ketiga hanya terlibat bila
            diperlukan untuk menjalankan situs—misalnya penyedia hosting. Tautan ke situs lain,
            kalau ada, tunduk pada kebijakan privasi masing-masing.
          </p>
        </section>

        <section>
          <h2>6. Keamanan dan batasan data</h2>
          <p>
            Data yang tersimpan di browser mengikuti keamanan perangkat dan browser yang kamu pakai.
            Jangan memasukkan informasi yang tidak perlu ke invoice, surat penawaran, kwitansi, atau
            CV, seperti password, PIN, nomor kartu kredit, NIK, atau data pribadi sensitif lainnya.
            Perhatikan bahwa CV berisi data pribadi—nama, kontak, riwayat pekerjaan, dan
            pendidikan—jadi isi seperlunya dan periksa lagi sebelum dikirim ke pihak lain. Invoice
            Fakturin, Surat Penawaran, Kwitansi, dan CV adalah dokumen yang kamu susun sendiri,
            bukan pengganti faktur pajak atau dokumen resmi lain yang diatur khusus.
          </p>
        </section>

        <section>
          <h2>7. Perubahan kebijakan</h2>
          <p>
            Kalau cara mintools memproses data berubah—misalnya saat akun opsional atau sinkronisasi
            diluncurkan—kebijakan ini akan diperbarui dan tanggal di bagian atas halaman akan
            diganti. Perubahan penting akan ditampilkan dengan jelas di situs.
          </p>
        </section>

        <section>
          <h2>8. Kontak</h2>
          <p>
            Pertanyaan tentang privasi bisa disampaikan kepada pengelola mintools melalui kanal
            komunitas tempat kamu menemukan situs ini.
          </p>
        </section>
      </div>

      <div className="legal__back">
        <ButtonLink href="/" variant="ghost">
          <Icon name="arrow-left" size={17} />
          Kembali ke beranda
        </ButtonLink>
        <ButtonLink href="/invoice" variant="primary">
          Bikin invoice gratis
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/penawaran" variant="ink">
          Bikin surat penawaran
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/kwitansi" variant="ink">
          Bikin kwitansi
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
        <ButtonLink href="/cv" variant="ink">
          Bikin CV
          <Icon name="arrow-right" size={17} />
        </ButtonLink>
      </div>
    </div>
  );
}

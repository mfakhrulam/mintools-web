/** Data diri & kontak yang tampil di kepala CV. */
export interface CvPersonal {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  /** Tautan opsional, mis. portofolio atau profil LinkedIn. */
  website: string;
  /** Ringkasan profil; boleh lebih dari satu paragraf. */
  summary: string;
}

export interface CvExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  /** Bulan mulai `YYYY-MM`; string kosong berarti belum diisi/tidak valid. */
  startMonth: string;
  /** Bulan selesai `YYYY-MM`; dikosongkan saat masih bekerja. */
  endMonth: string;
  /** "Masih bekerja": input selesai dinonaktifkan dan periode memakai "Sekarang". */
  current: boolean;
  /** Satu baris = satu poin pencapaian. */
  highlights: string;
}

export interface CvEducation {
  id: string;
  /** Jenjang & jurusan/gelar, mis. "S1 Teknik Informatika". */
  degree: string;
  school: string;
  location: string;
  startMonth: string;
  endMonth: string;
  current: boolean;
  /** IPK/Nilai opsional, mis. "IPK 3,74/4,00" atau "Nilai A"; string kosong = tidak ditampilkan. */
  grade: string;
  /** Keterangan opsional: fokus studi, skripsi, organisasi, atau prestasi. */
  description: string;
}

/** Daftar satu-entri-per-baris yang disimpan sebagai array string. */
export type CvLineList = 'skills' | 'languages' | 'certifications';

/** Bentuk state tunggal draf CV (version 1). */
export interface CvState {
  version: 1;
  sampleMode: boolean;
  personal: CvPersonal;
  experiences: CvExperience[];
  educations: CvEducation[];
  skills: string[];
  languages: string[];
  certifications: string[];
}

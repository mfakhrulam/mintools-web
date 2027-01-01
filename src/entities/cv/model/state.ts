import { isValidYearMonth } from './date';
import {
  MAX_COMPANY,
  MAX_DEGREE,
  MAX_EDUCATION_GRADE,
  MAX_EDUCATION_DESCRIPTION,
  MAX_EDUCATIONS,
  MAX_EMAIL,
  MAX_EXPERIENCES,
  MAX_FULL_NAME,
  MAX_HEADLINE,
  MAX_HIGHLIGHTS,
  MAX_LINE_ITEM,
  MAX_LINE_ITEMS,
  MAX_LOCATION,
  MAX_PHONE,
  MAX_ROLE,
  MAX_SCHOOL,
  MAX_SUMMARY,
  MAX_WEBSITE,
} from './limits';
import type { CvEducation, CvExperience, CvPersonal, CvState } from './types';

let idCounter = 0;

/** Id item lokal; dipakai juga saat normalisasi mengganti id yang tidak valid. */
export function makeId(prefix: 'exp' | 'edu' = 'exp'): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

/** Entri pengalaman kosong untuk formulir "Mulai baru" / pengganti item terakhir. */
export function newExperience(overrides: Partial<CvExperience> = {}): CvExperience {
  const item: CvExperience = {
    id: makeId('exp'),
    role: '',
    company: '',
    location: '',
    startMonth: '',
    endMonth: '',
    current: false,
    highlights: '',
  };
  if (typeof overrides.id === 'string' && overrides.id) item.id = overrides.id;
  if (typeof overrides.role === 'string') item.role = overrides.role;
  if (typeof overrides.company === 'string') item.company = overrides.company;
  if (typeof overrides.location === 'string') item.location = overrides.location;
  if (typeof overrides.startMonth === 'string') item.startMonth = overrides.startMonth;
  if (typeof overrides.endMonth === 'string') item.endMonth = overrides.endMonth;
  if (typeof overrides.current === 'boolean') item.current = overrides.current;
  if (typeof overrides.highlights === 'string') item.highlights = overrides.highlights;
  return item;
}

/** Entri pendidikan kosong untuk formulir "Mulai baru" / pengganti item terakhir. */
export function newEducation(overrides: Partial<CvEducation> = {}): CvEducation {
  const item: CvEducation = {
    id: makeId('edu'),
    degree: '',
    school: '',
    location: '',
    startMonth: '',
    endMonth: '',
    current: false,
    grade: '',
    description: '',
  };
  if (typeof overrides.id === 'string' && overrides.id) item.id = overrides.id;
  if (typeof overrides.degree === 'string') item.degree = overrides.degree;
  if (typeof overrides.school === 'string') item.school = overrides.school;
  if (typeof overrides.location === 'string') item.location = overrides.location;
  if (typeof overrides.startMonth === 'string') item.startMonth = overrides.startMonth;
  if (typeof overrides.endMonth === 'string') item.endMonth = overrides.endMonth;
  if (typeof overrides.current === 'boolean') item.current = overrides.current;
  if (typeof overrides.grade === 'string') item.grade = overrides.grade.trim();
  if (typeof overrides.description === 'string') item.description = overrides.description;
  return item;
}

/**
 * Pecah textarea "satu entri per baris" menjadi array bersih: tiap baris
 * di-trim, baris kosong dibuang, dipotong ke batas aman.
 */
export function parseLineList(
  text: string,
  maxItems: number = MAX_LINE_ITEMS,
  maxLength: number = MAX_LINE_ITEM,
): string[] {
  if (typeof text !== 'string') return [];
  const items: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim().slice(0, maxLength);
    if (!line) continue;
    items.push(line);
    if (items.length >= maxItems) break;
  }
  return items;
}

/**
 * Pecah teks bebas menjadi baris-baris tidak kosong (satu baris = satu poin).
 * Dipakai dokumen CV untuk bullet pencapaian.
 */
export function splitLines(text: string): string[] {
  if (typeof text !== 'string') return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

function month(value: unknown): string {
  return isValidYearMonth(value) ? value : '';
}

function normalizePersonal(raw: unknown): CvPersonal {
  const source = asRecord(raw);
  return {
    fullName: text(source.fullName, MAX_FULL_NAME),
    headline: text(source.headline, MAX_HEADLINE),
    email: text(source.email, MAX_EMAIL),
    phone: text(source.phone, MAX_PHONE),
    location: text(source.location, MAX_LOCATION),
    website: text(source.website, MAX_WEBSITE),
    summary: text(source.summary, MAX_SUMMARY),
  };
}

function normalizeExperience(source: Record<string, unknown>, id: string): CvExperience {
  const current = source.current === true;
  return {
    id,
    role: text(source.role, MAX_ROLE),
    company: text(source.company, MAX_COMPANY),
    location: text(source.location, MAX_LOCATION),
    startMonth: month(source.startMonth),
    endMonth: current ? '' : month(source.endMonth),
    current,
    highlights: text(source.highlights, MAX_HIGHLIGHTS),
  };
}

function normalizeEducation(source: Record<string, unknown>, id: string): CvEducation {
  const current = source.current === true;
  return {
    id,
    degree: text(source.degree, MAX_DEGREE),
    school: text(source.school, MAX_SCHOOL),
    location: text(source.location, MAX_LOCATION),
    startMonth: month(source.startMonth),
    endMonth: current ? '' : month(source.endMonth),
    current,
    grade: text(source.grade, MAX_EDUCATION_GRADE).trim(),
    description: text(source.description, MAX_EDUCATION_DESCRIPTION),
  };
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
}

function normalizeExperienceList(raw: unknown): CvExperience[] {
  const list = Array.isArray(raw) ? raw.slice(0, MAX_EXPERIENCES) : [];
  const usedIds = new Set<string>();
  return list.map((rawItem) => {
    const source = asRecord(rawItem);
    let id = validId(source.id) && !usedIds.has(source.id) ? source.id : '';
    if (!id) id = makeId('exp');
    usedIds.add(id);
    return normalizeExperience(source, id);
  });
}

function normalizeEducationList(raw: unknown): CvEducation[] {
  const list = Array.isArray(raw) ? raw.slice(0, MAX_EDUCATIONS) : [];
  const usedIds = new Set<string>();
  return list.map((rawItem) => {
    const source = asRecord(rawItem);
    let id = validId(source.id) && !usedIds.has(source.id) ? source.id : '';
    if (!id) id = makeId('edu');
    usedIds.add(id);
    return normalizeEducation(source, id);
  });
}

function normalizeLineList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const items: string[] = [];
  for (const entry of raw.slice(0, MAX_LINE_ITEMS)) {
    if (typeof entry !== 'string') continue;
    const clean = entry.trim().slice(0, MAX_LINE_ITEM);
    if (clean) items.push(clean);
    if (items.length >= MAX_LINE_ITEMS) break;
  }
  return items;
}

/**
 * Normalisasi state dari sumber tak tepercaya (localStorage lama/rusak):
 * field hilang diisi aman, teks dipotong, bulan tidak valid dikosongkan,
 * array dibatasi. Array pengalaman/pendidikan boleh kosong; dokumen
 * menyembunyikan bagian yang kosong.
 */
export function normalizeState(raw: unknown): CvState {
  const source = asRecord(raw);
  return {
    version: 1,
    sampleMode: Boolean(source.sampleMode),
    personal: normalizePersonal(source.personal),
    experiences: normalizeExperienceList(source.experiences),
    educations: normalizeEducationList(source.educations),
    skills: normalizeLineList(source.skills),
    languages: normalizeLineList(source.languages),
    certifications: normalizeLineList(source.certifications),
  };
}

/** Formulir kosong "Mulai baru": data diri kosong, 1 pengalaman & 1 pendidikan kosong. */
export function createEmptyState(): CvState {
  return normalizeState({
    sampleMode: false,
    experiences: [newExperience()],
    educations: [newEducation()],
    skills: [],
    languages: [],
    certifications: [],
  });
}

/** Data contoh realistis untuk kunjungan pertama / "Muat contoh". */
export function createSampleState(): CvState {
  return normalizeState({
    sampleMode: true,
    personal: {
      fullName: 'Raka Pratama',
      headline: 'Frontend Developer',
      email: 'halo@rakapratama.id',
      phone: '+62 812-3456-7890',
      location: 'Bandung, Jawa Barat',
      website: 'rakapratama.id',
      summary:
        'Frontend developer dengan 4 tahun pengalaman membangun aplikasi web yang cepat, aksesibel, dan mudah dirawat. Terbiasa bekerja lintas fungsi dengan tim desain dan produk, dari riset awal sampai rilis.',
    },
    experiences: [
      {
        role: 'Frontend Developer',
        company: 'PT Nusantara Digital',
        location: 'Bandung',
        startMonth: '2023-02',
        endMonth: '',
        current: true,
        highlights:
          'Mengembangkan dashboard internal berbasis React dan TypeScript untuk 12.000 pengguna aktif.\nMeningkatkan skor performa halaman dari 68 menjadi 94 lewat optimasi bundel dan lazy loading.\nMemimpin migrasi komponen lama ke design system bersama tim desain.',
      },
      {
        role: 'Web Developer',
        company: 'Studio Raka',
        location: 'Bandung',
        startMonth: '2021-07',
        endMonth: '2023-01',
        current: false,
        highlights:
          'Membangun landing page dan toko online untuk lebih dari 15 klien UMKM.\nMenulis dokumentasi serah terima agar klien bisa memperbarui konten sendiri.',
      },
    ],
    educations: [
      {
        degree: 'S1 Teknik Informatika',
        school: 'Universitas Pendidikan Indonesia',
        location: 'Bandung',
        startMonth: '2017-09',
        endMonth: '2021-06',
        current: false,
        grade: 'IPK 3,74/4,00',
        description:
          'Fokus rekayasa perangkat lunak. Skripsi: optimasi performa aplikasi web berbasis komponen.',
      },
    ],
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Git', 'Pengujian otomatis (Vitest)'],
    languages: ['Indonesia — Native', 'Inggris — Profesional'],
    certifications: ['Sertifikasi Front-End Developer — Dicoding (2022)'],
  });
}

/**
 * Mengembalikan null untuk JSON rusak, bukan objek, atau versi asing
 * (bukan `version: 1`); tidak pernah melempar. Pemanggil lalu jatuh ke contoh.
 */
export function parseStoredState(json: string | null | undefined): CvState | null {
  if (typeof json !== 'string' || !json.trim()) return null;
  try {
    const data: unknown = JSON.parse(json);
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return null;
    if ((data as Record<string, unknown>).version !== 1) return null;
    return normalizeState(data);
  } catch {
    return null;
  }
}

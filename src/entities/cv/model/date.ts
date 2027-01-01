/**
 * Helper bulan CV. Bulan disimpan sebagai `YYYY-MM` (nilai input `type="month"`),
 * ditampilkan singkat dalam bahasa Indonesia, mis. `2023-01` → `Jan 2023`.
 */
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

/** Valid bila `YYYY-MM` dengan bulan 01–12 dan tahun wajar 1900–2200. */
export function isValidYearMonth(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return year >= 1900 && year <= 2200 && month >= 1 && month <= 12;
}

/** `2023-01` → `Jan 2023`; bulan tidak valid → string kosong. */
export function formatMonthID(value: string): string {
  if (!isValidYearMonth(value)) return '';
  const [year, month] = value.split('-');
  return `${MONTH_LABELS[Number(month) - 1]} ${year}`;
}

/**
 * Rentang bulan untuk dokumen: `Jan 2023 — Sekarang`, `Jan 2023 — Mar 2025`.
 * Bulan tidak valid diabaikan; tanpa data sama sekali → string kosong.
 */
export function formatMonthRange(startMonth: string, endMonth: string, current = false): string {
  const start = formatMonthID(startMonth);
  const end = current ? 'Sekarang' : formatMonthID(endMonth);
  if (start && end) return `${start} — ${end}`;
  if (start) return start;
  if (end) return end === 'Sekarang' ? end : `Sampai ${end}`;
  return '';
}

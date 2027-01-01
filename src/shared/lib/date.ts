/**
 * Utilitas tanggal generik (domain-agnostic).
 * Semua tanggal diperlakukan sebagai tanggal lokal perangkat (bukan UTC)
 * dalam format ISO `YYYY-MM-DD`.
 */

import { toNumber } from './number';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Tanggal lokal perangkat (bukan UTC) dalam format YYYY-MM-DD. */
export function todayISO(date: Date = new Date()): string {
  const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function isValidISODate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (y < 1900 || y > 2200) return false;
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function addDaysISO(iso: string, days: unknown): string {
  if (!isValidISODate(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + toNumber(days, 0));
  return todayISO(date);
}

export function formatDateID(iso: string): string {
  if (!isValidISODate(iso)) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

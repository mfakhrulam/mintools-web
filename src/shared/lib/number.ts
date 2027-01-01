/**
 * Utilitas angka generik (domain-agnostic).
 * Menerima input pengguna bergaya Indonesia: "1.500,50" atau "2,5".
 */

export function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : fallback;
  if (typeof value !== 'string') return fallback;
  let text = value.trim().replace(/\s+/g, '');
  if (!text) return fallback;
  if (text.includes(',') && !text.includes('.')) {
    text = text.replace(',', '.');
  } else if (text.includes('.') && text.includes(',')) {
    // Gaya Indonesia: titik pemisah ribuan, koma desimal.
    text = text.replace(/\./g, '').replace(',', '.');
  }
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

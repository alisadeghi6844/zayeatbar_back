/**
 * Creates a URL-friendly slug.
 * - Keeps Persian/Arabic + latin letters and numbers.
 * - Collapses whitespace/dashes to single '-'.
 * - Trims '-' from ends.
 */
export function slugify(input: string): string {
  const raw = String(input ?? '').trim().toLowerCase();
  if (!raw) return '';

  // Normalize Arabic/Persian digits to Latin digits (simple map).
  const digitsMap: Record<string, string> = {
    '۰': '0',
    '۱': '1',
    '۲': '2',
    '۳': '3',
    '۴': '4',
    '۵': '5',
    '۶': '6',
    '۷': '7',
    '۸': '8',
    '۹': '9',
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
  };

  const normalizedDigits = raw.replace(/[۰-۹٠-٩]/g, (d) => digitsMap[d] ?? d);

  // Replace whitespace/underscore with dash.
  const dashed = normalizedDigits.replace(/[\s_]+/g, '-');

  // Remove characters that are unsafe in slug, keep unicode letters/numbers and '-'.
  // \p{L} letters, \p{N} numbers (unicode categories).
  const cleaned = dashed
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

  return cleaned;
}

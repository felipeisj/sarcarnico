/**
 * Generates a clean URL slug from a string
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize('NFD') // Split accented characters into their base and accent mark
    .replace(/[\u0300-\u036f]/g, '') // Remove accent marks
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-'); // Replace multiple - with single -
}

/**
 * Formats a number to Chilean Pesos (CLP) currency format, e.g. $15.990
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/**
 * Formats an ISO date string (YYYY-MM-DD) as a short Chilean date, e.g. "15 jul"
 */
export function formatShortDate(isoDate: string): string {
  // Parse as local date (not UTC) to avoid off-by-one day shifts
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  return new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'short' }).format(date);
}

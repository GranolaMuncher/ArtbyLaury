const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatPrice = (dollars: number) => usd.format(dollars);

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** '2026-09' → 'September 2026', '2026' → '2026'. */
export function formatExhibitionDate(value: string): string {
  if (/^\d{4}$/.test(value)) return value;
  const [y, m] = value.split('-').map(Number);
  return monthYear.format(new Date(Date.UTC(y, (m || 1) - 1, 1)));
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

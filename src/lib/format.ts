const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatPrice = (dollars: number) => usd.format(dollars);

const usdCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** Stripe amounts (cents) with cents shown, for receipts: 15208 → '$152.08'. */
export const formatCents = (cents: number) => usdCents.format(cents / 100);

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** '2026-09' → 'September 2026', '2026' → '2026'. */
export function formatExhibitionDate(value: string): string {
  if (/^\d{4}$/.test(value)) return value;
  const [y, m] = value.split('-').map(Number);
  return monthYear.format(new Date(Date.UTC(y, (m || 1) - 1, 1)));
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''));

/** { width: 40, height: 50, depth: 1.5 } → '40 × 50 × 1.5 in (102 × 127 × 4 cm)'. Width first, gallery convention. */
export function formatDimensions(d?: { width?: number; height?: number; depth?: number }): string | undefined {
  if (!d?.width || !d?.height) return undefined;
  const parts = [d.width, d.height, ...(d.depth ? [d.depth] : [])];
  const inches = parts.map(num).join(' × ');
  const cm = parts.map((p) => Math.round(p * 2.54)).join(' × ');
  return `${inches} in (${cm} cm)`;
}

export const ORDER_STATUSES = [
  { id: 'new', ar: 'جديد', en: 'New', color: '#1d4ed8', bg: '#eff6ff' },
  { id: 'in_progress', ar: 'قيد التنفيذ', en: 'In Progress', color: '#b45309', bg: '#fffbeb' },
  { id: 'shipped', ar: 'تم الشحن', en: 'Shipped', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'delivered', ar: 'تم التسليم', en: 'Delivered', color: '#15803d', bg: '#f0fdf4' },
  { id: 'cancelled', ar: 'ملغي', en: 'Cancelled', color: '#b91c1c', bg: '#fef2f2' },
];

export const EXPENSE_CATEGORIES = [
  { id: 'production', ar: 'خامات وتصنيع', en: 'Production / Blanks' },
  { id: 'printing', ar: 'طباعة وتجهيز', en: 'Printing / DTF' },
  { id: 'packaging', ar: 'تغليف وشنط', en: 'Packaging' },
  { id: 'ads', ar: 'إعلانات وتسويق', en: 'Ads & Marketing' },
  { id: 'shipping', ar: 'شحن ومرتجعات', en: 'Shipping / Courier' },
  { id: 'other', ar: 'مصروفات أخرى', en: 'Other' },
];

export function formatMoney(val, lang = 'ar') {
  const num = Number(val) || 0;
  return `${num.toLocaleString('en-US')} ${lang === 'ar' ? 'ج.م' : 'EGP'}`;
}

export function formatDateShort(isoStr, lang = 'ar') {
  if (!isoStr) return '';
  try {
    return new Date(isoStr).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return isoStr.slice(0, 10);
  }
}

export function toEgyptWhatsAppUrl(phone, text = '') {
  const digits = String(phone || '').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `2${digits}` : digits.startsWith('20') ? digits : `20${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

export function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const lines = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))];
  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

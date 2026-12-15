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

export const COLOR_HEX = {
  olive: '#46532D',
  plum: '#5C162B',
  navy: '#212B46',
  black: '#181818',
  charcoal: '#46494E',
  lightgray: '#C8C9CB',
  brown: '#633725',
  beige: '#D2BC9C',
  offwhite: '#EAE4DA',
  white: '#F5F5F3',
};

const CREWNECK_BACK_COLORS = new Set(['brown', 'charcoal', 'navy', 'olive', 'offwhite']);

function inferColorId(item) {
  if (item.colorId && COLOR_HEX[item.colorId]) return item.colorId;
  const hay = `${item.colorName || ''} ${item.title || ''}`.toLowerCase();
  if (hay.includes('navy') || hay.includes('كحلي')) return 'navy';
  if (hay.includes('olive') || hay.includes('زيتوني')) return 'olive';
  if (hay.includes('beige') || hay.includes('بيج')) return 'beige';
  if (hay.includes('offwhite') || hay.includes('off-white') || hay.includes('أوف وايت')) return 'offwhite';
  if (hay.includes('white') || hay.includes('أبيض')) return 'white';
  if (hay.includes('light gray') || hay.includes('رمادي فاتح')) return 'lightgray';
  if (hay.includes('charcoal') || hay.includes('رمادي')) return 'charcoal';
  if (hay.includes('brown') || hay.includes('بني')) return 'brown';
  if (hay.includes('plum') || hay.includes('burgundy') || hay.includes('برجندي')) return 'plum';
  if (hay.includes('black') || hay.includes('أسود')) return 'black';
  return null;
}

export function resolveOrderItemPhoto(item) {
  if (!item) return null;
  const id = `${item.id || ''} ${item.fitLabel || ''} ${item.title || ''}`.toLowerCase();
  let folder = null;
  if (id.includes('stonewashed') || id.includes('محجر') || id.includes('محجّر')) folder = 'stonewashed';
  else if (id.includes('crewneck') || id.includes('كرونيك')) folder = 'crewneck';
  else if (id.includes('oversize') || id.includes('أوفر سايز')) folder = 'oversize';
  else if (id.includes('regular') || id.includes('classic') || id.includes('ريجولار') || id.includes('عادي')) folder = 'regular';

  const color = inferColorId(item);
  if (!folder || !color) return null;

  if (folder === 'stonewashed' && color !== 'charcoal' && color !== 'lightgray') {
    return '/mockups/stonewashed/charcoal-front.webp';
  }
  if (folder === 'crewneck' && (color === 'white' || color === 'plum')) {
    return color === 'white' ? '/mockups/crewneck/offwhite-front.webp' : '/mockups/crewneck/plum-back.webp';
  }

  const wantsBack =
    String(item.placementLabel || '').includes('الظهر') ||
    String(item.placementLabel || '').toLowerCase().includes('back');

  if (wantsBack && (folder !== 'crewneck' || CREWNECK_BACK_COLORS.has(color))) {
    if (folder === 'crewneck' && color === 'beige') return '/mockups/crewneck/beige-front.webp';
    return `/mockups/${folder}/${color}-back.webp`;
  }

  return `/mockups/${folder}/${color}-front.webp`;
}

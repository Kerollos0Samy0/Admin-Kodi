export const ORDER_STATUSES = [
  { id: 'new', ar: 'جديد', en: 'New', color: '#1d4ed8', bg: '#eff6ff' },
  { id: 'in_progress', ar: 'قيد التنفيذ', en: 'In Progress', color: '#b45309', bg: '#fffbeb' },
  { id: 'shipped', ar: 'تم الشحن', en: 'Shipped', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'delivered', ar: 'تم التسليم', en: 'Delivered', color: '#15803d', bg: '#f0fdf4' },
  { id: 'returned', ar: 'مرتجع', en: 'Returned', color: '#c2410c', bg: '#fff7ed' },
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

const CREWNECK_COLORS = [
  'beige', 'navy', 'black', 'brown', 'charcoal', 'olive', 'offwhite', 'lightgray',
  'plum', 'emerald', 'slate', 'petrol', 'pink', 'purple', 'mocha',
];

const HOODIE_ALL_COLORS = [
  'black', 'navy', 'brown', 'charcoal', 'olive', 'plum', 'beige', 'offwhite', 'white', 'lightgray',
  'petrol', 'royal', 'purple', 'fuchsia', 'pink', 'sage', 'mocha',
];

const STONEWASHED_COLORS = ['wash-black', 'wash-blue', 'wash-green'];

export const ADMIN_CATALOG_PRESETS = [
  { id: 'plain-crewneck', ar: 'كرونيك — لوجو Kodi', en: 'Crewneck — Kodi Logo', price: 550, colors: CREWNECK_COLORS },
  { id: 'halfzip-pullover', ar: 'سويت شيرت نص سوستة — لوجو Kodi', en: 'Half-Zip Pullover — Kodi Logo', price: 580, colors: ['emerald', 'petrol', 'havana', 'black', 'offwhite', 'charcoal'] },
  { id: 'regular-plain-hoodie', ar: 'هودي ريجولار — لوجو Kodi', en: 'Regular Hoodie — Kodi Logo', price: 600, colors: HOODIE_ALL_COLORS },
  { id: 'wideleg-pants', ar: 'بنطلون وايد ليج — لوجو Kodi', en: 'Wide-Leg Sweatpants — Kodi Logo', price: 600, colors: ['black', 'chanieh'] },
  { id: 'oversize-plain-hoodie', ar: 'هودي أوفر سايز — لوجو Kodi', en: 'Oversized Hoodie — Kodi Logo', price: 650, colors: HOODIE_ALL_COLORS },
  { id: 'stonewashed-hoodie', ar: 'هودي محجّر — لوجو Kodi', en: 'Stonewashed Hoodie — Kodi Logo', price: 700, colors: STONEWASHED_COLORS },
  { id: 'printed-crewneck', ar: 'كرونيك بطبعة جرافيك', en: 'Graphic Art Crewneck', price: 650, colors: CREWNECK_COLORS, defaultPrint: '/prints/neo-horus.png' },
  { id: 'regular-printed-hoodie', ar: 'هودي ريجولار بطبعة جرافيك', en: 'Regular Graphic Art Hoodie', price: 700, colors: HOODIE_ALL_COLORS, defaultPrint: '/prints/cyber-panther.png' },
  { id: 'oversize-printed-hoodie', ar: 'هودي أوفر سايز بطبعة جرافيك', en: 'Oversized Graphic Art Hoodie', price: 750, colors: HOODIE_ALL_COLORS, defaultPrint: '/prints/koi-wave.png' },
  { id: 'printed-stonewashed-hoodie', ar: 'هودي محجّر بطبعة جرافيك', en: 'Stonewashed Graphic Art Hoodie', price: 800, colors: STONEWASHED_COLORS, defaultPrint: '/prints/midnight-wolf.png' },
];

export const PRINT_THEME_IMAGES = [
  { match: ['النمر النيون', 'neon panther', 'cyber-panther'], image: '/prints/cyber-panther.png' },
  { match: ['الصقر الفرعوني', 'neo-horus', 'horus'], image: '/prints/neo-horus.png' },
  { match: ['تنين الأمواج', 'crimson koi', 'koi-wave'], image: '/prints/koi-wave.png' },
  { match: ['رائد الفضاء', 'cosmic skater', 'cosmic-skate'], image: '/prints/cosmic-skate.png' },
  { match: ['ذئب منتصف الليل', 'midnight wolf', 'midnight-wolf'], image: '/prints/midnight-wolf.png' },
  { match: ['الأجنحة المشتعلة', 'winged chrome heart', 'winged-flame'], image: '/prints/winged-flame.png' },
];

export const COLOR_HEX = {
  black: '#181818',
  charcoal: '#46494E',
  slate: '#4E5A6C',
  lightgray: '#C8C9CB',
  chanieh: '#A8ACB2',
  navy: '#212B46',
  royal: '#244C9E',
  petrol: '#165E7D',
  emerald: '#0F5E45',
  olive: '#46532D',
  sage: '#769E8C',
  plum: '#5C162B',
  purple: '#4E247E',
  fuchsia: '#B01660',
  pink: '#E49AA8',
  brown: '#633725',
  havana: '#7C3A1C',
  mocha: '#A69886',
  beige: '#D2BC9C',
  offwhite: '#EAE4DA',
  white: '#F5F5F3',
  'wash-black': '#45484E',
  'wash-blue': '#455D77',
  'wash-green': '#455B4A',
};

export const COLOR_LABELS = {
  black: { ar: 'أسود فحمي', en: 'Jet Black' },
  charcoal: { ar: 'رمادي غامق', en: 'Charcoal' },
  slate: { ar: 'رمادي مزرق', en: 'Slate Gray' },
  lightgray: { ar: 'رمادي فاتح', en: 'Light Gray' },
  chanieh: { ar: 'رمادي شانيه', en: 'Chamois Gray' },
  navy: { ar: 'كحلي', en: 'Navy Blue' },
  royal: { ar: 'أزرق رويال', en: 'Royal Blue' },
  petrol: { ar: 'أزرق بترولي', en: 'Petrol Blue' },
  emerald: { ar: 'أخضر زمردي', en: 'Emerald Green' },
  olive: { ar: 'أخضر زيتوني', en: 'Olive Green' },
  sage: { ar: 'أخضر مينت', en: 'Sage Mint' },
  plum: { ar: 'برجندي غامق', en: 'Burgundy' },
  purple: { ar: 'بيربل غامق', en: 'Purple' },
  fuchsia: { ar: 'فوشيا', en: 'Fuchsia' },
  pink: { ar: 'بيبي بينك', en: 'Baby Pink' },
  brown: { ar: 'بني شوكولاتة', en: 'Espresso Brown' },
  havana: { ar: 'هافان محروق', en: 'Havana Brown' },
  mocha: { ar: 'موكا توب', en: 'Mocha Taupe' },
  beige: { ar: 'بيج', en: 'Beige' },
  offwhite: { ar: 'أوف وايت', en: 'Off-White' },
  white: { ar: 'أبيض', en: 'White' },
  'wash-black': { ar: 'محجر رمادي غامق', en: 'Dark Gray Wash' },
  'wash-blue': { ar: 'محجر مزرق', en: 'Stonewashed Blue' },
  'wash-green': { ar: 'محجر مخضر', en: 'Stonewashed Green' },
};

const LIGHT_COLOR_IDS = new Set(['beige', 'offwhite', 'white', 'lightgray', 'chanieh', 'pink']);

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

export function inferColorId(item) {
  if (item?.colorId && COLOR_HEX[item.colorId]) return item.colorId;
  const hay = `${item?.colorName || ''} ${item?.title || ''}`.toLowerCase();
  if (hay.includes('wash-black') || hay.includes('محجر مسود') || hay.includes('stonewashed black')) return 'wash-black';
  if (hay.includes('wash-blue') || hay.includes('محجر مزرق') || hay.includes('stonewashed blue')) return 'wash-blue';
  if (hay.includes('wash-green') || hay.includes('محجر مخضر') || hay.includes('stonewashed green')) return 'wash-green';
  if (hay.includes('chanieh') || hay.includes('chamois') || hay.includes('شانيه')) return 'chanieh';
  if (hay.includes('petrol') || hay.includes('بترولي')) return 'petrol';
  if (hay.includes('royal') || hay.includes('رويال')) return 'royal';
  if (hay.includes('emerald') || hay.includes('زمردي')) return 'emerald';
  if (hay.includes('sage') || hay.includes('مينت') || hay.includes('سيج')) return 'sage';
  if (hay.includes('purple') || hay.includes('بيربل') || hay.includes('بنفسجي')) return 'purple';
  if (hay.includes('fuchsia') || hay.includes('فوشيا')) return 'fuchsia';
  if (hay.includes('pink') || hay.includes('بينك')) return 'pink';
  if (hay.includes('slate') || hay.includes('مزرق') || hay.includes('أردوازي')) return 'slate';
  if (hay.includes('havana') || hay.includes('هافان')) return 'havana';
  if (hay.includes('mocha') || hay.includes('موكا') || hay.includes('توب')) return 'mocha';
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

export function resolveOrderItemVisual(item) {
  if (!item) return { photo: null, overlayLogo: null, isLight: false };
  const id = `${item.id || ''} ${item.fitLabel || ''} ${item.title || ''}`.toLowerCase();
  let folder = null;
  if (id.includes('halfzip') || id.includes('half-zip') || id.includes('نص سوستة')) folder = 'halfzip';
  else if (id.includes('wideleg') || id.includes('wide-leg') || id.includes('وايد ليج') || id.includes('بنطلون')) folder = 'wideleg';
  else if (id.includes('stonewashed') || id.includes('محجر') || id.includes('محجّر')) folder = 'stonewashed';
  else if (id.includes('crewneck') || id.includes('كرونيك')) folder = 'crewneck';
  else if (id.includes('oversize') || id.includes('أوفر سايز')) folder = 'oversize';
  else if (id.includes('regular') || id.includes('classic') || id.includes('ريجولار') || id.includes('عادي')) folder = 'regular';

  const color = inferColorId(item);
  if (!folder || !color) return { photo: null, overlayLogo: null, isLight: false };

  let photo = `/mockups/${folder}/${color}-front.webp`;
  if (folder === 'stonewashed' && !color.startsWith('wash-') && color !== 'charcoal' && color !== 'lightgray') {
    photo = '/mockups/stonewashed/wash-black-front.webp';
  } else if (folder === 'crewneck' && color === 'white') {
    photo = '/mockups/crewneck/offwhite-front.webp';
  } else {
    const wantsBack =
      String(item.placementLabel || '').includes('الظهر') ||
      String(item.placementLabel || '').toLowerCase().includes('back');
    if (wantsBack) {
      photo = `/mockups/${folder}/${color}-back.webp`;
    }
  }

  const place = `${item.placementLabel || ''}`.toLowerCase();
  const isSleeve = place.includes('الكم') || place.includes('sleeve');
  const isLogoEdition = id.includes('plain') || id.includes('لوجو') || id.includes('logo') || folder === 'halfzip' || folder === 'wideleg';

  let overlayLogo = null;
  if (isLogoEdition && !photo.endsWith('-back.webp')) {
    if (folder === 'halfzip') overlayLogo = 'left-chest';
    else if (folder === 'wideleg') overlayLogo = 'leg-left';
    else overlayLogo = isSleeve ? 'sleeve' : 'chest';
  }

  let overlayPrint = null;
  if (!isLogoEdition) {
    const themeHay = `${item.printTheme || ''}`.toLowerCase();
    const matched = PRINT_THEME_IMAGES.find((p) => p.match.some((kw) => themeHay.includes(kw)));
    if (matched) {
      overlayPrint = matched.image;
    } else if (!themeHay.includes('واتساب') && !themeHay.includes('whatsapp')) {
      const preset = ADMIN_CATALOG_PRESETS.find((pr) => id.includes(pr.id));
      overlayPrint = preset?.defaultPrint || null;
    }
  }

  return {
    photo,
    overlayLogo,
    overlayPrint,
    isBack: photo.endsWith('-back.webp'),
    folder,
    isLight: LIGHT_COLOR_IDS.has(color),
  };
}

export function playNewOrderChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.26);
    });
  } catch {
    // ignore audio restrictions before user gesture
  }
}

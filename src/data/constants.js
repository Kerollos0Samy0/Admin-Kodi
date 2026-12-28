const STORE_CREWNECK_COLORS = [
  'beige', 'navy', 'black', 'brown', 'charcoal', 'olive', 'offwhite', 'lightgray', 'plum',
];
const STORE_HOODIE_COLORS = [
  'black', 'navy', 'brown', 'charcoal', 'olive', 'plum', 'fuchsia', 'pink', 'mauve', 'beige', 'offwhite', 'white', 'lightgray',
];
const STORE_STONEWASHED_COLORS = ['wash-black', 'wash-blue', 'wash-green'];
const STORE_HALFZIP_COLORS = ['emerald', 'petrol', 'havana', 'black', 'offwhite', 'charcoal'];
const STORE_WIDELEG_COLORS = ['black', 'chanieh'];

export const DEFAULT_SOLD_OUT_KEYS = {
  'color:stonewashed-hoodie:wash-blue': true,
  'color:onepiece-stonewashed:wash-blue': true,
  'color:printed-stonewashed-hoodie:wash-blue': true,
};

export const STOCK_CATALOG_ITEMS = [
  { id: 'plain-crewneck', ar: 'كرونيك — لوجو Kodi', en: 'Crewneck — Kodi Logo', group: 'store', colors: STORE_CREWNECK_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'halfzip-pullover', ar: 'سويت شيرت نص سوستة — لوجو Kodi', en: 'Half-Zip Pullover — Kodi Logo', group: 'store', colors: STORE_HALFZIP_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'regular-plain-hoodie', ar: 'هودي ريجولار — لوجو Kodi', en: 'Regular Hoodie — Kodi Logo', group: 'store', colors: ['navy', ...STORE_HOODIE_COLORS.filter((c) => c !== 'navy')], sizes: ['M', 'L', 'XL', '2XL', '3XL'] },
  { id: 'wideleg-pants', ar: 'بنطلون وايد ليج — لوجو Kodi', en: 'Wide-Leg Sweatpants — Kodi Logo', group: 'store', colors: STORE_WIDELEG_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'oversize-plain-hoodie', ar: 'هودي أوفر سايز — لوجو Kodi', en: 'Oversized Hoodie — Kodi Logo', group: 'store', colors: ['olive', ...STORE_HOODIE_COLORS.filter((c) => c !== 'olive')], sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'stonewashed-hoodie', ar: 'هودي محجّر — لوجو Kodi', en: 'Stonewashed Hoodie — Kodi Logo', group: 'store', colors: STORE_STONEWASHED_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'printed-crewneck', ar: 'كرونيك بطبعة جرافيك', en: 'Graphic Art Crewneck', group: 'store', colors: ['offwhite', ...STORE_CREWNECK_COLORS.filter((c) => c !== 'offwhite')], sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'regular-printed-hoodie', ar: 'هودي ريجولار بطبعة جرافيك', en: 'Regular Graphic Art Hoodie', group: 'store', colors: STORE_HOODIE_COLORS, sizes: ['M', 'L', 'XL', '2XL', '3XL'] },
  { id: 'oversize-printed-hoodie', ar: 'هودي أوفر سايز بطبعة جرافيك', en: 'Oversized Graphic Art Hoodie', group: 'store', colors: ['plum', ...STORE_HOODIE_COLORS.filter((c) => c !== 'plum')], sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'printed-stonewashed-hoodie', ar: 'هودي محجّر بطبعة جرافيك', en: 'Stonewashed Graphic Art Hoodie', group: 'store', colors: STORE_STONEWASHED_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'onepiece-classic', ar: 'OnePiece — هودي عادي برايفت', en: 'OnePiece — Classic Hoodie', group: 'onepiece', colors: ['olive', ...STORE_HOODIE_COLORS.filter((c) => c !== 'olive')], sizes: ['M', 'L', 'XL', '2XL', '3XL'] },
  { id: 'onepiece-oversize', ar: 'OnePiece — هودي أوفر سايز برايفت', en: 'OnePiece — Oversized Hoodie', group: 'onepiece', colors: STORE_HOODIE_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'onepiece-stonewashed', ar: 'OnePiece — هودي محجّر برايفت', en: 'OnePiece — Stonewashed Hoodie', group: 'onepiece', colors: STORE_STONEWASHED_COLORS, sizes: ['M', 'L', 'XL', '2XL'] },
  { id: 'onepiece-crewneck', ar: 'OnePiece — كرونيك برايفت', en: 'OnePiece — Crewneck', group: 'onepiece', colors: ['navy', ...STORE_CREWNECK_COLORS.filter((c) => c !== 'navy')], sizes: ['M', 'L', 'XL', '2XL'] },
];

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
  'petrol', 'royal', 'purple', 'fuchsia', 'pink', 'mauve', 'sage', 'mocha',
];

const STONEWASHED_COLORS = ['wash-black', 'wash-blue', 'wash-green'];

export const ADMIN_CATALOG_PRESETS = [
  { id: 'plain-crewneck', ar: 'كرونيك — لوجو Kodi', en: 'Crewneck — Kodi Logo', price: 550, colors: CREWNECK_COLORS },
  { id: 'halfzip-pullover', ar: 'سويت شيرت نص سوستة — لوجو Kodi', en: 'Half-Zip Pullover — Kodi Logo', price: 580, colors: ['emerald', 'petrol', 'havana', 'black', 'offwhite', 'charcoal'] },
  { id: 'regular-plain-hoodie', ar: 'هودي ريجولار — لوجو Kodi', en: 'Regular Hoodie — Kodi Logo', price: 600, colors: HOODIE_ALL_COLORS },
  { id: 'wideleg-pants', ar: 'بنطلون وايد ليج — لوجو Kodi', en: 'Wide-Leg Sweatpants — Kodi Logo', price: 600, colors: ['black', 'chanieh'] },
  { id: 'oversize-plain-hoodie', ar: 'هودي أوفر سايز — لوجو Kodi', en: 'Oversized Hoodie — Kodi Logo', price: 650, colors: HOODIE_ALL_COLORS },
  { id: 'stonewashed-hoodie', ar: 'هودي محجّر — لوجو Kodi', en: 'Stonewashed Hoodie — Kodi Logo', price: 700, colors: STONEWASHED_COLORS },
  { id: 'printed-crewneck', ar: 'كرونيك بطبعة جرافيك', en: 'Graphic Art Crewneck', price: 650, colors: CREWNECK_COLORS, defaultPrint: '/prints/out-of-place-back.webp' },
  { id: 'regular-printed-hoodie', ar: 'هودي ريجولار بطبعة جرافيك', en: 'Regular Graphic Art Hoodie', price: 700, colors: HOODIE_ALL_COLORS, defaultPrint: '/prints/no-signal-back.webp' },
  { id: 'oversize-printed-hoodie', ar: 'هودي أوفر سايز بطبعة جرافيك', en: 'Oversized Graphic Art Hoodie', price: 750, colors: HOODIE_ALL_COLORS, defaultPrint: '/prints/after-storm-tape-back.webp' },
  { id: 'printed-stonewashed-hoodie', ar: 'هودي محجّر بطبعة جرافيك', en: 'Stonewashed Graphic Art Hoodie', price: 800, colors: STONEWASHED_COLORS, defaultPrint: '/prints/next-back.webp' },
];

export const PRINT_THEME_IMAGES = [
  { match: ['بلا إشارة', 'no signal', 'no-signal'], image: '/prints/no-signal-back.webp', frontImage: '/prints/no-signal-front.webp' },
  { match: ['كاسيت العاصفة', 'cassette', 'after-storm-tape'], image: '/prints/after-storm-tape-back.webp', frontImage: '/prints/after-storm-tape-front.webp' },
  { match: ['غارق في الأفكار', 'lost in thought', 'lost-in-thought'], image: '/prints/lost-in-thought-back.webp', frontImage: '/prints/lost-in-thought-front.webp' },
  { match: ['خارج الإطار', 'out of place', 'out-of-place'], image: '/prints/out-of-place-back.webp', frontImage: '/prints/out-of-place-front.webp' },
  { match: ['الخطوة القادمة', 'kodi° next', 'next —', 'next'], image: '/prints/next-back.webp', frontImage: '/kodi-logo.png' },
  { match: ['اختياراتك', 'choices'], image: '/prints/choices-back.webp', frontImage: '/kodi-logo.png' },
  { match: ['ثقل الداخل', 'weight within', 'weight-within'], image: '/prints/weight-within-back.webp', frontImage: '/prints/weight-within-front.webp' },
  { match: ['الحركة الصامتة', 'silent movement', 'silent-movement'], image: '/prints/silent-movement-back.webp', frontImage: '/prints/silent-movement-front.webp' },
  { match: ['شظايا', 'fragments'], image: '/prints/fragments-back.webp', frontImage: '/prints/fragments-front.webp' },
  { match: ['استمر في الصعود', 'keep going', 'keep-going'], image: '/prints/keep-going-back.webp', frontImage: '/prints/keep-going-front.webp' },
  { match: ['بنفسجي', 'still becoming — floral', 'still-becoming-floral'], image: '/prints/still-becoming-floral-back.webp', frontImage: '/prints/still-becoming-floral-front.webp' },
  { match: ['نباتي', 'still becoming — botanical', 'still-becoming-green'], image: '/prints/still-becoming-green-back.webp', frontImage: '/prints/still-becoming-green-front.webp' },
  { match: ['الجانب الآخر', 'the other side', 'the-other-side'], image: '/prints/the-other-side-back.webp', frontImage: '/prints/the-other-side-front.webp' },
  { match: ['vitruvian', 'human-nature-tech'], image: '/prints/human-nature-tech-back.webp', frontImage: '/prints/human-nature-tech-front.webp' },
  { match: ['نيون', 'neon', 'human-nature-neon'], image: '/prints/human-nature-neon-back.webp', frontImage: '/prints/human-nature-neon-front.webp' },
  { match: ['جليد', 'ice', 'after-storm-ice'], image: '/prints/after-storm-ice-back.webp', frontImage: '/prints/after-storm-ice-front.webp' },
  { match: ['اكتشف طريقك', 'find your way', 'find-your-way'], image: '/prints/find-your-way-back.webp', frontImage: '/prints/find-your-way-front.webp' },
  { match: ['البوصلة الداخلية', 'inner compass', 'inner-compass'], image: '/prints/inner-compass-back.webp', frontImage: '/prints/inner-compass-front.webp' },
  { match: ['ثابت على الأرض', 'stay grounded', 'stay-grounded'], image: '/prints/stay-grounded-back.webp', frontImage: '/kodi-logo.png' },
  { match: ['واقعي وثابت', 'stay real', 'grounded-real'], image: '/prints/grounded-real-back.webp', frontImage: '/kodi-logo.png' },
  { match: ['خطوط متموجة', 'lines'], image: '/prints/lines-back.webp', frontImage: '/kodi-logo.png' },
];

export const COLOR_HEX = {
  black: '#181818',
  charcoal: '#46494E',
  slate: '#4E5A6C',
  lightgray: '#C8C9CB',
  chanieh: '#C0C2C5',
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
  mauve: '#C7A6D4',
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
  chanieh: { ar: 'رمادي شانيه', en: 'Heather Gray' },
  navy: { ar: 'كحلي', en: 'Navy Blue' },
  royal: { ar: 'أزرق رويال', en: 'Royal Blue' },
  petrol: { ar: 'أزرق بترولي', en: 'Petrol Blue' },
  emerald: { ar: 'أخضر زمردي', en: 'Emerald Green' },
  olive: { ar: 'أخضر زيتوني', en: 'Olive Green' },
  sage: { ar: 'أخضر مينت', en: 'Sage Mint' },
  plum: { ar: 'برجندي غامق', en: 'Burgundy' },
  purple: { ar: 'بيربل غامق', en: 'Purple' },
  fuchsia: { ar: 'فوشيا', en: 'Fuchsia' },
  pink: { ar: 'روز / بينك', en: 'Rose Pink' },
  mauve: { ar: 'موف فاتح', en: 'Light Mauve' },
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

const LIGHT_COLOR_IDS = new Set(['beige', 'offwhite', 'white', 'lightgray', 'chanieh', 'pink', 'mauve']);

const ORDER_ID_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateOrderId() {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += ORDER_ID_CHARS[Math.floor(Math.random() * ORDER_ID_CHARS.length)];
  }
  return `KODI-${code}`;
}

export const DATE_RANGE_PILLS = [
  { id: 'all', ar: 'كل الفترات', en: 'All Time' },
  { id: 'today', ar: 'اليوم', en: 'Today' },
  { id: '7d', ar: 'آخر 7 أيام', en: 'Last 7 Days' },
  { id: 'month', ar: 'هذا الشهر', en: 'This Month' },
  { id: 'custom', ar: 'فترة مخصصة', en: 'Custom' },
];

export function toLocalDateKey(isoStr = new Date()) {
  if (!isoStr) return '';
  const raw = String(isoStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const getLocalDateKey = toLocalDateKey;

export function isInDateRange(isoDateStr, rangeMode, customFrom = '', customTo = '', now = new Date()) {
  if (rangeMode === 'all' || !isoDateStr) return true;
  const datePart = toLocalDateKey(isoDateStr);
  const todayStr = toLocalDateKey(now);

  if (rangeMode === 'today') return datePart === todayStr;
  if (rangeMode === '7d') {
    const past = new Date(now);
    past.setDate(now.getDate() - 6);
    return datePart >= toLocalDateKey(past) && datePart <= todayStr;
  }
  if (rangeMode === 'month') {
    return datePart.slice(0, 7) === todayStr.slice(0, 7);
  }
  if (rangeMode === 'custom') {
    if (customFrom && datePart < customFrom) return false;
    if (customTo && datePart > customTo) return false;
    return true;
  }
  return true;
}

export const MAIN_TRAFFIC_CHANNELS = ['whatsapp', 'instagram', 'tiktok', 'facebook'];

export const CHANNEL_META = {
  whatsapp: { id: 'whatsapp', accent: '#25d366', badge: 'WA' },
  instagram: { id: 'instagram', accent: '#e1306c', badge: 'IG' },
  tiktok: { id: 'tiktok', accent: '#ff0050', badge: 'TT' },
  facebook: { id: 'facebook', accent: '#1877f2', badge: 'FB' },
  direct: { id: 'direct', accent: '#6b655e', badge: 'LINK' },
  google: { id: 'google', accent: '#4285f4', badge: 'GOOG' },
};

export const VISIT_SOURCE_LABELS = {
  direct: { ar: 'مباشر / رابط مباشر', en: 'Direct / Link' },
  instagram: { ar: 'إنستجرام', en: 'Instagram' },
  tiktok: { ar: 'تيك توك', en: 'TikTok' },
  facebook: { ar: 'فيسبوك', en: 'Facebook' },
  whatsapp: { ar: 'واتساب', en: 'WhatsApp' },
  google: { ar: 'جوجل', en: 'Google' },
};

export function getVisitSourceLabel(src, lang = 'ar') {
  const key = String(src || 'direct').toLowerCase();
  const entry = VISIT_SOURCE_LABELS[key];
  if (entry) return lang === 'ar' ? entry.ar : entry.en;
  return src;
}

export function formatDuration(seconds, lang = 'ar') {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (total === 0) return lang === 'ar' ? '0 ث' : '0s';
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return lang === 'ar' ? `${hrs} س ${mins} د` : `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    if (secs === 0) return lang === 'ar' ? `${mins} د` : `${mins}m`;
    return lang === 'ar' ? `${mins} د ${secs} ث` : `${mins}m ${secs}s`;
  }
  return lang === 'ar' ? `${secs} ث` : `${secs}s`;
}

export function summarizeVisits(visits = [], orders = []) {
  const uniqueSet = new Set();
  const sourceMap = new Map();
  const deviceMap = { mobile: 0, tablet: 0, desktop: 0 };
  let totalDurationSec = 0;
  let measuredDurationCount = 0;
  let maxDurationSec = 0;

  const ensureSourceBucket = (id) => {
    if (!sourceMap.has(id)) {
      sourceMap.set(id, {
        id,
        count: 0,
        uniqueSet: new Set(),
        durationSum: 0,
        measuredCount: 0,
        mobile: 0,
        desktop: 0,
        tablet: 0,
      });
    }
    return sourceMap.get(id);
  };

  for (const v of visits) {
    const uid = v.visitor_id || v.session_id || v.id;
    uniqueSet.add(uid);

    const src = String(v.source || 'direct').toLowerCase();
    const bucket = ensureSourceBucket(src);
    bucket.count += 1;
    bucket.uniqueSet.add(uid);

    const dev = v.device && Object.hasOwn(deviceMap, v.device) ? v.device : 'mobile';
    deviceMap[dev] += 1;
    bucket[dev] += 1;

    const dur = Math.max(0, Math.round(Number(v.duration_seconds) || 0));
    if (dur > 0) {
      totalDurationSec += dur;
      measuredDurationCount += 1;
      bucket.durationSum += dur;
      bucket.measuredCount += 1;
      if (dur > maxDurationSec) maxDurationSec = dur;
    }
  }

  const formatBucket = (bucket) => ({
    id: bucket.id,
    count: bucket.count,
    uniqueCount: bucket.uniqueSet.size,
    pct: visits.length ? (bucket.count / visits.length) * 100 : 0,
    avgDurationSec: bucket.measuredCount > 0 ? Math.round(bucket.durationSum / bucket.measuredCount) : 0,
    measuredCount: bucket.measuredCount,
    mobile: bucket.mobile,
    desktop: bucket.desktop,
    tablet: bucket.tablet,
  });

  const sources = Array.from(sourceMap.values())
    .map(formatBucket)
    .sort((a, b) => b.count - a.count);

  const mainChannelSet = new Set(MAIN_TRAFFIC_CHANNELS);
  const channels = MAIN_TRAFFIC_CHANNELS.map((ch) => {
    const found = sourceMap.get(ch);
    return found
      ? formatBucket(found)
      : {
          id: ch,
          count: 0,
          uniqueCount: 0,
          pct: 0,
          avgDurationSec: 0,
          measuredCount: 0,
          mobile: 0,
          desktop: 0,
          tablet: 0,
        };
  });

  const otherAgg = {
    id: 'direct',
    count: 0,
    uniqueSet: new Set(),
    durationSum: 0,
    measuredCount: 0,
    mobile: 0,
    desktop: 0,
    tablet: 0,
  };
  for (const [id, b] of sourceMap.entries()) {
    if (!mainChannelSet.has(id)) {
      otherAgg.count += b.count;
      for (const u of b.uniqueSet) otherAgg.uniqueSet.add(u);
      otherAgg.durationSum += b.durationSum;
      otherAgg.measuredCount += b.measuredCount;
      otherAgg.mobile += b.mobile;
      otherAgg.desktop += b.desktop;
      otherAgg.tablet += b.tablet;
    }
  }

  const storeOrders = orders.filter((o) => o.source === 'store' && o.status !== 'cancelled');
  const conversionRate = visits.length > 0 ? (storeOrders.length / visits.length) * 100 : 0;
  const avgDurationSec =
    measuredDurationCount > 0 ? Math.round(totalDurationSec / measuredDurationCount) : 0;

  return {
    totalVisits: visits.length,
    uniqueVisitors: uniqueSet.size,
    storeOrdersCount: storeOrders.length,
    conversionRate,
    avgDurationSec,
    maxDurationSec,
    measuredDurationCount,
    channels,
    otherChannel: formatBucket(otherAgg),
    sources,
    topSource: sources[0] || null,
    devices: {
      ...deviceMap,
      mobilePct: visits.length ? Math.round((deviceMap.mobile / visits.length) * 100) : 0,
      desktopPct: visits.length ? Math.round((deviceMap.desktop / visits.length) * 100) : 0,
      tabletPct: visits.length ? Math.round((deviceMap.tablet / visits.length) * 100) : 0,
    },
  };
}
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

export function formatDateTime(isoStr, lang = 'ar') {
  if (!isoStr) return '';
  try {
    return new Date(isoStr).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoStr.slice(0, 16).replace('T', ' ');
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
  if (hay.includes('wash-black') || hay.includes('محجر رمادي غامق') || hay.includes('dark gray wash') || hay.includes('محجر مسود') || hay.includes('stonewashed black')) return 'wash-black';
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
      String(item.placementLabel || '').includes('ضهر') ||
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
  const isBackPhoto = photo.endsWith('-back.webp');
  if (!isLogoEdition) {
    const themeHay = `${item.printTheme || ''}`.toLowerCase();
    const matched = PRINT_THEME_IMAGES.find((p) => p.match.some((kw) => themeHay.includes(kw)));
    if (matched) {
      overlayPrint = isBackPhoto ? matched.image : (matched.frontImage || matched.image);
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

let sharedAudioCtx = null;

function getOrderAudioCtx() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
  return sharedAudioCtx;
}

export function unlockOrderAudio() {
  try {
    const ctx = getOrderAudioCtx();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // ignore audio unlock errors
  }
}

export function playNewOrderChime() {
  try {
    const ctx = getOrderAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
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

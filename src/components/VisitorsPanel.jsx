import { useState, useMemo } from 'react';
import { Eye, Users, TrendingUp, Smartphone, Monitor, Tablet, Download, Copy, AlertTriangle } from 'lucide-react';
import {
  DATE_RANGE_PILLS,
  isInDateRange,
  getLocalDateKey,
  getVisitSourceLabel,
  summarizeVisits,
  formatDateShort,
  downloadCsv,
} from '../data/constants';

const STORE_BASE_URL = 'https://kodistore.vercel.app';

const UTM_PRESETS = [
  { id: 'instagram', ar: 'لينك بايو إنستجرام', en: 'Instagram Bio Link', url: `${STORE_BASE_URL}/?utm_source=instagram` },
  { id: 'tiktok', ar: 'لينك بايو تيك توك', en: 'TikTok Bio Link', url: `${STORE_BASE_URL}/?utm_source=tiktok` },
  { id: 'facebook', ar: 'لينك صفحة فيسبوك', en: 'Facebook Page Link', url: `${STORE_BASE_URL}/?utm_source=facebook` },
];

export default function VisitorsPanel({ visits, orders, visitsReady, lang, onNotify }) {
  const isAr = lang === 'ar';
  const [rangeMode, setRangeMode] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const periodVisits = useMemo(
    () => visits.filter((v) => isInDateRange(v.created_at, rangeMode, customFrom, customTo)),
    [visits, rangeMode, customFrom, customTo]
  );

  const periodOrders = useMemo(
    () => orders.filter((o) => isInDateRange(o.created_at, rangeMode, customFrom, customTo)),
    [orders, rangeMode, customFrom, customTo]
  );

  const todayVisits = useMemo(
    () => visits.filter((v) => isInDateRange(v.created_at, 'today')),
    [visits]
  );

  const summary = useMemo(() => summarizeVisits(periodVisits, periodOrders), [periodVisits, periodOrders]);
  const todaySummary = useMemo(() => summarizeVisits(todayVisits, []), [todayVisits]);

  const dailyRows = useMemo(() => {
    const map = new Map();
    for (const v of periodVisits) {
      const key = getLocalDateKey(v.created_at);
      if (!key) continue;
      if (!map.has(key)) map.set(key, { date: key, visits: 0, unique: new Set(), orders: 0 });
      const row = map.get(key);
      row.visits += 1;
      row.unique.add(v.visitor_id || v.session_id || v.id);
    }
    for (const o of periodOrders) {
      if (o.source !== 'store' || o.status === 'cancelled') continue;
      const key = getLocalDateKey(o.created_at);
      if (!key) continue;
      if (!map.has(key)) map.set(key, { date: key, visits: 0, unique: new Set(), orders: 0 });
      map.get(key).orders += 1;
    }
    return Array.from(map.values())
      .map((r) => ({
        date: r.date,
        visits: r.visits,
        uniqueCount: r.unique.size,
        orders: r.orders,
        conv: r.visits > 0 ? ((r.orders / r.visits) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 12);
  }, [periodVisits, periodOrders]);

  const handleCopyUtm = async (preset) => {
    try {
      await navigator.clipboard.writeText(preset.url);
      onNotify?.(isAr ? `تم نسخ ${preset.ar} ✓` : `Copied ${preset.en} ✓`);
    } catch {
      onNotify?.(preset.url);
    }
  };

  const handleExportVisits = () => {
    const headers = ['Date & Time', 'Source', 'Device', 'Path', 'Visitor ID'];
    const rows = periodVisits.map((v) => [
      v.created_at,
      v.source,
      v.device,
      v.landing_path,
      v.visitor_id,
    ]);
    downloadCsv(`kodi-visits-${getLocalDateKey()}.csv`, headers, rows);
  };

  const totalDev = summary.devices.mobile + summary.devices.tablet + summary.devices.desktop;
  const pct = (n) => (totalDev > 0 ? Math.round((n / totalDev) * 100) : 0);

  return (
    <>
      {!visitsReady && (
        <div className="alert-box" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <span>
            {isAr
              ? 'جدول الزيارات (store_visits) غير مفعّل في Supabase بعد: شغّل ملف upgrade_v3_visits.sql في Supabase SQL Editor لتفعيل العداد فوراً.'
              : 'The store_visits table is not enabled in Supabase yet: run upgrade_v3_visits.sql in Supabase SQL Editor to start counting visits.'}
          </span>
        </div>
      )}

      <div className="toolbar">
        <div className="filter-pills">
          {DATE_RANGE_PILLS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pill-btn ${rangeMode === p.id ? 'active' : ''}`}
              onClick={() => setRangeMode(p.id)}
            >
              {isAr ? p.ar : p.en}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {rangeMode === 'custom' && (
            <>
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
              <span>—</span>
              <input
                type="date"
                className="input"
                style={{ width: 'auto' }}
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </>
          )}

          <button type="button" className="btn btn-light btn-sm" onClick={handleExportVisits}>
            <Download size={14} />
            <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Eye size={14} />
            <span>{isAr ? 'إجمالي الزيارات (Sessions)' : 'Total Store Visits'}</span>
          </div>
          <div className="kpi-val">{summary.totalVisits.toLocaleString('en-US')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'اليوم:' : 'Today:'} <strong>{todaySummary.totalVisits}</strong>
          </div>
        </div>

        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Users size={14} />
            <span>{isAr ? 'أشخاص مختلفون (Unique)' : 'Unique Visitors'}</span>
          </div>
          <div className="kpi-val">{summary.uniqueVisitors.toLocaleString('en-US')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'اليوم:' : 'Today:'} <strong>{todaySummary.uniqueVisitors}</strong>
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">{isAr ? 'أوردرات من المتجر' : 'Store Orders'}</div>
          <div className="kpi-val">{summary.storeOrdersCount.toLocaleString('en-US')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'في الفترة المحددة' : 'In selected period'}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <TrendingUp size={14} />
            <span>{isAr ? 'معدل التحويل (Conversion)' : 'Conversion Rate'}</span>
          </div>
          <div className="kpi-val" style={{ color: 'var(--accent)' }}>
            {summary.conversionRate.toFixed(1)}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'الأوردرات ÷ الزيارات' : 'Orders / Store Visits'}
          </div>
        </div>
      </div>

      <div className="accounting-grid">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'مصادر دخول الزوار' : 'Traffic Sources'}
          </h2>

          {summary.sources.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem', padding: '12px 0' }}>
              {isAr ? 'لا توجد زيارات مسجلة في هذه الفترة بعد.' : 'No recorded visits in this period yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {summary.sources.map((src) => (
                <div key={src.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', fontWeight: 700, marginBottom: 4 }}>
                    <span>{getVisitSourceLabel(src.id, lang)}</span>
                    <span>
                      {src.count} ({src.pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${Math.max(4, Math.min(100, src.pct))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 6 }}>
              {isAr ? 'روابط البايو والإعلانات (لقياس كل منصة بدقة):' : 'Trackable Bio Links (Exact Source Attribution):'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {UTM_PRESETS.map((p) => (
                <div key={p.id} className="item-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{isAr ? p.ar : p.en}</div>
                    <div className="ltr" style={{ fontSize: '0.73rem', color: 'var(--muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.url}
                    </div>
                  </div>
                  <button type="button" className="btn btn-light btn-sm" onClick={() => handleCopyUtm(p)}>
                    <Copy size={13} />
                    <span>{isAr ? 'نسخ' : 'Copy'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'الأجهزة والنشاط اليومي' : 'Devices & Daily Activity'}
          </h2>

          <div className="devices-row">
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Smartphone size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{isAr ? 'موبايل' : 'Mobile'}</div>
              <strong>
                {summary.devices.mobile} ({pct(summary.devices.mobile)}%)
              </strong>
            </div>
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Monitor size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{isAr ? 'كمبيوتر' : 'Desktop'}</div>
              <strong>
                {summary.devices.desktop} ({pct(summary.devices.desktop)}%)
              </strong>
            </div>
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Tablet size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{isAr ? 'تابلت' : 'Tablet'}</div>
              <strong>
                {summary.devices.tablet} ({pct(summary.devices.tablet)}%)
              </strong>
            </div>
          </div>

          {dailyRows.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem', padding: '12px 0' }}>
              {isAr ? 'سيظهر هنا ملخص الزيارات والأوردرات لكل يوم.' : 'Daily visits and store orders summary will appear here.'}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'التاريخ' : 'Date'}</th>
                    <th>{isAr ? 'الزيارات' : 'Visits'}</th>
                    <th>{isAr ? 'فريدون' : 'Unique'}</th>
                    <th>{isAr ? 'الطلبات' : 'Orders'}</th>
                    <th>{isAr ? 'التحويل' : 'Conv.'}</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyRows.map((row) => (
                    <tr key={row.date}>
                      <td>{formatDateShort(row.date, lang)}</td>
                      <td>
                        <strong>{row.visits}</strong>
                      </td>
                      <td>{row.uniqueCount}</td>
                      <td>{row.orders}</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>{row.conv}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

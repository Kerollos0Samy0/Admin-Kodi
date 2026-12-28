import { useState, useMemo } from 'react';
import {
  Eye,
  Clock,
  TrendingUp,
  Smartphone,
  Monitor,
  Tablet,
  Download,
  Copy,
  AlertTriangle,
} from 'lucide-react';
import {
  DATE_RANGE_PILLS,
  CHANNEL_META,
  isInDateRange,
  getLocalDateKey,
  getVisitSourceLabel,
  formatDuration,
  summarizeVisits,
  formatDateShort,
  formatDateTime,
  downloadCsv,
} from '../data/constants';

const STORE_BASE_URL = 'https://kodistore.vercel.app';

const CHANNEL_SHARE_URLS = {
  whatsapp: `${STORE_BASE_URL}/?utm_source=whatsapp`,
  instagram: `${STORE_BASE_URL}/?utm_source=instagram`,
  tiktok: `${STORE_BASE_URL}/?utm_source=tiktok`,
  facebook: `${STORE_BASE_URL}/?utm_source=facebook`,
};

function DeviceLabel({ device, lang }) {
  const isAr = lang === 'ar';
  if (device === 'desktop') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <Monitor size={13} />
        <span>{isAr ? 'ديسكتوب' : 'Desktop'}</span>
      </span>
    );
  }
  if (device === 'tablet') {
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
        <Tablet size={13} />
        <span>{isAr ? 'تابلت' : 'Tablet'}</span>
      </span>
    );
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <Smartphone size={13} />
      <span>{isAr ? 'موبايل' : 'Mobile'}</span>
    </span>
  );
}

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
      if (!map.has(key)) {
        map.set(key, {
          date: key,
          visits: 0,
          mobile: 0,
          desktop: 0,
          tablet: 0,
          durationSum: 0,
          measuredCount: 0,
          orders: 0,
        });
      }
      const row = map.get(key);
      row.visits += 1;
      const dev = v.device === 'desktop' || v.device === 'tablet' ? v.device : 'mobile';
      row[dev] += 1;
      const dur = Math.max(0, Math.round(Number(v.duration_seconds) || 0));
      if (dur > 0) {
        row.durationSum += dur;
        row.measuredCount += 1;
      }
    }
    for (const o of periodOrders) {
      if (o.source !== 'store' || o.status === 'cancelled') continue;
      const key = getLocalDateKey(o.created_at);
      if (!key) continue;
      if (!map.has(key)) {
        map.set(key, {
          date: key,
          visits: 0,
          mobile: 0,
          desktop: 0,
          tablet: 0,
          durationSum: 0,
          measuredCount: 0,
          orders: 0,
        });
      }
      map.get(key).orders += 1;
    }
    return Array.from(map.values())
      .map((r) => ({
        date: r.date,
        visits: r.visits,
        mobile: r.mobile,
        desktop: r.desktop,
        avgDurationSec: r.measuredCount > 0 ? Math.round(r.durationSum / r.measuredCount) : 0,
        orders: r.orders,
        conv: r.visits > 0 ? ((r.orders / r.visits) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 12);
  }, [periodVisits, periodOrders]);

  const recentVisits = useMemo(() => periodVisits.slice(0, 15), [periodVisits]);

  const channelCards = useMemo(
    () => [
      ...summary.channels,
      { ...summary.otherChannel, isOther: true },
    ],
    [summary]
  );

  const handleCopyChannelLink = async (channelId) => {
    const url = CHANNEL_SHARE_URLS[channelId] || STORE_BASE_URL;
    const label = getVisitSourceLabel(channelId, lang);
    try {
      await navigator.clipboard.writeText(url);
      onNotify?.(isAr ? `تم نسخ لينك ${label} ✓` : `Copied ${label} link ✓`);
    } catch {
      onNotify?.(url);
    }
  };

  const handleExportVisits = () => {
    const headers = [
      'Date & Time',
      'Channel',
      'Device',
      'Duration (sec)',
      'Duration',
      'Path',
      'Visitor ID',
    ];
    const rows = periodVisits.map((v) => [
      v.created_at,
      v.source,
      v.device,
      Number(v.duration_seconds) || 0,
      formatDuration(v.duration_seconds, 'en'),
      v.landing_path,
      v.visitor_id,
    ]);
    downloadCsv(`kodi-visits-${getLocalDateKey()}.csv`, headers, rows);
  };

  const totalDev = summary.devices.mobile + summary.devices.tablet + summary.devices.desktop;

  return (
    <>
      {!visitsReady && (
        <div
          className="alert-box"
          style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}
        >
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <span>
            {isAr
              ? 'جدول الزيارات (store_visits) أو دالة قياس الوقت غير مفعّلة في Supabase بعد: شغّل ملف upgrade_v3_visits.sql في Supabase SQL Editor لتفعيل الأرقام ووقت البقاء فوراً.'
              : 'store_visits or duration tracking is not enabled in Supabase yet: run upgrade_v3_visits.sql in Supabase SQL Editor.'}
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
            <span>{isAr ? 'إجمالي الزيارات' : 'Total Store Visits'}</span>
          </div>
          <div className="kpi-val">{summary.totalVisits.toLocaleString('en-US')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'اليوم:' : 'Today:'} <strong>{todaySummary.totalVisits}</strong>
            {' • '}
            {isAr ? 'فريدون:' : 'Unique:'} <strong>{summary.uniqueVisitors}</strong>
          </div>
        </div>

        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Smartphone size={14} />
            <span>{isAr ? 'موبايل مقابل ديسكتوب' : 'Mobile vs Desktop'}</span>
          </div>
          <div className="kpi-val">
            {summary.devices.mobile.toLocaleString('en-US')}
            <span style={{ color: 'var(--muted)', fontWeight: 600, fontSize: '1.05rem', margin: '0 6px' }}>
              /
            </span>
            {summary.devices.desktop.toLocaleString('en-US')}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'موبايل' : 'Mobile'} <strong>{summary.devices.mobilePct}%</strong>
            {' • '}
            {isAr ? 'ديسكتوب' : 'Desktop'} <strong>{summary.devices.desktopPct}%</strong>
            {summary.devices.tablet > 0 ? ` • ${isAr ? 'تابلت' : 'Tablet'} ${summary.devices.tablet}` : ''}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Clock size={14} />
            <span>{isAr ? 'متوسط وقت التصفح' : 'Avg Time on Site'}</span>
          </div>
          <div className="kpi-val">{formatDuration(summary.avgDurationSec, lang)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'أطول جلسة:' : 'Max:'}{' '}
            <strong>{formatDuration(summary.maxDurationSec, lang)}</strong>
            {summary.measuredDurationCount > 0 && (
              <span>
                {' • '}
                {summary.measuredDurationCount} {isAr ? 'زيارة مُقاسة' : 'timed'}
              </span>
            )}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <TrendingUp size={14} />
            <span>{isAr ? 'معدل التحويل والأوردرات' : 'Orders & Conversion'}</span>
          </div>
          <div className="kpi-val" style={{ color: 'var(--accent)' }}>
            {summary.conversionRate.toFixed(1)}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'أوردرات المتجر:' : 'Store Orders:'}{' '}
            <strong>{summary.storeOrdersCount.toLocaleString('en-US')}</strong>
          </div>
        </div>
      </div>

      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'زيارات كل منصة (واتساب • إنستجرام • تيك توك • فيسبوك)' : 'Visits by Platform'}
          </h2>
          <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
            {isAr
              ? 'يتعرف تلقائياً على متصفحات التطبيقات وروابط المشاركة (نسخ اللينك لأدق تتبع)'
              : 'Auto-detects in-app browsers & UTMs (copy tracked link for exact attribution)'}
          </span>
        </div>

        <div className="channels-grid">
          {channelCards.map((ch) => {
            const meta = CHANNEL_META[ch.id] || CHANNEL_META.direct;
            const shareUrl = CHANNEL_SHARE_URLS[ch.id];
            const label = ch.isOther
              ? isAr
                ? 'مباشر / أخرى'
                : 'Direct / Other'
              : getVisitSourceLabel(ch.id, lang);

            return (
              <div
                key={ch.id}
                className={`channel-card ${ch.isOther ? 'channel-card-other' : ''}`}
                style={{ borderTopColor: meta.accent }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>{label}</span>
                  <span
                    className="channel-badge"
                    style={{ background: `${meta.accent}1a`, color: meta.accent }}
                  >
                    {meta.badge}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 900 }}>
                    {ch.count.toLocaleString('en-US')}
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--muted)', fontWeight: 700 }}>
                    ({ch.pct.toFixed(0)}%)
                  </span>
                </div>

                <div style={{ fontSize: '0.74rem', color: 'var(--muted)', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span>
                    {isAr ? 'متوسط البقاء:' : 'Avg time:'}{' '}
                    <strong style={{ color: 'var(--ink)' }}>
                      {formatDuration(ch.avgDurationSec, lang)}
                    </strong>
                  </span>
                  <span>
                    {isAr ? 'موبايل' : 'Mobile'} <strong>{ch.mobile}</strong>
                    {' • '}
                    {isAr ? 'ديسكتوب' : 'Desktop'} <strong>{ch.desktop}</strong>
                  </span>
                </div>

                {shareUrl && (
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    style={{ marginTop: 'auto', width: '100%' }}
                    onClick={() => handleCopyChannelLink(ch.id)}
                  >
                    <Copy size={12} />
                    <span>{isAr ? 'نسخ اللينك' : 'Copy Link'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="accounting-grid">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'الأجهزة وتفاصيل المصادر' : 'Devices & Traffic Breakdown'}
          </h2>

          <div className="devices-row">
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Smartphone size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                {isAr ? 'موبايل' : 'Mobile'}
              </div>
              <strong>
                {summary.devices.mobile} ({summary.devices.mobilePct}%)
              </strong>
            </div>
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Monitor size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                {isAr ? 'ديسكتوب' : 'Desktop'}
              </div>
              <strong>
                {summary.devices.desktop} ({summary.devices.desktopPct}%)
              </strong>
            </div>
            <div className="item-box" style={{ flex: 1, textAlign: 'center' }}>
              <Tablet size={16} style={{ margin: '0 auto 4px' }} />
              <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>
                {isAr ? 'تابلت' : 'Tablet'}
              </div>
              <strong>
                {summary.devices.tablet} ({summary.devices.tabletPct}%)
              </strong>
            </div>
          </div>

          {totalDev > 0 && (
            <div className="device-split-bar" aria-label={isAr ? 'نسبة الأجهزة' : 'Device ratio'}>
              <div
                className="device-split-seg"
                style={{ width: `${summary.devices.mobilePct}%`, background: '#9c4128' }}
                title={`${isAr ? 'موبايل' : 'Mobile'}: ${summary.devices.mobile}`}
              />
              <div
                className="device-split-seg"
                style={{ width: `${summary.devices.desktopPct}%`, background: '#111110' }}
                title={`${isAr ? 'ديسكتوب' : 'Desktop'}: ${summary.devices.desktop}`}
              />
              <div
                className="device-split-seg"
                style={{ width: `${summary.devices.tabletPct}%`, background: '#b8a99a' }}
                title={`${isAr ? 'تابلت' : 'Tablet'}: ${summary.devices.tablet}`}
              />
            </div>
          )}

          {summary.sources.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem', padding: '10px 0' }}>
              {isAr
                ? 'لا توجد زيارات مسجلة في هذه الفترة بعد.'
                : 'No recorded visits in this period yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
              {summary.sources.map((src) => {
                const meta = CHANNEL_META[src.id] || CHANNEL_META.direct;
                return (
                  <div key={src.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        marginBottom: 4,
                      }}
                    >
                      <span>{getVisitSourceLabel(src.id, lang)}</span>
                      <span style={{ color: 'var(--muted)', fontWeight: 600 }}>
                        <strong style={{ color: 'var(--ink)' }}>{src.count}</strong> ({src.pct.toFixed(0)}%)
                        {' • '}
                        {formatDuration(src.avgDurationSec, lang)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.max(4, Math.min(100, src.pct))}%`,
                          background: meta.accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'النشاط اليومي ومدة البقاء' : 'Daily Activity & Time Spent'}
          </h2>

          {dailyRows.length === 0 ? (
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem', padding: '12px 0' }}>
              {isAr
                ? 'سيظهر هنا ملخص الزيارات والأجهزة ومتوسط الوقت لكل يوم.'
                : 'Daily visits, devices, and time spent will appear here.'}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{isAr ? 'التاريخ' : 'Date'}</th>
                    <th>{isAr ? 'الزيارات' : 'Visits'}</th>
                    <th>{isAr ? 'موبايل / ديسكتوب' : 'Mob / Desk'}</th>
                    <th>{isAr ? 'متوسط الوقت' : 'Avg Time'}</th>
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
                      <td>
                        {row.mobile} / {row.desktop}
                      </td>
                      <td>{formatDuration(row.avgDurationSec, lang)}</td>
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

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
            {isAr ? 'أحدث الزيارات المباشرة' : 'Recent Store Visits'}
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
            {isAr ? `آخر ${recentVisits.length} زيارة` : `Latest ${recentVisits.length} visits`}
          </span>
        </div>

        {recentVisits.length === 0 ? (
          <div style={{ color: 'var(--muted)', fontSize: '0.84rem', padding: '8px 0' }}>
            {isAr ? 'لا توجد زيارات بعد في هذه الفترة.' : 'No visits recorded yet in this period.'}
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{isAr ? 'الوقت' : 'Time'}</th>
                  <th>{isAr ? 'المنصة' : 'Channel'}</th>
                  <th>{isAr ? 'الجهاز' : 'Device'}</th>
                  <th>{isAr ? 'الوقت في السايت' : 'Time on Site'}</th>
                  <th>{isAr ? 'المسار' : 'Landing Path'}</th>
                </tr>
              </thead>
              <tbody>
                {recentVisits.map((v) => {
                  const srcId = String(v.source || 'direct').toLowerCase();
                  const meta = CHANNEL_META[srcId] || CHANNEL_META.direct;
                  const sec = Math.max(0, Math.round(Number(v.duration_seconds) || 0));
                  return (
                    <tr key={v.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(v.created_at, lang)}</td>
                      <td>
                        <span className="source-pill">
                          <span
                            className="source-dot"
                            style={{ background: meta.accent }}
                          />
                          <span>{getVisitSourceLabel(srcId, lang)}</span>
                        </span>
                      </td>
                      <td>
                        <DeviceLabel device={v.device} lang={lang} />
                      </td>
                      <td>
                        {sec > 0 ? (
                          <strong>{formatDuration(sec, lang)}</strong>
                        ) : (
                          <span style={{ color: 'var(--muted)' }}>
                            {isAr ? 'أقل من ثانية' : '< 1s'}
                          </span>
                        )}
                      </td>
                      <td className="ltr" style={{ color: 'var(--muted)' }}>
                        {v.landing_path || '/'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

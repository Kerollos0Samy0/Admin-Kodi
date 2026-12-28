import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  STOCK_CATALOG_ITEMS,
  DEFAULT_SOLD_OUT_KEYS,
  COLOR_HEX,
  COLOR_LABELS,
} from '../data/constants';
import { supabase } from '../lib/supabase';

export default function StockPanel({ stockRows, stockTableReady, lang, onRefresh, onNotify }) {
  const isAr = lang === 'ar';
  const [busyKey, setBusyKey] = useState('');
  const [selectedColorScope, setSelectedColorScope] = useState({});

  const overrideMap = { ...DEFAULT_SOLD_OUT_KEYS };
  for (const row of stockRows || []) {
    if (row?.item_key) {
      overrideMap[row.item_key] = Boolean(row.is_sold_out);
    }
  }

  const toggleKey = async (itemKey) => {
    if (!supabase || busyKey) return;
    const nextSoldOut = !overrideMap[itemKey];
    setBusyKey(itemKey);
    const { error } = await supabase
      .from('stock_overrides')
      .upsert(
        {
          item_key: itemKey,
          is_sold_out: nextSoldOut,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'item_key' }
      );
    setBusyKey('');
    if (error) {
      onNotify?.(
        isAr ? `تعذر تحديث المخزون: ${error.message}` : `Failed to update stock: ${error.message}`,
        'error'
      );
      return;
    }
    onNotify?.(
      nextSoldOut
        ? isAr ? 'تم التحديد كـ Sold Out ✓' : 'Marked Sold Out ✓'
        : isAr ? 'تمت إتاحة القطعة/الخيار ✓' : 'Marked In Stock ✓'
    );
    onRefresh();
  };

  const soldOutCount = Object.values(overrideMap).filter(Boolean).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="toolbar">
        <div>
          <h2 style={{ fontSize: '1.12rem', fontWeight: 900 }}>
            {isAr ? 'إدارة المخزون وحالة Sold Out' : 'Inventory & Sold-Out Controls'}
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            {isAr
              ? 'اضغط على أي قطعة أو لون أو مقاس لتحديد نفاد الكمية (Sold Out) أو إعادته للمتجر فوراً.'
              : 'Click any product, color, or size below to toggle Sold Out status live on the storefront.'}
          </p>
        </div>
        <span className="status-badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>
          {isAr ? `عناصر Sold Out نشطة: ${soldOutCount}` : `Active Sold-Out Flags: ${soldOutCount}`}
        </span>
      </div>

      {!stockTableReady && (
        <div className="alert-box">
          <AlertCircle size={16} />
          <span>
            {isAr
              ? 'جدول stock_overrides غير مضاف في Supabase بعد — نفّذ الملف Kodi-Store/supabase/upgrade_v4.sql في SQL Editor لتفعيل التبديل المباشر من هنا.'
              : 'Table stock_overrides is not yet created in Supabase — run Kodi-Store/supabase/upgrade_v4.sql in SQL Editor to enable live toggles.'}
          </span>
        </div>
      )}

      <div className="stock-grid">
        {STOCK_CATALOG_ITEMS.map((item) => {
          const prodKey = `product:${item.id}`;
          const prodSoldOut = Boolean(overrideMap[prodKey]);
          const scopeColor = selectedColorScope[item.id] || 'all';

          return (
            <div key={item.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '0.96rem' }}>
                    {isAr ? item.ar : item.en}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }} className="ltr">
                    {item.id}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!stockTableReady || busyKey === prodKey}
                  onClick={() => toggleKey(prodKey)}
                  className={`btn btn-sm ${prodSoldOut ? 'btn-danger' : 'btn-light'}`}
                >
                  {prodSoldOut ? 'Sold Out' : isAr ? 'متاح بالكامل' : 'In Stock'}
                </button>
              </div>

              <div>
                <div className="field-label">{isAr ? 'الألوان' : 'Colors'}</div>
                <div className="stock-chips-wrap">
                  {item.colors.map((cId) => {
                    const colorKey = `color:${item.id}:${cId}`;
                    const cSoldOut = prodSoldOut || Boolean(overrideMap[colorKey]);
                    const label = COLOR_LABELS[cId]?.[isAr ? 'ar' : 'en'] || cId;
                    return (
                      <button
                        key={cId}
                        type="button"
                        disabled={!stockTableReady || prodSoldOut || busyKey === colorKey}
                        onClick={() => toggleKey(colorKey)}
                        className={`stock-pill ${cSoldOut ? 'is-sold-out' : ''}`}
                      >
                        <span
                          className="stock-dot"
                          style={{ backgroundColor: COLOR_HEX[cId] || '#181818' }}
                        />
                        <span>{label}</span>
                        {overrideMap[colorKey] && <span className="stock-tag-mini">Sold Out</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    {isAr ? 'المقاسات' : 'Sizes'}
                  </span>
                  <select
                    className="select"
                    style={{ width: 'auto', padding: '4px 8px', fontSize: '0.76rem' }}
                    value={scopeColor}
                    onChange={(e) =>
                      setSelectedColorScope((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                  >
                    <option value="all">{isAr ? 'لكل الألوان' : 'All Colors'}</option>
                    {item.colors.map((cId) => (
                      <option key={cId} value={cId}>
                        {COLOR_LABELS[cId]?.[isAr ? 'ar' : 'en'] || cId}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="stock-chips-wrap">
                  {item.sizes.map((sz) => {
                    const sizeKey =
                      scopeColor === 'all'
                        ? `size:${item.id}:${sz}`
                        : `size:${item.id}:${scopeColor}:${sz}`;
                    const inheritedColorSoldOut =
                      scopeColor !== 'all' && Boolean(overrideMap[`color:${item.id}:${scopeColor}`]);
                    const szSoldOut =
                      prodSoldOut ||
                      inheritedColorSoldOut ||
                      Boolean(overrideMap[`size:${item.id}:${sz}`]) ||
                      Boolean(overrideMap[sizeKey]);

                    return (
                      <button
                        key={sz}
                        type="button"
                        disabled={!stockTableReady || prodSoldOut || inheritedColorSoldOut || busyKey === sizeKey}
                        onClick={() => toggleKey(sizeKey)}
                        className={`stock-pill ltr ${szSoldOut ? 'is-sold-out' : ''}`}
                      >
                        <span>{sz}</span>
                        {overrideMap[sizeKey] && <span className="stock-tag-mini">Sold Out</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

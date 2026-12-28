import { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Download, Eye, MessageCircle, Trash2, X, Printer, ArrowUpRight } from 'lucide-react';
import {
  ORDER_STATUSES,
  ADMIN_CATALOG_PRESETS,
  COLOR_HEX,
  COLOR_LABELS,
  resolveOrderItemVisual,
  isInDateRange,
  getVisitSourceLabel,
  summarizeVisits,
  formatDuration,
  formatMoney,
  formatDateShort,
  toEgyptWhatsAppUrl,
  downloadCsv,
  generateOrderId,
} from '../data/constants';
import { supabase, createArtworkSignedUrl, deleteArtworkFromStorage } from '../lib/supabase';

const PAGE_SIZE = 25;

function GarmentThumb({ item, size = 46 }) {
  const { photo, overlayLogo, overlayPrint, isBack, folder, isLight } = resolveOrderItemVisual(item);
  if (!photo) return null;

  let logoStyle = null;
  if (overlayLogo === 'left-chest') {
    logoStyle = {
      position: 'absolute',
      left: '57.2%',
      top: '29.2%',
      width: '6.4%',
      filter: isLight ? 'brightness(0.12)' : 'invert(1) brightness(0.95)',
      pointerEvents: 'none',
    };
  } else if (overlayLogo === 'leg-left') {
    logoStyle = {
      position: 'absolute',
      left: '59.8%',
      top: '24.2%',
      width: '5.5%',
      filter: isLight ? 'brightness(0.12)' : 'invert(1) brightness(0.95)',
      pointerEvents: 'none',
    };
  } else if (overlayLogo === 'sleeve') {
    logoStyle = {
      position: 'absolute',
      left: folder === 'oversize' || folder === 'stonewashed' ? '78.6%' : folder === 'crewneck' ? '78.8%' : '76%',
      top: '80%',
      width: '9%',
      filter: isLight ? 'brightness(0.12)' : 'invert(1) brightness(0.95)',
      pointerEvents: 'none',
    };
  } else if (overlayLogo === 'chest') {
    const isCrew = folder === 'crewneck';
    const isWide = folder === 'oversize' || folder === 'stonewashed';
    logoStyle = {
      position: 'absolute',
      left: isCrew ? '44.5%' : '45.2%',
      top: isCrew ? '22%' : isWide ? '30%' : '31%',
      width: isCrew ? '11%' : '9.6%',
      filter: isLight ? 'brightness(0.12)' : 'invert(1) brightness(0.95)',
      pointerEvents: 'none',
    };
  }

  let printStyle = null;
  if (overlayPrint) {
    const isCrew = folder === 'crewneck';
    const isStonewashedCut = folder === 'stonewashed';
    const isOversizeCut = folder === 'oversize';
    const backBox = isCrew
      ? { left: '29.5%', top: '20%', width: '41%', height: '42%' }
      : isStonewashedCut
        ? { left: '31.5%', top: '31.5%', width: '37%', height: '39%' }
        : isOversizeCut
          ? { left: '31.5%', top: '35.5%', width: '37%', height: '38.5%' }
          : { left: '32%', top: '33.2%', width: '36%', height: '37.5%' };
    printStyle = isBack
      ? {
          position: 'absolute',
          ...backBox,
          objectFit: 'contain',
          objectPosition: isCrew ? 'center' : 'center top',
          pointerEvents: 'none',
        }
      : {
          position: 'absolute',
          left: isCrew ? '33%' : '33.5%',
          top: isCrew ? '21%' : '29%',
          width: isCrew ? '34%' : '33%',
          height: isCrew ? '29%' : '27%',
          objectFit: 'contain',
          pointerEvents: 'none',
        };
  }

  return (
    <div className="thumb-wrap" style={{ width: size, height: size, padding: size > 55 ? 3 : 2 }}>
      <img src={photo} alt={item.title || 'Product'} className="thumb-base" />
      {logoStyle && <img src="/kodi-logo.png" alt="" style={logoStyle} />}
      {printStyle && <img src={overlayPrint} alt="" style={printStyle} />}
    </div>
  );
}

export default function OrdersPanel({
  orders,
  visits = [],
  visitsReady = true,
  lang,
  onRefresh,
  onNotify,
  onOpenVisitors,
}) {
  const isAr = lang === 'ar';
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showManualModal, setShowManualModal] = useState(false);

  // Detail edit state
  const [editStatus, setEditStatus] = useState('new');
  const [editCost, setEditCost] = useState('0');
  const [editDepositPaid, setEditDepositPaid] = useState(false);
  const [editPhone, setEditPhone] = useState('');
  const [editGov, setEditGov] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [artworkUrls, setArtworkUrls] = useState({});
  const [saving, setSaving] = useState(false);

  // Multi-item manual order state
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mGov, setMGov] = useState('القاهرة والجيزة');
  const [mAddress, setMAddress] = useState('');
  const [mShipping, setMShipping] = useState('65');
  const [mCost, setMCost] = useState('0');
  const [mPayment, setMPayment] = useState('COD');
  const [mNotes, setMNotes] = useState('');
  const [mHasOnePiece, setMHasOnePiece] = useState(false);
  const [mDepositPaid, setMDepositPaid] = useState(false);
  const [mItems, setMItems] = useState([
    {
      presetId: ADMIN_CATALOG_PRESETS[1].id,
      colorId: 'navy',
      size: 'L',
      quantity: 1,
      unitPrice: ADMIN_CATALOG_PRESETS[1].price,
    },
  ]);
  const [manualSaving, setManualSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSignedUrls = async () => {
      if (!selectedOrder?.items?.length) {
        setArtworkUrls({});
        return;
      }
      const next = {};
      for (const it of selectedOrder.items) {
        if (it.artworkPath) {
          const url = await createArtworkSignedUrl(it.artworkPath);
          if (url) next[it.artworkPath] = url;
        }
      }
      if (active) setArtworkUrls(next);
    };
    loadSignedUrls();
    return () => {
      active = false;
    };
  }, [selectedOrder]);

  useEffect(() => {
    if (!selectedOrder && !showManualModal) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (selectedOrder) setSelectedOrder(null);
        else if (showManualModal) setShowManualModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedOrder, showManualModal]);

  const openOrderDetail = (ord) => {
    setSelectedOrder(ord);
    setEditStatus(ord.status || 'new');
    setEditCost(String(ord.cost_amount ?? 0));
    setEditDepositPaid(Boolean(ord.deposit_paid));
    setEditPhone(ord.customer_phone || '');
    setEditGov(ord.governorate || '');
    setEditAddress(ord.address || '');
    setEditNotes(ord.notes || '');
  };

  const filteredOrders = orders.filter((ord) => {
    if (statusFilter !== 'all' && ord.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const itemText = Array.isArray(ord.items) ? ord.items.map((it) => it.title).join(' ').toLowerCase() : '';
      const hit =
        String(ord.order_number || '').toLowerCase().includes(q) ||
        String(ord.customer_name || '').toLowerCase().includes(q) ||
        String(ord.customer_phone || '').toLowerCase().includes(q) ||
        String(ord.governorate || '').toLowerCase().includes(q) ||
        itemText.includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const shownOrders = filteredOrders.slice(0, visibleCount);

  const handleSaveOrderChanges = async () => {
    if (!selectedOrder || !supabase || saving) return;
    setSaving(true);
    const { error } = await supabase
      .from('orders')
      .update({
        status: editStatus,
        cost_amount: Math.max(0, Number(editCost) || 0),
        deposit_paid: editDepositPaid,
        customer_phone: editPhone.trim() || selectedOrder.customer_phone,
        governorate: editGov.trim(),
        address: editAddress.trim() || selectedOrder.address,
        notes: editNotes.trim(),
      })
      .eq('id', selectedOrder.id);

    setSaving(false);
    if (error) {
      onNotify?.(
        isAr ? `تعذر حفظ التعديلات: ${error.message}` : `Failed to update order: ${error.message}`,
        'error'
      );
      return;
    }
    setSelectedOrder(null);
    onNotify?.(isAr ? 'تم حفظ تعديلات الطلب ✓' : 'Order updated ✓');
    onRefresh();
  };

  const handleDeleteOrder = async (ord) => {
    if (!supabase) return;
    const msg = isAr ? `حذف الطلب ${ord.order_number}؟` : `Delete order ${ord.order_number}?`;
    if (!window.confirm(msg)) return;
    const { error } = await supabase.from('orders').delete().eq('id', ord.id);
    if (error) {
      onNotify?.(
        isAr ? `تعذر حذف الطلب: ${error.message}` : `Failed to delete order: ${error.message}`,
        'error'
      );
      return;
    }
    if (selectedOrder?.id === ord.id) setSelectedOrder(null);
    onNotify?.(isAr ? `تم حذف الطلب #${ord.order_number}` : `Deleted #${ord.order_number}`);
    onRefresh();
  };

  const handleDeleteOrderArtwork = async (itemIndex, artworkPath) => {
    if (!selectedOrder || !artworkPath || !supabase) return;
    const msg = isAr ? 'حذف ملف التصميم من مساحة التخزين؟' : 'Delete artwork file from storage?';
    if (!window.confirm(msg)) return;
    const removed = await deleteArtworkFromStorage(artworkPath);
    if (!removed) {
      onNotify?.(
        isAr ? 'تعذر حذف الصورة من مساحة التخزين' : 'Could not delete artwork from storage',
        'error'
      );
      return;
    }
    const updatedItems = selectedOrder.items.map((it, idx) =>
      idx === itemIndex ? { ...it, artworkPath: '' } : it
    );
    const { error } = await supabase.from('orders').update({ items: updatedItems }).eq('id', selectedOrder.id);
    if (error) {
      onNotify?.(
        isAr ? `تعذر تحديث بيانات الطلب: ${error.message}` : `Failed to update item metadata: ${error.message}`,
        'error'
      );
      return;
    }
    setSelectedOrder({ ...selectedOrder, items: updatedItems });
    onNotify?.(isAr ? 'تم حذف الصورة وتوفير المساحة' : 'Artwork deleted from storage');
    onRefresh();
  };

  const updateManualItem = (idx, patch) => {
    setMItems((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        const next = { ...row, ...patch };
        if (patch.presetId) {
          const p = ADMIN_CATALOG_PRESETS.find((x) => x.id === patch.presetId);
          if (p) {
            next.unitPrice = p.price;
            if (!p.colors.includes(next.colorId)) next.colorId = p.colors[0];
          }
        }
        return next;
      })
    );
  };

  const manualSubtotal = mItems.reduce(
    (sum, it) => sum + (Math.max(0, Number(it.unitPrice) || 0) * Math.max(1, Number(it.quantity) || 1)),
    0
  );

  const handleCreateManualOrder = async (e) => {
    e.preventDefault();
    if (!supabase || manualSaving || mItems.length === 0) return;
    const ship = Math.max(0, Number(mShipping) || 0);
    const cost = Math.max(0, Number(mCost) || 0);
    const totalAmount = manualSubtotal + ship;
    const depositAmt = mHasOnePiece ? Math.round(totalAmount * 0.5) : 0;
    const orderNum = generateOrderId();

    const builtItems = mItems.map((row) => {
      const preset = ADMIN_CATALOG_PRESETS.find((x) => x.id === row.presetId) || ADMIN_CATALOG_PRESETS[0];
      const colorLabel = COLOR_LABELS[row.colorId] || { ar: row.colorId, en: row.colorId };
      return {
        id: preset.id,
        title: isAr ? preset.ar : preset.en,
        quantity: Math.max(1, Number(row.quantity) || 1),
        unitPrice: Math.max(0, Number(row.unitPrice) || 0),
        colorId: row.colorId,
        colorName: isAr ? colorLabel.ar : colorLabel.en,
        size: row.size,
        isOnePiece: mHasOnePiece,
      };
    });

    setManualSaving(true);
    const { error } = await supabase.from('orders').insert({
      order_number: orderNum,
      status: 'new',
      customer_name: mName.trim(),
      customer_phone: mPhone.trim(),
      governorate: mGov.trim(),
      address: mAddress.trim() || '-',
      payment_method: mPayment.trim(),
      notes: mNotes.trim(),
      items: builtItems,
      subtotal: manualSubtotal,
      shipping_cost: ship,
      total: totalAmount,
      cost_amount: cost,
      deposit_amount: depositAmt,
      deposit_paid: mHasOnePiece ? mDepositPaid : false,
      has_onepiece: mHasOnePiece,
      source: 'manual',
      lang,
    });
    setManualSaving(false);
    if (error) {
      onNotify?.(
        isAr ? `تعذر حفظ الطلب اليدوي: ${error.message}` : `Failed to save order: ${error.message}`,
        'error'
      );
      return;
    }
    setMName('');
    setMPhone('');
    setMAddress('');
    setMCost('0');
    setMNotes('');
    setMHasOnePiece(false);
    setMDepositPaid(false);
    setShowManualModal(false);
    onNotify?.(isAr ? `تم إضافة الطلب اليدوي #${orderNum}` : `Added manual order #${orderNum}`);
    onRefresh();
  };

  const handleExportCsv = () => {
    const headers = ['Order #', 'Date', 'Status', 'Customer', 'Phone', 'Gov', 'Subtotal', 'Shipping', 'Total', 'Cost', 'Net Profit', 'Payment', 'Source'];
    const rows = filteredOrders.map((o) => {
      const net = (Number(o.subtotal) || 0) - (Number(o.cost_amount) || 0);
      return [
        o.order_number,
        o.created_at?.slice(0, 10),
        o.status,
        o.customer_name,
        o.customer_phone,
        o.governorate,
        o.subtotal,
        o.shipping_cost,
        o.total,
        o.cost_amount,
        net,
        o.payment_method,
        o.source,
      ];
    });
    downloadCsv(`kodi-orders-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  const getStatusObj = (id) => ORDER_STATUSES.find((s) => s.id === id) || ORDER_STATUSES[0];

  const todayVisits = useMemo(
    () => visits.filter((v) => isInDateRange(v.created_at, 'today')),
    [visits]
  );
  const allVisitStats = useMemo(() => summarizeVisits(visits, orders), [visits, orders]);
  const todayVisitStats = useMemo(() => summarizeVisits(todayVisits, []), [todayVisits]);

  return (
    <>
      <button
        type="button"
        className="visitors-mini-strip"
        onClick={() => onOpenVisitors?.()}
        title={isAr ? 'فتح تفاصيل زيارات المتجر' : 'View detailed store visitor analytics'}
      >
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'زوار اليوم' : "Today's Visits"}</span>
          <strong>
            {visitsReady ? todayVisitStats.totalVisits.toLocaleString('en-US') : '—'}
            {visitsReady && (
              <small style={{ fontWeight: 600, color: 'var(--muted)', marginInlineStart: 5 }}>
                ({todayVisitStats.uniqueVisitors} {isAr ? 'فريد' : 'unique'})
              </small>
            )}
          </strong>
        </div>
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'إجمالي دخلوا الرابط' : 'Total Visits'}</span>
          <strong>
            {visitsReady ? allVisitStats.totalVisits.toLocaleString('en-US') : isAr ? 'غير مفعّل' : 'Setup SQL'}
          </strong>
        </div>
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'موبايل / ديسكتوب' : 'Mobile / Desktop'}</span>
          <strong>
            {visitsReady
              ? `${allVisitStats.devices.mobile} / ${allVisitStats.devices.desktop}`
              : '—'}
          </strong>
        </div>
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'متوسط البقاء' : 'Avg Time'}</span>
          <strong>{visitsReady ? formatDuration(allVisitStats.avgDurationSec, lang) : '—'}</strong>
        </div>
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'المصدر الأول' : 'Top Channel'}</span>
          <strong>
            {visitsReady && allVisitStats.topSource
              ? `${getVisitSourceLabel(allVisitStats.topSource.id, lang)} (${allVisitStats.topSource.count})`
              : '—'}
          </strong>
        </div>
        <div className="visitors-mini-item">
          <span className="kpi-label">{isAr ? 'التحويل' : 'Conversion'}</span>
          <strong style={{ color: 'var(--accent)' }}>
            {visitsReady ? `${allVisitStats.conversionRate.toFixed(1)}%` : '—'}
          </strong>
        </div>
        <span className="visitors-mini-cta">
          <span>{isAr ? 'التفاصيل' : 'Analytics'}</span>
          <ArrowUpRight size={14} />
        </span>
      </button>

      <div className="toolbar">
        <div className="filter-pills">
          <button
            type="button"
            className={`pill-btn ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => {
              setStatusFilter('all');
              setVisibleCount(PAGE_SIZE);
            }}
          >
            {isAr ? `الكل (${orders.length})` : `All (${orders.length})`}
          </button>
          {ORDER_STATUSES.map((st) => {
            const count = orders.filter((o) => o.status === st.id).length;
            return (
              <button
                key={st.id}
                type="button"
                className={`pill-btn ${statusFilter === st.id ? 'active' : ''}`}
                onClick={() => {
                  setStatusFilter(st.id);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                {isAr ? st.ar : st.en} ({count})
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <div style={{ position: 'relative', minWidth: 220 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                top: '50%',
                insetInlineStart: 10,
                transform: 'translateY(-50%)',
                color: 'var(--muted)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingInlineStart: 32 }}
              placeholder={isAr ? 'بحث برقم الطلب / الاسم / الموبايل / القطعة' : 'Search order #, name, phone, item'}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
          </div>

          <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowManualModal(true)}>
            <Plus size={15} />
            <span>{isAr ? 'إضافة طلب يدوي' : 'Add Manual Order'}</span>
          </button>

          <button type="button" className="btn btn-light btn-sm" onClick={handleExportCsv}>
            <Download size={15} />
            <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--muted)' }}>
          {isAr ? 'لا توجد طلبات مطابقة حالياً.' : 'No matching orders yet.'}
        </div>
      ) : (
        <div className="orders-list">
          {shownOrders.map((ord) => {
            const st = getStatusObj(ord.status);
            const itemsList = Array.isArray(ord.items) ? ord.items : [];
            const itemsCount = itemsList.reduce((s, it) => s + (Number(it.quantity) || 1), 0) || 1;
            return (
              <div key={ord.id} className="order-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  {itemsList.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {itemsList.slice(0, 4).map((it, pIdx) => (
                        <GarmentThumb key={pIdx} item={it} size={46} />
                      ))}
                      {itemsList.length > 4 && (
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--muted)', paddingInlineStart: 4 }}>
                          +{itemsList.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong className="ltr">#{ord.order_number}</strong>
                      <span className="status-badge" style={{ color: st.color, background: st.bg }}>
                        {isAr ? st.ar : st.en}
                      </span>
                      {ord.has_onepiece && (
                        <span className="status-badge" style={{ color: '#822e24', background: '#fdf2f0' }}>
                          OnePiece
                        </span>
                      )}
                      <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                        {formatDateShort(ord.created_at, lang)}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                      {ord.customer_name} • <span className="ltr">{ord.customer_phone}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {ord.governorate} • {itemsCount} {isAr ? 'قطعة' : 'item(s)'} • {ord.payment_method}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'end' }}>
                    <div style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--accent)' }}>
                      {formatMoney(ord.total, lang)}
                    </div>
                    {Number(ord.cost_amount) > 0 && (
                      <div style={{ fontSize: '0.74rem', color: '#15803d', fontWeight: 700 }}>
                        {isAr ? 'صافي' : 'Profit'}:{' '}
                        {formatMoney((Number(ord.subtotal) || 0) - Number(ord.cost_amount), lang)}
                      </div>
                    )}
                  </div>

                  <button type="button" className="btn btn-light btn-sm" onClick={() => openOrderDetail(ord)}>
                    <Eye size={14} />
                    <span>{isAr ? 'التفاصيل' : 'Details'}</span>
                  </button>
                </div>
              </div>
            );
          })}

          {filteredOrders.length > shownOrders.length && (
            <div style={{ textAlign: 'center', paddingTop: 6 }}>
              <button
                type="button"
                className="btn btn-light"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                {isAr
                  ? `عرض المزيد (${filteredOrders.length - shownOrders.length} متبقي)`
                  : `Load More (${filteredOrders.length - shownOrders.length} left)`}
              </button>
            </div>
          )}
        </div>
      )}

      {selectedOrder && (
        <>
          <div
            className="overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedOrder(null);
            }}
          >
            <div className="modal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <h2 className="ltr" style={{ fontSize: '1.15rem', fontWeight: 900 }}>
                    #{selectedOrder.order_number}
                  </h2>
                  <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                    {formatDateShort(selectedOrder.created_at, lang)}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={() => window.print()}
                    title={isAr ? 'طباعة فاتورة / بوليصة شحن' : 'Print Invoice / Label'}
                  >
                    <Printer size={15} />
                    <span>{isAr ? 'طباعة فاتورة' : 'Print'}</span>
                  </button>
                  <button type="button" className="btn btn-light btn-sm" onClick={() => setSelectedOrder(null)}>
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="item-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontWeight: 800 }}>
                    {selectedOrder.customer_name} • {isAr ? 'الدفع' : 'Payment'}: {selectedOrder.payment_method}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
                    <div>
                      <label className="field-label">{isAr ? 'الموبايل' : 'Phone'}</label>
                      <input className="input ltr" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
                    </div>
                    <div>
                      <label className="field-label">{isAr ? 'المحافظة' : 'Governorate'}</label>
                      <input className="input" value={editGov} onChange={(e) => setEditGov(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="field-label">{isAr ? 'العنوان بالتفصيل' : 'Address'}</label>
                    <input className="input" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
                  </div>
                  <div>
                    <label className="field-label">{isAr ? 'ملاحظات' : 'Notes'}</label>
                    <input className="input" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
                  </div>
                </div>

                <div>
                  <div className="field-label">{isAr ? 'القطع المطلوبة' : 'Order Items'}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(selectedOrder.items || []).map((it, idx) => {
                      const dotHex = it.colorId ? COLOR_HEX[it.colorId] : null;
                      return (
                        <div key={idx} className="item-box" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                          <GarmentThumb item={it} size={74} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, gap: 8 }}>
                              <span>
                                {it.title} ({it.quantity || 1}x)
                              </span>
                              <span style={{ whiteSpace: 'nowrap' }}>
                                {formatMoney((it.unitPrice || 0) * (it.quantity || 1), lang)}
                              </span>
                            </div>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                color: 'var(--muted)',
                                marginTop: 4,
                                display: 'flex',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 6,
                              }}
                            >
                              {dotHex && (
                                <span
                                  style={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: 999,
                                    backgroundColor: dotHex,
                                    border: '1px solid #d2c9be',
                                    display: 'inline-block',
                                  }}
                                />
                              )}
                              <span>
                                {[it.colorName, it.size && `${isAr ? 'مقاس' : 'Size'} ${it.size}`, it.fitLabel, it.placementLabel, it.printTheme]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </span>
                            </div>
                            {it.isOnePiece && (
                              <div style={{ fontSize: '0.78rem', color: '#822e24', marginTop: 4 }}>
                                {it.vibe ? `${it.vibe} | ` : ''}
                                {it.certName ? `${isAr ? 'الشهادة' : 'Cert'}: ${it.certName} | ` : ''}
                                {it.idea ? `${isAr ? 'الفكرة' : 'Idea'}: ${it.idea}` : ''}
                                {it.artworkEdits ? ` | ${it.artworkEdits}` : ''}
                                {it.uploadedFileName ? ` | File: ${it.uploadedFileName}` : ''}
                              </div>
                            )}
                            {it.artworkPath && artworkUrls[it.artworkPath] && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                                <img
                                  src={artworkUrls[it.artworkPath]}
                                  alt={it.uploadedFileName || 'Artwork'}
                                  style={{
                                    width: 72,
                                    height: 72,
                                    objectFit: 'contain',
                                    background: '#fff',
                                    border: '1px solid var(--border)',
                                    borderRadius: 8,
                                    padding: 4,
                                  }}
                                />
                                <a
                                  href={artworkUrls[it.artworkPath]}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="btn btn-light btn-sm"
                                >
                                  <Download size={13} />
                                  <span>{isAr ? 'فتح / تحميل التصميم' : 'Open / Download'}</span>
                                </a>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => handleDeleteOrderArtwork(idx, it.artworkPath)}
                                >
                                  <Trash2 size={13} />
                                  <span>{isAr ? 'حذف من المساحة' : 'Free Storage'}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: 10,
                  }}
                >
                  <div>
                    <label className="field-label">{isAr ? 'حالة الطلب' : 'Status'}</label>
                    <select className="select" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                      {ORDER_STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {isAr ? s.ar : s.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="field-label">{isAr ? 'التكلفة الفعلية (ج.م)' : 'Order Cost (EGP)'}</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={editCost}
                      onChange={(e) => setEditCost(e.target.value)}
                    />
                  </div>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={editDepositPaid}
                    onChange={(e) => setEditDepositPaid(e.target.checked)}
                  />
                  <span>
                    {isAr ? 'تم استلام العربون' : 'Deposit Collected'} (
                    {formatMoney(selectedOrder.deposit_amount, lang)})
                  </span>
                </label>

                <div className="item-box" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                  <span>
                    {isAr ? 'المنتجات' : 'Subtotal'}: {formatMoney(selectedOrder.subtotal, lang)} |{' '}
                    {isAr ? 'الشحن' : 'Shipping'}: {formatMoney(selectedOrder.shipping_cost, lang)}
                  </span>
                  <span style={{ color: 'var(--accent)' }}>
                    {isAr ? 'الإجمالي' : 'Total'}: {formatMoney(selectedOrder.total, lang)}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={saving}
                    onClick={handleSaveOrderChanges}
                  >
                    {saving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ التعديلات' : 'Save Changes'}
                  </button>

                  <a
                    href={toEgyptWhatsAppUrl(
                      selectedOrder.customer_phone,
                      isAr
                        ? `مرحباً ${selectedOrder.customer_name}، بخصوص طلبك #${selectedOrder.order_number} من Kodi Store`
                        : `Hello ${selectedOrder.customer_name}, regarding your Kodi Store order #${selectedOrder.order_number}`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <MessageCircle size={16} />
                    <span>{isAr ? 'مراسلة العميل' : 'WhatsApp'}</span>
                  </a>

                  <button type="button" className="btn btn-danger" onClick={() => handleDeleteOrder(selectedOrder)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="print-only-invoice" dir={isAr ? 'rtl' : 'ltr'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #111', paddingBottom: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src="/kodi-logo.png" alt="Kodi" style={{ height: 28, width: 'auto' }} />
                <strong>Kodi Store — {isAr ? 'بوليصة وفاتورة شحن' : 'Shipping Invoice'}</strong>
              </div>
              <strong className="ltr">#{selectedOrder.order_number}</strong>
            </div>
            <div style={{ marginBottom: 12, lineHeight: 1.7 }}>
              <div><strong>{isAr ? 'العميل:' : 'Customer:'}</strong> {selectedOrder.customer_name}</div>
              <div><strong>{isAr ? 'الموبايل:' : 'Phone:'}</strong> <span className="ltr">{selectedOrder.customer_phone}</span></div>
              <div><strong>{isAr ? 'العنوان:' : 'Address:'}</strong> {selectedOrder.governorate} — {selectedOrder.address}</div>
              <div><strong>{isAr ? 'التاريخ:' : 'Date:'}</strong> {formatDateShort(selectedOrder.created_at, lang)}</div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 14 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #111', textAlign: 'start' }}>
                  <th style={{ padding: 6 }}>{isAr ? 'القطعة' : 'Item'}</th>
                  <th style={{ padding: 6 }}>{isAr ? 'التفاصيل' : 'Details'}</th>
                  <th style={{ padding: 6 }}>{isAr ? 'الكمية' : 'Qty'}</th>
                  <th style={{ padding: 6 }}>{isAr ? 'السعر' : 'Price'}</th>
                </tr>
              </thead>
              <tbody>
                {(selectedOrder.items || []).map((it, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: 6 }}>{it.title}</td>
                    <td style={{ padding: 6 }}>{[it.colorName, it.size, it.placementLabel, it.printTheme].filter(Boolean).join(' • ')}</td>
                    <td style={{ padding: 6 }}>{it.quantity || 1}</td>
                    <td style={{ padding: 6 }}>{formatMoney((it.unitPrice || 0) * (it.quantity || 1), lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ borderTop: '2px solid #111', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
              <span>
                {isAr ? 'المنتجات:' : 'Subtotal:'} {formatMoney(selectedOrder.subtotal, lang)} | {isAr ? 'الشحن:' : 'Shipping:'} {formatMoney(selectedOrder.shipping_cost, lang)}
              </span>
              <span>
                {isAr ? 'المطلوب تحصيله:' : 'Amount Due:'}{' '}
                {formatMoney(
                  selectedOrder.deposit_paid
                    ? Math.max(0, (Number(selectedOrder.total) || 0) - (Number(selectedOrder.deposit_amount) || 0))
                    : selectedOrder.total,
                  lang
                )}
              </span>
            </div>
          </div>
        </>
      )}

      {showManualModal && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowManualModal(false);
          }}
        >
          <div className="modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 900 }}>
                {isAr ? 'إضافة طلب يدوي متعدد القطع' : 'Add Manual Order'}
              </h2>
              <button type="button" className="btn btn-light btn-sm" onClick={() => setShowManualModal(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateManualOrder} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label">{isAr ? 'اسم العميل *' : 'Customer Name *'}</label>
                  <input className="input" required value={mName} onChange={(e) => setMName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">{isAr ? 'الموبايل *' : 'Phone *'}</label>
                  <input className="input" required value={mPhone} onChange={(e) => setMPhone(e.target.value)} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label">{isAr ? 'المحافظة' : 'Governorate'}</label>
                  <input className="input" value={mGov} onChange={(e) => setMGov(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">{isAr ? 'طريقة الدفع' : 'Payment'}</label>
                  <input className="input" value={mPayment} onChange={(e) => setMPayment(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="field-label">{isAr ? 'العنوان' : 'Address'}</label>
                <input className="input" value={mAddress} onChange={(e) => setMAddress(e.target.value)} />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span className="field-label" style={{ marginBottom: 0 }}>
                    {isAr ? 'القطع' : 'Items'}
                  </span>
                  <button
                    type="button"
                    className="btn btn-light btn-sm"
                    onClick={() =>
                      setMItems((prev) => [
                        ...prev,
                        {
                          presetId: ADMIN_CATALOG_PRESETS[0].id,
                          colorId: ADMIN_CATALOG_PRESETS[0].colors[0],
                          size: 'L',
                          quantity: 1,
                          unitPrice: ADMIN_CATALOG_PRESETS[0].price,
                        },
                      ])
                    }
                  >
                    <Plus size={13} />
                    <span>{isAr ? 'إضافة قطعة' : 'Add Item'}</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {mItems.map((row, idx) => {
                    const preset = ADMIN_CATALOG_PRESETS.find((x) => x.id === row.presetId) || ADMIN_CATALOG_PRESETS[0];
                    return (
                      <div key={idx} className="item-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <select
                            className="select"
                            value={row.presetId}
                            onChange={(e) => updateManualItem(idx, { presetId: e.target.value })}
                          >
                            {ADMIN_CATALOG_PRESETS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {isAr ? p.ar : p.en}
                              </option>
                            ))}
                          </select>
                          {mItems.length > 1 && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setMItems((prev) => prev.filter((_, i) => i !== idx))}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr 0.7fr 0.9fr', gap: 6 }}>
                          <select
                            className="select"
                            value={row.colorId}
                            onChange={(e) => updateManualItem(idx, { colorId: e.target.value })}
                          >
                            {preset.colors.map((cId) => (
                              <option key={cId} value={cId}>
                                {isAr ? COLOR_LABELS[cId]?.ar || cId : COLOR_LABELS[cId]?.en || cId}
                              </option>
                            ))}
                          </select>
                          <select
                            className="select ltr"
                            value={row.size}
                            onChange={(e) => updateManualItem(idx, { size: e.target.value })}
                          >
                            {['M', 'L', 'XL', '2XL', '3XL'].map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="1"
                            className="input"
                            value={row.quantity}
                            onChange={(e) => updateManualItem(idx, { quantity: e.target.value })}
                            title={isAr ? 'الكمية' : 'Qty'}
                          />
                          <input
                            type="number"
                            min="0"
                            className="input"
                            value={row.unitPrice}
                            onChange={(e) => updateManualItem(idx, { unitPrice: e.target.value })}
                            title={isAr ? 'السعر' : 'Price'}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label className="field-label">{isAr ? 'الشحن' : 'Shipping'}</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={mShipping}
                    onChange={(e) => setMShipping(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">{isAr ? 'التكلفة' : 'Cost'}</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={mCost}
                    onChange={(e) => setMCost(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.84rem', fontWeight: 700 }}>
                  <input
                    type="checkbox"
                    checked={mHasOnePiece}
                    onChange={(e) => {
                      setMHasOnePiece(e.target.checked);
                      if (!e.target.checked) setMDepositPaid(false);
                    }}
                  />
                  <span>{isAr ? 'طلب OnePiece مخصص (عربون 50%)' : 'Custom OnePiece Order (50% Deposit)'}</span>
                </label>
                {mHasOnePiece && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.84rem', fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={mDepositPaid}
                      onChange={(e) => setMDepositPaid(e.target.checked)}
                    />
                    <span>{isAr ? 'تم استلام العربون' : 'Deposit Collected'}</span>
                  </label>
                )}
              </div>

              <div>
                <label className="field-label">{isAr ? 'ملاحظات' : 'Notes'}</label>
                <textarea className="textarea" rows={2} value={mNotes} onChange={(e) => setMNotes(e.target.value)} />
              </div>

              <div className="item-box" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                <span>{isAr ? 'الإجمالي:' : 'Total:'}</span>
                <span style={{ color: 'var(--accent)' }}>
                  {formatMoney(manualSubtotal + (Number(mShipping) || 0), lang)}
                </span>
              </div>

              <button type="submit" className="btn btn-primary" disabled={manualSaving}>
                {manualSaving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : isAr ? 'حفظ الطلب' : 'Save Order'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

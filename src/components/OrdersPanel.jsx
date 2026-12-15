import { useState, useEffect } from 'react';
import { Search, Plus, Download, Eye, MessageCircle, Trash2, X } from 'lucide-react';
import {
  ORDER_STATUSES,
  COLOR_HEX,
  resolveOrderItemPhoto,
  formatMoney,
  formatDateShort,
  toEgyptWhatsAppUrl,
  downloadCsv,
} from '../data/constants';
import { supabase, createArtworkSignedUrl, deleteArtworkFromStorage } from '../lib/supabase';

export default function OrdersPanel({ orders, lang, onRefresh }) {
  const isAr = lang === 'ar';
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showManualModal, setShowManualModal] = useState(false);

  // Detail edit state
  const [editStatus, setEditStatus] = useState('new');
  const [editCost, setEditCost] = useState('0');
  const [editDepositPaid, setEditDepositPaid] = useState(false);
  const [artworkUrls, setArtworkUrls] = useState({});
  const [saving, setSaving] = useState(false);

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

  const handleDeleteOrderArtwork = async (itemIndex, artworkPath) => {
    if (!selectedOrder || !artworkPath || !supabase) return;
    const msg = isAr ? 'حذف ملف التصميم من مساحة التخزين؟' : 'Delete artwork file from storage?';
    if (!window.confirm(msg)) return;
    const removed = await deleteArtworkFromStorage(artworkPath);
    if (!removed) return;
    const updatedItems = selectedOrder.items.map((it, idx) =>
      idx === itemIndex ? { ...it, artworkPath: '' } : it
    );
    await supabase.from('orders').update({ items: updatedItems }).eq('id', selectedOrder.id);
    setSelectedOrder({ ...selectedOrder, items: updatedItems });
    onRefresh();
  };

  // Manual order form state
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mGov, setMGov] = useState('القاهرة والجيزة');
  const [mAddress, setMAddress] = useState('');
  const [mItemTitle, setMItemTitle] = useState('');
  const [mSubtotal, setMSubtotal] = useState('');
  const [mShipping, setMShipping] = useState('65');
  const [mCost, setMCost] = useState('');
  const [mPayment, setMPayment] = useState('COD');
  const [mNotes, setMNotes] = useState('');
  const [manualSaving, setManualSaving] = useState(false);

  const openOrderDetail = (ord) => {
    setSelectedOrder(ord);
    setEditStatus(ord.status || 'new');
    setEditCost(String(ord.cost_amount ?? 0));
    setEditDepositPaid(Boolean(ord.deposit_paid));
  };

  const filteredOrders = orders.filter((ord) => {
    if (statusFilter !== 'all' && ord.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hit =
        String(ord.order_number || '').toLowerCase().includes(q) ||
        String(ord.customer_name || '').toLowerCase().includes(q) ||
        String(ord.customer_phone || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  const handleSaveOrderChanges = async () => {
    if (!selectedOrder || !supabase || saving) return;
    setSaving(true);
    const { error } = await supabase
      .from('orders')
      .update({
        status: editStatus,
        cost_amount: Math.max(0, Number(editCost) || 0),
        deposit_paid: editDepositPaid,
      })
      .eq('id', selectedOrder.id);

    setSaving(false);
    if (!error) {
      setSelectedOrder(null);
      onRefresh();
    }
  };

  const handleDeleteOrder = async (ord) => {
    if (!supabase) return;
    const msg = isAr ? `حذف الطلب ${ord.order_number}؟` : `Delete order ${ord.order_number}?`;
    if (!window.confirm(msg)) return;
    await supabase.from('orders').delete().eq('id', ord.id);
    if (selectedOrder?.id === ord.id) setSelectedOrder(null);
    onRefresh();
  };

  const handleCreateManualOrder = async (e) => {
    e.preventDefault();
    if (!supabase || manualSaving) return;
    const sub = Math.max(0, Number(mSubtotal) || 0);
    const ship = Math.max(0, Number(mShipping) || 0);
    const cost = Math.max(0, Number(mCost) || 0);
    const orderNum = `KODI-${Math.floor(1000 + Math.random() * 9000)}`;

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
      items: [
        {
          title: mItemTitle.trim() || 'Manual Order',
          quantity: 1,
          unitPrice: sub,
        },
      ],
      subtotal: sub,
      shipping_cost: ship,
      total: sub + ship,
      cost_amount: cost,
      deposit_amount: 0,
      deposit_paid: false,
      has_onepiece: false,
      source: 'manual',
      lang,
    });
    setManualSaving(false);
    if (!error) {
      setMName('');
      setMPhone('');
      setMAddress('');
      setMItemTitle('');
      setMSubtotal('');
      setMCost('');
      setMNotes('');
      setShowManualModal(false);
      onRefresh();
    }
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

  return (
    <>
      <div className="toolbar">
        <div className="filter-pills">
          <button
            type="button"
            className={`pill-btn ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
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
                onClick={() => setStatusFilter(st.id)}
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
              placeholder={isAr ? 'بحث برقم الطلب / الاسم / الموبايل' : 'Search order #, name, phone'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
          {filteredOrders.map((ord) => {
            const st = getStatusObj(ord.status);
            const itemsList = Array.isArray(ord.items) ? ord.items : [];
            const itemsCount = itemsList.reduce((s, it) => s + (Number(it.quantity) || 1), 0) || 1;
            const previewPhotos = itemsList.map((it) => resolveOrderItemPhoto(it)).filter(Boolean);
            return (
              <div key={ord.id} className="order-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  {previewPhotos.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {previewPhotos.slice(0, 4).map((src, pIdx) => (
                        <img
                          key={pIdx}
                          src={src}
                          alt="Product"
                          style={{
                            width: 46,
                            height: 46,
                            objectFit: 'contain',
                            background: '#ffffff',
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            padding: 2,
                          }}
                        />
                      ))}
                      {previewPhotos.length > 4 && (
                        <span
                          style={{
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            color: 'var(--muted)',
                            paddingInlineStart: 4,
                          }}
                        >
                          +{previewPhotos.length - 4}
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
        </div>
      )}

      {selectedOrder && (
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
              <button type="button" className="btn btn-light btn-sm" onClick={() => setSelectedOrder(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="item-box">
                <div style={{ fontWeight: 800, marginBottom: 4 }}>{selectedOrder.customer_name}</div>
                <div>
                  {isAr ? 'الموبايل' : 'Phone'}: <span className="ltr">{selectedOrder.customer_phone}</span>
                </div>
                <div>
                  {isAr ? 'العنوان' : 'Address'}: {selectedOrder.governorate} — {selectedOrder.address}
                </div>
                <div>
                  {isAr ? 'الدفع' : 'Payment'}: {selectedOrder.payment_method}
                </div>
                {selectedOrder.notes && (
                  <div style={{ color: 'var(--accent)', marginTop: 4 }}>
                    {isAr ? 'ملاحظات' : 'Notes'}: {selectedOrder.notes}
                  </div>
                )}
              </div>

              <div>
                <div className="field-label">{isAr ? 'القطع المطلوبة' : 'Order Items'}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(selectedOrder.items || []).map((it, idx) => {
                    const garmentPhoto = resolveOrderItemPhoto(it);
                    const dotHex = it.colorId ? COLOR_HEX[it.colorId] : null;
                    return (
                      <div key={idx} className="item-box" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        {garmentPhoto && (
                          <img
                            src={garmentPhoto}
                            alt={it.title}
                            style={{
                              width: 72,
                              height: 72,
                              objectFit: 'contain',
                              background: '#ffffff',
                              border: '1px solid var(--border)',
                              borderRadius: 10,
                              padding: 3,
                              flexShrink: 0,
                            }}
                          />
                        )}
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
                {isAr ? 'إضافة طلب يدوي' : 'Add Manual Order'}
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
                <label className="field-label">{isAr ? 'وصف القطعة *' : 'Item Description *'}</label>
                <input
                  className="input"
                  required
                  placeholder={isAr ? 'مثال: هودي أوفر سايز أسود XL' : 'e.g. Oversized Black XL'}
                  value={mItemTitle}
                  onChange={(e) => setMItemTitle(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div>
                  <label className="field-label">{isAr ? 'سعر البيع *' : 'Subtotal *'}</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    required
                    value={mSubtotal}
                    onChange={(e) => setMSubtotal(e.target.value)}
                  />
                </div>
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

              <div>
                <label className="field-label">{isAr ? 'ملاحظات' : 'Notes'}</label>
                <textarea className="textarea" rows={2} value={mNotes} onChange={(e) => setMNotes(e.target.value)} />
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

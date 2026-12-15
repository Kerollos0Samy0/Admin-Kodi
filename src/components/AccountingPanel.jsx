import { useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import { EXPENSE_CATEGORIES, formatMoney, formatDateShort, downloadCsv } from '../data/constants';
import { supabase } from '../lib/supabase';

export default function AccountingPanel({ orders, expenses, lang, onRefresh }) {
  const isAr = lang === 'ar';
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [category, setCategory] = useState('production');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const activeOrders = orders.filter((o) => o.status !== 'cancelled');
  const grossRevenue = activeOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const netProductSales = activeOrders.reduce((s, o) => s + (Number(o.subtotal) || 0), 0);
  const shippingTotal = activeOrders.reduce((s, o) => s + (Number(o.shipping_cost) || 0), 0);
  const orderCosts = activeOrders.reduce((s, o) => s + (Number(o.cost_amount) || 0), 0);
  const totalExpenses = expenses.reduce((s, ex) => s + (Number(ex.amount) || 0), 0);
  const totalOutflow = orderCosts + totalExpenses;
  const netProfit = netProductSales - totalOutflow;

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!supabase || saving) return;
    setSaving(true);
    const { error } = await supabase.from('expenses').insert({
      expense_date: date,
      category,
      title: title.trim(),
      amount: Math.max(0, Number(amount) || 0),
      notes: notes.trim(),
    });
    setSaving(false);
    if (!error) {
      setTitle('');
      setAmount('');
      setNotes('');
      onRefresh();
    }
  };

  const handleDeleteExpense = async (ex) => {
    if (!supabase) return;
    const msg = isAr ? `حذف المصروف "${ex.title}"؟` : `Delete expense "${ex.title}"?`;
    if (!window.confirm(msg)) return;
    await supabase.from('expenses').delete().eq('id', ex.id);
    onRefresh();
  };

  const handleExportExpenses = () => {
    const headers = ['Date', 'Category', 'Title', 'Amount', 'Notes'];
    const rows = expenses.map((ex) => [ex.expense_date, ex.category, ex.title, ex.amount, ex.notes]);
    downloadCsv(`kodi-expenses-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  const getCatLabel = (id) => {
    const c = EXPENSE_CATEGORIES.find((item) => item.id === id) || EXPENSE_CATEGORIES[5];
    return isAr ? c.ar : c.en;
  };

  return (
    <>
      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">{isAr ? 'إجمالي المبيعات (بالشحن)' : 'Gross Revenue (incl. Shipping)'}</div>
          <div className="kpi-val">{formatMoney(grossRevenue, lang)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {activeOrders.length} {isAr ? 'طلب نشط' : 'active orders'}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">{isAr ? 'مبيعات المنتجات (بدون شحن)' : 'Product Sales (excl. Shipping)'}</div>
          <div className="kpi-val">{formatMoney(netProductSales, lang)}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'الشحن المحصّل:' : 'Shipping:'} {formatMoney(shippingTotal, lang)}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">{isAr ? 'إجمالي التكاليف والمصروفات' : 'Total Costs & Expenses'}</div>
          <div className="kpi-val" style={{ color: '#b45309' }}>
            {formatMoney(totalOutflow, lang)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'تكلفة طلبات:' : 'Order costs:'} {formatMoney(orderCosts, lang)}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">{isAr ? 'صافي الربح' : 'Net Profit'}</div>
          <div className="kpi-val" style={{ color: netProfit >= 0 ? '#15803d' : '#b91c1c' }}>
            {formatMoney(netProfit, lang)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
            {isAr ? 'المصروفات العامة:' : 'General expenses:'} {formatMoney(totalExpenses, lang)}
          </div>
        </div>
      </div>

      <div className="accounting-grid">
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: 12 }}>
            {isAr ? 'تسجيل مصروف جديد' : 'Add Business Expense'}
          </h2>
          <form onSubmit={handleAddExpense} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div>
                <label className="field-label">{isAr ? 'التاريخ' : 'Date'}</label>
                <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div>
                <label className="field-label">{isAr ? 'البند' : 'Category'}</label>
                <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isAr ? c.ar : c.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.6fr', gap: 8 }}>
              <div>
                <label className="field-label">{isAr ? 'البيان *' : 'Description *'}</label>
                <input
                  className="input"
                  required
                  placeholder={isAr ? 'مثال: إعلان انستجرام / خامة هوديز' : 'e.g. IG Ads / Blanks batch'}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">{isAr ? 'المبلغ *' : 'Amount *'}</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="input"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label">{isAr ? 'ملاحظات' : 'Notes'}</label>
              <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={15} />
              <span>{saving ? (isAr ? 'جاري الإضافة...' : 'Saving...') : isAr ? 'إضافة المصروف' : 'Add Expense'}</span>
            </button>
          </form>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900 }}>
              {isAr ? `سجل المصروفات (${expenses.length})` : `Expenses Ledger (${expenses.length})`}
            </h2>
            <button type="button" className="btn btn-light btn-sm" onClick={handleExportExpenses}>
              <Download size={14} />
              <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
            </button>
          </div>

          {expenses.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 24, color: 'var(--muted)', fontSize: '0.86rem' }}>
              {isAr ? 'لا توجد مصروفات مسجلة بعد.' : 'No expenses recorded yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {expenses.map((ex) => (
                <div key={ex.id} className="item-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>
                      {ex.title}{' '}
                      <span className="status-badge" style={{ background: '#eee7de', color: '#4d443c' }}>
                        {getCatLabel(ex.category)}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      {formatDateShort(ex.expense_date, lang)}
                      {ex.notes ? ` • ${ex.notes}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <strong style={{ color: '#b45309' }}>{formatMoney(ex.amount, lang)}</strong>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteExpense(ex)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

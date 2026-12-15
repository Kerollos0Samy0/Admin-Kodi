import { useEffect, useState, useCallback } from 'react';
import { Package, BarChart3, RefreshCw, LogOut, Globe } from 'lucide-react';
import { supabase, verifyAdminMembership } from './lib/supabase';
import LoginScreen from './components/LoginScreen';
import OrdersPanel from './components/OrdersPanel';
import AccountingPanel from './components/AccountingPanel';

export default function App() {
  const [lang, setLang] = useState('ar');
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  const isAr = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  const loadAllData = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);
    const [ordersRes, expensesRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
    ]);
    if (!ordersRes.error && ordersRes.data) setOrders(ordersRes.data);
    if (!expensesRes.error && expensesRes.data) setExpenses(expensesRes.data);
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthChecked(true);
      return undefined;
    }

    const handleSession = async (nextSession) => {
      setSession(nextSession);
      if (!nextSession?.user) {
        setIsAdmin(false);
        setAuthChecked(true);
        return;
      }
      const allowed = await verifyAdminMembership(nextSession.user.id);
      if (!allowed) {
        await supabase.auth.signOut();
        setSession(null);
        setIsAdmin(false);
        setAuthError(
          isAr ? 'هذا الحساب غير مضاف في جدول admin_users.' : 'This account is not listed in admin_users.'
        );
      } else {
        setAuthError('');
        setIsAdmin(true);
        loadAllData();
      }
      setAuthChecked(true);
    };

    supabase.auth.getSession().then(({ data }) => handleSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      handleSession(nextSession);
    });
    return () => sub?.subscription?.unsubscribe();
  }, [isAr, loadAllData]);

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setOrders([]);
    setExpenses([]);
    setIsAdmin(false);
  };

  if (!authChecked) {
    return (
      <div className="login-page">
        <div style={{ fontWeight: 700, color: 'var(--muted)' }}>
          {isAr ? 'جاري التحقق...' : 'Loading...'}
        </div>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return (
      <LoginScreen
        lang={lang}
        onToggleLang={() => setLang((p) => (p === 'ar' ? 'en' : 'ar'))}
        externalError={authError}
      />
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="ltr">
              <img
                src="/kodi-logo.png"
                alt="Kodi"
                style={{ height: 24, width: 'auto', display: 'block' }}
              />
              <strong style={{ fontSize: '0.96rem', letterSpacing: '0.02em', color: 'var(--ink)' }}>
                Admin Kodi
              </strong>
            </div>
            <div className="nav-tabs">
              <button
                type="button"
                className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                <Package size={15} />
                <span>{isAr ? 'الطلبات' : 'Orders'}</span>
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'accounting' ? 'active' : ''}`}
                onClick={() => setActiveTab('accounting')}
              >
                <BarChart3 size={15} />
                <span>{isAr ? 'الحسابات' : 'Accounting'}</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" className="btn btn-light btn-sm" onClick={loadAllData} disabled={loadingData}>
              <RefreshCw size={14} />
              <span>{loadingData ? '...' : isAr ? 'تحديث' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => setLang((p) => (p === 'ar' ? 'en' : 'ar'))}
            >
              <Globe size={14} />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
              <LogOut size={14} />
              <span>{isAr ? 'خروج' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container page-main">
        {activeTab === 'orders' ? (
          <OrdersPanel orders={orders} lang={lang} onRefresh={loadAllData} />
        ) : (
          <AccountingPanel orders={orders} expenses={expenses} lang={lang} onRefresh={loadAllData} />
        )}
      </main>
    </>
  );
}

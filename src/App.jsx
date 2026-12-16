import { useEffect, useState, useCallback, useRef } from 'react';
import { Package, BarChart3, Eye, RefreshCw, LogOut, Globe, Bell, BellOff } from 'lucide-react';
import { supabase, verifyAdminMembership } from './lib/supabase';
import { playNewOrderChime, isInDateRange } from './data/constants';
import LoginScreen from './components/LoginScreen';
import OrdersPanel from './components/OrdersPanel';
import AccountingPanel from './components/AccountingPanel';
import VisitorsPanel from './components/VisitorsPanel';

export default function App() {
  const [lang, setLang] = useState('ar');
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [visits, setVisits] = useState([]);
  const [visitsReady, setVisitsReady] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const isAr = lang === 'ar';

  const notify = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 3200);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  }, [lang, isAr]);

  const loadAllData = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);
    const [ordersRes, expensesRes, visitsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
      supabase.from('store_visits').select('*').order('created_at', { ascending: false }).limit(5000),
    ]);
    if (!ordersRes.error && ordersRes.data) setOrders(ordersRes.data);
    if (!expensesRes.error && expensesRes.data) setExpenses(expensesRes.data);
    if (visitsRes.error) {
      setVisitsReady(false);
    } else {
      setVisitsReady(true);
      setVisits(visitsRes.data || []);
    }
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

  // Real-time orders subscription for instant live alerts
  useEffect(() => {
    if (!supabase || !isAdmin) return undefined;

    const channel = supabase
      .channel('kodi-orders-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            setOrders((prev) => {
              if (prev.some((o) => o.id === payload.new.id)) return prev;
              return [payload.new, ...prev];
            });
            if (soundEnabled) playNewOrderChime();
            notify(
              isAr
                ? `وصل طلب جديد #${payload.new.order_number} من ${payload.new.customer_name}`
                : `New Order #${payload.new.order_number} from ${payload.new.customer_name}`
            );
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            setOrders((prev) => prev.map((o) => (o.id === payload.new.id ? payload.new : o)));
          } else if (payload.eventType === 'DELETE' && payload.old) {
            setOrders((prev) => prev.filter((o) => o.id !== payload.old.id));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_visits' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            setVisits((prev) => {
              if (prev.some((v) => v.id === payload.new.id)) return prev;
              return [payload.new, ...prev];
            });
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            setVisits((prev) => {
              let found = false;
              const next = prev.map((v) => {
                if (v.id === payload.new.id) {
                  found = true;
                  return { ...v, ...payload.new };
                }
                return v;
              });
              return found ? next : [payload.new, ...next];
            });
          } else if (payload.eventType === 'DELETE' && payload.old) {
            setVisits((prev) => prev.filter((v) => v.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin, soundEnabled, isAr, notify]);

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setOrders([]);
    setExpenses([]);
    setVisits([]);
    setIsAdmin(false);
  };

  const todayVisitCount = visits.filter((v) => isInDateRange(v.created_at, 'today')).length;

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
                className={`nav-tab ${activeTab === 'visitors' ? 'active' : ''}`}
                onClick={() => setActiveTab('visitors')}
              >
                <Eye size={15} />
                <span>
                  {isAr ? 'الزوار' : 'Visitors'}
                  {visitsReady ? ` (${todayVisitCount})` : ''}
                </span>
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
            <button
              type="button"
              className="btn btn-light btn-sm"
              onClick={() => setSoundEnabled((p) => !p)}
              title={isAr ? 'تنبيه صوتي للطلبات الجديدة' : 'New order sound alert'}
            >
              {soundEnabled ? <Bell size={14} /> : <BellOff size={14} />}
            </button>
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
          <OrdersPanel
            orders={orders}
            visits={visits}
            visitsReady={visitsReady}
            lang={lang}
            onRefresh={loadAllData}
            onNotify={notify}
            onOpenVisitors={() => setActiveTab('visitors')}
          />
        ) : activeTab === 'visitors' ? (
          <VisitorsPanel
            visits={visits}
            orders={orders}
            visitsReady={visitsReady}
            lang={lang}
            onNotify={notify}
          />
        ) : (
          <AccountingPanel
            orders={orders}
            expenses={expenses}
            lang={lang}
            onRefresh={loadAllData}
            onNotify={notify}
          />
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

import { useState } from 'react';
import { Lock, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function LoginScreen({ lang, onToggleLang, externalError = '' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isAr = lang === 'ar';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase || loading) return;
    setError('');
    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (authErr) {
      setError(
        isAr ? 'بيانات الدخول غير صحيحة أو الحساب غير مفعّل.' : 'Invalid email or password.'
      );
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }} className="ltr">
            <img src="/kodi-logo.png" alt="Kodi" style={{ height: 26, width: 'auto', display: 'block' }} />
            <span className="brand-pill">Admin Kodi</span>
          </div>
          <button type="button" className="btn btn-light btn-sm" onClick={onToggleLang}>
            {isAr ? 'EN' : 'عربي'}
          </button>
        </div>

        <h1 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: 6 }}>
          {isAr ? 'تسجيل دخول الإدارة والحسابات' : 'Orders & Accounting Login'}
        </h1>
        <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 18 }}>
          {isAr
            ? 'لوحة خاصة معزولة تماماً عن المتجر — متاحة فقط لحسابات الأدمن المصرح لها.'
            : 'Private admin & ledger portal separated from the public storefront.'}
        </p>

        {!isSupabaseConfigured ? (
          <div className="alert-box">
            <AlertCircle size={16} />
            <span>
              {isAr
                ? 'أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env ثم أعد التشغيل.'
                : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect Supabase.'}
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="field-label">{isAr ? 'البريد الإلكتروني' : 'Admin Email'}</label>
              <input
                type="email"
                className="input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kodi.eg"
              />
            </div>

            <div>
              <label className="field-label">{isAr ? 'كلمة المرور' : 'Password'}</label>
              <input
                type="password"
                className="input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {(error || externalError) && (
              <div className="alert-box">
                <AlertCircle size={15} />
                <span>{error || externalError}</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 4 }}>
              <Lock size={15} />
              <span>{loading ? (isAr ? 'جاري التحقق...' : 'Signing in...') : isAr ? 'دخول' : 'Sign In'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

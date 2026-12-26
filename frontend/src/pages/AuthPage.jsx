import React, { useState } from 'react';
import { ArrowRight, Globe2, Loader2, Lock, Sprout, UserCheck } from 'lucide-react';

export default function AuthPage({ t, lang, onLangChange, onAuthSubmit }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    identifier: '',
    password: '',
    role: 'Farmer',
    state: 'Tamil Nadu',
    land_size: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onAuthSubmit(mode, { ...form, language: lang });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-topbar">
        <div className="brand">
          <span className="brandmark">
            <Sprout />
          </span>
          <span>
            KARSHA<span className="dot">.</span>
            <small>{t.brandSub}</small>
          </span>
        </div>
        <div className="langbox">
          <Globe2 size={16} />
          <select aria-label="Language" value={lang} onChange={(e) => onLangChange(e.target.value)}>
            <option value="en">EN</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>
      </div>

      <div className="auth-grid">
        <section className="auth-hero">
          <span className="pill pale">KARSHA · {t.brandSub}</span>
          <h1>{mode === 'login' ? t.authTitleSignIn : t.authTitleSignUp}</h1>
          <p>{t.authSub}</p>
          <div className="auth-features">
            <div>📍 {t.useGps} · {t.weatherTitle}</div>
            <div>🧪 {t.soil} · {t.crops}</div>
            <div>📈 {t.prices} · {t.schemes}</div>
            <div>🤖 {t.assistant} (EN / தமிழ் / हिन्दी)</div>
          </div>
        </section>

        <section className="panel auth-card">
          <div className="tab-row" style={{ marginBottom: 16 }}>
            <button
              type="button"
              className={mode === 'login' ? 'tabbtn active' : 'tabbtn'}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              <Lock size={14} /> {t.signIn}
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'tabbtn active' : 'tabbtn'}
              onClick={() => {
                setMode('signup');
                setError('');
              }}
            >
              <UserCheck size={14} /> {t.signUp}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="form-panel">
            {mode === 'signup' && (
              <label>
                {t.fullName}
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Karthik / Lakshmi"
                />
              </label>
            )}

            <label>
              {t.phoneOrEmail}
              <input
                required
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                placeholder="e.g. 9876543210 or name@example.com"
              />
            </label>

            <label>
              {t.password}
              <input
                required
                type="password"
                minLength={mode === 'signup' ? 4 : 1}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••"
              />
            </label>

            {mode === 'signup' && (
              <>
                <div className="formrow two">
                  <label>
                    {t.role}
                    <select
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                    >
                      <option value="Farmer">Farmer</option>
                      <option value="Agriculture business">Agriculture business</option>
                      <option value="Service provider">Service provider</option>
                    </select>
                  </label>
                  <label>
                    {t.state}
                    <input
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                    />
                  </label>
                </div>
                <label>
                  {t.landSize}
                  <input
                    value={form.land_size}
                    onChange={(e) => setForm({ ...form, land_size: e.target.value })}
                    placeholder="e.g. 3.5"
                  />
                </label>
              </>
            )}

            {error && <div className="auth-error">{error}</div>}

            <button type="submit" className="btn primary full" disabled={loading}>
              {loading ? <Loader2 size={15} className="spin" /> : null}
              {mode === 'login' ? t.signIn : t.signUp} <ArrowRight size={15} />
            </button>
          </form>

          <button
            type="button"
            className="auth-switch"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              setError('');
            }}
          >
            {mode === 'login' ? t.noAccount : t.hasAccount}
          </button>
        </section>
      </div>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  Calculator,
  ExternalLink,
  Filter,
  Globe2,
  Landmark,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { PageHead, Stat } from './LivePages';

export function MarketPricesPage({
  t,
  place,
  marketData,
  loadingMarket,
  initialSearch = '',
  onRefresh,
}) {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [viewMode, setViewMode] = useState('all'); // 'all' | 'live'

  const commodities = useMemo(() => {
    const list = marketData?.commodities || [];
    const q = searchTerm.trim().toLowerCase();
    return list.filter((c) => {
      if (viewMode === 'live' && !c.global_is_live && !c.local_is_live) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.key.toLowerCase().includes(q);
    });
  }, [marketData, searchTerm, viewMode]);

  return (
    <>
      <PageHead
        eyebrow={`${place?.state || 'INDIA'} · ${t.prices}`}
        title={t.pricesPageTitle}
        desc={`${t.pricesPageDesc} ₹${marketData?.usd_inr ?? '—'}.`}
        action={
          <button type="button" className="btn primary" onClick={onRefresh} disabled={loadingMarket}>
            {loadingMarket ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />}
            {t.refreshRates}
          </button>
        }
      />

      <div className="statsgrid">
        <Stat
          icon={Globe2}
          label="USD → INR Live FX"
          value={`₹${marketData?.usd_inr ?? '—'}`}
          sub={marketData?.fx_source || 'Currency feed'}
        />
        <Stat
          icon={TrendingUp}
          label="Live Global Futures"
          value={String(marketData?.live_global_feeds ?? 0)}
          sub="Yahoo Finance tickers"
        />
        <Stat
          icon={MapPin}
          label="Local Mandi Feed"
          value={marketData?.live_mandi_connected ? 'Live API' : 'Regional Ref'}
          sub={marketData?.live_mandi_connected ? `${marketData.live_mandi_count} rows` : 'Plus direct official links'}
        />
        <Stat
          icon={ExternalLink}
          label="Official Portals"
          value={String(marketData?.official_portals?.length ?? 5)}
          sub="Click to verify live"
        />
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="toolbar-row">
          <div className="inline-search">
            <Search size={15} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchCommodities}
            />
          </div>
          <div className="filters">
            <Filter size={15} />
            <button
              type="button"
              className={viewMode === 'all' ? 'selected' : ''}
              onClick={() => setViewMode('all')}
            >
              {t.allCommodities} ({marketData?.commodities?.length || 0})
            </button>
            <button
              type="button"
              className={viewMode === 'live' ? 'selected' : ''}
              onClick={() => setViewMode('live')}
            >
              {t.liveExchangeOnly}
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t.thCommodity}</th>
                <th>{t.thLocalMandi}</th>
                <th>{t.thLocalKg}</th>
                <th>{t.thMsp}</th>
                <th>{t.thGlobalUsd}</th>
                <th>{t.thGlobalInr}</th>
                <th>{t.thPortals}</th>
              </tr>
            </thead>
            <tbody>
              {commodities.map((c) => (
                <tr key={c.key}>
                  <td>
                    <div className="comm-cell">
                      <span className="comm-emoji">{c.emoji}</span>
                      <div>
                        <b>{c.name}</b>
                        <small>{c.local_source}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <b>₹{c.local_inr_qtl.toLocaleString()}</b>
                    <small className="block-muted">
                      Range: ₹{c.local_min_qtl.toLocaleString()}–₹{c.local_max_qtl.toLocaleString()}
                    </small>
                  </td>
                  <td>
                    <b>₹{c.local_inr_kg}</b>
                  </td>
                  <td>
                    {c.msp_inr_qtl ? (
                      <>
                        <span>₹{c.msp_inr_qtl.toLocaleString()}</span>
                        {c.vs_msp_pct !== null && (
                          <small className={c.vs_msp_pct >= 0 ? 'up block' : 'down block'}>
                            {c.vs_msp_pct >= 0 ? '+' : ''}
                            {c.vs_msp_pct}% vs MSP
                          </small>
                        )}
                      </>
                    ) : (
                      <small className="muted">Market-based</small>
                    )}
                  </td>
                  <td>
                    <b>${c.global_usd_mt.toLocaleString()}</b>
                    <small className={c.global_change_pct >= 0 ? 'up block' : 'down block'}>
                      {c.global_change_pct >= 0 ? (
                        <TrendingUp size={11} style={{ display: 'inline', marginRight: 2 }} />
                      ) : (
                        <TrendingDown size={11} style={{ display: 'inline', marginRight: 2 }} />
                      )}
                      {c.global_change_pct >= 0 ? '+' : ''}
                      {c.global_change_pct}% · {c.global_is_live ? 'LIVE' : 'REF'}
                    </small>
                  </td>
                  <td>
                    <b>₹{c.global_inr_qtl.toLocaleString()}</b>
                    <small className="block-muted">₹{c.global_inr_kg}/kg</small>
                  </td>
                  <td>
                    <div className="link-stack">
                      <a href={c.india_url} target="_blank" rel="noopener noreferrer">
                        Local Mandi <ExternalLink size={11} />
                      </a>
                      <a href={c.global_url} target="_blank" rel="noopener noreferrer">
                        Global Chart <ExternalLink size={11} />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="disclaimer">
          Global futures quotes refresh automatically when exchange feeds respond; add an optional{' '}
          <code>DATA_GOV_API_KEY</code> in <code>backend/.env</code> for direct live Agmarknet mandi rows.
          Always confirm final auction rates on the linked official portals.
        </p>
      </section>

      <section className="panel">
        <div className="panelhead">
          <h3>Official Local & Global Market Portals</h3>
          <span className="pill">DIRECT ACCESS</span>
        </div>
        <div className="portal-grid">
          {(marketData?.official_portals || []).map((p) => (
            <a
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="portal-card"
            >
              <div>
                <b>{p.name}</b>
                <p>{p.desc}</p>
              </div>
              <ExternalLink size={16} />
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

const schemeCategories = [
  'All',
  'Direct Benefit',
  'Crop Insurance',
  'Irrigation Subsidy',
  'Energy & Equipment',
  'Soil & Inputs',
  'Market Access',
  'Infrastructure',
  'Organic Farming',
  'State Scheme',
];

export function SchemesPage({ t, place, schemesData, onRefresh }) {
  const [tab, setTab] = useState('schemes'); // 'schemes' | 'loans' | 'calculator'
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');

  // Loan EMI calculator state
  const [principal, setPrincipal] = useState(200000);
  const [rate, setRate] = useState(7);
  const [months, setMonths] = useState(12);
  const [kccSubvention, setKccSubvention] = useState(true);

  const schemes = useMemo(() => {
    const list = schemesData?.schemes || [];
    const ql = q.trim().toLowerCase();
    return list.filter((s) => {
      if (cat !== 'All' && !s.category.toLowerCase().includes(cat.toLowerCase())) return false;
      if (ql && !`${s.name} ${s.benefit} ${s.category} ${s.level}`.toLowerCase().includes(ql)) {
        return false;
      }
      return true;
    });
  }, [schemesData, cat, q]);

  const loans = useMemo(() => {
    const list = schemesData?.loans || [];
    const ql = q.trim().toLowerCase();
    if (!ql) return list;
    return list.filter((l) =>
      `${l.name} ${l.provider} ${l.subsidy} ${l.eligibility}`.toLowerCase().includes(ql),
    );
  }, [schemesData, q]);

  const emiCalc = useMemo(() => {
    const p = Math.max(0, Number(principal) || 0);
    const n = Math.max(1, Number(months) || 12);
    const baseR = Math.max(0, Number(rate) || 0) / 12 / 100;
    const effRateAnnual = kccSubvention ? Math.max(0, Number(rate) - 3) : Number(rate);
    const effR = effRateAnnual / 12 / 100;

    const calc = (r) => {
      if (r === 0) return p / n;
      return (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    };
    const baseEmi = calc(baseR);
    const effEmi = calc(effR);
    const totalBase = baseEmi * n;
    const totalEff = effEmi * n;
    return {
      effRateAnnual,
      baseEmi: Math.round(baseEmi),
      effEmi: Math.round(effEmi),
      totalInterest: Math.round(totalEff - p),
      totalPayable: Math.round(totalEff),
      savings: Math.round(totalBase - totalEff),
    };
  }, [principal, rate, months, kccSubvention]);

  return (
    <>
      <PageHead
        eyebrow={`${place?.state?.toUpperCase() || 'INDIA'} · ${t.schemes}`}
        title={t.schemesPageTitle}
        desc={t.schemesPageDesc}
        action={
          <button type="button" className="btn secondary" onClick={onRefresh}>
            <RefreshCw size={15} /> {t.refreshLive} ({place?.state || 'India'})
          </button>
        }
      />

      <div className="tab-row">
        <button
          type="button"
          className={tab === 'schemes' ? 'tabbtn active' : 'tabbtn'}
          onClick={() => setTab('schemes')}
        >
          <Landmark size={15} /> {t.tabSchemes} ({schemes.length})
        </button>
        <button
          type="button"
          className={tab === 'loans' ? 'tabbtn active' : 'tabbtn'}
          onClick={() => setTab('loans')}
        >
          💳 {t.tabLoans} ({loans.length})
        </button>
        <button
          type="button"
          className={tab === 'calculator' ? 'tabbtn active' : 'tabbtn'}
          onClick={() => setTab('calculator')}
        >
          <Calculator size={15} /> {t.tabCalc}
        </button>
      </div>

      {tab !== 'calculator' && (
        <div className="toolbar-row" style={{ marginBottom: 16 }}>
          <div className="inline-search">
            <Search size={15} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                tab === 'schemes'
                  ? 'Search PM-KISAN, drip, solar, insurance, Tamil Nadu...'
                  : 'Search KCC, tractor, gold loan, NABARD, JanSamarth...'
              }
            />
          </div>
          {tab === 'schemes' && (
            <div className="filters">
              {schemeCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={cat === c ? 'selected' : ''}
                  onClick={() => setCat(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'schemes' && (
        <div className="scheme-grid">
          {schemes.map((s) => (
            <article key={s.id} className="scheme-card">
              <div className="scheme-top">
                <span className="pill">{s.category}</span>
                <span className={`level-tag ${s.recommended_for_state ? 'match' : ''}`}>
                  {s.level}
                </span>
              </div>
              <h3>{s.name}</h3>
              <p className="scheme-benefit">{s.benefit}</p>
              <div className="scheme-meta">
                <div>
                  <b>Eligibility:</b> {s.eligibility}
                </div>
                <div>
                  <b>Documents:</b> {(s.documents || []).join(', ')}
                </div>
                <div>
                  <b>How to apply:</b> {s.apply_note}
                </div>
              </div>
              <div className="scheme-foot">
                <span className="helpline">
                  <Phone size={12} /> {s.helpline}
                </span>
                <a
                  href={s.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn primary small"
                >
                  Official Page <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'loans' && (
        <div className="scheme-grid">
          {loans.map((l) => (
            <article key={l.id} className="scheme-card loan-card">
              <div className="scheme-top">
                <span className="pill">{l.provider}</span>
                <span className="match-pill">Effective ~{l.effective_rate_pct}% p.a.</span>
              </div>
              <h3>{l.name}</h3>
              <div className="loan-highlights">
                <div>
                  <small>Interest Rate</small>
                  <b>{l.interest_rate}</b>
                </div>
                <div>
                  <small>Max Amount</small>
                  <b>{l.max_amount}</b>
                </div>
                <div>
                  <small>Tenure</small>
                  <b>{l.tenure}</b>
                </div>
                <div>
                  <small>Collateral</small>
                  <b>{l.collateral}</b>
                </div>
              </div>
              <div className="scheme-meta">
                <div>
                  <b>Subsidy / Benefit:</b> {l.subsidy}
                </div>
                <div>
                  <b>Eligibility:</b> {l.eligibility}
                </div>
                <div>
                  <b>Documents:</b> {(l.documents || []).join(', ')}
                </div>
              </div>
              <div className="scheme-foot">
                <button
                  type="button"
                  className="btn secondary small"
                  onClick={() => {
                    setRate(l.effective_rate_pct <= 4 ? 7 : l.effective_rate_pct);
                    setKccSubvention(l.id === 'kcc');
                    setTab('calculator');
                  }}
                >
                  <Calculator size={12} /> Estimate EMI
                </button>
                <a
                  href={l.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn primary small"
                >
                  Apply on Official Portal <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'calculator' && (
        <div className="form-layout">
          <section className="panel form-panel">
            <h3>Agri Loan EMI & Subvention Calculator</h3>
            <label>
              Loan Amount (₹)
              <input
                type="number"
                min="1000"
                step="5000"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
              />
            </label>
            <div className="formrow two">
              <label>
                Base Interest Rate (% p.a.)
                <input
                  type="number"
                  step="0.25"
                  min="0"
                  max="24"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                />
              </label>
              <label>
                Repayment Tenure (Months)
                <input
                  type="number"
                  min="3"
                  max="120"
                  value={months}
                  onChange={(e) => setMonths(e.target.value)}
                />
              </label>
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={kccSubvention}
                onChange={(e) => setKccSubvention(e.target.checked)}
              />
              Apply 3% prompt-repayment KCC / AIF interest subvention
            </label>
          </section>
          <section className="panel result-panel">
            <span className="eyebrow">REPAYMENT SUMMARY</span>
            <h3>Estimated Monthly Repayment</h3>
            <div className="ph-display">
              <strong>₹{emiCalc.effEmi.toLocaleString()}/month</strong>
              <span>Effective rate: {emiCalc.effRateAnnual.toFixed(2)}% p.a.</span>
            </div>
            <div className="resultrow">
              <span>Loan Principal</span>
              <b>₹{Number(principal || 0).toLocaleString()}</b>
            </div>
            <div className="resultrow">
              <span>Total Interest Payable</span>
              <b>₹{emiCalc.totalInterest.toLocaleString()}</b>
            </div>
            <div className="resultrow">
              <span>Total Amount Payable</span>
              <b>₹{emiCalc.totalPayable.toLocaleString()}</b>
            </div>
            {kccSubvention && (
              <div className="notice">
                Subvention savings: <b>₹{emiCalc.savings.toLocaleString()}</b> saved by repaying on time!
              </div>
            )}
            <a
              href="https://www.jansamarth.in/kisan-credit-card"
              target="_blank"
              rel="noopener noreferrer"
              className="btn primary full"
              style={{ marginTop: 14 }}
            >
              Check eligibility on JanSamarth <ExternalLink size={14} />
            </a>
          </section>
        </div>
      )}
    </>
  );
}

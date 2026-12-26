import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronRight,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  ExternalLink,
  FlaskConical,
  Image as ImageIcon,
  Landmark,
  Leaf,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
  ScanSearch,
  Sparkles,
  Sun,
  ThermometerSun,
  Trash2,
  TrendingUp,
  Wind,
} from 'lucide-react';
import { trVal } from '../i18n';

export function PageHead({ eyebrow, title, desc, action }) {
  return (
    <div className="pagehead">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

export function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="stat">
      <span className="staticon">
        <Icon size={18} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <em>{sub}</em>
      </div>
    </div>
  );
}

function WeatherGlyph({ cloudy, rainy, size = 24 }) {
  if (rainy) return <CloudRain size={size} className="rainicon" />;
  if (cloudy) return <CloudSun size={size} className="cloudicon" />;
  return <Sun size={size} className="sunicon-sm" />;
}

export function HomePage({
  t,
  lang,
  place,
  weather,
  soil,
  crops,
  marketData,
  schemesData,
  articles,
  loadingLive,
  onUseGps,
  onChangePage,
  onReadArticle,
}) {
  const cur = weather?.current;
  const topCrops = (crops?.recommendations || []).slice(0, 3);
  const topMarket = (marketData?.commodities || []).slice(0, 4);
  const topSchemes = (schemesData?.schemes || []).slice(0, 3);

  const quickTools = [
    { key: 'assistant', Icon: MessageCircle, color: 'purple', desc: t.descAssistant },
    { key: 'prices', Icon: TrendingUp, color: 'green', desc: t.descPrices },
    { key: 'schemes', Icon: Landmark, color: 'brown', desc: t.descSchemes },
    { key: 'soil', Icon: FlaskConical, color: 'blue', desc: t.descSoil },
  ];

  return (
    <>
      <PageHead
        eyebrow={t.brandSub}
        title={t.welcome}
        desc={`${t.welcomeSub} ${place?.display_name || t.location} · ${crops?.season || ''}`}
        action={
          <div className="head-actions">
            <button type="button" className="btn secondary" onClick={onUseGps} disabled={loadingLive}>
              {loadingLive ? <Loader2 size={15} className="spin" /> : <Compass size={15} />}
              {loadingLive ? t.detecting : t.useGps}
            </button>
            <button type="button" className="btn primary" onClick={() => onChangePage('crops')}>
              {t.explore}
              <ArrowRight size={16} />
            </button>
          </div>
        }
      />

      <section className="welcome-banner">
        <div className="banner-copy">
          <span className="pill pale">
            <MapPin size={11} /> {place?.display_name || t.location} ·{' '}
            {weather?.live ? t.liveData : t.syncing}
          </span>
          <h2>
            Good decisions
            <br />
            <i>start at the roots.</i>
          </h2>
          <p>
            {soil?.soil_type
              ? `${trVal(lang, soil.soil_type)} (pH ${soil.ph}) · ${cur?.temp ?? '—'}°C · ${topCrops[0]?.name || '—'}`
              : t.authSub}
          </p>
          <div className="banner-btns">
            <button type="button" className="btn light" onClick={() => onChangePage('assistant')}>
              {t.ask}
              <ArrowRight size={15} />
            </button>
            <button type="button" className="btn ghost-light" onClick={() => onChangePage('schemes')}>
              {t.schemesLoansBtn} <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
        <div className="banner-art">
          <div className="sun-disc" />
          <div className="hill h1" />
          <div className="hill h2" />
          <div className="hill h3" />
          <div className="fieldrows" />
        </div>
        <div className="banner-note">
          <MapPin size={13} /> {weather?.source || 'Open-Meteo + SoilGrids'}
        </div>
      </section>

      <div className="sectionline">
        <h2>{t.quick}</h2>
        <span>{t.quickSub}</span>
      </div>
      <div className="quickgrid">
        {quickTools.map(({ key, Icon, color, desc }) => (
          <button key={key} type="button" className="quickcard" onClick={() => onChangePage(key)}>
            <span className={`quickicon ${color}`}>
              <Icon size={20} />
            </span>
            <b>{t[key] || key}</b>
            <p>{desc}</p>
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>

      <div className="twocol">
        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">
                {weather?.live ? `${t.liveData} · OPEN-METEO` : t.weatherTitle}
              </span>
              <h3>{t.weatherTitle}</h3>
            </div>
            <button type="button" className="linkbtn" onClick={() => onChangePage('weather')}>
              {t.all} <ArrowRight size={14} />
            </button>
          </div>
          <div className="weather-summary">
            <div>
              <span className="weather-place">
                <MapPin size={13} />
                {place?.display_name || t.location}
              </span>
              <strong>
                {cur?.temp !== undefined ? Math.round(cur.temp) : '—'}°<small>C</small>
              </strong>
              <p>{cur?.condition || '...'}</p>
            </div>
            <WeatherGlyph
              cloudy={(cur?.weather_code || 0) >= 2}
              rainy={(cur?.weather_code || 0) >= 51}
              size={54}
            />
          </div>
          <div className="weather-mini">
            <span>
              <Droplets /> {t.humidity} <b>{cur?.humidity ?? '—'}%</b>
            </span>
            <span>
              <Wind /> {t.wind} <b>{cur?.wind_kmh ?? '—'} km/h</b>
            </span>
            <span>
              <CloudSun /> {t.rain} <b>{cur?.rain_prob ?? '—'}%</b>
            </span>
          </div>
        </section>

        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">SOILGRIDS · {t.soil}</span>
              <h3>{t.soilCropsTitle}</h3>
            </div>
            <button type="button" className="linkbtn" onClick={() => onChangePage('crops')}>
              {t.seeAll} <ArrowRight size={14} />
            </button>
          </div>
          <div className="soil-mini-chips">
            <span className="chip">{trVal(lang, soil?.soil_type || '—')}</span>
            <span className="chip">pH {soil?.ph ?? '—'}</span>
            <span className="chip">{trVal(lang, soil?.moisture || '—')}</span>
          </div>
          {topCrops.map((c) => (
            <button
              key={c.id}
              type="button"
              className="article-row"
              onClick={() => onChangePage('crops')}
            >
              <span className="article-emoji">{c.emoji}</span>
              <span>
                <b>
                  {c.name} {lang !== 'en' && c.local_names?.[lang] ? `(${c.local_names[lang]})` : ''}
                  <span className="match-pill">{c.match_score}%</span>
                </b>
                <small>
                  {c.duration_days} · {c.profit_est}
                </small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </section>
      </div>

      <div className="twocol">
        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">{t.prices}</span>
              <h3>{t.marketSnapTitle}</h3>
            </div>
            <button type="button" className="linkbtn" onClick={() => onChangePage('prices')}>
              {t.fullBoard} <ArrowRight size={14} />
            </button>
          </div>
          <div className="mini-price-list">
            {topMarket.map((m) => (
              <div key={m.key} className="mini-price-row">
                <div>
                  <span>{m.emoji}</span>
                  <div>
                    <b>{m.name}</b>
                    <small>₹{m.local_inr_qtl.toLocaleString()}/qtl</small>
                  </div>
                </div>
                <div className="right-align">
                  <strong>${m.global_usd_mt}/MT</strong>
                  <small className={m.global_change_pct >= 0 ? 'up' : 'down'}>
                    {m.global_is_live ? 'Live' : 'Ref'}{' '}
                    {m.global_change_pct >= 0 ? '+' : ''}
                    {m.global_change_pct}%
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">{t.schemes}</span>
              <h3>{t.schemesSnapTitle} ({place?.state || 'India'})</h3>
            </div>
            <button type="button" className="linkbtn" onClick={() => onChangePage('schemes')}>
              {t.allSchemesLoans} <ArrowRight size={14} />
            </button>
          </div>
          {topSchemes.map((s) => (
            <div key={s.id} className="article-row scheme-mini-row">
              <span className="article-emoji">🏛️</span>
              <span>
                <b>{s.name}</b>
                <small>{s.category} · {s.level}</small>
              </span>
              <a
                href={s.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn small secondary"
              >
                {t.openPortal} <ExternalLink size={12} />
              </a>
            </div>
          ))}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 17 }}>
        <div className="panelhead">
          <div>
            <span className="eyebrow">{t.learn}</span>
            <h3>{t.learnTitle}</h3>
          </div>
          <button type="button" className="linkbtn" onClick={() => onChangePage('learn')}>
            {t.all} <ArrowRight size={14} />
          </button>
        </div>
        <div className="home-articles">
          {(articles || []).slice(0, 3).map((a) => (
            <button key={a.id} type="button" className="article-row" onClick={() => onReadArticle(a)}>
              <span className="article-emoji">{a.emoji}</span>
              <span>
                <b>{a.title}</b>
                <small>
                  {a.cat} · {a.read_time}
                </small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

export function WeatherPage({ t, place, weather, loadingLive, onRefresh, onUseGps }) {
  const cur = weather?.current || {};
  const forecast = weather?.forecast || [];
  const hourly = weather?.hourly || [];
  const advisories = weather?.advisories || [];

  return (
    <>
      <PageHead
        eyebrow={weather?.source || t.weatherEyebrow}
        title={t.weatherPageTitle}
        desc={`${t.weatherPageDesc} ${place?.display_name || t.location}.`}
        action={
          <div className="head-actions">
            <button type="button" className="btn secondary" onClick={onUseGps} disabled={loadingLive}>
              <Compass size={15} /> {t.useGps}
            </button>
            <button type="button" className="btn primary" onClick={onRefresh} disabled={loadingLive}>
              {loadingLive ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />}
              {t.refreshLive}
            </button>
          </div>
        }
      />

      <div className="weather-hero panel">
        <div>
          <span className="weather-place">
            <MapPin size={14} />
            {place?.display_name || t.location} ({place?.lat?.toFixed(3)}, {place?.lon?.toFixed(3)})
          </span>
          <h2>
            {cur.temp !== undefined ? Math.round(cur.temp) : '—'}° <small>C</small>
          </h2>
          <h3>{cur.condition || '...'}</h3>
          <p>
            {t.feelsLike} {cur.feels_like ?? '—'}°C · {t.pressure} {cur.pressure_hpa ?? '—'} hPa ·{' '}
            {t.cloudCover} {cur.cloud_cover ?? '—'}%
          </p>
        </div>
        <WeatherGlyph
          cloudy={(cur.weather_code || 0) >= 2}
          rainy={(cur.weather_code || 0) >= 51}
          size={86}
        />
      </div>

      <div className="statsgrid">
        <Stat icon={Droplets} label={t.humidity} value={`${cur.humidity ?? '—'}%`} sub={t.liveData} />
        <Stat icon={Wind} label={t.windSpeed} value={`${cur.wind_kmh ?? '—'} km/h`} sub="10m" />
        <Stat icon={CloudSun} label={t.rainChance} value={`${cur.rain_prob ?? '—'}%`} sub={`3d: ${weather?.rain_mm_3d ?? 0} mm`} />
        <Stat
          icon={ThermometerSun}
          label={t.soilTempMoist}
          value={cur.soil_temp_c !== null && cur.soil_temp_c !== undefined ? `${cur.soil_temp_c}°C` : '—'}
          sub={cur.soil_moisture_pct !== null && cur.soil_moisture_pct !== undefined ? `${cur.soil_moisture_pct}%` : 'Sensor'}
        />
      </div>

      {advisories.length > 0 && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <div className="panelhead">
            <h3>{t.advisoriesTitle}</h3>
            <span className="pill">{t.liveData}</span>
          </div>
          <div className="advisory-grid">
            {advisories.map((adv, idx) => (
              <div key={idx} className={`advisory-card ${adv.level}`}>
                <b>{adv.type}</b>
                <p>{adv.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {hourly.length > 0 && (
        <section className="panel" style={{ marginBottom: 16 }}>
          <div className="panelhead">
            <h3>{t.next12h}</h3>
            <span className="pill">{t.liveData}</span>
          </div>
          <div className="hourly-strip">
            {hourly.map((h, i) => (
              <div key={i} className="hour-cell">
                <small>{h.time}</small>
                <strong>{h.temp}°</strong>
                <span>{h.rain_prob}% {t.rain}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panelhead">
          <h3>{t.forecast7d}</h3>
          <span className="pill">{weather?.live ? 'OPEN-METEO' : 'OFFLINE'}</span>
        </div>
        <div className="forecast">
          {forecast.map((d) => (
            <div key={d.date || d.day}>
              <small>{d.day}</small>
              <WeatherGlyph cloudy={d.cloudy} rainy={d.rainy} size={24} />
              <b>{d.high}°</b>
              <span>{d.low}°</span>
              <em>{d.rain_prob}% · {d.rain_mm}mm</em>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

const soilNutrients = ['nitrogen', 'phosphorus', 'potassium'];
const soilTypeOptions = ['Red soil', 'Black soil', 'Clay loam', 'Sandy loam', 'Alluvial', 'Laterite', 'Loamy', 'Clay'];

export function SoilPage({
  t,
  lang,
  place,
  soil,
  liveSoil,
  soilAnalysis,
  soilReports,
  analyzingSoil,
  onSoilChange,
  onFetchLiveSoil,
  onAnalyze,
  onDeleteReport,
  onJumpToCrops,
}) {
  const parsedPh = Number.parseFloat(soil.ph);
  const phWidth = Number.isFinite(parsedPh)
    ? `${Math.max(4, Math.min(100, (parsedPh / 14) * 100))}%`
    : '0%';

  return (
    <>
      <PageHead
        eyebrow={t.soilEyebrow}
        title={t.soilPageTitle}
        desc={`${t.soilPageDesc} (${place?.display_name || t.location})`}
        action={
          <button type="button" className="btn secondary" onClick={onFetchLiveSoil}>
            <Compass size={15} /> {t.reloadLiveSoil}
          </button>
        }
      />

      {liveSoil && (
        <div className="live-banner-strip">
          <Sparkles size={15} />
          <span>
            <b>{trVal(lang, liveSoil.soil_type)}</b> · Clay {liveSoil.clay_pct}% / Sand {liveSoil.sand_pct}% /
            Silt {liveSoil.silt_pct}% · OC {liveSoil.organic_carbon_pct}% · {liveSoil.source}
          </span>
          <a
            href="https://soilhealth.dac.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-link"
          >
            Soil Health Card Portal ↗
          </a>
        </div>
      )}

      <div className="form-layout">
        <section className="panel form-panel">
          <h3>{t.soilProfileTitle}</h3>
          <div className="formrow two">
            <label>
              {t.soilType}
              <select
                value={soil.soil_type}
                onChange={(e) => onSoilChange({ ...soil, soil_type: e.target.value })}
              >
                {soilTypeOptions.map((st) => (
                  <option key={st} value={st}>{trVal(lang, st)}</option>
                ))}
              </select>
            </label>
            <label>
              {t.soilPh}
              <input
                type="number"
                min="0"
                max="14"
                step=".1"
                value={soil.ph}
                onChange={(e) => onSoilChange({ ...soil, ph: e.target.value })}
              />
            </label>
          </div>
          <div className="formrow">
            {soilNutrients.map((k) => (
              <label key={k}>
                {t[k]}
                <select
                  value={soil[k]}
                  onChange={(e) => onSoilChange({ ...soil, [k]: e.target.value })}
                >
                  <option value="Low">{trVal(lang, 'Low')}</option>
                  <option value="Medium">{trVal(lang, 'Medium')}</option>
                  <option value="High">{trVal(lang, 'High')}</option>
                </select>
              </label>
            ))}
          </div>
          <div className="formrow two">
            <label>
              {t.soilMoisture}
              <select
                value={soil.moisture}
                onChange={(e) => onSoilChange({ ...soil, moisture: e.target.value })}
              >
                <option value="Low">{trVal(lang, 'Low')}</option>
                <option value="Adequate">{trVal(lang, 'Adequate')}</option>
                <option value="High">{trVal(lang, 'High')}</option>
              </select>
            </label>
            <label>
              {t.organicCarbon}
              <input
                type="number"
                step="0.05"
                value={soil.organic_carbon ?? ''}
                onChange={(e) => onSoilChange({ ...soil, organic_carbon: e.target.value })}
                placeholder="0.55"
              />
            </label>
          </div>
          <label>
            {t.plannedCrop}
            <input
              value={soil.crop}
              onChange={(e) => onSoilChange({ ...soil, crop: e.target.value })}
            />
          </label>
          <button type="button" className="btn primary full" onClick={onAnalyze} disabled={analyzingSoil}>
            {analyzingSoil ? <Loader2 size={15} className="spin" /> : <FlaskConical size={15} />}
            {t.analyzeSave}
          </button>
        </section>

        <section className="panel result-panel">
          <span className="eyebrow">{t.agroAnalysis}</span>
          <h3>{soilAnalysis ? `${soilAnalysis.rating}` : t.yourSoilIndicators}</h3>
          <div className="ph-display">
            <div className="score-line">
              <strong>{soil.ph || '—'}</strong>
              {soilAnalysis && (
                <span className="health-badge">{soilAnalysis.health_score}/100</span>
              )}
            </div>
            <span>pH ({trVal(lang, soil.soil_type)})</span>
            <div className="phbar">
              <i style={{ width: phWidth }} />
            </div>
            <small>Acidic (&lt;6) · Optimal (6.0–7.5) · Alkaline (&gt;7.5)</small>
          </div>

          <div className="resultrow"><span>{t.nitrogen}</span><b>{trVal(lang, soil.nitrogen)}</b></div>
          <div className="resultrow"><span>{t.phosphorus}</span><b>{trVal(lang, soil.phosphorus)}</b></div>
          <div className="resultrow"><span>{t.potassium}</span><b>{trVal(lang, soil.potassium)}</b></div>
          <div className="resultrow"><span>{t.soilMoisture}</span><b>{trVal(lang, soil.moisture)}</b></div>

          {soilAnalysis && (
            <div className="analysis-box">
              {soilAnalysis.issues?.length > 0 && (
                <>
                  <h4>{t.detectedIssues}</h4>
                  <ul>
                    {soilAnalysis.issues.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                </>
              )}
              <h4>{t.recommendedActions}</h4>
              <ul>
                {(soilAnalysis.recommendations || []).map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
              <button
                type="button"
                className="btn secondary full"
                style={{ marginTop: 10 }}
                onClick={onJumpToCrops}
              >
                {t.seeBestCrops} <ArrowRight size={14} />
              </button>
            </div>
          )}
        </section>
      </div>

      {soilReports?.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panelhead">
            <h3>{t.savedSoilReports} ({soilReports.length})</h3>
            <span className="pill">SQLITE</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Soil Type</th>
                  <th>pH</th>
                  <th>N / P / K</th>
                  <th>Score</th>
                  <th>Date</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {soilReports.map((r) => (
                  <tr key={r.id}>
                    <td>{r.location}</td>
                    <td>{r.soil_type}</td>
                    <td>{r.ph}</td>
                    <td>
                      {r.nitrogen} / {r.phosphorus} / {r.potassium}
                    </td>
                    <td>
                      <b>{r.analysis?.health_score ?? '—'}/100</b>
                    </td>
                    <td>{(r.created_at || '').slice(0, 10)}</td>
                    <td>
                      <button
                        type="button"
                        className="icon-del"
                        aria-label="Delete report"
                        onClick={() => onDeleteReport(r.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

const growingSeasons = ['Kharif', 'Rabi', 'Summer', 'Year-round'];
const waterOptions = ['Limited', 'Rain-fed', 'Moderate', 'Good'];

export function CropsPage({
  t,
  lang,
  cropForm,
  cropsData,
  loadingCrops,
  onCropFormChange,
  onRecommend,
  onSavePlan,
  onCheckPrice,
}) {
  const recs = cropsData?.recommendations || [];

  return (
    <>
      <PageHead
        eyebrow={t.cropsEyebrow}
        title={t.cropsPageTitle}
        desc={t.cropsPageDesc}
      />

      <div className="form-layout">
        <section className="panel form-panel">
          <h3>{t.fieldParams}</h3>
          <label>
            {t.state}
            <input
              value={cropForm.state}
              onChange={(e) => onCropFormChange({ ...cropForm, state: e.target.value })}
            />
          </label>
          <div className="formrow two">
            <label>
              {t.soilType}
              <select
                value={cropForm.soil_type}
                onChange={(e) => onCropFormChange({ ...cropForm, soil_type: e.target.value })}
              >
                {soilTypeOptions.map((x) => (
                  <option key={x} value={x}>{trVal(lang, x)}</option>
                ))}
              </select>
            </label>
            <label>
              {t.soilPh}
              <input
                type="number"
                step="0.1"
                min="3"
                max="10"
                value={cropForm.ph}
                onChange={(e) => onCropFormChange({ ...cropForm, ph: e.target.value })}
              />
            </label>
          </div>
          <div className="formrow two">
            <label>
              {t.season}
              <select
                value={cropForm.season}
                onChange={(e) => onCropFormChange({ ...cropForm, season: e.target.value })}
              >
                {growingSeasons.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              {t.waterAvail}
              <select
                value={cropForm.water}
                onChange={(e) => onCropFormChange({ ...cropForm, water: e.target.value })}
              >
                {waterOptions.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            {t.avgTemp}
            <input
              type="number"
              value={cropForm.temp_c}
              onChange={(e) => onCropFormChange({ ...cropForm, temp_c: e.target.value })}
            />
          </label>
          <button type="button" className="btn primary full" onClick={onRecommend} disabled={loadingCrops}>
            {loadingCrops ? <Loader2 size={15} className="spin" /> : <Leaf size={15} />}
            {t.findBestCrops}
          </button>
        </section>

        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">{t.rankedRecs} ({recs.length})</span>
              <h3>{t.suitableFor} {trVal(lang, cropForm.soil_type)} · {cropForm.season}</h3>
            </div>
          </div>
          <div className="crop-list">
            {recs.map((c) => (
              <div key={c.id} className="crop-rec-card">
                <div className="crop-rec-top">
                  <span className="crop-emoji">{c.emoji}</span>
                  <div className="crop-rec-main">
                    <b>
                      {c.name}{' '}
                      <small className="local-sub">{c.local_names?.[lang] || c.local_names?.ta || ''}</small>
                    </b>
                    <span className="match-pill">{c.match_score}%</span>
                  </div>
                </div>
                <div className="crop-meta">
                  <span>⏱ {c.duration_days}</span>
                  <span>💧 {c.water_need}</span>
                  <span>📦 {c.yield_per_acre}</span>
                  <span>💰 {c.profit_est}</span>
                </div>
                <p className="crop-reasons">{(c.reasons || []).join(' · ')}</p>
                <p className="crop-tip">
                  <b>Sowing:</b> {c.sowing_months} · <b>Spacing:</b> {c.spacing} · {c.tips}
                </p>
                <div className="crop-actions">
                  <button
                    type="button"
                    className="btn small secondary"
                    onClick={() => onSavePlan(c)}
                  >
                    <Bookmark size={12} /> {t.savePlan}
                  </button>
                  <button
                    type="button"
                    className="btn small primary"
                    onClick={() => onCheckPrice(c.commodity_key)}
                  >
                    {t.marketPriceBtn} <TrendingUp size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

const cropSelectList = [
  'Rice (Paddy)',
  'Tomato',
  'Banana',
  'Cotton',
  'Chilli',
  'Maize',
  'Groundnut',
  'Turmeric',
  'Onion',
  'Coconut',
  'Sugarcane',
  'General crop',
];

export function DiseasePage({
  t,
  fileRef,
  image,
  selectedCrop,
  onCropChange,
  onUpload,
  onRemove,
  analyzingDisease,
  diseaseResult,
  diseaseScans,
  onAnalyze,
  onDeleteScan,
}) {
  return (
    <>
      <PageHead
        eyebrow={t.diseaseEyebrow}
        title={t.diseasePageTitle}
        desc={t.diseasePageDesc}
      />
      <div className="form-layout">
        <section className="panel upload-panel">
          <label className="inline-label">
            {t.selectCrop}
            <select value={selectedCrop} onChange={(e) => onCropChange(e.target.value)}>
              {cropSelectList.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onUpload} />
          <button
            type="button"
            className="upload-zone"
            onClick={() => fileRef.current?.click()}
          >
            {image ? (
              <img src={image} alt="Uploaded crop preview" />
            ) : (
              <>
                <span className="upload-icon">
                  <ImageIcon />
                </span>
                <h3>{t.upload}</h3>
                <p>JPG, PNG / WEBP</p>
                <span className="btn secondary">{t.upload}</span>
              </>
            )}
          </button>
          {image && (
            <div className="upload-actions">
              <button type="button" className="btn secondary" onClick={onRemove}>
                <Trash2 size={15} /> {t.remove}
              </button>
              <button type="button" className="btn primary" onClick={onAnalyze} disabled={analyzingDisease}>
                {analyzingDisease ? <Loader2 size={15} className="spin" /> : <ScanSearch size={15} />}
                {analyzingDisease ? t.analyzing : t.analyzeLeaf}
              </button>
            </div>
          )}
        </section>

        <section className="panel">
          <span className="eyebrow">{t.diagReport}</span>
          {!diseaseResult ? (
            <>
              <h3>How the real scan works</h3>
              <div className="step">
                <b>01</b>
                <span>
                  <strong>Upload leaf image</strong>
                  <small>Sent directly to the FastAPI backend for pixel & AI analysis.</small>
                </span>
              </div>
              <div className="step">
                <b>02</b>
                <span>
                  <strong>Chlorosis & lesion detection</strong>
                  <small>Measures healthy green index (ExG), yellowing, brown necrotic spots & pale patches (or Gemini Vision AI when key is set).</small>
                </span>
              </div>
              <div className="step">
                <b>03</b>
                <span>
                  <strong>Treatment & history</strong>
                  <small>Returns organic + preventive actions and saves your scan to SQLite.</small>
                </span>
              </div>
            </>
          ) : (
            <div className="disease-report">
              <div className="disease-header">
                <div>
                  <span className="health-badge">{diseaseResult.status_label}</span>
                  <h3>{diseaseResult.diagnosis}</h3>
                  <small className="muted">Confidence: {diseaseResult.confidence} · {diseaseResult.engine}</small>
                </div>
                <div className="score-ring">
                  <strong>{diseaseResult.health_score}</strong>
                  <small>/100</small>
                </div>
              </div>
              <p className="muted">{diseaseResult.summary}</p>
              {diseaseResult.indicators && diseaseResult.indicators.green_pct !== undefined && (
                <div className="cv-bars">
                  <div>
                    <span>Green tissue</span>
                    <div className="bar"><i className="green" style={{ width: `${Math.min(100, diseaseResult.indicators.green_pct)}%` }} /></div>
                    <b>{diseaseResult.indicators.green_pct}%</b>
                  </div>
                  <div>
                    <span>Yellowing</span>
                    <div className="bar"><i className="yellow" style={{ width: `${Math.min(100, diseaseResult.indicators.yellow_pct)}%` }} /></div>
                    <b>{diseaseResult.indicators.yellow_pct}%</b>
                  </div>
                  <div>
                    <span>Brown spots</span>
                    <div className="bar"><i className="brown" style={{ width: `${Math.min(100, diseaseResult.indicators.brown_pct)}%` }} /></div>
                    <b>{diseaseResult.indicators.brown_pct}%</b>
                  </div>
                </div>
              )}
              <div className="analysis-box">
                <h4>Recommended Treatments</h4>
                <ul>
                  {(diseaseResult.treatments || []).map((tr, i) => (
                    <li key={i}>{tr}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      </div>

      {diseaseScans?.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <div className="panelhead">
            <h3>Scan History ({diseaseScans.length})</h3>
            <span className="pill">SAVED LOCALLY</span>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Health</th>
                  <th>Diagnosis</th>
                  <th>Engine</th>
                  <th>Date</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {diseaseScans.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.crop}</b></td>
                    <td>{s.health_score}/100 ({s.status_label})</td>
                    <td>{s.diagnosis}</td>
                    <td>{(s.engine || '').split('—')[0].trim()}</td>
                    <td>{(s.created_at || '').slice(0, 10)}</td>
                    <td>
                      <button type="button" className="icon-del" onClick={() => onDeleteScan(s.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

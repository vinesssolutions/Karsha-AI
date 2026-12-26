import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  CloudSun,
<<<<<<< HEAD
  Compass,
  ExternalLink,
=======
  Crosshair,
  Droplets,
  Filter,
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
  FlaskConical,
  Globe2,
  Landmark,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
<<<<<<< HEAD
=======
  Plus,
  RotateCcw,
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
  ScanSearch,
  Search,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
  X,
} from 'lucide-react';
<<<<<<< HEAD
import { api, getAuthToken, setAuthToken } from './api';
import { translations } from './i18n';
import AuthPage from './pages/AuthPage';
import {
  CropsPage,
  DiseasePage,
  HomePage,
  SoilPage,
  WeatherPage,
} from './pages/LivePages';
import { MarketPricesPage, SchemesPage } from './pages/MarketAndSchemes';
import {
  AssistantPage,
  BusinessSpacePage,
  FarmerSpacePage,
  LearnPage,
  MarketplacePage,
} from './pages/WorkspacePages';
=======
import { api } from './api.js';
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587

const DEFAULT_COORDS = { lat: 11.0168, lon: 76.9558 };

const navItems = [
  { key: 'home', Icon: LayoutDashboard },
  { key: 'assistant', Icon: MessageCircle },
  { key: 'weather', Icon: CloudSun },
  { key: 'soil', Icon: FlaskConical },
  { key: 'crops', Icon: Leaf },
  { key: 'disease', Icon: ScanSearch },
  { key: 'prices', Icon: TrendingUp },
  { key: 'schemes', Icon: Landmark },
  { key: 'market', Icon: Store },
  { key: 'learn', Icon: BookOpen },
  { key: 'farmer', Icon: Tractor },
  { key: 'business', Icon: Building2 },
<<<<<<< HEAD
=======
  { key: 'admin', Icon: ShieldCheck },
];

const fallbackProducts = [
  {
    id: 1,
    name: 'Organic Neem Cake',
    cat: 'Soil care',
    price: '₹420',
    seller: 'Green Roots Co.',
    tag: 'Organic',
    icon: '🌿',
  },
  {
    id: 2,
    name: 'Drip Irrigation Kit',
    cat: 'Irrigation',
    price: '₹2,850',
    seller: 'AquaFarm Systems',
    tag: 'Popular',
    icon: '💧',
  },
  {
    id: 3,
    name: 'Paddy Seeds — ADT Dhan',
    cat: 'Seeds',
    price: '₹780',
    seller: 'Thanjai Seeds',
    tag: 'Seeds',
    icon: '🌾',
  },
  {
    id: 4,
    name: 'Soil Testing Service',
    cat: 'Services',
    price: '₹350',
    seller: 'AgriLab Tamil Nadu',
    tag: 'Service',
    icon: '🧪',
  },
];

const fallbackArticles = [
  {
    id: 1,
    title: 'A practical guide to soil health',
    cat: 'Soil management',
    time: '6 min read',
    emoji: '🌱',
    summary:
      'Explore the basics of soil structure, organic matter and responsible nutrient management.',
    featured: true,
  },
  {
    id: 2,
    title: 'Planning irrigation during dry spells',
    cat: 'Water management',
    time: '4 min read',
    emoji: '💧',
    summary: 'Simple routines to protect moisture and prioritize sensitive crop stages.',
    featured: false,
  },
  {
    id: 3,
    title: 'Understanding common rice crop stress',
    cat: 'Crop health',
    time: '8 min read',
    emoji: '🌾',
    summary: 'Recognize early signs of water, nutrient, or pest stress in paddy fields.',
    featured: false,
  },
];

const fallbackWeather = {
  location: 'Coimbatore, Tamil Nadu',
  temp_c: 29,
  feels_like_c: 31,
  condition: 'Partly cloudy',
  day_label: 'Sample forecast',
  humidity_pct: 72,
  wind_kmh: 12,
  rain_chance_pct: 30,
  source: 'illustrative',
  forecast: [
    { day: 'Today', high: 29, low: 22, cloudy: false },
    { day: 'Sun', high: 30, low: 23, cloudy: false },
    { day: 'Mon', high: 28, low: 22, cloudy: true },
    { day: 'Tue', high: 31, low: 24, cloudy: false },
    { day: 'Wed', high: 29, low: 22, cloudy: false },
    { day: 'Thu', high: 28, low: 21, cloudy: true },
    { day: 'Fri', high: 30, low: 23, cloudy: false },
  ],
};

const fallbackMessages = [
  {
    id: 1,
    sender: 'bot',
    text: 'Vanakkam! I’m KARSHA Assistant. Start the FastAPI backend to persist conversations and receive guided responses.',
  },
];

const quickTools = [
  { key: 'assistant', Icon: MessageCircle, color: 'purple', desc: 'Get general farming guidance' },
  { key: 'weather', Icon: CloudSun, color: 'blue', desc: 'Check conditions and forecasts' },
  { key: 'soil', Icon: FlaskConical, color: 'brown', desc: 'Record and review soil values' },
  { key: 'disease', Icon: ScanSearch, color: 'green', desc: 'Upload a crop image for review' },
];

const promptSuggestions = [
  'How can I improve soil health?',
  'What should I consider before planting rice?',
  'How do I plan irrigation efficiently?',
];

const soilNutrients = ['nitrogen', 'phosphorus', 'potassium'];
const soilTypes = ['Clay loam', 'Sandy loam', 'Alluvial', 'Black soil', 'Red soil', 'Laterite'];
const growingSeasons = ['Monsoon', 'Winter', 'Summer', 'Year-round'];
const waterOptions = ['Limited', 'Moderate', 'Good', 'Rain-fed'];
const marketCategories = ['All', 'Soil care', 'Irrigation', 'Seeds', 'Services'];
const fallbackAdminModules = [
  'User management',
  'Soil records',
  'Crop plans',
  'Disease reports',
  'Marketplace listings',
  'Enquiries',
  'Knowledge content',
  'Assistant messages',
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
];

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

<<<<<<< HEAD
=======
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

function PageHead({ eyebrow, title, desc, action }) {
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

function Stat({ icon: Icon, label, value, sub }) {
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

function Header({
  t,
  mobile,
  onToggleMobile,
  onHome,
  query,
  onQueryChange,
  searchRef,
  lang,
  onLangChange,
  onNotify,
  logged,
  userName,
  role,
  onOpenModal,
}) {
  const displayName = logged ? userName || 'Grower' : 'Guest';
  const initials = logged ? getInitials(userName || 'Grower') : 'G';

  return (
    <header className="topbar">
      <button
        type="button"
        className="hamb"
        aria-label="Toggle navigation menu"
        aria-expanded={mobile}
        onClick={onToggleMobile}
      >
        <Menu />
      </button>
      <button type="button" className="brand" onClick={onHome}>
        <span className="brandmark">
          <Sprout />
        </span>
        <span>
          KARSHA<span className="dot">.</span>
          <small>SMART AGRICULTURE</small>
        </span>
      </button>
      <div className="searchbox">
        <Search size={17} />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.search}
        />
        <kbd>⌘ K</kbd>
      </div>
      <div className="headright">
        <div className="langbox">
          <Globe2 size={16} />
          <select aria-label="Language" value={lang} onChange={(e) => onLangChange(e.target.value)}>
            <option value="en">EN</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिन्दी</option>
          </select>
        </div>
        <button
          type="button"
          className="iconbtn"
          aria-label="Notifications"
          onClick={() => onNotify('You’re all caught up.')}
        >
          <Bell size={18} />
          <i />
        </button>
        <button type="button" className="profile" onClick={onOpenModal}>
          <span>{initials}</span>
          <b>
            {displayName}
            <small>{role}</small>
          </b>
        </button>
      </div>
    </header>
  );
}

function Sidebar({ t, page, mobile, onChangePage }) {
  return (
    <aside className={`sidebar ${mobile ? 'show' : ''}`}>
      <div className="side-label">WORKSPACE</div>
      {navItems.map(({ key, Icon }) => (
        <button
          key={key}
          type="button"
          className={`navitem ${page === key ? 'active' : ''}`}
          onClick={() => onChangePage(key)}
        >
          <Icon size={17} />
          <span>{t[key]}</span>
          {key === 'assistant' && <em>AI</em>}
        </button>
      ))}
      <div className="side-bottom">
        <div className="help-card">
          <div className="help-icon">
            <Sprout size={18} />
          </div>
          <b>Growing together</b>
          <p>Need help using KARSHA?</p>
          <button type="button" onClick={() => onChangePage('assistant')}>
            Ask assistant <ArrowUpRight size={13} />
          </button>
        </div>
        <div className="side-foot">
          KARSHA PLATFORM <span>v1.0 · FASTAPI + REACT</span>
        </div>
      </div>
    </aside>
  );
}

function HomePage({ t, weather, articles, systemStatus, onChangePage, onOpenArticle, onUseGps, locating }) {
  const isLiveWeather = weather.source === 'open-meteo-live';
  return (
    <>
      <PageHead
        eyebrow="YOUR AGRICULTURE WORKSPACE"
        title={t.welcome}
        desc={t.sub}
        action={
          <div className="page-actions">
            <button type="button" className="btn secondary" onClick={onUseGps} disabled={locating}>
              <Crosshair size={15} /> {locating ? 'Locating...' : 'Use my location'}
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
          <span className="pill pale">KARSHA · GROW WITH CLARITY</span>
          <h2>
            Good decisions
            <br />
            <i>start at the roots.</i>
          </h2>
          <p>Bring field knowledge, useful tools and trusted connections together.</p>
          <button type="button" className="btn light" onClick={() => onChangePage('assistant')}>
            {t.ask}
            <ArrowRight size={15} />
          </button>
        </div>
        <div className="banner-art">
          <div className="sun-disc" />
          <div className="hill h1" />
          <div className="hill h2" />
          <div className="hill h3" />
          <div className="fieldrows" />
        </div>
        <div className="banner-note">
          <MapPin size={13} /> Built for agriculture communities
        </div>
      </section>
      <div className="sectionline">
        <h2>{t.quick}</h2>
        <span>TOOLS FOR YOUR NEXT STEP</span>
      </div>
      <div className="quickgrid">
        {quickTools.map(({ key, Icon, color, desc }) => (
          <button
            key={key}
            type="button"
            className="quickcard"
            onClick={() => onChangePage(key)}
          >
            <span className={`quickicon ${color}`}>
              <Icon size={20} />
            </span>
            <b>{t[key]}</b>
            <p>{desc}</p>
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
      <div className="twocol">
        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">LOCAL CONDITIONS</span>
              <h3>{t.weatherTitle}</h3>
            </div>
            <span className={`live-pill ${isLiveWeather ? '' : 'warn'}`}>
              <i /> {isLiveWeather ? 'LIVE · OPEN-METEO' : 'FALLBACK'}
            </span>
          </div>
          <div className="weather-summary">
            <div>
              <span className="weather-place">
                <MapPin size={13} />
                {weather.location || t.location}
              </span>
              <strong>
                {weather.temp_c}°<small>C</small>
              </strong>
              <p>
                {weather.condition}
                {typeof weather.latitude === 'number' ? ' · Real-time' : ' · Offline sample'}
              </p>
            </div>
            <Sun size={54} className="sunicon" />
          </div>
          <div className="weather-mini">
            <span>
              <Droplets />
              Humidity <b>{weather.humidity_pct}%</b>
            </span>
            <span>
              <Wind />
              Wind <b>{weather.wind_kmh} km/h</b>
            </span>
            <span>
              <CloudSun />
              Rain chance <b>{weather.rain_chance_pct}%</b>
            </span>
          </div>
          <p className="disclaimer">
            {systemStatus?.ai_configured
              ? `Live AI active (${systemStatus.ai_provider}: ${systemStatus.ai_model}) with real-time weather context.`
              : 'Live weather is active via Open-Meteo. Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env for full live AI.'}{' '}
            <button type="button" className="linkbtn" onClick={() => onChangePage('weather')}>
              Open forecast <ArrowRight size={13} />
            </button>
          </p>
        </section>
        <section className="panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">LEARN SOMETHING USEFUL</span>
              <h3>{t.learnTitle}</h3>
            </div>
            <button type="button" className="linkbtn" onClick={() => onChangePage('learn')}>
              {t.all}
              <ArrowRight size={14} />
            </button>
          </div>
          {articles.slice(0, 2).map((a) => (
            <button
              key={a.id ?? a.title}
              type="button"
              className="article-row"
              onClick={() => onOpenArticle(a)}
            >
              <span className="article-emoji">{a.emoji}</span>
              <span>
                <b>{a.title}</b>
                <small>
                  {a.cat} · {a.time}
                </small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}

function AssistantPage({
  messages,
  chat,
  sending,
  backendOnline,
  systemStatus,
  activeLocation,
  lastAiProvider,
  onChatChange,
  onSend,
  onClear,
}) {
  const aiActive = Boolean(systemStatus?.ai_configured);
  return (
    <>
      <PageHead
        eyebrow="KARSHA INTELLIGENCE"
        title="Your farming companion."
        desc="Ask questions about cultivation, soil, irrigation and farm practices."
      />
      <div className="chat-layout">
        <div className="chat-info panel">
          <span className="assistant-badge">
            <MessageCircle /> AI ASSISTANT
          </span>
          <h2>
            Knowledge for
            <br />
            <i>every growing season.</i>
          </h2>
          <p>
            Get clear, accessible general guidance in your selected language. For local decisions,
            confirm advice with an agricultural expert.
          </p>
          <div className="suggestions">
            <b>TRY ASKING</b>
            {promptSuggestions.map((s) => (
              <button key={s} type="button" onClick={() => onChatChange(s)}>
                {s}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
        </div>
        <div className="chatbox panel">
          <div className="chathead">
            <span className="botavatar">
              <Sprout />
            </span>
            <div>
              <b>KARSHA Assistant</b>
              <small>
                <i />{' '}
                {backendOnline
                  ? aiActive
                    ? `Live AI (${systemStatus.ai_provider}) · Location: ${activeLocation}`
                    : `Connected · Weather-aware rules (${activeLocation})`
                  : 'Offline · Local fallback mode'}
              </small>
            </div>
            <div className="chathead-actions">
              <button type="button" className="btn small secondary" onClick={onClear}>
                <RotateCcw size={12} /> Reset
              </button>
            </div>
          </div>
          <div className="messages">
            {messages.map((m) => (
              <div key={m.id} className={`message ${m.sender || m.from}`}>
                <span>{m.text}</span>
              </div>
            ))}
          </div>
          <div className="chatinput">
            <input
              value={chat}
              onChange={(e) => onChatChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSend()}
              placeholder="Ask about crops, soil, irrigation..."
              disabled={sending}
            />
            <button type="button" aria-label="Send message" onClick={onSend} disabled={sending}>
              <Send size={17} />
            </button>
          </div>
          <p className="disclaimer">
            {aiActive
              ? `Powered by ${lastAiProvider || `${systemStatus.ai_provider}:${systemStatus.ai_model}`} using your live local weather & latest soil profile.`
              : 'Live weather context is connected. Add GEMINI_API_KEY or OPENAI_API_KEY in backend/.env to switch from rule-based replies to live LLM responses.'}
          </p>
        </div>
      </div>
    </>
  );
}

function WeatherPage({
  t,
  weather,
  weatherQuery,
  onWeatherQueryChange,
  onSearchWeather,
  onUseGps,
  onRefresh,
  loading,
  locating,
}) {
  const isLive = weather.source === 'open-meteo-live';
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchWeather();
  };

  return (
    <>
      <PageHead
        eyebrow="FIELD CONDITIONS"
        title="Weather & climate"
        desc="Real-time local weather and 7-day forecast powered by Open-Meteo (auto-refreshes every 5 minutes)."
        action={
          <div className="page-actions">
            <button type="button" className="btn secondary" onClick={onUseGps} disabled={locating}>
              <Crosshair size={15} /> {locating ? 'Locating...' : 'Use my GPS'}
            </button>
            <button type="button" className="btn primary" onClick={onRefresh} disabled={loading}>
              <CloudSun size={16} /> {loading ? 'Refreshing...' : 'Refresh live'}
            </button>
          </div>
        }
      />
      <form className="weather-controls" onSubmit={handleSubmit}>
        <input
          value={weatherQuery}
          onChange={(e) => onWeatherQueryChange(e.target.value)}
          placeholder="Search city, town or district (e.g., Chennai, Madurai, Thanjavur)..."
        />
        <button type="submit" className="btn secondary" disabled={loading}>
          <Search size={15} /> Search location
        </button>
      </form>
      <div className="weather-hero panel">
        <div>
          <span className="weather-place">
            <MapPin size={14} />
            {weather.location || t.location}
          </span>
          <h2>
            {weather.temp_c}° <small>C</small>
          </h2>
          <h3>{weather.condition}</h3>
          <p>{weather.day_label}</p>
          {typeof weather.latitude === 'number' && (
            <div className="coords-note">
              GPS: {weather.latitude}, {weather.longitude} · Timezone: {weather.timezone || 'auto'}
            </div>
          )}
        </div>
        <div>
          <span className={`live-pill ${isLive ? '' : 'warn'}`}>
            <i /> {isLive ? 'LIVE · OPEN-METEO' : 'OFFLINE FALLBACK'}
          </span>
          <div style={{ marginTop: 12 }}>
            <Sun size={80} className="sunicon" />
          </div>
        </div>
      </div>
      <div className="statsgrid">
        <Stat
          icon={Droplets}
          label="Humidity"
          value={`${weather.humidity_pct}%`}
          sub={isLive ? 'Live reading' : 'Fallback'}
        />
        <Stat
          icon={Wind}
          label="Wind speed"
          value={`${weather.wind_kmh} km/h`}
          sub={isLive ? 'Live reading' : 'Fallback'}
        />
        <Stat
          icon={CloudSun}
          label="Rain probability"
          value={`${weather.rain_chance_pct}%`}
          sub={`${weather.precipitation_mm ?? 0} mm now`}
        />
        <Stat
          icon={ThermometerSun}
          label="Feels like"
          value={`${weather.feels_like_c}° C`}
          sub={isLive ? 'Apparent temp' : 'Fallback'}
        />
      </div>
      <section className="panel">
        <div className="panelhead">
          <h3>7-day outlook</h3>
          <span className="pill">{isLive ? 'LIVE FORECAST' : 'FALLBACK'}</span>
        </div>
        <div className="forecast">
          {weather.forecast.map((f) => (
            <div key={f.day + (f.date || '')}>
              <small>{f.day}</small>
              {f.cloudy ? <CloudSun /> : <Sun />}
              <b>{f.high}°</b>
              <span>{f.low}°</span>
              {typeof f.rain_chance_pct === 'number' && (
                <span className="rain-tag">{f.rain_chance_pct}% rain</span>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function SoilPage({ t, soil, onSoilChange, soilAnalysis, analyzing, recordsCount, onAnalyze }) {
  const parsedPh = Number.parseFloat(soil.ph);
  const phWidth = Number.isFinite(parsedPh)
    ? `${Math.max(4, Math.min(100, (parsedPh / 14) * 100))}%`
    : '0%';

  return (
    <>
      <PageHead
        eyebrow="SOIL INTELLIGENCE"
        title="Understand your soil."
        desc="Enter values from a soil test report to analyze and store your soil profile."
      />
      <div className="form-layout">
        <section className="panel form-panel">
          <h3>Soil report details</h3>
          <p className="muted">
            Use laboratory-tested values where possible. This tool provides rule-based reference
            notes, not a physical soil test.
          </p>
          <label>
            Soil pH
            <input
              type="number"
              min="0"
              max="14"
              step=".1"
              value={soil.ph}
              onChange={(e) => onSoilChange({ ...soil, ph: e.target.value })}
            />
          </label>
          <div className="formrow">
            {soilNutrients.map((k) => (
              <label key={k}>
                {k[0].toUpperCase() + k.slice(1)}
                <select
                  value={soil[k]}
                  onChange={(e) => onSoilChange({ ...soil, [k]: e.target.value })}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </label>
            ))}
          </div>
          <label>
            Soil moisture
            <select
              value={soil.moisture}
              onChange={(e) => onSoilChange({ ...soil, moisture: e.target.value })}
            >
              <option>Low</option>
              <option>Adequate</option>
              <option>High</option>
            </select>
          </label>
          <label>
            Current / planned crop
            <input
              value={soil.crop}
              onChange={(e) => onSoilChange({ ...soil, crop: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="btn primary full"
            onClick={onAnalyze}
            disabled={analyzing}
          >
            {analyzing ? 'Analyzing...' : t.analyze}
            <ArrowRight size={15} />
          </button>
        </section>
        <section className="panel result-panel">
          <div className="panelhead">
            <div>
              <span className="eyebrow">SOIL PROFILE</span>
              <h3>Your recorded values</h3>
            </div>
            {recordsCount > 0 && <span className="pill">{recordsCount} saved</span>}
          </div>
          <div className="ph-display">
            <strong>{soil.ph || '—'}</strong>
            <span>pH value</span>
            <div className="phbar">
              <i style={{ width: phWidth }} />
            </div>
            <small>
              General reference only; interpretation depends on crop and local conditions.
            </small>
          </div>
          {['nitrogen', 'phosphorus', 'potassium', 'moisture'].map((k) => (
            <div key={k} className="resultrow">
              <span>{k[0].toUpperCase() + k.slice(1)}</span>
              <b>{soil[k]}</b>
            </div>
          ))}
          {soilAnalysis && (
            <>
              <div className="notice">
                <CheckCircle2 /> {soilAnalysis.summary}
              </div>
              {soilAnalysis.recommendations?.length > 0 && (
                <ul className="rec-list">
                  {soilAnalysis.recommendations.map((rec) => (
                    <li key={rec}>{rec}</li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}

function CropsPage({ cropForm, onCropFormChange, cropPlan, loading, onExplore }) {
  const options = cropPlan?.recommendations || [
    { name: 'Rice', emoji: '🌾', suitability: '', note: 'Select Explore crop options to see planning notes' },
    { name: 'Millets', emoji: '🌿', suitability: '', note: 'Select Explore crop options to see planning notes' },
    { name: 'Pulses', emoji: '🫘', suitability: '', note: 'Select Explore crop options to see planning notes' },
  ];

  return (
    <>
      <PageHead
        eyebrow="CROP PLANNING"
        title="Find a thoughtful starting point."
        desc="Add your field context to generate and save general crop-planning considerations."
      />
      <div className="form-layout">
        <section className="panel form-panel">
          <h3>Field information</h3>
          <label>
            Location
            <input
              value={cropForm.location}
              onChange={(e) => onCropFormChange({ ...cropForm, location: e.target.value })}
            />
          </label>
          <label>
            Soil type
            <select
              value={cropForm.soil}
              onChange={(e) => onCropFormChange({ ...cropForm, soil: e.target.value })}
            >
              {soilTypes.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Growing season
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
            Water availability
            <select
              value={cropForm.water}
              onChange={(e) => onCropFormChange({ ...cropForm, water: e.target.value })}
            >
              {waterOptions.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn primary full"
            onClick={onExplore}
            disabled={loading}
          >
            {loading ? 'Saving plan...' : 'Explore crop options'} <ArrowRight size={15} />
          </button>
        </section>
        <section className="panel">
          <span className="eyebrow">GENERAL STARTING POINTS</span>
          <h3>Crop planning ideas</h3>
          {options.map((opt) => (
            <div key={opt.name} className="crop-option">
              <span className="crop-emoji">{opt.emoji}</span>
              <div>
                <b>
                  {opt.name}
                  {opt.suitability ? ` · ${opt.suitability}` : ''}
                </b>
                <small>{opt.note}</small>
              </div>
              <ChevronRight />
            </div>
          ))}
          <p className="disclaimer">
            These are not personalized agronomic recommendations. Validate crop suitability with
            local agricultural experts and official advisories.
          </p>
        </section>
      </div>
    </>
  );
}

function DiseasePage({
  t,
  fileRef,
  image,
  submitting,
  reports,
  latestReport,
  onUpload,
  onRemove,
  onSubmitReport,
  onDeleteReport,
}) {
  return (
    <>
      <PageHead
        eyebrow="CROP HEALTH SUPPORT"
        title="Take a closer look."
        desc="Upload a clear crop or leaf image to store a crop-health review record on the backend."
      />
      <div className="form-layout">
        <section className="panel upload-panel">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={onUpload}
          />
          <button type="button" className="upload-zone" onClick={() => fileRef.current?.click()}>
            {image ? (
              <img src={image} alt="Uploaded crop preview" />
            ) : (
              <>
                <span className="upload-icon">
                  <ImageIcon />
                </span>
                <h3>Upload a crop image</h3>
                <p>Choose a clear JPG, PNG or WEBP image (max 5 MB).</p>
                <span className="btn secondary">{t.upload}</span>
              </>
            )}
            <small>Preview runs locally; submitting validates and stores the file via API.</small>
          </button>
          {image && (
            <div className="upload-actions">
              <button type="button" className="btn secondary" onClick={onRemove}>
                <Trash2 size={15} /> Remove image
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={onSubmitReport}
                disabled={submitting}
              >
                {submitting ? 'Uploading...' : 'Submit report'} <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>
        <section className="panel">
          <span className="eyebrow">ANALYSIS WORKFLOW</span>
          <h3>What happens next?</h3>
          <div className="step">
            <b>01</b>
            <span>
              <strong>Upload & validate</strong>
              <small>Backend checks file type, magic bytes, and size limit.</small>
            </span>
          </div>
          <div className="step">
            <b>02</b>
            <span>
              <strong>AI review integration</strong>
              <small>Connect a crop-health vision model to diagnose possible issues.</small>
            </span>
          </div>
          <div className="step">
            <b>03</b>
            <span>
              <strong>Guidance</strong>
              <small>Review logged reports and confirm with an agricultural expert.</small>
            </span>
          </div>
          {latestReport && (
            <>
              <div className="notice">
                <CheckCircle2 />
                <div>
                  <strong>{latestReport.status.replaceAll('_', ' ')}</strong>
                  <div>{latestReport.summary}</div>
                </div>
              </div>
              {latestReport.notes?.length > 0 && (
                <ul className="report-notes">
                  {latestReport.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              )}
            </>
          )}
          {reports.length > 0 && (
            <div className="report-list">
              {reports.slice(0, 4).map((r) => (
                <div key={r.id} className="report-item">
                  <div>
                    <b>{r.original_filename}</b>
                    <small>
                      {r.status.replaceAll('_', ' ')} · {Math.max(1, Math.round(r.size_bytes / 1024))} KB
                    </small>
                  </div>
                  <button
                    type="button"
                    className="iconbtn"
                    aria-label={`Delete report ${r.original_filename}`}
                    onClick={() => onDeleteReport(r.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function MarketPage({ t, filter, onFilterChange, products, enquiries, onEnquiry, onOpenProductModal }) {
  return (
    <>
      <PageHead
        eyebrow="AGRICULTURE NETWORK"
        title="Marketplace"
        desc="Discover agricultural products and services backed by SQLite listings and saved enquiries."
        action={
          <button type="button" className="btn primary" onClick={onOpenProductModal}>
            <Plus size={16} /> List a product
          </button>
        }
      />
      <div className="filterbar">
        <div className="filters">
          <Filter size={16} />
          {marketCategories.map((x) => (
            <button
              key={x}
              type="button"
              className={filter === x ? 'selected' : ''}
              onClick={() => onFilterChange(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <span>{products.length} listings</span>
      </div>
      <div className="product-grid">
        {products.map((p, i) => (
          <article key={p.id ?? p.name} className="product-card">
            <div className={`product-art art${i % 4}`}>
              <span>{p.icon}</span>
              <small>{p.tag}</small>
            </div>
            <div className="product-info">
              <small>{p.cat}</small>
              <h3>{p.name}</h3>
              <p>Seller: {p.seller}</p>
              <div>
                <strong>{p.price}</strong>
                <button
                  type="button"
                  className="btn small secondary"
                  onClick={() => onEnquiry(p)}
                >
                  {t.contact}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {enquiries.length > 0 && (
        <div className="notice">
          <CheckCircle2 /> {enquiries.length} enquiry/enquiries saved.
        </div>
      )}
    </>
  );
}

function LearnPage({ articles, onOpenArticle }) {
  const featured = articles.find((a) => a.featured) || articles[0];

  return (
    <>
      <PageHead
        eyebrow="AGRICULTURAL KNOWLEDGE"
        title="Learn, grow, share."
        desc="Practical learning resources for farms and agriculture businesses."
      />
      {featured && (
        <div className="learn-feature">
          <div>
            <span className="pill pale">FEATURED GUIDE</span>
            <h2>
              Healthy soil is the
              <br />
              <i>foundation of every harvest.</i>
            </h2>
            <p>{featured.summary}</p>
            <button type="button" className="btn light" onClick={() => onOpenArticle(featured)}>
              Read the guide <ArrowRight size={15} />
            </button>
          </div>
          <span className="learn-plant">{featured.emoji}</span>
        </div>
      )}
      <div className="sectionline">
        <h2>Explore resources</h2>
        <span>LEARNING LIBRARY</span>
      </div>
      <div className="learn-grid">
        {articles.map((a) => (
          <article key={a.id ?? a.title} className="learn-card">
            <div>{a.emoji}</div>
            <small>
              {a.cat} · {a.time}
            </small>
            <h3>{a.title}</h3>
            <button type="button" className="linkbtn" onClick={() => onOpenArticle(a)}>
              Read article <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function RolePage({
  kind,
  summary,
  logged,
  onOpenModal,
  onChangePage,
  onToggleTask,
  onAddTask,
}) {
  const isFarmer = kind === 'farmer';
  const [taskTitle, setTaskTitle] = useState('');
  const tasks = summary?.tasks || [];

  const shortcuts = isFarmer
    ? [
        { label: 'Review crop guidance', page: 'crops' },
        { label: 'Record soil values', page: 'soil' },
        { label: 'Check weather', page: 'weather' },
      ]
    : [
        { label: 'Manage marketplace listings', page: 'market' },
        { label: 'View farmer enquiries', page: 'market' },
        { label: 'Update business details', page: 'market' },
      ];

  const submitTask = (e) => {
    e.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) return;
    onAddTask(kind, trimmed);
    setTaskTitle('');
  };

  return (
    <>
      <PageHead
        eyebrow={isFarmer ? 'FARM MANAGEMENT' : 'AGRI BUSINESS'}
        title={isFarmer ? 'Your farm, organized.' : 'Your business, connected.'}
        desc={
          isFarmer
            ? 'Keep farm details, soil records, and crop activities together.'
            : 'Manage your business presence, tasks, and farmer enquiries.'
        }
        action={
          <button type="button" className="btn primary" onClick={onOpenModal}>
            Set up profile <ArrowRight size={15} />
          </button>
        }
      />
      <div className="statsgrid">
        <Stat
          icon={Sprout}
          label={isFarmer ? 'Soil records' : 'Product listings'}
          value={String(summary?.primary_count ?? 0).padStart(2, '0')}
          sub="Saved in DB"
        />
        <Stat
          icon={CalendarDays}
          label="Upcoming tasks"
          value={String(summary?.upcoming_tasks ?? 0).padStart(2, '0')}
          sub="Open items"
        />
        <Stat
          icon={MessageCircle}
          label="Enquiries"
          value={String(summary?.enquiries_count ?? 0)}
          sub="Total saved"
        />
        <Stat
          icon={ShieldCheck}
          label="Profile status"
          value={summary?.profile_status || (logged ? 'Active' : 'Guest')}
          sub="Demo auth"
        />
      </div>
      <div className="twocol">
        <section className="panel">
          <h3>{isFarmer ? 'Farm tasks' : 'Business tasks'}</h3>
          {tasks.length === 0 ? (
            <div className="empty-state">
              <Sprout />
              <b>No tasks yet</b>
              <p>Add a task below to start tracking your workspace.</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className={`task-row ${task.completed ? 'done' : ''}`}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={(e) => onToggleTask(task.id, e.target.checked, kind)}
                  />
                  <span>{task.title}</span>
                </label>
                <small>{task.due_label}</small>
              </div>
            ))
          )}
          <form className="task-form" onSubmit={submitTask}>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder={isFarmer ? 'Add a farm task...' : 'Add a business task...'}
            />
            <button type="submit" className="btn secondary small">
              <Plus size={14} /> Add
            </button>
          </form>
        </section>
        <section className="panel">
          <h3>Useful shortcuts</h3>
          {shortcuts.map((s) => (
            <button
              key={s.label}
              type="button"
              className="shortcut"
              onClick={() => onChangePage(s.page)}
            >
              {s.label}
              <ArrowRight size={15} />
            </button>
          ))}
        </section>
      </div>
    </>
  );
}

function AdminPage({ overview, backendOnline, onNotify }) {
  const modules =
    overview?.modules ||
    fallbackAdminModules.map((name) => ({ name, count: 0, status: 'Offline' }));

  return (
    <>
      <PageHead
        eyebrow="PLATFORM MANAGEMENT"
        title="Admin workspace"
        desc="Live record counts from the FastAPI + SQLite backend. Add authentication before production deployment."
      />
      <div className="statsgrid">
        <Stat
          icon={Users}
          label="Registered profiles"
          value={backendOnline ? String(overview?.users_count ?? 0) : '—'}
          sub={backendOnline ? 'SQLite count' : 'Backend offline'}
        />
        <Stat
          icon={Store}
          label="Marketplace listings"
          value={String(overview?.products_count ?? fallbackProducts.length).padStart(2, '0')}
          sub={backendOnline ? 'SQLite count' : 'Fallback data'}
        />
        <Stat
          icon={BookOpen}
          label="Learning resources"
          value={String(overview?.articles_count ?? fallbackArticles.length).padStart(2, '0')}
          sub={backendOnline ? 'SQLite count' : 'Fallback data'}
        />
        <Stat
          icon={ShieldCheck}
          label="Platform status"
          value={backendOnline ? overview?.platform_status || 'API Online' : 'Offline'}
          sub={backendOnline ? 'FastAPI connected' : 'Local fallback'}
        />
      </div>
      <section className="panel">
        <h3>Management modules</h3>
        <div className="admin-grid">
          {modules.map((m) => (
            <button
              key={m.name}
              type="button"
              onClick={() => onNotify(`${m.name}: ${m.count} record(s) · ${m.status}`)}
            >
              <ShieldCheck />
              <div className="admin-label">
                <b>{m.name}</b>
                <small>
                  {m.count} records · {m.status}
                </small>
              </div>
              <ArrowUpRight />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState('');
<<<<<<< HEAD
  const [toast, setToast] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [locSearch, setLocSearch] = useState('');
  const [locResults, setLocResults] = useState([]);
  const [searchingLoc, setSearchingLoc] = useState(false);
  const [profileModal, setProfileModal] = useState(false);
  const [activeArticle, setActiveArticle] = useState(null);

  // Auth & Profile
  const [authChecking, setAuthChecking] = useState(true);
  const [logged, setLogged] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'Farmer',
    state: 'Tamil Nadu',
    district: 'Coimbatore',
    land_size: '',
    language: 'en',
    business_name: '',
    business_desc: '',
  });

  // Live location, weather, soil, crops
  const [place, setPlace] = useState({
    lat: DEFAULT_COORDS.lat,
    lon: DEFAULT_COORDS.lon,
    city: 'Coimbatore',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    display_name: 'Coimbatore, Tamil Nadu',
    source: 'Default',
  });
  const [weather, setWeather] = useState(null);
  const [liveSoil, setLiveSoil] = useState(null);
  const [soil, setSoil] = useState({
    soil_type: 'Red soil',
    ph: '6.8',
    nitrogen: 'Low',
    phosphorus: 'Medium',
    potassium: 'High',
    organic_carbon: '0.5',
    moisture: 'Adequate',
    crop: 'Rice (Paddy)',
  });
  const [soilAnalysis, setSoilAnalysis] = useState(null);
  const [soilReports, setSoilReports] = useState([]);
=======
  const [role, setRole] = useState('Farmer');
  const [userName, setUserName] = useState('');
  const [logged, setLogged] = useState(false);
  const [modal, setModal] = useState(false);
  const [productModal, setProductModal] = useState(false);
  const [activeArticle, setActiveArticle] = useState(null);
  const [toast, setToast] = useState('');
  const [backendOnline, setBackendOnline] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);
  const [lastAiProvider, setLastAiProvider] = useState('');
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [weatherQuery, setWeatherQuery] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [userLocation, setUserLocation] = useState(translations.en.location);

  const [messages, setMessages] = useState(fallbackMessages);
  const [chat, setChat] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const [weather, setWeather] = useState(fallbackWeather);

  const [soil, setSoil] = useState({
    ph: '6.5',
    nitrogen: 'Medium',
    phosphorus: 'Medium',
    potassium: 'Medium',
    moisture: 'Adequate',
    crop: 'Rice',
  });
  const [soilAnalysis, setSoilAnalysis] = useState(null);
  const [soilRecordsCount, setSoilRecordsCount] = useState(0);
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
  const [analyzingSoil, setAnalyzingSoil] = useState(false);

  const [cropForm, setCropForm] = useState({
    state: 'Tamil Nadu',
    soil_type: 'Red soil',
    ph: '6.8',
    temp_c: '29',
    season: 'Rabi',
    water: 'Moderate',
  });
<<<<<<< HEAD
  const [cropsData, setCropsData] = useState(null);
  const [loadingCrops, setLoadingCrops] = useState(false);
  const [loadingLive, setLoadingLive] = useState(false);
=======
  const [cropPlan, setCropPlan] = useState(null);
  const [savingCropPlan, setSavingCropPlan] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [image, setImage] = useState(null);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [diseaseReports, setDiseaseReports] = useState([]);
  const [latestReport, setLatestReport] = useState(null);

  const [filter, setFilter] = useState('All');
  const [products, setProducts] = useState(fallbackProducts);
  const [enquiries, setEnquiries] = useState([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    cat: 'Soil care',
    price: '',
    seller: '',
    tag: 'New',
    icon: '🌿',
    description: '',
  });

  const [articles, setArticles] = useState(fallbackArticles);
  const [farmerSummary, setFarmerSummary] = useState(null);
  const [businessSummary, setBusinessSummary] = useState(null);
  const [adminOverview, setAdminOverview] = useState(null);
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587

  // Market Prices & Schemes
  const [marketData, setMarketData] = useState(null);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [priceSearchSeed, setPriceSearchSeed] = useState('');
  const [schemesData, setSchemesData] = useState(null);

  // Disease scan
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState({ name: 'leaf.jpg', base64: '' });
  const [selectedCrop, setSelectedCrop] = useState('Rice (Paddy)');
  const [analyzingDisease, setAnalyzingDisease] = useState(false);
  const [diseaseResult, setDiseaseResult] = useState(null);
  const [diseaseScans, setDiseaseScans] = useState([]);

  // AI Chat
  const [messages, setMessages] = useState([]);
  const [chat, setChat] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatCapabilities, setChatCapabilities] = useState(null);

  // Persistent Workspace
  const [listings, setListings] = useState([]);
  const [marketFilter, setMarketFilter] = useState('All');
  const [enquiries, setEnquiries] = useState([]);
  const [articles, setArticles] = useState([]);
  const [farms, setFarms] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [cropPlans, setCropPlans] = useState([]);

  const t = translations[lang] || translations.en;
  const fileRef = useRef(null);
  const searchRef = useRef(null);
  const toastTimerRef = useRef(null);
<<<<<<< HEAD
=======
  const imageUrlRef = useRef(null);
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587

  const notify = useCallback((msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
<<<<<<< HEAD
    }, 3000);
  }, []);

  const changePage = useCallback((p) => {
    setPage(p);
    setMobile(false);
    setSearchOpen(false);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Load live data for any (lat, lon) coordinates
  const loadLiveForCoords = useCallback(
    async (lat, lon, overridePlace = null, silent = false) => {
      setLoadingLive(true);
      try {
        const snap = await api.liveSnapshot(lat, lon);
        const resolvedPlace = overridePlace ? { ...snap.place, ...overridePlace } : snap.place;
        setPlace(resolvedPlace);
        setWeather(snap.weather);
        setLiveSoil(snap.soil);
        setCropsData(snap.crops);

        if (snap.soil) {
          setSoil((prev) => ({
            ...prev,
            soil_type: snap.soil.soil_type || prev.soil_type,
            ph: String(snap.soil.ph ?? prev.ph),
            nitrogen: snap.soil.nitrogen || prev.nitrogen,
            phosphorus: snap.soil.phosphorus || prev.phosphorus,
            potassium: snap.soil.potassium || prev.potassium,
            organic_carbon: String(snap.soil.organic_carbon_pct ?? prev.organic_carbon),
            moisture: snap.soil.moisture || prev.moisture,
          }));
          setCropForm({
            state: resolvedPlace.state || 'Tamil Nadu',
            soil_type: snap.soil.soil_type || 'Red soil',
            ph: String(snap.soil.ph ?? 6.8),
            temp_c: String(Math.round(snap.weather?.current?.temp ?? 29)),
            season: snap.season || 'Kharif',
            water: snap.weather?.rain_mm_3d >= 20 ? 'Good' : 'Moderate',
          });
        }

        const [mp, sc] = await Promise.all([
          api.getMarketPrices(resolvedPlace.state || 'Tamil Nadu', resolvedPlace.district || ''),
          api.getSchemes(resolvedPlace.state || 'Tamil Nadu'),
        ]);
        setMarketData(mp);
        setSchemesData(sc);
        if (!silent) notify(`${resolvedPlace.display_name}`);
      } catch (err) {
        notify(`Live sync issue: ${err.message}`);
      } finally {
        setLoadingLive(false);
      }
    },
    [notify],
  );

  // Trigger Browser GPS Geolocation
  const detectGps = useCallback(
    (silent = false) => {
      if (!navigator.geolocation) {
        loadLiveForCoords(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, null, true);
        return;
      }
      setLoadingLive(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          loadLiveForCoords(pos.coords.latitude, pos.coords.longitude, null, silent);
        },
        () => {
          if (!silent) notify('Location permission denied — using Coimbatore default.');
          loadLiveForCoords(DEFAULT_COORDS.lat, DEFAULT_COORDS.lon, null, true);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
      );
    },
    [loadLiveForCoords, notify],
  );

  const loadWorkspaceData = useCallback(async () => {
    try {
      const [listRes, enqRes, artRes, farmRes, taskRes, planRes, soilRes, scanRes, chatRes] =
        await Promise.all([
          api.getListings('All', ''),
          api.getEnquiries(),
          api.getArticles('All', ''),
          api.getFarms(),
          api.getTasks(),
          api.getCropPlans(),
          api.getSoilReports(),
          api.getDiseaseScans(),
          api.getChatHistory('default'),
        ]);
      setListings(listRes.listings || []);
      setEnquiries(enqRes.enquiries || []);
      setArticles(artRes.articles || []);
      setFarms(farmRes.farms || []);
      setTasks(taskRes.tasks || []);
      setCropPlans(planRes.plans || []);
      setSoilReports(soilRes.reports || []);
      setDiseaseScans(scanRes.scans || []);
      setMessages(chatRes.messages || []);
      setChatCapabilities(chatRes.capabilities || null);
    } catch (err) {
      notify(`Backend not reachable: ${err.message}`);
    }
  }, [notify]);

  // Verify auth token on startup
  useEffect(() => {
    let active = true;
    (async () => {
      const token = getAuthToken();
      if (token) {
        try {
          const res = await api.me();
          if (active && res.user) {
            setProfile(res.user);
            setLogged(true);
            if (res.user.language && translations[res.user.language]) {
              setLang(res.user.language);
            }
            loadWorkspaceData();
            detectGps(true);
          }
        } catch {
          setAuthToken('');
        }
      }
      if (active) setAuthChecking(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAuthSubmit = async (mode, form) => {
    const res =
      mode === 'signup'
        ? await api.signup(form)
        : await api.login({ identifier: form.identifier, password: form.password });
    setAuthToken(res.token);
    setProfile(res.user);
    setLogged(true);
    if (res.user.language && translations[res.user.language]) {
      setLang(res.user.language);
    }
    loadWorkspaceData();
    detectGps(true);
    notify(`Welcome, ${res.user.name}!`);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setAuthToken('');
    setLogged(false);
    setProfileModal(false);
    setPage('home');
  };

  // Keyboard shortcut Cmd/Ctrl+K
=======
    }, 2800);
  }, []);

  const refreshAdmin = useCallback(async () => {
    try {
      const data = await api.getAdminOverview();
      setAdminOverview(data);
    } catch {
      // keep existing state when offline
    }
  }, []);

  const refreshWorkspace = useCallback(async (kind) => {
    try {
      const data = await api.getWorkspaceSummary(kind);
      if (kind === 'farmer') setFarmerSummary(data);
      else setBusinessSummary(data);
    } catch {
      // keep existing state when offline
    }
  }, []);

  const loadWeather = useCallback(async ({ location, lat, lon, silent = false } = {}) => {
    setWeatherLoading(true);
    try {
      const data = await api.getWeather({ location, lat, lon });
      setWeather(data);
      setBackendOnline(true);
      if (data.location) {
        setUserLocation(data.location);
        setCropForm((prev) => ({ ...prev, location: data.location }));
      }
      if (!silent) {
        notify(
          data.source === 'open-meteo-live'
            ? `Live weather updated for ${data.location}.`
            : 'Weather loaded from offline fallback.',
        );
      }
      return data;
    } catch (err) {
      if (!silent) notify(err.message || 'Could not load weather.');
      return null;
    } finally {
      setWeatherLoading(false);
    }
  }, [notify]);

  const requestGpsLocation = useCallback(
    (silent = false) => {
      if (!navigator.geolocation) {
        if (!silent) notify('Geolocation is not supported in this browser.');
        return;
      }
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const nextCoords = {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          };
          setCoords(nextCoords);
          await loadWeather({ lat: nextCoords.lat, lon: nextCoords.lon, silent });
          setLocating(false);
        },
        () => {
          setLocating(false);
          if (!silent) {
            notify('Location permission denied — search a city name instead.');
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
      );
    },
    [loadWeather, notify],
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        await api.health();
        if (!active) return;
        setBackendOnline(true);

        const [
          statusRes,
          profileRes,
          messagesRes,
          weatherRes,
          soilRes,
          cropRes,
          reportRes,
          productRes,
          enquiryRes,
          articleRes,
          farmerRes,
          businessRes,
          adminRes,
        ] = await Promise.allSettled([
          api.getSystemStatus(),
          api.getProfile(),
          api.getMessages(),
          api.getWeather({ location: translations.en.location }),
          api.getSoilRecords(),
          api.getCropPlans(),
          api.getDiseaseReports(),
          api.getProducts('All', ''),
          api.getEnquiries(),
          api.getArticles(),
          api.getWorkspaceSummary('farmer'),
          api.getWorkspaceSummary('business'),
          api.getAdminOverview(),
        ]);

        if (!active) return;

        if (statusRes.status === 'fulfilled') setSystemStatus(statusRes.value);
        if (profileRes.status === 'fulfilled' && profileRes.value) {
          setUserName(profileRes.value.name);
          setRole(profileRes.value.role);
          if (profileRes.value.location) {
            setUserLocation(profileRes.value.location);
            setCropForm((prev) => ({ ...prev, location: profileRes.value.location }));
          }
          setLogged(true);
        }
        if (messagesRes.status === 'fulfilled' && messagesRes.value.length > 0) {
          setMessages(messagesRes.value);
        }
        if (weatherRes.status === 'fulfilled') {
          setWeather(weatherRes.value);
          if (weatherRes.value.location) setUserLocation(weatherRes.value.location);
        }
        if (soilRes.status === 'fulfilled') {
          setSoilRecordsCount(soilRes.value.length);
          if (soilRes.value[0]) setSoilAnalysis(soilRes.value[0]);
        }
        if (cropRes.status === 'fulfilled' && cropRes.value[0]) {
          setCropPlan(cropRes.value[0]);
        }
        if (reportRes.status === 'fulfilled') {
          setDiseaseReports(reportRes.value);
        }
        if (productRes.status === 'fulfilled') setProducts(productRes.value);
        if (enquiryRes.status === 'fulfilled') setEnquiries(enquiryRes.value);
        if (articleRes.status === 'fulfilled' && articleRes.value.length > 0) {
          setArticles(articleRes.value);
        }
        if (farmerRes.status === 'fulfilled') setFarmerSummary(farmerRes.value);
        if (businessRes.status === 'fulfilled') setBusinessSummary(businessRes.value);
        if (adminRes.status === 'fulfilled') setAdminOverview(adminRes.value);

        // Silently attempt browser GPS to switch weather & AI context to real location
        requestGpsLocation(true);
      } catch {
        if (active) setBackendOnline(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [requestGpsLocation]);

  // Auto-refresh live weather every 5 minutes
  useEffect(() => {
    if (!backendOnline) return undefined;
    const id = setInterval(() => {
      if (coords) {
        loadWeather({ lat: coords.lat, lon: coords.lon, silent: true });
      } else {
        loadWeather({ location: userLocation, silent: true });
      }
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [backendOnline, coords, userLocation, loadWeather]);

>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

<<<<<<< HEAD
  const handlePlaceSearch = async (val) => {
    setLocSearch(val);
    if (val.trim().length < 2) {
      setLocResults([]);
      return;
    }
    setSearchingLoc(true);
    try {
      const res = await api.searchPlaces(val.trim());
      setLocResults(res.results || []);
    } catch {
      setLocResults([]);
    } finally {
      setSearchingLoc(false);
    }
  };

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits = [];
    navItems.forEach((n) => {
      const label = t[n.key] || n.key;
      if (label.toLowerCase().includes(q) || n.key.includes(q)) {
        hits.push({ type: 'Page', label, action: () => changePage(n.key) });
      }
    });
    (schemesData?.schemes || []).forEach((s) => {
      if (s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)) {
        hits.push({ type: 'Scheme', label: s.name, action: () => changePage('schemes') });
      }
    });
    (schemesData?.loans || []).forEach((l) => {
      if (l.name.toLowerCase().includes(q)) {
        hits.push({ type: 'Loan', label: l.name, action: () => changePage('schemes') });
      }
    });
    (marketData?.commodities || []).forEach((c) => {
      if (c.name.toLowerCase().includes(q)) {
        hits.push({
          type: 'Market',
          label: `${c.name} — ₹${c.local_inr_qtl}/qtl`,
          action: () => {
            setPriceSearchSeed(c.key);
            changePage('prices');
          },
        });
      }
    });
    articles.forEach((a) => {
      if (a.title.toLowerCase().includes(q)) {
        hits.push({
          type: 'Guide',
          label: a.title,
          action: () => {
            setActiveArticle(a);
            setSearchOpen(false);
          },
        });
      }
    });
    return hits.slice(0, 10);
  }, [query, t, schemesData, marketData, articles, changePage]);

  const notifications = useMemo(() => {
    const list = [];
    (weather?.advisories || []).forEach((a) => {
      list.push({ kind: a.level === 'warn' ? 'Alert' : 'Weather', text: `${a.type}: ${a.text}` });
    });
    tasks
      .filter((x) => x.status !== 'Done')
      .slice(0, 3)
      .forEach((tk) => {
        list.push({ kind: 'Task', text: `${tk.title}${tk.due_date ? ` (${tk.due_date})` : ''}` });
      });
    const newEnq = enquiries.filter((e) => e.status === 'New').length;
    if (newEnq > 0) {
      list.push({ kind: 'Enquiry', text: `${newEnq} new enquiries` });
    }
    return list;
  }, [weather, tasks, enquiries]);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter(
      (l) =>
        (marketFilter === 'All' || l.cat === marketFilter) &&
        (!q || `${l.name} ${l.seller} ${l.description} ${l.location}`.toLowerCase().includes(q)),
    );
  }, [listings, marketFilter, query]);

  const handleSendChat = async (customText = null) => {
    const text = (customText ?? chat).trim();
    if (!text) return;
    if (customText === null) setChat('');
    const tempId = Date.now();
    setMessages((prev) => [...prev, { id: tempId, role: 'user', content: text }]);
    setSendingChat(true);
    try {
      const res = await api.sendChat({
        message: text,
        session_id: 'default',
        lang,
        context: {
          location: place.display_name,
          state: place.state,
          lat: place.lat,
          lon: place.lon,
          season: cropsData?.season,
          weather: weather?.current || {},
          soil: {
            soil_type: soil.soil_type,
            ph: soil.ph,
            nitrogen: soil.nitrogen,
            phosphorus: soil.phosphorus,
            potassium: soil.potassium,
            moisture: soil.moisture,
          },
        },
      });
      setMessages((prev) => [...prev, res]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'bot', content: `Error: ${err.message}`, engine: 'System' },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  const handleClearChat = async () => {
    try {
      await api.clearChat('default');
      const res = await api.getChatHistory('default');
      setMessages(res.messages || []);
      notify('Chat cleared.');
    } catch (err) {
      notify(err.message);
=======
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    };
  }, []);

  const changePage = (p) => {
    setPage(p);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (backendOnline) {
      if (p === 'admin') refreshAdmin();
      if (p === 'farmer' || p === 'business') refreshWorkspace(p);
    }
  };

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          (filter === 'All' || p.cat === filter) &&
          (p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.seller.toLowerCase().includes(query.toLowerCase())),
      ),
    [products, filter, query],
  );

  const sendChat = async () => {
    const trimmed = chat.trim();
    if (!trimmed || sendingChat) return;
    setSendingChat(true);
    try {
      const exchange = await api.sendMessage({
        text: trimmed,
        lang,
        location: userLocation,
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
      });
      setMessages((m) => [...m, exchange.user_message, exchange.bot_message]);
      setLastAiProvider(exchange.ai_provider || '');
      setChat('');
      setBackendOnline(true);
    } catch (err) {
      notify(err.message || 'Backend unavailable — message added locally.');
      const ts = Date.now();
      setMessages((m) => [
        ...m,
        { id: ts, sender: 'user', text: trimmed },
        {
          id: ts + 1,
          sender: 'bot',
          text: 'Could not reach the backend API. Start FastAPI on port 8000 for persistent responses.',
        },
      ]);
      setChat('');
    } finally {
      setSendingChat(false);
    }
  };

  const clearChat = async () => {
    try {
      const reset = await api.clearMessages(lang);
      setMessages(reset);
      notify('Conversation cleared.');
    } catch {
      setMessages(fallbackMessages);
      notify('Conversation reset locally.');
    }
  };

  const refreshWeather = async () => {
    if (coords) {
      await loadWeather({ lat: coords.lat, lon: coords.lon });
    } else {
      await loadWeather({ location: userLocation });
    }
  };

  const searchWeather = async () => {
    const q = weatherQuery.trim();
    if (!q) {
      notify('Enter a city or town name.');
      return;
    }
    setCoords(null);
    await loadWeather({ location: q });
  };

  const analyzeSoil = async () => {
    const phVal = Number.parseFloat(soil.ph);
    if (!Number.isFinite(phVal) || phVal < 0 || phVal > 14) {
      notify('Enter a valid soil pH between 0 and 14.');
      return;
    }
    setAnalyzingSoil(true);
    try {
      const result = await api.analyzeSoil({
        ...soil,
        ph: phVal,
        location: userLocation,
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
      });
      setSoilAnalysis(result);
      setSoilRecordsCount((c) => c + 1);
      setBackendOnline(true);
      notify('Soil profile analyzed with live weather context.');
      refreshWorkspace('farmer');
    } catch (err) {
      notify(err.message || 'Could not save soil analysis.');
    } finally {
      setAnalyzingSoil(false);
    }
  };

  const exploreCrops = async () => {
    setSavingCropPlan(true);
    try {
      const plan = await api.recommendCrops({
        ...cropForm,
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
      });
      setCropPlan(plan);
      setBackendOnline(true);
      notify(`Crop plan saved (${plan.provider}).`);
    } catch (err) {
      notify(err.message || 'Could not save crop plan.');
    } finally {
      setSavingCropPlan(false);
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
    }
  };

  const handleAnalyzeSoil = async () => {
    setAnalyzingSoil(true);
    try {
      const res = await api.analyzeSoil({
        location: place.display_name,
        lat: place.lat,
        lon: place.lon,
        soil_type: soil.soil_type,
        ph: Number(soil.ph) || 6.8,
        nitrogen: soil.nitrogen,
        phosphorus: soil.phosphorus,
        potassium: soil.potassium,
        organic_carbon: soil.organic_carbon ? Number(soil.organic_carbon) : null,
        clay_pct: liveSoil?.clay_pct ?? null,
        sand_pct: liveSoil?.sand_pct ?? null,
        silt_pct: liveSoil?.silt_pct ?? null,
        moisture: soil.moisture,
        crop: soil.crop,
        source: liveSoil?.source || 'User entered',
        save: true,
      });
      setSoilAnalysis(res.analysis);
      const repRes = await api.getSoilReports();
      setSoilReports(repRes.reports || []);
      notify('Soil analyzed & saved!');
    } catch (err) {
      notify(err.message);
    } finally {
      setAnalyzingSoil(false);
    }
  };

  const handleRecommendCrops = async () => {
    setLoadingCrops(true);
    try {
      const res = await api.recommendCrops({
        state: cropForm.state || place.state,
        soil_type: cropForm.soil_type,
        ph: Number(cropForm.ph) || 6.8,
        temp_c: Number(cropForm.temp_c) || 29,
        season: cropForm.season,
        water: cropForm.water,
        limit: 10,
      });
      setCropsData(res);
    } catch (err) {
      notify(err.message);
    } finally {
      setLoadingCrops(false);
    }
  };

  const handleSaveCropPlan = async (crop) => {
    try {
      await api.saveCropPlan({
        location: place.display_name,
        soil_type: cropForm.soil_type,
        season: cropForm.season,
        water: cropForm.water,
        crop_name: crop.name,
        match_score: crop.match_score,
        expected_yield: crop.yield_per_acre,
        profit_est: crop.profit_est,
      });
      const res = await api.getCropPlans();
      setCropPlans(res.plans || []);
      notify(`${crop.name} saved!`);
    } catch (err) {
      notify(err.message);
    }
  };

  const handleUploadFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
<<<<<<< HEAD
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImage(dataUrl);
      setImageFile({ name: f.name, base64: dataUrl });
      setDiseaseResult(null);
    };
    reader.readAsDataURL(f);
=======
    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    const nextUrl = URL.createObjectURL(f);
    imageUrlRef.current = nextUrl;
    setSelectedFile(f);
    setImage(nextUrl);
    setLatestReport(null);
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
  };

  const handleAnalyzeDisease = async () => {
    if (!imageFile.base64) return;
    setAnalyzingDisease(true);
    try {
      const res = await api.analyzeDisease({
        image_base64: imageFile.base64,
        filename: imageFile.name,
        crop: selectedCrop,
        save: true,
      });
      setDiseaseResult(res.result);
      const scans = await api.getDiseaseScans();
      setDiseaseScans(scans.scans || []);
    } catch (err) {
      notify(err.message);
    } finally {
      setAnalyzingDisease(false);
    }
<<<<<<< HEAD
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) return;
    try {
      const res = await api.saveProfile({ ...profile, language: lang });
      setProfile(res.profile);
      setProfileModal(false);
      notify('Profile updated!');
    } catch (err) {
      notify(err.message);
=======
    if (fileRef.current) fileRef.current.value = '';
    setSelectedFile(null);
    setImage(null);
    setLatestReport(null);
  };

  const submitDiseaseReport = async () => {
    if (!selectedFile || submittingReport) return;
    setSubmittingReport(true);
    try {
      const dataUrl = await readFileAsDataUrl(selectedFile);
      const report = await api.createDiseaseReport({
        filename: selectedFile.name,
        content_type: selectedFile.type || 'image/jpeg',
        image_data: dataUrl,
        location: userLocation,
        lat: coords?.lat ?? null,
        lon: coords?.lon ?? null,
      });
      setLatestReport(report);
      setDiseaseReports((prev) => [report, ...prev]);
      setBackendOnline(true);
      notify('Crop health report uploaded and logged.');
    } catch (err) {
      notify(err.message || 'Failed to upload crop image.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const deleteDiseaseReport = async (id) => {
    try {
      await api.deleteDiseaseReport(id);
      setDiseaseReports((prev) => prev.filter((r) => r.id !== id));
      if (latestReport?.id === id) setLatestReport(null);
      notify('Report deleted.');
    } catch (err) {
      notify(err.message || 'Could not delete report.');
    }
  };

  const addEnquiry = async (product) => {
    try {
      const saved = await api.createEnquiry({
        product_id: product.id ?? null,
        product_name: product.name,
        buyer_name: userName || 'Guest',
        note: `Interested in ${product.name}`,
      });
      setEnquiries((v) => [saved, ...v]);
      setBackendOnline(true);
      notify(`Enquiry sent for ${product.name}.`);
    } catch (err) {
      notify(err.message || 'Could not save enquiry.');
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    const numericPrice = Number.parseInt(newProduct.price, 10);
    if (!newProduct.name.trim() || !newProduct.seller.trim() || !Number.isFinite(numericPrice)) {
      notify('Fill in product name, seller, and valid price.');
      return;
    }
    try {
      const created = await api.createProduct({
        name: newProduct.name.trim(),
        cat: newProduct.cat,
        price: numericPrice,
        seller: newProduct.seller.trim(),
        tag: newProduct.tag.trim() || 'New',
        icon: newProduct.icon.trim() || '🌿',
        description: newProduct.description.trim(),
      });
      setProducts((prev) => [created, ...prev]);
      setNewProduct({
        name: '',
        cat: 'Soil care',
        price: '',
        seller: '',
        tag: 'New',
        icon: '🌿',
        description: '',
      });
      setProductModal(false);
      setBackendOnline(true);
      notify('Marketplace listing created.');
      refreshWorkspace('business');
    } catch (err) {
      notify(err.message || 'Could not create listing.');
    }
  };

  const openArticle = async (article) => {
    if (article.id && backendOnline) {
      try {
        const detail = await api.getArticle(article.id);
        setActiveArticle(detail);
        return;
      } catch {
        // fallback below
      }
    }
    setActiveArticle({
      ...article,
      body:
        article.body ||
        article.summary ||
        'Start the FastAPI backend to read the full article.',
    });
  };

  const saveProfile = async () => {
    const cleanName = userName.trim() || 'Grower';
    try {
      const saved = await api.saveProfile({
        name: cleanName,
        role,
        location: userLocation || t.location,
      });
      setUserName(saved.name);
      setRole(saved.role);
      setUserLocation(saved.location);
      setLogged(true);
      setModal(false);
      setBackendOnline(true);
      notify('Profile saved to backend.');
      loadWeather({ location: saved.location, silent: true });
      refreshWorkspace('farmer');
      refreshWorkspace('business');
    } catch (err) {
      setUserName(cleanName);
      setLogged(true);
      setModal(false);
      notify(err.message || 'Saved locally (backend offline).');
    }
  };

  const toggleTask = async (taskId, completed, kind) => {
    try {
      await api.updateTask(taskId, completed);
      refreshWorkspace(kind);
    } catch (err) {
      notify(err.message || 'Could not update task.');
    }
  };

  const addTask = async (kind, title) => {
    try {
      await api.createTask({ title, role_scope: kind, due_label: 'This week' });
      refreshWorkspace(kind);
      notify('Task added.');
    } catch (err) {
      notify(err.message || 'Could not create task.');
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
    }
  };

  if (authChecking) {
    return (
      <div className="auth-loading">
        <Loader2 size={28} className="spin" />
      </div>
    );
  }

  if (!logged) {
    return (
      <AuthPage
        t={t}
        lang={lang}
        onLangChange={(next) => setLang(next)}
        onAuthSubmit={handleAuthSubmit}
      />
    );
  }

  const displayName = profile.name || 'Grower';
  const initials = getInitials(displayName);

  const renderPage = () => {
    switch (page) {
      case 'assistant':
        return (
          <AssistantPage
            t={t}
            messages={messages}
            chat={chat}
<<<<<<< HEAD
            sendingChat={sendingChat}
            chatCapabilities={chatCapabilities}
            place={place}
            weather={weather}
            soil={soil}
            lang={lang}
            onChatChange={setChat}
            onSend={handleSendChat}
            onClear={handleClearChat}
            onNotify={notify}
=======
            sending={sendingChat}
            backendOnline={backendOnline}
            systemStatus={systemStatus}
            activeLocation={weather.location || userLocation}
            lastAiProvider={lastAiProvider}
            onChatChange={setChat}
            onSend={sendChat}
            onClear={clearChat}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'weather':
        return (
          <WeatherPage
            t={t}
<<<<<<< HEAD
            place={place}
            weather={weather}
            loadingLive={loadingLive}
            onRefresh={() => loadLiveForCoords(place.lat, place.lon, place)}
            onUseGps={() => detectGps(false)}
=======
            weather={weather}
            weatherQuery={weatherQuery}
            onWeatherQueryChange={setWeatherQuery}
            onSearchWeather={searchWeather}
            onUseGps={() => requestGpsLocation(false)}
            onRefresh={refreshWeather}
            loading={weatherLoading}
            locating={locating}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'soil':
        return (
          <SoilPage
            t={t}
            lang={lang}
            place={place}
            soil={soil}
            liveSoil={liveSoil}
            soilAnalysis={soilAnalysis}
            soilReports={soilReports}
            analyzingSoil={analyzingSoil}
            onSoilChange={setSoil}
<<<<<<< HEAD
            onFetchLiveSoil={() => loadLiveForCoords(place.lat, place.lon, place)}
            onAnalyze={handleAnalyzeSoil}
            onDeleteReport={async (id) => {
              await api.deleteSoilReport(id);
              setSoilReports((r) => r.filter((x) => x.id !== id));
            }}
            onJumpToCrops={() => {
              setCropForm((prev) => ({
                ...prev,
                state: place.state,
                soil_type: soil.soil_type,
                ph: soil.ph,
              }));
              changePage('crops');
            }}
=======
            soilAnalysis={soilAnalysis}
            analyzing={analyzingSoil}
            recordsCount={soilRecordsCount}
            onAnalyze={analyzeSoil}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'crops':
        return (
          <CropsPage
            t={t}
            lang={lang}
            cropForm={cropForm}
            cropsData={cropsData}
            loadingCrops={loadingCrops}
            onCropFormChange={setCropForm}
<<<<<<< HEAD
            onRecommend={handleRecommendCrops}
            onSavePlan={handleSaveCropPlan}
            onCheckPrice={(commKey) => {
              setPriceSearchSeed(commKey || '');
              changePage('prices');
            }}
=======
            cropPlan={cropPlan}
            loading={savingCropPlan}
            onExplore={exploreCrops}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'disease':
        return (
          <DiseasePage
            t={t}
            fileRef={fileRef}
            image={image}
<<<<<<< HEAD
            selectedCrop={selectedCrop}
            onCropChange={setSelectedCrop}
            onUpload={handleUploadFile}
            onRemove={() => {
              setImage(null);
              setImageFile({ name: 'leaf.jpg', base64: '' });
              setDiseaseResult(null);
              if (fileRef.current) fileRef.current.value = '';
            }}
            analyzingDisease={analyzingDisease}
            diseaseResult={diseaseResult}
            diseaseScans={diseaseScans}
            onAnalyze={handleAnalyzeDisease}
            onDeleteScan={async (id) => {
              await api.deleteDiseaseScan(id);
              setDiseaseScans((s) => s.filter((x) => x.id !== id));
            }}
          />
        );
      case 'prices':
        return (
          <MarketPricesPage
            key={priceSearchSeed}
            t={t}
            place={place}
            marketData={marketData}
            loadingMarket={loadingMarket}
            initialSearch={priceSearchSeed}
            onRefresh={async () => {
              setLoadingMarket(true);
              try {
                const mp = await api.getMarketPrices(place.state, place.district);
                setMarketData(mp);
              } finally {
                setLoadingMarket(false);
              }
            }}
          />
        );
      case 'schemes':
        return (
          <SchemesPage
            t={t}
            place={place}
            schemesData={schemesData}
            onRefresh={async () => {
              const sc = await api.getSchemes(place.state);
              setSchemesData(sc);
            }}
=======
            submitting={submittingReport}
            reports={diseaseReports}
            latestReport={latestReport}
            onUpload={uploadFile}
            onRemove={removeImage}
            onSubmitReport={submitDiseaseReport}
            onDeleteReport={deleteDiseaseReport}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'market':
        return (
          <MarketplacePage
            t={t}
<<<<<<< HEAD
            listings={filteredListings}
            enquiries={enquiries}
            filter={marketFilter}
            place={place}
            onFilterChange={setMarketFilter}
            onCreateListing={async (payload) => {
              const res = await api.createListing(payload);
              setListings((prev) => [res.listing, ...prev]);
              notify('Listing published!');
            }}
            onDeleteListing={async (id) => {
              await api.deleteListing(id);
              setListings((prev) => prev.filter((x) => x.id !== id));
            }}
            onCreateEnquiry={async (payload) => {
              const res = await api.createEnquiry(payload);
              setEnquiries((prev) => [res.enquiry, ...prev]);
              notify('Enquiry sent!');
            }}
          />
        );
      case 'learn':
        return (
          <LearnPage
            t={t}
            articles={articles}
            onReadArticle={(a) => setActiveArticle(a)}
            onToggleBookmark={async (id) => {
              const res = await api.toggleBookmark(id);
              setArticles((prev) =>
                prev.map((a) => (a.id === id ? { ...a, bookmarked: res.bookmarked ? 1 : 0 } : a)),
              );
            }}
          />
        );
      case 'farmer':
        return (
          <FarmerSpacePage
            t={t}
            place={place}
            soil={soil}
            farms={farms}
            tasks={tasks}
            cropPlans={cropPlans}
            soilReports={soilReports}
            diseaseScans={diseaseScans}
            enquiries={enquiries}
            onCreateFarm={async (payload) => {
              const res = await api.createFarm(payload);
              setFarms((prev) => [res.farm, ...prev]);
            }}
            onDeleteFarm={async (id) => {
              await api.deleteFarm(id);
              setFarms((prev) => prev.filter((f) => f.id !== id));
            }}
            onCreateTask={async (payload) => {
              const res = await api.createTask(payload);
              setTasks((prev) => [res.task, ...prev]);
            }}
            onToggleTask={async (tk) => {
              const next = tk.status === 'Done' ? 'Pending' : 'Done';
              await api.updateTaskStatus(tk.id, next);
              setTasks((prev) => prev.map((x) => (x.id === tk.id ? { ...x, status: next } : x)));
            }}
            onDeleteTask={async (id) => {
              await api.deleteTask(id);
              setTasks((prev) => prev.filter((x) => x.id !== id));
            }}
            onDeletePlan={async (id) => {
              await api.deleteCropPlan(id);
              setCropPlans((prev) => prev.filter((x) => x.id !== id));
            }}
=======
            filter={filter}
            onFilterChange={setFilter}
            products={filteredProducts}
            enquiries={enquiries}
            onEnquiry={addEnquiry}
            onOpenProductModal={() => setProductModal(true)}
          />
        );
      case 'learn':
        return <LearnPage articles={articles} onOpenArticle={openArticle} />;
      case 'farmer':
        return (
          <RolePage
            kind="farmer"
            summary={farmerSummary}
            logged={logged}
            onOpenModal={() => setModal(true)}
            onChangePage={changePage}
            onToggleTask={toggleTask}
            onAddTask={addTask}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
      case 'business':
        return (
<<<<<<< HEAD
          <BusinessSpacePage
            t={t}
            listings={listings}
            enquiries={enquiries}
            onUpdateEnquiryStatus={async (id, status) => {
              await api.updateEnquiryStatus(id, status);
              setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
            }}
            onOpenMarket={() => changePage('market')}
            onOpenProfile={() => setProfileModal(true)}
          />
        );
=======
          <RolePage
            kind="business"
            summary={businessSummary}
            logged={logged}
            onOpenModal={() => setModal(true)}
            onChangePage={changePage}
            onToggleTask={toggleTask}
            onAddTask={addTask}
          />
        );
      case 'admin':
        return (
          <AdminPage
            overview={adminOverview}
            backendOnline={backendOnline}
            onNotify={notify}
          />
        );
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
      case 'home':
      default:
        return (
          <HomePage
            t={t}
<<<<<<< HEAD
            lang={lang}
            place={place}
            weather={weather}
            soil={soil}
            crops={cropsData}
            marketData={marketData}
            schemesData={schemesData}
            articles={articles}
            loadingLive={loadingLive}
            onUseGps={() => detectGps(false)}
            onChangePage={changePage}
            onReadArticle={(a) => setActiveArticle(a)}
=======
            weather={weather}
            articles={articles}
            systemStatus={systemStatus}
            onChangePage={changePage}
            onOpenArticle={openArticle}
            onUseGps={() => requestGpsLocation(false)}
            locating={locating}
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          />
        );
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <button
          type="button"
          className="hamb"
          aria-label="Toggle navigation menu"
          aria-expanded={mobile}
          onClick={() => setMobile((m) => !m)}
        >
          <Menu />
        </button>
        <button type="button" className="brand" onClick={() => changePage('home')}>
          <span className="brandmark">
            <Sprout />
          </span>
          <span>
            KARSHA<span className="dot">.</span>
            <small>{t.brandSub}</small>
          </span>
        </button>

        <div className="search-wrap">
          <div className="searchbox">
            <Search size={17} />
            <input
              ref={searchRef}
              value={query}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder={t.search}
            />
            <kbd>⌘ K</kbd>
          </div>
          {searchOpen && searchHits.length > 0 && (
            <div className="search-dropdown">
              {searchHits.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    h.action();
                    setSearchOpen(false);
                    setQuery('');
                  }}
                >
                  <span className="pill">{h.type}</span>
                  <b>{h.label}</b>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="loc-pill"
          onClick={() => setLocModalOpen(true)}
          title={t.setFarmLoc}
        >
          {loadingLive ? <Loader2 size={14} className="spin" /> : <MapPin size={14} />}
          <span>{place?.city || t.location}</span>
        </button>

        <div className="headright">
          <div className="langbox">
            <Globe2 size={16} />
            <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en">EN</option>
              <option value="ta">தமிழ்</option>
              <option value="hi">हिन्दी</option>
            </select>
          </div>
          <div className="notif-wrap">
            <button
              type="button"
              className="iconbtn"
              aria-label="Notifications"
              onClick={() => setNotifOpen((o) => !o)}
            >
              <Bell size={18} />
              {notifications.length > 0 && <i />}
            </button>
            {notifOpen && (
              <div className="notif-dropdown">
                <h4>Live Alerts & Tasks ({notifications.length})</h4>
                {notifications.length === 0 ? (
                  <p className="muted">All caught up!</p>
                ) : (
                  notifications.map((n, i) => (
                    <div key={i} className="notif-item">
                      <span className="pill">{n.kind}</span>
                      <p>{n.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          <button type="button" className="profile" onClick={() => setProfileModal(true)}>
            <span>{initials}</span>
            <b>
              {displayName}
              <small>{profile.role}</small>
            </b>
          </button>
          <button type="button" className="iconbtn" title={t.logout} onClick={handleLogout}>
            <LogOut size={17} />
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className={`sidebar ${mobile ? 'show' : ''}`}>
          <div className="side-label">{t.sideLabel}</div>
          {navItems.map(({ key, Icon }) => (
            <button
              key={key}
              type="button"
              className={`navitem ${page === key ? 'active' : ''}`}
              onClick={() => changePage(key)}
            >
              <Icon size={17} />
              <span>{t[key]}</span>
              {key === 'assistant' && <em>AI</em>}
              {key === 'prices' && <em>LIVE</em>}
            </button>
          ))}
          <div className="side-bottom">
            <div className="help-card">
              <div className="help-icon">
                <Sprout size={18} />
              </div>
              <b>{t.helpTitle}</b>
              <p>{t.helpSub}</p>
              <button type="button" onClick={() => changePage('assistant')}>
                {t.openChat} <ArrowRight size={13} />
              </button>
            </div>
            <div className="side-foot">
              KARSHA PLATFORM <span>v2.0 · LIVE FASTAPI + SQLITE</span>
            </div>
          </div>
        </aside>

        <main className="main">
          {renderPage()}
          <footer className="footer">
<<<<<<< HEAD
            <span>© 2026 KARSHA AI · {t.brandSub}</span>
            <span>{place?.display_name} · SQLite</span>
=======
            <span>© 2026 KARSHA · GROW WITH CLARITY</span>
            <span className={`status-dot ${backendOnline ? 'online' : ''}`}>
              <i />
              {backendOnline
                ? `Weather: ${weather.source === 'open-meteo-live' ? 'Live (Open-Meteo)' : 'Fallback'} · AI: ${
                    systemStatus?.ai_configured
                      ? `Live (${systemStatus.ai_provider})`
                      : 'Rule-based (add API key)'
                  }`
                : 'Backend offline · Local fallback'}
            </span>
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
          </footer>
        </main>
      </div>

      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}

      {locModalOpen && (
        <div className="modalback" onClick={() => setLocModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setLocModalOpen(false)}>
              <X />
            </button>
<<<<<<< HEAD
            <span className="eyebrow">LIVE LOCATION</span>
            <h2>{t.setFarmLoc}</h2>
            <button
              type="button"
              className="btn primary full"
              onClick={() => {
                setLocModalOpen(false);
                detectGps(false);
              }}
            >
              <Compass size={15} /> {t.detectMyGps}
=======
            <span className="eyebrow">KARSHA ACCOUNT</span>
            <h2>{logged ? 'Your profile' : 'Welcome to KARSHA'}</h2>
            <p className="muted">
              Demo profile stored in SQLite. Connect full authentication before production launch.
            </p>
            <label>
              Your name
              <input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
              />
            </label>
            <label>
              Account type
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option>Farmer</option>
                <option>Agriculture business</option>
                <option>Service provider</option>
                <option>Administrator (preview only)</option>
              </select>
            </label>
            <label>
              Location
              <input
                value={userLocation}
                onChange={(e) => setUserLocation(e.target.value)}
                placeholder="e.g., Coimbatore, Tamil Nadu"
              />
            </label>
            <button type="button" className="btn primary full" onClick={saveProfile}>
              Continue <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
      {productModal && (
        <div className="modalback" onClick={() => setProductModal(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={saveProduct}>
            <button
              type="button"
              className="modalx"
              aria-label="Close modal"
              onClick={() => setProductModal(false)}
            >
              <X />
            </button>
            <span className="eyebrow">MARKETPLACE</span>
            <h2>List a product</h2>
            <label>
              Product name
              <input
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="e.g., Vermicompost 25kg"
              />
            </label>
            <label>
              Category
              <select
                value={newProduct.cat}
                onChange={(e) => setNewProduct({ ...newProduct, cat: e.target.value })}
              >
                {marketCategories
                  .filter((c) => c !== 'All')
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
            </label>
            <label>
              Price (INR)
              <input
                required
                type="number"
                min="0"
                value={newProduct.price}
                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                placeholder="450"
              />
            </label>
            <label>
              Seller name
              <input
                required
                value={newProduct.seller}
                onChange={(e) => setNewProduct({ ...newProduct, seller: e.target.value })}
                placeholder="Your farm or business"
              />
            </label>
            <label>
              Description
              <textarea
                rows={2}
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                placeholder="Short details about the product"
              />
            </label>
            <button type="submit" className="btn primary full">
              Publish listing <ArrowRight size={15} />
            </button>
          </form>
        </div>
      )}
      {activeArticle && (
        <div className="modalback" onClick={() => setActiveArticle(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modalx"
              aria-label="Close article"
              onClick={() => setActiveArticle(null)}
            >
              <X />
            </button>
            <span className="eyebrow">
              {activeArticle.cat} · {activeArticle.time}
            </span>
            <h2>
              {activeArticle.emoji} {activeArticle.title}
            </h2>
            <p className="article-body">{activeArticle.body}</p>
            <button
              type="button"
              className="btn secondary full"
              onClick={() => setActiveArticle(null)}
            >
              Close article
>>>>>>> daf9f0c8887935f11177ed9d1db56f6b2bae8587
            </button>
            <label>
              {t.searchAnyCity}
              <input
                value={locSearch}
                onChange={(e) => handlePlaceSearch(e.target.value)}
                placeholder="Madurai, Thanjavur, Pune, Ludhiana..."
              />
            </label>
            {searchingLoc && (
              <p className="muted">
                <Loader2 size={13} className="spin" /> {t.detecting}
              </p>
            )}
            <div className="loc-results">
              {locResults.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setLocModalOpen(false);
                    setLocSearch('');
                    setLocResults([]);
                    loadLiveForCoords(r.lat, r.lon, r);
                  }}
                >
                  <MapPin size={14} />
                  <span>{r.display_name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeArticle && (
        <div className="modalback" onClick={() => setActiveArticle(null)}>
          <div className="modal wide article-modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setActiveArticle(null)}>
              <X />
            </button>
            <span className="eyebrow">
              {activeArticle.cat} · {activeArticle.read_time}
            </span>
            <h2>
              {activeArticle.emoji} {activeArticle.title}
            </h2>
            <p className="article-summary">{activeArticle.summary}</p>
            <div className="article-body">
              {(activeArticle.body || '').split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="article-modal-foot">
              <button
                type="button"
                className="btn secondary"
                onClick={async () => {
                  const res = await api.toggleBookmark(activeArticle.id);
                  setActiveArticle({ ...activeArticle, bookmarked: res.bookmarked ? 1 : 0 });
                  setArticles((prev) =>
                    prev.map((a) =>
                      a.id === activeArticle.id ? { ...a, bookmarked: res.bookmarked ? 1 : 0 } : a,
                    ),
                  );
                }}
              >
                <Bookmark size={14} /> {activeArticle.bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              {activeArticle.source_url && (
                <a
                  href={activeArticle.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn primary"
                >
                  {t.officialPage} <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {profileModal && (
        <div className="modalback" onClick={() => setProfileModal(false)}>
          <form className="modal" onSubmit={handleSaveProfile} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setProfileModal(false)}>
              <X />
            </button>
            <span className="eyebrow">KARSHA ACCOUNT</span>
            <h2>{profile.name}</h2>
            <label>
              {t.fullName}
              <input
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </label>
            <div className="formrow two">
              <label>
                {t.phoneOrEmail}
                <input
                  value={profile.phone || profile.email}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </label>
              <label>
                {t.role}
                <select
                  value={profile.role}
                  onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                >
                  <option>Farmer</option>
                  <option>Agriculture business</option>
                  <option>Service provider</option>
                </select>
              </label>
            </div>
            <div className="formrow two">
              <label>
                {t.state}
                <input
                  value={profile.state}
                  onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                />
              </label>
              <label>
                {t.landSize}
                <input
                  value={profile.land_size}
                  onChange={(e) => setProfile({ ...profile, land_size: e.target.value })}
                />
              </label>
            </div>
            <button type="submit" className="btn primary full">
              {t.saveProfile} <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="btn secondary full"
              style={{ marginTop: 8 }}
              onClick={handleLogout}
            >
              <LogOut size={14} /> {t.logout}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;

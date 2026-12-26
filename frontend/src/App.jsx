import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CloudSun,
  Droplets,
  Filter,
  FlaskConical,
  Globe2,
  Image as ImageIcon,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  ScanSearch,
  Search,
  Send,
  ShieldCheck,
  Sprout,
  Store,
  Sun,
  ThermometerSun,
  Tractor,
  Trash2,
  Users,
  Wind,
  X,
} from 'lucide-react';

const translations = {
  en: {
    home: 'Overview',
    assistant: 'AI Assistant',
    weather: 'Weather',
    soil: 'Soil analysis',
    crops: 'Crop guidance',
    disease: 'Crop health',
    market: 'Marketplace',
    learn: 'Knowledge hub',
    farmer: 'Farmer space',
    business: 'Business space',
    admin: 'Admin panel',
    search: 'Search KARSHA...',
    welcome: 'Good morning, grower',
    sub: 'Your agriculture workspace, all in one place.',
    explore: 'Explore tools',
    quick: 'Quick access',
    weatherTitle: 'Weather outlook',
    soilTitle: 'Soil health',
    cropTitle: 'Crop guidance',
    marketTitle: 'Marketplace',
    learnTitle: 'Knowledge hub',
    ask: 'Ask KARSHA',
    send: 'Send',
    location: 'Coimbatore, Tamil Nadu',
    demo: 'Sample interface data',
    save: 'Save',
    analyze: 'Analyze',
    upload: 'Upload image',
    contact: 'Contact seller',
    view: 'View details',
    all: 'View all',
  },
  ta: {
    home: 'முகப்பு',
    assistant: 'AI உதவியாளர்',
    weather: 'வானிலை',
    soil: 'மண் பகுப்பாய்வு',
    crops: 'பயிர் வழிகாட்டி',
    disease: 'பயிர் ஆரோக்கியம்',
    market: 'சந்தை',
    learn: 'அறிவு மையம்',
    farmer: 'விவசாயி பகுதி',
    business: 'வணிக பகுதி',
    admin: 'நிர்வாகம்',
    search: 'KARSHA-வில் தேடுங்கள்...',
    welcome: 'வணக்கம், விவசாயி',
    sub: 'உங்கள் விவசாயத் தேவைகளுக்கான ஒரே தளம்.',
    explore: 'கருவிகளைப் பாருங்கள்',
    quick: 'விரைவு அணுகல்',
    weatherTitle: 'வானிலை நிலவரம்',
    soilTitle: 'மண் ஆரோக்கியம்',
    cropTitle: 'பயிர் வழிகாட்டி',
    marketTitle: 'விவசாய சந்தை',
    learnTitle: 'அறிவு மையம்',
    ask: 'KARSHA-விடம் கேளுங்கள்',
    send: 'அனுப்பு',
    location: 'கோயம்புத்தூர், தமிழ்நாடு',
    demo: 'மாதிரி தரவு',
    save: 'சேமி',
    analyze: 'பகுப்பாய்வு',
    upload: 'படத்தை பதிவேற்றவும்',
    contact: 'விற்பனையாளரை தொடர்புகொள்',
    view: 'விவரங்கள்',
    all: 'அனைத்தையும் பார்',
  },
  hi: {
    home: 'अवलोकन',
    assistant: 'AI सहायक',
    weather: 'मौसम',
    soil: 'मिट्टी विश्लेषण',
    crops: 'फसल मार्गदर्शन',
    disease: 'फसल स्वास्थ्य',
    market: 'बाज़ार',
    learn: 'ज्ञान केंद्र',
    farmer: 'किसान क्षेत्र',
    business: 'व्यवसाय क्षेत्र',
    admin: 'एडमिन पैनल',
    search: 'KARSHA में खोजें...',
    welcome: 'सुप्रभात, किसान',
    sub: 'आपका कृषि कार्यक्षेत्र, एक ही जगह।',
    explore: 'टूल देखें',
    quick: 'त्वरित पहुँच',
    weatherTitle: 'मौसम जानकारी',
    soilTitle: 'मिट्टी का स्वास्थ्य',
    cropTitle: 'फसल मार्गदर्शन',
    marketTitle: 'कृषि बाज़ार',
    learnTitle: 'ज्ञान केंद्र',
    ask: 'KARSHA से पूछें',
    send: 'भेजें',
    location: 'कोयंबटूर, तमिलनाडु',
    demo: 'नमूना डेटा',
    save: 'सहेजें',
    analyze: 'विश्लेषण',
    upload: 'छवि अपलोड करें',
    contact: 'विक्रेता से संपर्क',
    view: 'विवरण देखें',
    all: 'सभी देखें',
  },
};

const navItems = [
  { key: 'home', Icon: LayoutDashboard },
  { key: 'assistant', Icon: MessageCircle },
  { key: 'weather', Icon: CloudSun },
  { key: 'soil', Icon: FlaskConical },
  { key: 'crops', Icon: Leaf },
  { key: 'disease', Icon: ScanSearch },
  { key: 'market', Icon: Store },
  { key: 'learn', Icon: BookOpen },
  { key: 'farmer', Icon: Tractor },
  { key: 'business', Icon: Building2 },
  { key: 'admin', Icon: ShieldCheck },
];

const products = [
  {
    name: 'Organic Neem Cake',
    cat: 'Soil care',
    price: '₹420',
    seller: 'Green Roots Co.',
    tag: 'Organic',
    icon: '🌿',
  },
  {
    name: 'Drip Irrigation Kit',
    cat: 'Irrigation',
    price: '₹2,850',
    seller: 'AquaFarm Systems',
    tag: 'Popular',
    icon: '💧',
  },
  {
    name: 'Paddy Seeds — ADT Dhan',
    cat: 'Seeds',
    price: '₹780',
    seller: 'Thanjai Seeds',
    tag: 'Seeds',
    icon: '🌾',
  },
  {
    name: 'Soil Testing Service',
    cat: 'Services',
    price: '₹350',
    seller: 'AgriLab Tamil Nadu',
    tag: 'Service',
    icon: '🧪',
  },
];

const articles = [
  {
    title: 'A practical guide to soil health',
    cat: 'Soil management',
    time: '6 min read',
    emoji: '🌱',
  },
  {
    title: 'Planning irrigation during dry spells',
    cat: 'Water management',
    time: '4 min read',
    emoji: '💧',
  },
  {
    title: 'Understanding common rice crop stress',
    cat: 'Crop health',
    time: '8 min read',
    emoji: '🌾',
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

const forecastDays = [
  { day: 'Today', high: 29, low: 22, cloudy: false },
  { day: 'Sun', high: 30, low: 23, cloudy: false },
  { day: 'Mon', high: 28, low: 22, cloudy: true },
  { day: 'Tue', high: 31, low: 24, cloudy: false },
  { day: 'Wed', high: 29, low: 22, cloudy: false },
  { day: 'Thu', high: 28, low: 21, cloudy: true },
  { day: 'Fri', high: 30, low: 23, cloudy: false },
];

const soilNutrients = ['nitrogen', 'phosphorus', 'potassium'];
const soilTypes = ['Clay loam', 'Sandy loam', 'Alluvial', 'Black soil', 'Red soil', 'Laterite'];
const growingSeasons = ['Monsoon', 'Winter', 'Summer', 'Year-round'];
const waterOptions = ['Limited', 'Moderate', 'Good', 'Rain-fed'];
const marketCategories = ['All', 'Soil care', 'Irrigation', 'Seeds', 'Services'];
const adminModules = [
  'User management',
  'Farmer profiles',
  'Business profiles',
  'Marketplace moderation',
  'Knowledge content',
  'Notifications',
  'Reports & analytics',
  'Platform settings',
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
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
          KARSHA PLATFORM <span>v1.0 · FRONTEND DEMO</span>
        </div>
      </div>
    </aside>
  );
}

function HomePage({ t, onChangePage }) {
  return (
    <>
      <PageHead
        eyebrow="YOUR AGRICULTURE WORKSPACE"
        title={t.welcome}
        desc={t.sub}
        action={
          <button type="button" className="btn primary" onClick={() => onChangePage('crops')}>
            {t.explore}
            <ArrowRight size={16} />
          </button>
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
            <button type="button" className="linkbtn" onClick={() => onChangePage('weather')}>
              {t.all}
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="weather-summary">
            <div>
              <span className="weather-place">
                <MapPin size={13} />
                {t.location}
              </span>
              <strong>
                29°<small>C</small>
              </strong>
              <p>Partly cloudy · Sample display</p>
            </div>
            <Sun size={54} className="sunicon" />
          </div>
          <div className="weather-mini">
            <span>
              <Droplets />
              Humidity <b>72%</b>
            </span>
            <span>
              <Wind />
              Wind <b>12 km/h</b>
            </span>
            <span>
              <CloudSun />
              Rain chance <b>30%</b>
            </span>
          </div>
          <p className="disclaimer">
            Illustrative sample values — connect a weather API for live data.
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
              key={a.title}
              type="button"
              className="article-row"
              onClick={() => onChangePage('learn')}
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

function AssistantPage({ messages, chat, onChatChange, onSend }) {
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
                <i /> Demo conversation · Backend not connected
              </small>
            </div>
          </div>
          <div className="messages">
            {messages.map((m) => (
              <div key={m.id} className={`message ${m.from}`}>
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
            />
            <button type="button" aria-label="Send message" onClick={onSend}>
              <Send size={17} />
            </button>
          </div>
          <p className="disclaimer">
            Demo responses only. Connect a secure AI provider for real answers.
          </p>
        </div>
      </div>
    </>
  );
}

function WeatherPage({ t, onNotify }) {
  return (
    <>
      <PageHead
        eyebrow="FIELD CONDITIONS"
        title="Weather & climate"
        desc="Weather context can help with planning. These are sample values until a live provider is connected."
        action={
          <button
            type="button"
            className="btn secondary"
            onClick={() => onNotify('Connect a weather provider to refresh live conditions.')}
          >
            <CloudSun size={16} /> Refresh data
          </button>
        }
      />
      <div className="weather-hero panel">
        <div>
          <span className="weather-place">
            <MapPin size={14} />
            {t.location}
          </span>
          <h2>
            29° <small>C</small>
          </h2>
          <h3>Partly cloudy</h3>
          <p>Saturday · Sample forecast</p>
        </div>
        <Sun size={86} className="sunicon" />
      </div>
      <div className="statsgrid">
        <Stat icon={Droplets} label="Humidity" value="72%" sub="Sample value" />
        <Stat icon={Wind} label="Wind speed" value="12 km/h" sub="Sample value" />
        <Stat icon={CloudSun} label="Rain probability" value="30%" sub="Sample value" />
        <Stat icon={ThermometerSun} label="Feels like" value="31° C" sub="Sample value" />
      </div>
      <section className="panel">
        <div className="panelhead">
          <h3>7-day outlook</h3>
          <span className="pill">ILLUSTRATIVE</span>
        </div>
        <div className="forecast">
          {forecastDays.map(({ day, high, low, cloudy }) => (
            <div key={day}>
              <small>{day}</small>
              {cloudy ? <CloudSun /> : <Sun />}
              <b>{high}°</b>
              <span>{low}°</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function SoilPage({ t, soil, onSoilChange, soilResult, onAnalyze }) {
  const parsedPh = Number.parseFloat(soil.ph);
  const phWidth = Number.isFinite(parsedPh)
    ? `${Math.max(4, Math.min(100, (parsedPh / 14) * 100))}%`
    : '0%';

  return (
    <>
      <PageHead
        eyebrow="SOIL INTELLIGENCE"
        title="Understand your soil."
        desc="Enter values from a soil test report to organize a simple soil profile."
      />
      <div className="form-layout">
        <section className="panel form-panel">
          <h3>Soil report details</h3>
          <p className="muted">
            Use laboratory-tested values where possible. This form does not perform a physical soil
            test.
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
          <button type="button" className="btn primary full" onClick={onAnalyze}>
            {t.analyze}
            <ArrowRight size={15} />
          </button>
        </section>
        <section className="panel result-panel">
          <span className="eyebrow">SOIL PROFILE</span>
          <h3>Your recorded values</h3>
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
          {soilResult && (
            <div className="notice">
              <CheckCircle2 /> Profile updated locally. No laboratory analysis was performed.
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function CropsPage({ cropForm, onCropFormChange, cropResult, onExplore }) {
  const options = cropResult
    ? [
        { emoji: '🌾', label: 'Rice — consider water availability and local season guidance.' },
        { emoji: '🌿', label: 'Millets — review local varieties and rainfall suitability.' },
        { emoji: '🫘', label: 'Pulses — check soil conditions and recommended sowing windows.' },
      ]
    : [
        { emoji: '🌾', label: 'Rice' },
        { emoji: '🌿', label: 'Millets' },
        { emoji: '🫘', label: 'Pulses' },
      ];

  return (
    <>
      <PageHead
        eyebrow="CROP PLANNING"
        title="Find a thoughtful starting point."
        desc="Add your field context to explore general crop-planning considerations."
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
          <button type="button" className="btn primary full" onClick={onExplore}>
            Explore crop options <ArrowRight size={15} />
          </button>
        </section>
        <section className="panel">
          <span className="eyebrow">GENERAL STARTING POINTS</span>
          <h3>Crop planning ideas</h3>
          {options.map(({ emoji, label }) => (
            <div key={label} className="crop-option">
              <span className="crop-emoji">{emoji}</span>
              <div>
                <b>{label}</b>
                <small>
                  {cropResult
                    ? 'General consideration · Verify with local extension services'
                    : 'Select Explore crop options to see planning notes'}
                </small>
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

function DiseasePage({ t, fileRef, image, onUpload, onRemove, diseaseResult, onPrepareReport }) {
  return (
    <>
      <PageHead
        eyebrow="CROP HEALTH SUPPORT"
        title="Take a closer look."
        desc="Upload a clear crop or leaf image to prepare a crop-health report interface."
      />
      <div className="form-layout">
        <section className="panel upload-panel">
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
                <h3>Upload a crop image</h3>
                <p>Choose a clear JPG, PNG or WEBP image.</p>
                <span className="btn secondary">{t.upload}</span>
              </>
            )}
            <small>Image preview runs locally in this browser.</small>
          </button>
          {image && (
            <div className="upload-actions">
              <button type="button" className="btn secondary" onClick={onRemove}>
                <Trash2 size={15} /> Remove image
              </button>
              <button type="button" className="btn primary" onClick={onPrepareReport}>
                Prepare demo report <ArrowRight size={15} />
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
              <strong>Upload</strong>
              <small>Add a well-lit image showing the affected plant area.</small>
            </span>
          </div>
          <div className="step">
            <b>02</b>
            <span>
              <strong>AI review integration</strong>
              <small>A crop-health model must be connected to identify possible issues.</small>
            </span>
          </div>
          <div className="step">
            <b>03</b>
            <span>
              <strong>Guidance</strong>
              <small>Review possible causes and confirm with an agricultural expert.</small>
            </span>
          </div>
          {diseaseResult && (
            <div className="notice">
              <CheckCircle2 /> Image selected. Demo report prepared; no disease diagnosis was
              performed.
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function MarketPage({ t, filter, onFilterChange, filteredProducts, enquiries, onEnquiry, onOpenModal }) {
  return (
    <>
      <PageHead
        eyebrow="AGRICULTURE NETWORK"
        title="Marketplace"
        desc="Discover agricultural products and services. Listings are sample content for this frontend demo."
        action={
          <button type="button" className="btn primary" onClick={onOpenModal}>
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
        <span>{filteredProducts.length} listings</span>
      </div>
      <div className="product-grid">
        {filteredProducts.map((p, i) => (
          <article key={p.name} className="product-card">
            <div className={`product-art art${i}`}>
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
                  onClick={() => onEnquiry(p.name)}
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
          <CheckCircle2 /> {enquiries.length} enquiry/enquiries saved in this demo session.
        </div>
      )}
    </>
  );
}

function LearnPage({ onNotify }) {
  return (
    <>
      <PageHead
        eyebrow="AGRICULTURAL KNOWLEDGE"
        title="Learn, grow, share."
        desc="Practical learning resources for farms and agriculture businesses."
      />
      <div className="learn-feature">
        <div>
          <span className="pill pale">FEATURED GUIDE</span>
          <h2>
            Healthy soil is the
            <br />
            <i>foundation of every harvest.</i>
          </h2>
          <p>
            Explore the basics of soil structure, organic matter and responsible nutrient
            management.
          </p>
          <button
            type="button"
            className="btn light"
            onClick={() => onNotify('Article reader can be connected to your content CMS.')}
          >
            Read the guide <ArrowRight size={15} />
          </button>
        </div>
        <span className="learn-plant">🌱</span>
      </div>
      <div className="sectionline">
        <h2>Explore resources</h2>
        <span>LEARNING LIBRARY</span>
      </div>
      <div className="learn-grid">
        {articles.map((a) => (
          <article key={a.title} className="learn-card">
            <div>{a.emoji}</div>
            <small>
              {a.cat} · {a.time}
            </small>
            <h3>{a.title}</h3>
            <button
              type="button"
              className="linkbtn"
              onClick={() => onNotify('Connect the knowledge hub to publish full articles.')}
            >
              Read article <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

function RolePage({ kind, enquiriesCount, logged, onOpenModal, onChangePage }) {
  const isFarmer = kind === 'farmer';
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

  return (
    <>
      <PageHead
        eyebrow={isFarmer ? 'FARM MANAGEMENT' : 'AGRI BUSINESS'}
        title={isFarmer ? 'Your farm, organized.' : 'Your business, connected.'}
        desc={
          isFarmer
            ? 'Keep farm details and crop activities together.'
            : 'Manage your business presence and farmer enquiries.'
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
          label={isFarmer ? 'Farm records' : 'Product listings'}
          value={isFarmer ? '01' : '04'}
          sub="Demo workspace"
        />
        <Stat icon={CalendarDays} label="Upcoming tasks" value="03" sub="Sample entries" />
        <Stat icon={MessageCircle} label="Enquiries" value={String(enquiriesCount)} sub="This session" />
        <Stat icon={ShieldCheck} label="Profile status" value={logged ? 'Active' : 'Guest'} sub="Frontend demo" />
      </div>
      <div className="twocol">
        <section className="panel">
          <h3>{isFarmer ? 'Farm overview' : 'Business overview'}</h3>
          <div className="empty-state">
            <Sprout />
            <b>{isFarmer ? 'Add your first farm' : 'Set up your business profile'}</b>
            <p>
              {isFarmer
                ? 'Record your location, field size and crops to organize your workspace.'
                : 'Add services, contact details and products to prepare your business listing.'}
            </p>
            <button type="button" className="btn secondary" onClick={onOpenModal}>
              Get started
            </button>
          </div>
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

function AdminPage({ onNotify }) {
  return (
    <>
      <PageHead
        eyebrow="PLATFORM MANAGEMENT"
        title="Admin workspace"
        desc="Frontend-only admin overview. Production access controls and server authorization are not configured."
      />
      <div className="statsgrid">
        <Stat icon={Users} label="Registered users" value="—" sub="Backend required" />
        <Stat icon={Store} label="Marketplace listings" value="04" sub="Sample listings" />
        <Stat icon={BookOpen} label="Learning resources" value="03" sub="Sample content" />
        <Stat icon={ShieldCheck} label="Platform status" value="Preview" sub="Frontend only" />
      </div>
      <section className="panel">
        <h3>Management modules</h3>
        <div className="admin-grid">
          {adminModules.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => onNotify('This admin module requires backend implementation.')}
            >
              <ShieldCheck />
              <b>{x}</b>
              <ArrowUpRight />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('Farmer');
  const [userName, setUserName] = useState('');
  const [logged, setLogged] = useState(false);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      text: 'Vanakkam! I’m KARSHA Assistant. Ask me about crops, soil, irrigation or farming practices. This is a frontend demo; connect an AI service for expert responses.',
    },
  ]);
  const [chat, setChat] = useState('');
  const [soil, setSoil] = useState({
    ph: '6.5',
    nitrogen: 'Medium',
    phosphorus: 'Medium',
    potassium: 'Medium',
    moisture: 'Adequate',
    crop: 'Rice',
  });
  const [soilResult, setSoilResult] = useState(false);
  const [cropForm, setCropForm] = useState({
    location: 'Coimbatore',
    soil: 'Clay loam',
    season: 'Monsoon',
    water: 'Moderate',
  });
  const [cropResult, setCropResult] = useState(false);
  const [image, setImage] = useState(null);
  const [diseaseResult, setDiseaseResult] = useState(false);
  const [filter, setFilter] = useState('All');
  const [enquiries, setEnquiries] = useState([]);

  const t = translations[lang];
  const fileRef = useRef(null);
  const searchRef = useRef(null);
  const toastTimerRef = useRef(null);
  const nextMessageIdRef = useRef(2);
  const imageUrlRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    };
  }, []);

  const notify = (msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 2600);
  };

  const changePage = (p) => {
    setPage(p);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          (filter === 'All' || p.cat === filter) &&
          p.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [filter, query],
  );

  const sendChat = () => {
    const trimmed = chat.trim();
    if (!trimmed) return;
    const userId = nextMessageIdRef.current++;
    const botId = nextMessageIdRef.current++;
    setMessages((m) => [
      ...m,
      { id: userId, from: 'user', text: trimmed },
      {
        id: botId,
        from: 'bot',
        text: 'Thanks for your question. This demo interface is ready for an AI backend connection. For crop-specific decisions, use local agricultural extension guidance and verified recommendations.',
      },
    ]);
    setChat('');
  };

  const uploadFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    const nextUrl = URL.createObjectURL(f);
    imageUrlRef.current = nextUrl;
    setImage(nextUrl);
    setDiseaseResult(false);
  };

  const removeImage = () => {
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = null;
    }
    if (fileRef.current) fileRef.current.value = '';
    setImage(null);
    setDiseaseResult(false);
  };

  const addEnquiry = (productName) => {
    setEnquiries((v) => [...v, productName]);
    notify('Enquiry saved in this demo.');
  };

  const renderPage = () => {
    switch (page) {
      case 'assistant':
        return (
          <AssistantPage
            messages={messages}
            chat={chat}
            onChatChange={setChat}
            onSend={sendChat}
          />
        );
      case 'weather':
        return <WeatherPage t={t} onNotify={notify} />;
      case 'soil':
        return (
          <SoilPage
            t={t}
            soil={soil}
            onSoilChange={setSoil}
            soilResult={soilResult}
            onAnalyze={() => setSoilResult(true)}
          />
        );
      case 'crops':
        return (
          <CropsPage
            cropForm={cropForm}
            onCropFormChange={setCropForm}
            cropResult={cropResult}
            onExplore={() => setCropResult(true)}
          />
        );
      case 'disease':
        return (
          <DiseasePage
            t={t}
            fileRef={fileRef}
            image={image}
            onUpload={uploadFile}
            onRemove={removeImage}
            diseaseResult={diseaseResult}
            onPrepareReport={() => setDiseaseResult(true)}
          />
        );
      case 'market':
        return (
          <MarketPage
            t={t}
            filter={filter}
            onFilterChange={setFilter}
            filteredProducts={filteredProducts}
            enquiries={enquiries}
            onEnquiry={addEnquiry}
            onOpenModal={() => setModal(true)}
          />
        );
      case 'learn':
        return <LearnPage onNotify={notify} />;
      case 'farmer':
        return (
          <RolePage
            kind="farmer"
            enquiriesCount={enquiries.length}
            logged={logged}
            onOpenModal={() => setModal(true)}
            onChangePage={changePage}
          />
        );
      case 'business':
        return (
          <RolePage
            kind="business"
            enquiriesCount={enquiries.length}
            logged={logged}
            onOpenModal={() => setModal(true)}
            onChangePage={changePage}
          />
        );
      case 'admin':
        return <AdminPage onNotify={notify} />;
      case 'home':
      default:
        return <HomePage t={t} onChangePage={changePage} />;
    }
  };

  return (
    <div className="app">
      <Header
        t={t}
        mobile={mobile}
        onToggleMobile={() => setMobile((m) => !m)}
        onHome={() => changePage('home')}
        query={query}
        onQueryChange={setQuery}
        searchRef={searchRef}
        lang={lang}
        onLangChange={setLang}
        onNotify={notify}
        logged={logged}
        userName={userName}
        role={role}
        onOpenModal={() => setModal(true)}
      />
      <div className="layout">
        <Sidebar t={t} page={page} mobile={mobile} onChangePage={changePage} />
        <main className="main">
          {renderPage()}
          <footer className="footer">
            <span>© 2026 KARSHA · GROW WITH CLARITY</span>
            <span>Frontend prototype · Live services not connected</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
      {modal && (
        <div className="modalback" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modalx"
              aria-label="Close modal"
              onClick={() => setModal(false)}
            >
              <X />
            </button>
            <span className="eyebrow">KARSHA ACCOUNT</span>
            <h2>{logged ? 'Your profile' : 'Welcome to KARSHA'}</h2>
            <p className="muted">
              Frontend demo account setup. Authentication will be connected in the backend phase.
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
            <button
              type="button"
              className="btn primary full"
              onClick={() => {
                setLogged(true);
                setModal(false);
                notify('Demo profile saved locally.');
              }}
            >
              Continue <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

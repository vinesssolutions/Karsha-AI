import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Copy,
  ExternalLink,
  Filter,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  MicOff,
  Plus,
  Send,
  ShieldCheck,
  Sprout,
  Store,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import RichText from '../components/RichText';
import { PageHead, Stat } from './LivePages';

const promptSuggestions = [
  'Enna soil iruku en location la, enna payir nalla varum?',
  'What are today’s local and global market prices?',
  'Show government farming schemes & direct apply links',
  'Tell me KCC loan details and EMI for 2 lakh',
  'How do I control yellowing and fungal leaf spots organically?',
];

export function AssistantPage({
  t,
  messages,
  chat,
  sendingChat,
  chatCapabilities,
  place,
  weather,
  soil,
  lang,
  onChatChange,
  onSend,
  onClear,
  onNotify,
}) {
  const bottomRef = useRef(null);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendingChat]);

  const startVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      onNotify('Voice input is not supported in this browser.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = (ev) => {
      const txt = ev.results?.[0]?.[0]?.transcript || '';
      if (txt) onChatChange((chat ? `${chat} ` : '') + txt);
    };
    rec.start();
  };

  return (
    <>
      <PageHead
        eyebrow={t.chatEyebrow}
        title={t.chatPageTitle}
        desc={t.chatPageDesc}
        action={
          <button type="button" className="btn secondary" onClick={onClear}>
            <Trash2 size={14} /> {t.clearChat}
          </button>
        }
      />
      <div className="chat-layout">
        <div className="chat-info panel">
          <span className="assistant-badge">
            <MessageCircle /> KARSHA AI · LIVE CONTEXT
          </span>
          <h2>
            Ask freely,
            <br />
            <i>get real answers.</i>
          </h2>
          <p>
            Not limited to preset questions! Type or speak <b>any question</b> — farming, pests,
            fertilizers, soil fixes, schemes, loans, market trends, or general knowledge.
          </p>
          <div className="context-card">
            <b>Live field context injected</b>
            <small>
              <MapPin size={11} /> {place?.display_name || 'Detecting...'}
            </small>
            <small>
              🌡 {weather?.current?.temp ?? '—'}°C · {weather?.current?.condition || '—'} · Rain{' '}
              {weather?.current?.rain_prob ?? '—'}%
            </small>
            <small>
              🧪 {soil?.soil_type || '—'} · pH {soil?.ph ?? '—'} · Moisture {soil?.moisture || '—'}
            </small>
          </div>
          <div className="suggestions">
            <b>QUICK IDEAS (OR TYPE ANYTHING)</b>
            {promptSuggestions.map((s) => (
              <button key={s} type="button" onClick={() => onSend(s)}>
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
            <div style={{ flex: 1 }}>
              <b>KARSHA AI Assistant</b>
              <small>
                <i /> {chatCapabilities?.ai_provider || 'Connected to FastAPI backend'}
              </small>
            </div>
            <span className="pill">
              {chatCapabilities?.llm_key_configured ? 'FULL LLM' : 'SMART + WEB'}
            </span>
          </div>
          <div className="messages">
            {messages.map((m) => (
              <div key={m.id} className={`message ${m.role === 'user' ? 'user' : 'bot'}`}>
                <div className="msg-bubble">
                  {m.role === 'user' ? (
                    <span>{m.content}</span>
                  ) : (
                    <>
                      <RichText text={m.content} />
                      <div className="msg-meta">
                        <small>{m.engine || 'KARSHA AI'}</small>
                        <button
                          type="button"
                          title="Copy answer"
                          onClick={() => {
                            navigator.clipboard?.writeText(m.content);
                            onNotify('Answer copied!');
                          }}
                        >
                          <Copy size={11} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
            {sendingChat && (
              <div className="message bot">
                <div className="msg-bubble typing">
                  <Loader2 size={14} className="spin" /> Thinking with live field data...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <div className="chatinput">
            <button
              type="button"
              className={`micbtn ${listening ? 'listening' : ''}`}
              aria-label="Voice input"
              onClick={startVoice}
              title="Speak your question"
            >
              {listening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <input
              value={chat}
              onChange={(e) => onChatChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !sendingChat && onSend()}
              placeholder={t.chatPlaceholder}
            />
            <button
              type="button"
              aria-label="Send message"
              onClick={() => onSend()}
              disabled={sendingChat}
            >
              <Send size={17} />
            </button>
          </div>
          {!chatCapabilities?.llm_key_configured && (
            <p className="disclaimer">
              Running built-in Smart Agri Engine + Live Wikipedia lookup (no API key needed). Add a
              free <code>GEMINI_API_KEY</code> or <code>GROQ_API_KEY</code> in{' '}
              <code>backend/.env</code> for even deeper generative AI chat.
            </p>
          )}
        </div>
      </div>
    </>
  );
}

const marketCats = ['All', 'Soil care', 'Irrigation', 'Seeds', 'Equipment', 'Services'];

export function MarketplacePage({
  t,
  listings,
  enquiries,
  filter,
  onFilterChange,
  onCreateListing,
  onDeleteListing,
  onCreateEnquiry,
  place,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [enquiryTarget, setEnquiryTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    cat: 'Seeds',
    price_value: '',
    unit: 'bag',
    seller: '',
    seller_phone: '',
    location: place?.display_name || '',
    tag: 'Local',
    icon: '🌾',
    description: '',
  });
  const [enqForm, setEnqForm] = useState({ buyer_name: '', buyer_phone: '', message: '' });

  const submitListing = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.seller.trim() || !form.price_value) return;
    await onCreateListing({
      ...form,
      price_value: Number(form.price_value),
      location: form.location || place?.display_name || 'Local',
    });
    setShowAdd(false);
    setForm({
      name: '',
      cat: 'Seeds',
      price_value: '',
      unit: 'bag',
      seller: '',
      seller_phone: '',
      location: place?.display_name || '',
      tag: 'Local',
      icon: '🌾',
      description: '',
    });
  };

  const submitEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiryTarget) return;
    await onCreateEnquiry({
      listing_id: enquiryTarget.id,
      product_name: enquiryTarget.name,
      buyer_name: enqForm.buyer_name || 'Farmer',
      buyer_phone: enqForm.buyer_phone,
      message: enqForm.message || `Interested in ${enquiryTarget.name}`,
    });
    setEnquiryTarget(null);
    setEnqForm({ buyer_name: '', buyer_phone: '', message: '' });
  };

  return (
    <>
      <PageHead
        eyebrow={t.market}
        title={t.marketPageTitle}
        desc={t.marketPageDesc}
        action={
          <button type="button" className="btn primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> {t.listProduct}
          </button>
        }
      />

      <div className="filterbar">
        <div className="filters">
          <Filter size={16} />
          {marketCats.map((x) => (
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
        <span>{listings.length} active listings</span>
      </div>

      <div className="product-grid">
        {listings.map((p, i) => (
          <article key={p.id} className="product-card">
            <div className={`product-art art${i % 4}`}>
              <span>{p.icon}</span>
              <small>{p.tag}</small>
              <button
                type="button"
                className="card-del"
                title="Remove listing"
                onClick={() => onDeleteListing(p.id)}
              >
                <Trash2 size={12} />
              </button>
            </div>
            <div className="product-info">
              <small>
                {p.cat} · {p.location || 'Local'}
              </small>
              <h3>{p.name}</h3>
              <p className="prod-desc">{p.description}</p>
              <p>Seller: <b>{p.seller}</b></p>
              <div className="prod-foot">
                <strong>
                  {p.price_label}
                  <small> / {p.unit}</small>
                </strong>
                <button
                  type="button"
                  className="btn small primary"
                  onClick={() => setEnquiryTarget(p)}
                >
                  {t.contact}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {enquiries.length > 0 && (
        <div className="notice" style={{ marginTop: 18 }}>
          <CheckCircle2 /> {enquiries.length} enquiry/enquiries saved in SQLite. Manage them inside
          Business Space or Admin Panel.
        </div>
      )}

      {showAdd && (
        <div className="modalback" onClick={() => setShowAdd(false)}>
          <form className="modal wide" onSubmit={submitListing} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setShowAdd(false)}>
              <X />
            </button>
            <span className="eyebrow">NEW LISTING</span>
            <h2>Add marketplace product</h2>
            <label>
              Product / Service name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Organic Turmeric Rhizomes"
              />
            </label>
            <div className="formrow">
              <label>
                Category
                <select value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value })}>
                  {marketCats.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Price (₹)
                <input
                  required
                  type="number"
                  min="1"
                  value={form.price_value}
                  onChange={(e) => setForm({ ...form, price_value: e.target.value })}
                />
              </label>
              <label>
                Unit
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="kg / bag / kit"
                />
              </label>
            </div>
            <div className="formrow two">
              <label>
                Seller name
                <input
                  required
                  value={form.seller}
                  onChange={(e) => setForm({ ...form, seller: e.target.value })}
                />
              </label>
              <label>
                Phone / WhatsApp
                <input
                  value={form.seller_phone}
                  onChange={(e) => setForm({ ...form, seller_phone: e.target.value })}
                  placeholder="+91 ..."
                />
              </label>
            </div>
            <label>
              Location
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <label>
              Description
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Quality, quantity available, delivery info..."
              />
            </label>
            <button type="submit" className="btn primary full">
              Publish Listing <ArrowRight size={14} />
            </button>
          </form>
        </div>
      )}

      {enquiryTarget && (
        <div className="modalback" onClick={() => setEnquiryTarget(null)}>
          <form className="modal" onSubmit={submitEnquiry} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modalx" onClick={() => setEnquiryTarget(null)}>
              <X />
            </button>
            <span className="eyebrow">SEND ENQUIRY</span>
            <h2>{enquiryTarget.name}</h2>
            <p className="muted">
              Seller: <b>{enquiryTarget.seller}</b>
              {enquiryTarget.seller_phone ? ` · ${enquiryTarget.seller_phone}` : ''}
            </p>
            <label>
              Your name
              <input
                required
                value={enqForm.buyer_name}
                onChange={(e) => setEnqForm({ ...enqForm, buyer_name: e.target.value })}
                placeholder="Enter your name"
              />
            </label>
            <label>
              Your phone / WhatsApp
              <input
                value={enqForm.buyer_phone}
                onChange={(e) => setEnqForm({ ...enqForm, buyer_phone: e.target.value })}
                placeholder="+91 ..."
              />
            </label>
            <label>
              Message / Quantity needed
              <textarea
                rows={3}
                value={enqForm.message}
                onChange={(e) => setEnqForm({ ...enqForm, message: e.target.value })}
                placeholder="Hi, I need 5 bags delivered to..."
              />
            </label>
            <button type="submit" className="btn primary full">
              Send Enquiry <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export function LearnPage({ t, articles, onReadArticle, onToggleBookmark }) {
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(articles.map((a) => a.cat))];
  const shown = articles.filter((a) => cat === 'All' || a.cat === cat);
  const featured = articles[0];

  return (
    <>
      <PageHead
        eyebrow={t.learn}
        title={t.learnPageTitle}
        desc={t.learnPageDesc}
      />
      {featured && (
        <div className="learn-feature">
          <div>
            <span className="pill pale">{t.featuredGuide}</span>
            <h2>{featured.title}</h2>
            <p>{featured.summary}</p>
            <button type="button" className="btn light" onClick={() => onReadArticle(featured)}>
              {t.readFullGuide} <ArrowRight size={15} />
            </button>
          </div>
          <span className="learn-plant">{featured.emoji}</span>
        </div>
      )}
      <div className="sectionline">
        <h2>{t.learnTitle} ({shown.length})</h2>
        <div className="filters">
          {cats.map((c) => (
            <button key={c} type="button" className={cat === c ? 'selected' : ''} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="learn-grid">
        {shown.map((a) => (
          <article key={a.id} className="learn-card">
            <div className="learn-thumb">
              {a.emoji}
              <button
                type="button"
                className={`bookmark-btn ${a.bookmarked ? 'saved' : ''}`}
                title="Bookmark guide"
                onClick={() => onToggleBookmark(a.id)}
              >
                <Bookmark size={14} />
              </button>
            </div>
            <small>
              {a.cat} · {a.read_time}
            </small>
            <h3>{a.title}</h3>
            <p className="muted" style={{ minHeight: 38 }}>{a.summary}</p>
            <button type="button" className="linkbtn" onClick={() => onReadArticle(a)}>
              {t.readArticle} <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}

export function FarmerSpacePage({
  t,
  place,
  soil,
  farms,
  tasks,
  cropPlans,
  soilReports,
  diseaseScans,
  enquiries,
  onCreateFarm,
  onDeleteFarm,
  onCreateTask,
  onToggleTask,
  onDeleteTask,
  onDeletePlan,
}) {
  const [farmForm, setFarmForm] = useState({
    name: '',
    location: place?.display_name || '',
    area_acres: '2',
    soil_type: soil?.soil_type || 'Red soil',
    irrigation: 'Drip',
    current_crop: '',
  });
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDate, setTaskDate] = useState('');

  const addFarm = async (e) => {
    e.preventDefault();
    if (!farmForm.name.trim()) return;
    await onCreateFarm({
      ...farmForm,
      location: farmForm.location || place?.display_name || 'Local',
      state: place?.state || '',
      lat: place?.lat ?? null,
      lon: place?.lon ?? null,
      area_acres: Number(farmForm.area_acres) || 1,
    });
    setFarmForm({ ...farmForm, name: '', current_crop: '' });
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    await onCreateTask({ title: taskTitle, due_date: taskDate, category: 'Field work', priority: 'Medium' });
    setTaskTitle('');
    setTaskDate('');
  };

  return (
    <>
      <PageHead
        eyebrow={t.farmer}
        title={t.farmerPageTitle}
        desc={t.farmerPageDesc}
      />
      <div className="statsgrid">
        <Stat icon={Sprout} label="Farms / Fields" value={String(farms.length)} sub="Saved in DB" />
        <Stat
          icon={CalendarDays}
          label="Pending Tasks"
          value={String(tasks.filter((x) => x.status !== 'Done').length)}
          sub={`${tasks.length} total`}
        />
        <Stat icon={BookOpen} label="Crop Plans" value={String(cropPlans.length)} sub="Saved recommendations" />
        <Stat icon={MessageCircle} label="Enquiries" value={String(enquiries.length)} sub={`${soilReports.length} soil · ${diseaseScans.length} scans`} />
      </div>

      <div className="twocol">
        <section className="panel">
          <h3>Add a farm / field</h3>
          <form onSubmit={addFarm} className="compact-form">
            <input
              required
              placeholder="Field name (e.g. East Borewell Plot)"
              value={farmForm.name}
              onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })}
            />
            <div className="formrow two">
              <input
                placeholder="Location"
                value={farmForm.location}
                onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
              />
              <input
                type="number"
                step="0.5"
                min="0.1"
                placeholder="Acres"
                value={farmForm.area_acres}
                onChange={(e) => setFarmForm({ ...farmForm, area_acres: e.target.value })}
              />
            </div>
            <div className="formrow two">
              <select
                value={farmForm.soil_type}
                onChange={(e) => setFarmForm({ ...farmForm, soil_type: e.target.value })}
              >
                <option>Red soil</option>
                <option>Black soil</option>
                <option>Clay loam</option>
                <option>Sandy loam</option>
                <option>Alluvial</option>
                <option>Laterite</option>
              </select>
              <input
                placeholder="Current crop"
                value={farmForm.current_crop}
                onChange={(e) => setFarmForm({ ...farmForm, current_crop: e.target.value })}
              />
            </div>
            <button type="submit" className="btn primary full">
              <Plus size={14} /> Save Farm
            </button>
          </form>

          <div className="record-list">
            {farms.map((f) => (
              <div key={f.id} className="record-item">
                <div>
                  <b>{f.name}</b>
                  <small>
                    {f.location} · {f.area_acres} ac · {f.soil_type}
                    {f.current_crop ? ` · Crop: ${f.current_crop}` : ''}
                  </small>
                </div>
                <button type="button" className="icon-del" onClick={() => onDeleteFarm(f.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {farms.length === 0 && <p className="muted">No farms saved yet. Add your first field above.</p>}
          </div>
        </section>

        <section className="panel">
          <h3>Farm tasks & reminders</h3>
          <form onSubmit={addTask} className="inline-add">
            <input
              required
              placeholder="e.g. Apply neem oil spray, irrigate plot..."
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            <input type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} />
            <button type="submit" className="btn primary">
              <Plus size={14} />
            </button>
          </form>
          <div className="record-list">
            {tasks.map((tk) => (
              <div key={tk.id} className={`record-item ${tk.status === 'Done' ? 'done' : ''}`}>
                <label className="task-check">
                  <input
                    type="checkbox"
                    checked={tk.status === 'Done'}
                    onChange={() => onToggleTask(tk)}
                  />
                  <div>
                    <b>{tk.title}</b>
                    <small>{tk.due_date || 'No due date'} · {tk.status}</small>
                  </div>
                </label>
                <button type="button" className="icon-del" onClick={() => onDeleteTask(tk.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {tasks.length === 0 && <p className="muted">No tasks yet. Track irrigation, spraying & harvest schedules here.</p>}
          </div>
        </section>
      </div>

      {cropPlans.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <h3>Saved Crop Plans ({cropPlans.length})</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Location</th>
                  <th>Soil / Season</th>
                  <th>Match</th>
                  <th>Est. Profit</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cropPlans.map((cp) => (
                  <tr key={cp.id}>
                    <td><b>{cp.crop_name}</b></td>
                    <td>{cp.location}</td>
                    <td>{cp.soil_type} · {cp.season}</td>
                    <td>{cp.match_score}%</td>
                    <td>{cp.profit_est}</td>
                    <td>
                      <button type="button" className="icon-del" onClick={() => onDeletePlan(cp.id)}>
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

export function BusinessSpacePage({
  t,
  listings,
  enquiries,
  onUpdateEnquiryStatus,
  onOpenMarket,
  onOpenProfile,
}) {
  return (
    <>
      <PageHead
        eyebrow={t.business}
        title={t.businessPageTitle}
        desc={t.businessPageDesc}
        action={
          <div className="head-actions">
            <button type="button" className="btn secondary" onClick={onOpenProfile}>
              {t.businessProfile}
            </button>
            <button type="button" className="btn primary" onClick={onOpenMarket}>
              <Plus size={15} /> {t.manageListings}
            </button>
          </div>
        }
      />
      <div className="statsgrid">
        <Stat icon={Store} label={t.manageListings} value={String(listings.length)} sub={t.market} />
        <Stat
          icon={MessageCircle}
          label="New"
          value={String(enquiries.filter((e) => e.status === 'New').length)}
          sub={t.incomingEnquiries}
        />
        <Stat
          icon={CheckCircle2}
          label="Contacted / Closed"
          value={String(enquiries.filter((e) => e.status !== 'New').length)}
          sub="Processed"
        />
        <Stat icon={ShieldCheck} label={t.incomingEnquiries} value={String(enquiries.length)} sub="SQLite" />
      </div>

      <section className="panel">
        <div className="panelhead">
          <h3>{t.incomingEnquiries} ({enquiries.length})</h3>
          <span className="pill">SQLITE</span>
        </div>
        {enquiries.length === 0 ? (
          <p className="muted">No enquiries yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Buyer</th>
                  <th>Phone</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((eq) => (
                  <tr key={eq.id}>
                    <td><b>{eq.product_name}</b></td>
                    <td>{eq.buyer_name}</td>
                    <td>{eq.buyer_phone || '—'}</td>
                    <td>{eq.message}</td>
                    <td>
                      <select
                        value={eq.status}
                        onChange={(e) => onUpdateEnquiryStatus(eq.id, e.target.value)}
                      >
                        <option>New</option>
                        <option>Contacted</option>
                        <option>Closed</option>
                      </select>
                    </td>
                    <td>{(eq.created_at || '').slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

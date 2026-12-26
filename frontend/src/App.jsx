<<<<<<< HEAD
import React,{useMemo,useRef,useState} from 'react';
import {Sprout,LayoutDashboard,CloudSun,Leaf,ScanSearch,Store,BookOpen,MessageCircle,Users,ShieldCheck,Menu,X,Globe2,Search,Bell,ArrowUpRight,ArrowRight,MapPin,Wind,Droplets,ThermometerSun,Sun,Upload,Send,Plus,Filter,ChevronRight,LogIn,UserRound,Building2,Tractor,FlaskConical,CalendarDays,CheckCircle2,Image as ImageIcon,Trash2} from 'lucide-react';

const translations={
en:{home:'Overview',assistant:'AI Assistant',weather:'Weather',soil:'Soil analysis',crops:'Crop guidance',disease:'Crop health',market:'Marketplace',learn:'Knowledge hub',farmer:'Farmer space',business:'Business space',admin:'Admin panel',search:'Search KARSHA...',welcome:'Good morning, grower',sub:'Your agriculture workspace, all in one place.',explore:'Explore tools',quick:'Quick access',weatherTitle:'Weather outlook',soilTitle:'Soil health',cropTitle:'Crop guidance',marketTitle:'Marketplace',learnTitle:'Knowledge hub',ask:'Ask KARSHA',send:'Send',location:'Coimbatore, Tamil Nadu',demo:'Sample interface data',save:'Save',analyze:'Analyze',upload:'Upload image',contact:'Contact seller',view:'View details',all:'View all'},
ta:{home:'முகப்பு',assistant:'AI உதவியாளர்',weather:'வானிலை',soil:'மண் பகுப்பாய்வு',crops:'பயிர் வழிகாட்டி',disease:'பயிர் ஆரோக்கியம்',market:'சந்தை',learn:'அறிவு மையம்',farmer:'விவசாயி பகுதி',business:'வணிக பகுதி',admin:'நிர்வாகம்',search:'KARSHA-வில் தேடுங்கள்...',welcome:'வணக்கம், விவசாயி',sub:'உங்கள் விவசாயத் தேவைகளுக்கான ஒரே தளம்.',explore:'கருவிகளைப் பாருங்கள்',quick:'விரைவு அணுகல்',weatherTitle:'வானிலை நிலவரம்',soilTitle:'மண் ஆரோக்கியம்',cropTitle:'பயிர் வழிகாட்டி',marketTitle:'விவசாய சந்தை',learnTitle:'அறிவு மையம்',ask:'KARSHA-விடம் கேளுங்கள்',send:'அனுப்பு',location:'கோயம்புத்தூர், தமிழ்நாடு',demo:'மாதிரி தரவு',save:'சேமி',analyze:'பகுப்பாய்வு',upload:'படத்தை பதிவேற்றவும்',contact:'விற்பனையாளரை தொடர்புகொள்',view:'விவரங்கள்',all:'அனைத்தையும் பார்'},
hi:{home:'अवलोकन',assistant:'AI सहायक',weather:'मौसम',soil:'मिट्टी विश्लेषण',crops:'फसल मार्गदर्शन',disease:'फसल स्वास्थ्य',market:'बाज़ार',learn:'ज्ञान केंद्र',farmer:'किसान क्षेत्र',business:'व्यवसाय क्षेत्र',admin:'एडमिन पैनल',search:'KARSHA में खोजें...',welcome:'सुप्रभात, किसान',sub:'आपका कृषि कार्यक्षेत्र, एक ही जगह।',explore:'टूल देखें',quick:'त्वरित पहुँच',weatherTitle:'मौसम जानकारी',soilTitle:'मिट्टी का स्वास्थ्य',cropTitle:'फसल मार्गदर्शन',marketTitle:'कृषि बाज़ार',learnTitle:'ज्ञान केंद्र',ask:'KARSHA से पूछें',send:'भेजें',location:'कोयंबटूर, तमिलनाडु',demo:'नमूना डेटा',save:'सहेजें',analyze:'विश्लेषण',upload:'छवि अपलोड करें',contact:'विक्रेता से संपर्क',view:'विवरण देखें',all:'सभी देखें'}
};
const navKeys=['home','assistant','weather','soil','crops','disease','market','learn','farmer','business','admin'];
const navIcons=[LayoutDashboard,MessageCircle,CloudSun,FlaskConical,Leaf,ScanSearch,Store,BookOpen,Tractor,Building2,ShieldCheck];
const products=[{name:'Organic Neem Cake',cat:'Soil care',price:'₹420',seller:'Green Roots Co.',tag:'Organic',icon:'🌿'},{name:'Drip Irrigation Kit',cat:'Irrigation',price:'₹2,850',seller:'AquaFarm Systems',tag:'Popular',icon:'💧'},{name:'Paddy Seeds — ADT  dhan',cat:'Seeds',price:'₹780',seller:'Thanjai Seeds',tag:'Seeds',icon:'🌾'},{name:'Soil Testing Service',cat:'Services',price:'₹350',seller:'AgriLab Tamil Nadu',tag:'Service',icon:'🧪'}];
const articles=[{title:'A practical guide to soil health',cat:'Soil management',time:'6 min read',emoji:'🌱'},{title:'Planning irrigation during dry spells',cat:'Water management',time:'4 min read',emoji:'💧'},{title:'Understanding common rice crop stress',cat:'Crop health',time:'8 min read',emoji:'🌾'}];
function App(){
 const [lang,setLang]=useState('en'),[page,setPage]=useState('home'),[mobile,setMobile]=useState(false),[query,setQuery]=useState(''),[role,setRole]=useState('Farmer'),[logged,setLogged]=useState(false),[modal,setModal]=useState(false),[toast,setToast]=useState(''),[messages,setMessages]=useState([{from:'bot',text:'Vanakkam! I’m KARSHA Assistant. Ask me about crops, soil, irrigation or farming practices. This is a frontend demo; connect an AI service for expert responses.'}]),[chat,setChat]=useState(''),[soil,setSoil]=useState({ph:'6.5',nitrogen:'Medium',phosphorus:'Medium',potassium:'Medium',moisture:'Adequate',crop:'Rice'}),[soilResult,setSoilResult]=useState(false),[cropForm,setCropForm]=useState({location:'Coimbatore',soil:'Clay loam',season:'Monsoon',water:'Moderate'}),[cropResult,setCropResult]=useState(false),[image,setImage]=useState(null),[diseaseResult,setDiseaseResult]=useState(false),[filter,setFilter]=useState('All'),[saved,setSaved]=useState([]),[enquiries,setEnquiries]=useState([]);
 const t=translations[lang], fileRef=useRef(null);
 const notify=(s)=>{setToast(s);setTimeout(()=>setToast(''),2600)};
 const changePage=(p)=>{setPage(p);setMobile(false);window.scrollTo({top:0,behavior:'smooth'})};
 const filteredProducts=useMemo(()=>products.filter(p=>(filter==='All'||p.cat===filter)&&p.name.toLowerCase().includes(query.toLowerCase())),[filter,query]);
 const sendChat=()=>{if(!chat.trim())return;setMessages(m=>[...m,{from:'user',text:chat},{from:'bot',text:'Thanks for your question. This demo interface is ready for an AI backend connection. For crop-specific decisions, use local agricultural extension guidance and verified recommendations.'}]);setChat('')};
 const uploadFile=(e)=>{const f=e.target.files?.[0];if(f){setImage(URL.createObjectURL(f));setDiseaseResult(false)}};
 const enquiry=(p)=>{setEnquiries(v=>[...v,p]);notify('Enquiry saved in this demo.')};
 const toggleSave=(x)=>setSaved(v=>v.includes(x)?v.filter(a=>a!==x):[...v,x]);
 const Header=()=> <header className="topbar"><button className="hamb" onClick={()=>setMobile(!mobile)}><Menu/></button><button className="brand" onClick={()=>changePage('home')}><span className="brandmark"><Sprout/></span><span>KARSHA<span className="dot">.</span><small>SMART AGRICULTURE</small></span></button><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/><kbd>⌘ K</kbd></div><div className="headright"><div className="langbox"><Globe2 size={16}/><select value={lang} onChange={e=>setLang(e.target.value)}><option value="en">EN</option><option value="ta">தமிழ்</option><option value="hi">हिन्दी</option></select></div><button className="iconbtn" onClick={()=>notify('You’re all caught up.')}><Bell size={18}/><i/></button><button className="profile" onClick={()=>setModal(true)}><span>{logged?'NS':'G'}</span><b>{logged?'Nishanth':'Guest'}<small>{role}</small></b></button></div></header>;
 const Sidebar=()=> <aside className={'sidebar '+(mobile?'show':'')}><div className="side-label">WORKSPACE</div>{navKeys.map((k,i)=>{const I=navIcons[i];return <button key={k} className={'navitem '+(page===k?'active':'')} onClick={()=>changePage(k)}><I size={17}/><span>{t[k]}</span>{k==='assistant'&&<em>AI</em>}</button>})}<div className="side-bottom"><div className="help-card"><div className="help-icon"><Sprout size={18}/></div><b>Growing together</b><p>Need help using KARSHA?</p><button onClick={()=>changePage('assistant')}>Ask assistant <ArrowUpRight size={13}/></button></div><div className="side-foot">KARSHA PLATFORM <span>v1.0 · FRONTEND DEMO</span></div></div></aside>;
 const PageHead=({eyebrow,title,desc,action})=><div className="pagehead"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>;
 const Stat=({icon:Icon,label,value,sub})=><div className="stat"><span className="staticon"><Icon size={18}/></span><div><small>{label}</small><strong>{value}</strong><em>{sub}</em></div></div>;
 const Home=()=> <><PageHead eyebrow="YOUR AGRICULTURE WORKSPACE" title={t.welcome} desc={t.sub} action={<button className="btn primary" onClick={()=>changePage('crops')}>{t.explore}<ArrowRight size={16}/></button>}/><section className="welcome-banner"><div className="banner-copy"><span className="pill pale">KARSHA · GROW WITH CLARITY</span><h2>Good decisions<br/><i>start at the roots.</i></h2><p>Bring field knowledge, useful tools and trusted connections together.</p><button className="btn light" onClick={()=>changePage('assistant')}>{t.ask}<ArrowRight size={15}/></button></div><div className="banner-art"><div className="sun-disc"/><div className="hill h1"/><div className="hill h2"/><div className="hill h3"/><div className="fieldrows"/></div><div className="banner-note"><MapPin size={13}/> Built for agriculture communities</div></section><div className="sectionline"><h2>{t.quick}</h2><span>TOOLS FOR YOUR NEXT STEP</span></div><div className="quickgrid">{[{key:'assistant',icon:MessageCircle,color:'purple',desc:'Get general farming guidance'},{key:'weather',icon:CloudSun,color:'blue',desc:'Check conditions and forecasts'},{key:'soil',icon:FlaskConical,color:'brown',desc:'Record and review soil values'},{key:'disease',icon:ScanSearch,color:'green',desc:'Upload a crop image for review'}].map(x=><button className="quickcard" onClick={()=>changePage(x.key)}><span className={'quickicon '+x.color}><x.icon size={20}/></span><b>{t[x.key]}</b><p>{x.desc}</p><ArrowUpRight size={16}/></button>)}</div><div className="twocol"><section className="panel"><div className="panelhead"><div><span className="eyebrow">LOCAL CONDITIONS</span><h3>{t.weatherTitle}</h3></div><button className="linkbtn" onClick={()=>changePage('weather')}>{t.all}<ArrowRight size={14}/></button></div><div className="weather-summary"><div><span className="weather-place"><MapPin size={13}/>{t.location}</span><strong>29°<small>C</small></strong><p>Partly cloudy · Sample display</p></div><Sun size={54} className="sunicon"/></div><div className="weather-mini"><span><Droplets/>Humidity <b>72%</b></span><span><Wind/>Wind <b>12 km/h</b></span><span><CloudSun/>Rain chance <b>30%</b></span></div><p className="disclaimer">Illustrative sample values — connect a weather API for live data.</p></section><section className="panel"><div className="panelhead"><div><span className="eyebrow">LEARN SOMETHING USEFUL</span><h3>{t.learnTitle}</h3></div><button className="linkbtn" onClick={()=>changePage('learn')}>{t.all}<ArrowRight size={14}/></button></div>{articles.slice(0,2).map(a=><button className="article-row" onClick={()=>changePage('learn')}><span className="article-emoji">{a.emoji}</span><span><b>{a.title}</b><small>{a.cat} · {a.time}</small></span><ChevronRight size={16}/></button>)}</section></div></>;
 const Assistant=()=> <><PageHead eyebrow="KARSHA INTELLIGENCE" title="Your farming companion." desc="Ask questions about cultivation, soil, irrigation and farm practices."/><div className="chat-layout"><div className="chat-info panel"><span className="assistant-badge"><MessageCircle/> AI ASSISTANT</span><h2>Knowledge for<br/><i>every growing season.</i></h2><p>Get clear, accessible general guidance in your selected language. For local decisions, confirm advice with an agricultural expert.</p><div className="suggestions"><b>TRY ASKING</b>{['How can I improve soil health?','What should I consider before planting rice?','How do I plan irrigation efficiently?'].map(s=><button onClick={()=>setChat(s)}>{s}<ArrowUpRight size={14}/></button>)}</div></div><div className="chatbox panel"><div className="chathead"><span className="botavatar"><Sprout/></span><div><b>KARSHA Assistant</b><small><i/> Demo conversation · Backend not connected</small></div></div><div className="messages">{messages.map(m=><div className={'message '+m.from}><span>{m.text}</span></div>)}</div><div className="chatinput"><input value={chat} onChange={e=>setChat(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendChat()} placeholder="Ask about crops, soil, irrigation..."/><button onClick={sendChat}><Send size={17}/></button></div><p className="disclaimer">Demo responses only. Connect a secure AI provider for real answers.</p></div></div></>;
 const Weather=()=> <><PageHead eyebrow="FIELD CONDITIONS" title="Weather & climate" desc="Weather context can help with planning. These are sample values until a live provider is connected." action={<button className="btn secondary" onClick={()=>notify('Connect a weather provider to refresh live conditions.')}><CloudSun size={16}/> Refresh data</button>}/><div className="weather-hero panel"><div><span className="weather-place"><MapPin size={14}/>{t.location}</span><h2>29° <small>C</small></h2><h3>Partly cloudy</h3><p>Saturday · Sample forecast</p></div><Sun size={86} className="sunicon"/></div><div className="statsgrid"><Stat icon={Droplets} label="Humidity" value="72%" sub="Sample value"/><Stat icon={Wind} label="Wind speed" value="12 km/h" sub="Sample value"/><Stat icon={CloudSun} label="Rain probability" value="30%" sub="Sample value"/><Stat icon={ThermometerSun} label="Feels like" value="31° C" sub="Sample value"/></div><section className="panel"><div className="panelhead"><h3>7-day outlook</h3><span className="pill">ILLUSTRATIVE</span></div><div className="forecast">{['Today','Sun','Mon','Tue','Wed','Thu','Fri'].map((d,i)=><div><small>{d}</small>{i===2||i===5?<CloudSun/>:<Sun/>}<b>{[29,30,28,31,29,28,30][i]}°</b><span>{[22,23,22,24,22,21,23][i]}°</span></div>)}</div></section></>;
 const Soil=()=> <><PageHead eyebrow="SOIL INTELLIGENCE" title="Understand your soil." desc="Enter values from a soil test report to organize a simple soil profile."/><div className="form-layout"><section className="panel form-panel"><h3>Soil report details</h3><p className="muted">Use laboratory-tested values where possible. This form does not perform a physical soil test.</p><label>Soil pH<input type="number" min="0" max="14" step=".1" value={soil.ph} onChange={e=>setSoil({...soil,ph:e.target.value})}/></label><div className="formrow">{['nitrogen','phosphorus','potassium'].map(k=><label>{k[0].toUpperCase()+k.slice(1)}<select value={soil[k]} onChange={e=>setSoil({...soil,[k]:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>)}</div><label>Soil moisture<select value={soil.moisture} onChange={e=>setSoil({...soil,moisture:e.target.value})}><option>Low</option><option>Adequate</option><option>High</option></select></label><label>Current / planned crop<input value={soil.crop} onChange={e=>setSoil({...soil,crop:e.target.value})}/></label><button className="btn primary full" onClick={()=>setSoilResult(true)}>{t.analyze}<ArrowRight size={15}/></button></section><section className="panel result-panel"><span className="eyebrow">SOIL PROFILE</span><h3>Your recorded values</h3><div className="ph-display"><strong>{soil.ph||'—'}</strong><span>pH value</span><div className="phbar"><i/></div><small>General reference only; interpretation depends on crop and local conditions.</small></div>{['Nitrogen','Phosphorus','Potassium','Moisture'].map((k,i)=><div className="resultrow"><span>{k}</span><b>{soil[['nitrogen','phosphorus','potassium','moisture'][i]]}</b></div>)}{soilResult&&<div className="notice"><CheckCircle2/> Profile updated locally. No laboratory analysis was performed.</div>}</section></div></>;
 const Crops=()=> <><PageHead eyebrow="CROP PLANNING" title="Find a thoughtful starting point." desc="Add your field context to explore general crop-planning considerations."/><div className="form-layout"><section className="panel form-panel"><h3>Field information</h3><label>Location<input value={cropForm.location} onChange={e=>setCropForm({...cropForm,location:e.target.value})}/></label><label>Soil type<select value={cropForm.soil} onChange={e=>setCropForm({...cropForm,soil:e.target.value})}>{['Clay loam','Sandy loam','Alluvial','Black soil','Red soil','Laterite'].map(x=><option>{x}</option>)}</select></label><label>Growing season<select value={cropForm.season} onChange={e=>setCropForm({...cropForm,season:e.target.value})}>{['Monsoon','Winter','Summer','Year-round'].map(x=><option>{x}</option>)}</select></label><label>Water availability<select value={cropForm.water} onChange={e=>setCropForm({...cropForm,water:e.target.value})}>{['Limited','Moderate','Good','Rain-fed'].map(x=><option>{x}</option>)}</select></label><button className="btn primary full" onClick={()=>setCropResult(true)}>Explore crop options <ArrowRight size={15}/></button></section><section className="panel"><span className="eyebrow">GENERAL STARTING POINTS</span><h3>Crop planning ideas</h3>{(cropResult?['Rice — consider water availability and local season guidance.','Millets — review local varieties and rainfall suitability.','Pulses — check soil conditions and recommended sowing windows.']:['Rice','Millets','Pulses']).map((x,i)=><div className="crop-option"><span className="crop-emoji">{['🌾','🌿','🫘'][i]}</span><div><b>{x}</b><small>{cropResult?'General consideration · Verify with local extension services':'Select Explore crop options to see planning notes'}</small></div><ChevronRight/></div>)}<p className="disclaimer">These are not personalized agronomic recommendations. Validate crop suitability with local agricultural experts and official advisories.</p></section></div></>;
 const Disease=()=> <><PageHead eyebrow="CROP HEALTH SUPPORT" title="Take a closer look." desc="Upload a clear crop or leaf image to prepare a crop-health report interface."/><div className="form-layout"><section className="panel upload-panel"><input ref={fileRef} type="file" accept="image/*" hidden onChange={uploadFile}/><div className="upload-zone" onClick={()=>fileRef.current?.click()}>{image?<img src={image} alt="Uploaded crop preview"/>:<><span className="upload-icon"><ImageIcon/></span><h3>Upload a crop image</h3><p>Choose a clear JPG, PNG or WEBP image.</p><button className="btn secondary">{t.upload}</button></>}<small>Image preview runs locally in this browser.</small></div>{image&&<div className="upload-actions"><button className="btn secondary" onClick={()=>{setImage(null);setDiseaseResult(false)}}><Trash2 size={15}/> Remove image</button><button className="btn primary" onClick={()=>setDiseaseResult(true)}>Prepare demo report <ArrowRight size={15}/></button></div>}</section><section className="panel"><span className="eyebrow">ANALYSIS WORKFLOW</span><h3>What happens next?</h3><div className="step"><b>01</b><span><strong>Upload</strong><small>Add a well-lit image showing the affected plant area.</small></span></div><div className="step"><b>02</b><span><strong>AI review integration</strong><small>A crop-health model must be connected to identify possible issues.</small></span></div><div className="step"><b>03</b><span><strong>Guidance</strong><small>Review possible causes and confirm with an agricultural expert.</small></span></div>{diseaseResult&&<div className="notice"><CheckCircle2/> Image selected. Demo report prepared; no disease diagnosis was performed.</div>}</section></div></>;
 const Market=()=> <><PageHead eyebrow="AGRICULTURE NETWORK" title="Marketplace" desc="Discover agricultural products and services. Listings are sample content for this frontend demo." action={<button className="btn primary" onClick={()=>setModal(true)}><Plus size={16}/> List a product</button>}/><div className="filterbar"><div className="filters"><Filter size={16}/>{['All','Soil care','Irrigation','Seeds','Services'].map(x=><button className={filter===x?'selected':''} onClick={()=>setFilter(x)}>{x}</button>)}</div><span>{filteredProducts.length} listings</span></div><div className="product-grid">{filteredProducts.map((p,i)=><article className="product-card"><div className={'product-art art'+i}><span>{p.icon}</span><small>{p.tag}</small></div><div className="product-info"><small>{p.cat}</small><h3>{p.name}</h3><p>Seller: {p.seller}</p><div><strong>{p.price}</strong><button className="btn small secondary" onClick={()=>enquiry(p.name)}>{t.contact}</button></div></div></article>)}</div>{enquiries.length>0&&<div className="notice"><CheckCircle2/> {enquiries.length} enquiry/enquiries saved in this demo session.</div>}</>;
 const Learn=()=> <><PageHead eyebrow="AGRICULTURAL KNOWLEDGE" title="Learn, grow, share." desc="Practical learning resources for farms and agriculture businesses."/><div className="learn-feature"><div><span className="pill pale">FEATURED GUIDE</span><h2>Healthy soil is the<br/><i>foundation of every harvest.</i></h2><p>Explore the basics of soil structure, organic matter and responsible nutrient management.</p><button className="btn light" onClick={()=>notify('Article reader can be connected to your content CMS.')}>Read the guide <ArrowRight size={15}/></button></div><span className="learn-plant">🌱</span></div><div className="sectionline"><h2>Explore resources</h2><span>LEARNING LIBRARY</span></div><div className="learn-grid">{articles.map(a=><article className="learn-card"><div>{a.emoji}</div><small>{a.cat} · {a.time}</small><h3>{a.title}</h3><button className="linkbtn" onClick={()=>notify('Connect the knowledge hub to publish full articles.')}>Read article <ArrowRight size={14}/></button></article>)}</div></>;
 const RolePage=({kind})=>{const isFarmer=kind==='farmer';return <><PageHead eyebrow={isFarmer?'FARM MANAGEMENT':'AGRI BUSINESS'} title={isFarmer?'Your farm, organized.':'Your business, connected.'} desc={isFarmer?'Keep farm details and crop activities together.':'Manage your business presence and farmer enquiries.'} action={<button className="btn primary" onClick={()=>setModal(true)}>Set up profile <ArrowRight size={15}/></button>}/><div className="statsgrid"><Stat icon={Sprout} label={isFarmer?'Farm records':'Product listings'} value={isFarmer?'01':'04'} sub="Demo workspace"/><Stat icon={CalendarDays} label="Upcoming tasks" value="03" sub="Sample entries"/><Stat icon={MessageCircle} label="Enquiries" value={String(enquiries.length)} sub="This session"/><Stat icon={ShieldCheck} label="Profile status" value={logged?'Active':'Guest'} sub="Frontend demo"/></div><div className="twocol"><section className="panel"><h3>{isFarmer?'Farm overview':'Business overview'}</h3><div className="empty-state"><Sprout/><b>{isFarmer?'Add your first farm':'Set up your business profile'}</b><p>{isFarmer?'Record your location, field size and crops to organize your workspace.':'Add services, contact details and products to prepare your business listing.'}</p><button className="btn secondary" onClick={()=>setModal(true)}>Get started</button></div></section><section className="panel"><h3>Useful shortcuts</h3>{(isFarmer?['Review crop guidance','Record soil values','Check weather']:['Manage marketplace listings','View farmer enquiries','Update business details']).map((x,i)=><button className="shortcut" onClick={()=>changePage(isFarmer?['crops','soil','weather'][i]:'market')}>{x}<ArrowRight size={15}/></button>)}</section></div></>};
 const Admin=()=> <><PageHead eyebrow="PLATFORM MANAGEMENT" title="Admin workspace" desc="Frontend-only admin overview. Production access controls and server authorization are not configured."/><div className="statsgrid"><Stat icon={Users} label="Registered users" value="—" sub="Backend required"/><Stat icon={Store} label="Marketplace listings" value="04" sub="Sample listings"/><Stat icon={BookOpen} label="Learning resources" value="03" sub="Sample content"/><Stat icon={ShieldCheck} label="Platform status" value="Preview" sub="Frontend only"/></div><section className="panel"><h3>Management modules</h3><div className="admin-grid">{['User management','Farmer profiles','Business profiles','Marketplace moderation','Knowledge content','Notifications','Reports & analytics','Platform settings'].map((x,i)=><button onClick={()=>notify('This admin module requires backend implementation.')}><ShieldCheck/><b>{x}</b><ArrowUpRight/></button>)}</div></section></>;
 const render=()=>({home:<Home/>,assistant:<Assistant/>,weather:<Weather/>,soil:<Soil/>,crops:<Crops/>,disease:<Disease/>,market:<Market/>,learn:<Learn/>,farmer:<RolePage kind="farmer"/>,business:<RolePage kind="business"/>,admin:<Admin/>}[page]||<Home/>);
 return <div className="app"><Header/><div className="layout"><Sidebar/><main className="main">{render()}<footer className="footer"><span>© 2026 KARSHA · GROW WITH CLARITY</span><span>Frontend prototype · Live services not connected</span></footer></main></div>{toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}{modal&&<div className="modalback" onClick={()=>setModal(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modalx" onClick={()=>setModal(false)}><X/></button><span className="eyebrow">KARSHA ACCOUNT</span><h2>{logged?'Your profile':'Welcome to KARSHA'}</h2><p className="muted">Frontend demo account setup. Authentication will be connected in the backend phase.</p><label>Your name<input placeholder="Enter your name"/></label><label>Account type<select value={role} onChange={e=>setRole(e.target.value)}><option>Farmer</option><option>Agriculture business</option><option>Service provider</option><option>Administrator (preview only)</option></select></label><button className="btn primary full" onClick={()=>{setLogged(true);setModal(false);notify('Demo profile saved locally.')}}>Continue <ArrowRight size={15}/></button></div></div>}</div>
}
export default App;
=======
import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
>>>>>>> 47e19e67572ccc51ba467e6b7c829ccae108343c

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  CheckCircle2,
  CloudSun,
  Compass,
  ExternalLink,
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
  ScanSearch,
  Search,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
  X,
} from 'lucide-react';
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
];

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState('');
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
  const [analyzingSoil, setAnalyzingSoil] = useState(false);

  const [cropForm, setCropForm] = useState({
    state: 'Tamil Nadu',
    soil_type: 'Red soil',
    ph: '6.8',
    temp_c: '29',
    season: 'Rabi',
    water: 'Moderate',
  });
  const [cropsData, setCropsData] = useState(null);
  const [loadingCrops, setLoadingCrops] = useState(false);
  const [loadingLive, setLoadingLive] = useState(false);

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

  const notify = useCallback((msg) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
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
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImage(dataUrl);
      setImageFile({ name: f.name, base64: dataUrl });
      setDiseaseResult(null);
    };
    reader.readAsDataURL(f);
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
          />
        );
      case 'weather':
        return (
          <WeatherPage
            t={t}
            place={place}
            weather={weather}
            loadingLive={loadingLive}
            onRefresh={() => loadLiveForCoords(place.lat, place.lon, place)}
            onUseGps={() => detectGps(false)}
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
            onRecommend={handleRecommendCrops}
            onSavePlan={handleSaveCropPlan}
            onCheckPrice={(commKey) => {
              setPriceSearchSeed(commKey || '');
              changePage('prices');
            }}
          />
        );
      case 'disease':
        return (
          <DiseasePage
            t={t}
            fileRef={fileRef}
            image={image}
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
          />
        );
      case 'market':
        return (
          <MarketplacePage
            t={t}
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
          />
        );
      case 'business':
        return (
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
      case 'home':
      default:
        return (
          <HomePage
            t={t}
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
            <span>© 2026 KARSHA AI · {t.brandSub}</span>
            <span>{place?.display_name} · SQLite</span>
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

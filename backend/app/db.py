import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

DB_PATH = Path(os.getenv("KARSHA_DB_PATH", Path(__file__).resolve().parent.parent / "karsha.db"))


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000)
    return f"{salt}${dk.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    if not stored_hash or "$" not in stored_hash:
        return False
    salt, hex_dk = stored_hash.split("$", 1)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000)
    return hmac.compare_digest(dk.hex(), hex_dk)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


@contextmanager
def get_conn():
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def rows_to_dicts(rows: List[sqlite3.Row]) -> List[Dict[str, Any]]:
    return [dict(r) for r in rows]


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT DEFAULT '',
                email TEXT DEFAULT '',
                password_hash TEXT DEFAULT '',
                role TEXT DEFAULT 'Farmer',
                state TEXT DEFAULT 'Tamil Nadu',
                district TEXT DEFAULT 'Coimbatore',
                land_size TEXT DEFAULT '',
                language TEXT DEFAULT 'en',
                business_name TEXT DEFAULT '',
                business_desc TEXT DEFAULT '',
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS farms (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                location TEXT NOT NULL,
                state TEXT DEFAULT '',
                lat REAL,
                lon REAL,
                area_acres REAL DEFAULT 1.0,
                soil_type TEXT DEFAULT 'Clay loam',
                irrigation TEXT DEFAULT 'Borewell / Drip',
                current_crop TEXT DEFAULT '',
                notes TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                farm_id INTEGER,
                title TEXT NOT NULL,
                category TEXT DEFAULT 'Field work',
                due_date TEXT DEFAULT '',
                priority TEXT DEFAULT 'Medium',
                status TEXT DEFAULT 'Pending',
                notes TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS soil_reports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                location TEXT NOT NULL,
                lat REAL,
                lon REAL,
                soil_type TEXT DEFAULT 'Loamy',
                ph REAL NOT NULL,
                nitrogen TEXT DEFAULT 'Medium',
                phosphorus TEXT DEFAULT 'Medium',
                potassium TEXT DEFAULT 'Medium',
                organic_carbon REAL,
                clay_pct REAL,
                sand_pct REAL,
                silt_pct REAL,
                moisture TEXT DEFAULT 'Adequate',
                crop TEXT DEFAULT '',
                source TEXT DEFAULT 'User entered',
                analysis_json TEXT DEFAULT '{}',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS crop_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                location TEXT NOT NULL,
                soil_type TEXT DEFAULT '',
                season TEXT DEFAULT '',
                water TEXT DEFAULT '',
                crop_name TEXT NOT NULL,
                match_score INTEGER DEFAULT 0,
                expected_yield TEXT DEFAULT '',
                profit_est TEXT DEFAULT '',
                status TEXT DEFAULT 'Planned',
                notes TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS disease_scans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                crop TEXT DEFAULT 'Unknown crop',
                filename TEXT DEFAULT '',
                health_score INTEGER DEFAULT 0,
                status_label TEXT DEFAULT '',
                diagnosis TEXT DEFAULT '',
                confidence TEXT DEFAULT '',
                engine TEXT DEFAULT '',
                indicators_json TEXT DEFAULT '{}',
                treatments_json TEXT DEFAULT '[]',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS marketplace_listings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                cat TEXT NOT NULL,
                price_label TEXT NOT NULL,
                price_value REAL DEFAULT 0,
                unit TEXT DEFAULT 'unit',
                seller TEXT NOT NULL,
                seller_phone TEXT DEFAULT '',
                location TEXT DEFAULT '',
                tag TEXT DEFAULT 'Local',
                icon TEXT DEFAULT '🌾',
                description TEXT DEFAULT '',
                status TEXT DEFAULT 'Active',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS enquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                listing_id INTEGER,
                product_name TEXT NOT NULL,
                buyer_name TEXT DEFAULT 'Farmer',
                buyer_phone TEXT DEFAULT '',
                message TEXT DEFAULT '',
                status TEXT DEFAULT 'New',
                created_at TEXT NOT NULL,
                FOREIGN KEY (listing_id) REFERENCES marketplace_listings(id) ON DELETE SET NULL
            );

            CREATE TABLE IF NOT EXISTS articles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                cat TEXT NOT NULL,
                read_time TEXT DEFAULT '5 min read',
                emoji TEXT DEFAULT '🌱',
                summary TEXT NOT NULL,
                body TEXT NOT NULL,
                source_url TEXT DEFAULT '',
                bookmarked INTEGER DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL DEFAULT 'default',
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                context_summary TEXT DEFAULT '',
                engine TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );
            """
        )

        # Safe migration for existing karsha.db
        cols = [r[1] for r in conn.execute("PRAGMA table_info(users)").fetchall()]
        if "password_hash" not in cols:
            conn.execute("ALTER TABLE users ADD COLUMN password_hash TEXT DEFAULT ''")

        # Seed initial marketplace listings only once when table is empty
        listing_count = conn.execute("SELECT COUNT(*) FROM marketplace_listings").fetchone()[0]
        if listing_count == 0:
            now = utc_now_iso()
            seed_listings = [
                (
                    "Organic Neem Cake (25 kg)",
                    "Soil care",
                    "₹420",
                    420,
                    "25 kg bag",
                    "Green Roots Co.",
                    "+91 98400 11220",
                    "Coimbatore, Tamil Nadu",
                    "Organic",
                    "🌿",
                    "Cold-pressed neem cake rich in organic nitrogen and natural nematicide properties for soil conditioning.",
                    "Active",
                    now,
                ),
                (
                    "Drip Irrigation Kit (1 Acre)",
                    "Irrigation",
                    "₹2,850",
                    2850,
                    "kit",
                    "AquaFarm Systems",
                    "+91 94430 44510",
                    "Erode, Tamil Nadu",
                    "Popular",
                    "💧",
                    "Complete gravity-fed inline drip starter kit with filter, main line, and pressure-compensating drippers.",
                    "Active",
                    now,
                ),
                (
                    "Paddy Seeds — ADT 43 / Dhan (10 kg)",
                    "Seeds",
                    "₹780",
                    780,
                    "10 kg pack",
                    "Thanjai Seeds",
                    "+91 98940 77881",
                    "Thanjavur, Tamil Nadu",
                    "Certified",
                    "🌾",
                    "High-yielding short-duration paddy variety (110 days) suitable for Kuruvai / Kharif seasons.",
                    "Active",
                    now,
                ),
                (
                    "Complete NPK + pH Soil Testing",
                    "Services",
                    "₹350",
                    350,
                    "sample",
                    "AgriLab Tamil Nadu",
                    "+91 97890 33445",
                    "Madurai, Tamil Nadu",
                    "Service",
                    "🧪",
                    "Laboratory analysis covering pH, EC, Organic Carbon, N, P, K, and key micronutrients with report card.",
                    "Active",
                    now,
                ),
                (
                    "Vermicompost Enriched (50 kg)",
                    "Soil care",
                    "₹360",
                    360,
                    "50 kg bag",
                    "Kaveri Bio Inputs",
                    "+91 96290 88212",
                    "Trichy, Tamil Nadu",
                    "Organic",
                    "🪱",
                    "Nutrient-rich earthworm compost with beneficial microbes for vegetables, banana, sugarcane, and orchard crops.",
                    "Active",
                    now,
                ),
                (
                    "Solar Insect Light Trap",
                    "Equipment",
                    "₹1,490",
                    1490,
                    "unit",
                    "SmartField Tech",
                    "+91 90030 55421",
                    "Salem, Tamil Nadu",
                    "New",
                    "☀️",
                    "Auto dusk-to-dawn UV solar pest trap that reduces nocturnal moth and stem borer load without chemicals.",
                    "Active",
                    now,
                ),
            ]
            conn.executemany(
                """
                INSERT INTO marketplace_listings
                (name, cat, price_label, price_value, unit, seller, seller_phone, location, tag, icon, description, status, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                seed_listings,
            )

        # Seed initial articles only once when table is empty
        article_count = conn.execute("SELECT COUNT(*) FROM articles").fetchone()[0]
        if article_count == 0:
            now = utc_now_iso()
            seed_articles = [
                (
                    "A practical guide to soil health and pH balance",
                    "Soil management",
                    "6 min read",
                    "🌱",
                    "How to read pH, NPK, and organic carbon values from your soil report and take practical corrective action.",
                    (
                        "Healthy soil is the foundation of consistent yield and lower input cost. Before applying any fertilizer, "
                        "check your soil pH and organic carbon.\n\n"
                        "1. Ideal pH range: Most crops thrive between pH 6.0 and 7.5. Below 5.5, phosphorus becomes locked up — "
                        "apply agricultural lime (calcium carbonate) based on a lab recommendation. Above 8.2 (alkaline/sodic soils), "
                        "gypsum and green manure help improve structure and drainage.\n\n"
                        "2. Build organic matter: Adding farmyard manure (FYM), compost, vermicompost, or growing green manure crops "
                        "like daincha or sunhemp boosts water holding capacity and microbial activity.\n\n"
                        "3. Balanced NPK: Excess urea increases leaf growth and pest susceptibility while reducing root strength. "
                        "Split nitrogen into 3–4 doses and place phosphorus/potash as basal application near the root zone.\n\n"
                        "4. Soil testing every 2–3 years: Use the official Soil Health Card portal or your nearest Krishi Vigyan Kendra (KVK) "
                        "for free or subsidized laboratory testing."
                    ),
                    "https://soilhealth.dac.gov.in/",
                    0,
                    now,
                ),
                (
                    "Planning smart irrigation during dry spells",
                    "Water management",
                    "5 min read",
                    "💧",
                    "Save 35–55% water using drip scheduling, mulching, and live soil moisture/rain forecasts.",
                    (
                        "Water scarcity makes irrigation timing critical. Irrigating based on weather and soil moisture rather than "
                        "a fixed calendar saves both water and electricity.\n\n"
                        "1. Check 7-day rain forecasts: If rain probability exceeds 60% with more than 10 mm expected, delay irrigation "
                        "by 24–48 hours.\n\n"
                        "2. Switch to micro-irrigation: Drip irrigation delivers water directly to the root zone, cutting evaporation losses "
                        "and weed growth. Small/marginal farmers can receive up to 55–100% subsidy under PMKSY (Per Drop More Crop) "
                        "depending on state norms.\n\n"
                        "3. Mulching keeps roots cool: Crop residue or biodegradable mulch reduces soil temperature by 3–5°C and locks "
                        "moisture for 3–4 extra days.\n\n"
                        "4. Best time to water: Early morning (5–9 AM) minimizes evaporation and fungal disease risk compared to late evening."
                    ),
                    "https://pmksy.gov.in/",
                    0,
                    now,
                ),
                (
                    "Identifying and managing common rice crop stress",
                    "Crop health",
                    "7 min read",
                    "🌾",
                    "Spot early yellowing, blast lesions, bacterial blight, and stem borer damage before yield loss happens.",
                    (
                        "Rice responds strongly to early intervention when leaf stress appears.\n\n"
                        "1. Yellowing of older leaves: Often signals nitrogen deficiency. Apply top-dressed urea only after checking "
                        "leaf color chart (LCC) readings rather than blindly.\n\n"
                        "2. Spindle-shaped grey spots with brown margins: Typical of Rice Blast fungus (Magnaporthe oryzae). Avoid excess "
                        "nitrogen, maintain proper spacing, and consult KVK for tricyclazole or bio-fungicide (Pseudomonas fluorescens) schedules.\n\n"
                        "3. Dead heart / white earheads: Caused by stem borer. Install solar light traps or pheromone traps (5/acre) and "
                        "conserve beneficial insects.\n\n"
                        "4. Drying tips with yellow-to-straw stripes: Can indicate Bacterial Leaf Blight — drain standing water temporarily "
                        "and avoid spraying urea during active outbreaks."
                    ),
                    "https://agritech.tnau.ac.in/",
                    0,
                    now,
                ),
                (
                    "How to sell your harvest at the best mandi & global rates",
                    "Markets & finance",
                    "5 min read",
                    "📈",
                    "Compare local mandi prices with MSP and global commodity trends before selling your produce.",
                    (
                        "Good farming is half the journey — getting the right price secures your income.\n\n"
                        "1. Track MSP & local mandi auctions: Always check your nearest mandi's modal price on e-NAM or Agmarknet "
                        "before agreeing to farm-gate quotes from middlemen.\n\n"
                        "2. Grade and dry properly: Grain moisture above 14% often leads to steep price deductions at procurement centers.\n\n"
                        "3. Watch global benchmarks: Crops like rice, wheat, cotton, coffee, soybean, sugar, and maize track international "
                        "futures and export demand. Rising global prices often push domestic mandi rates upward in the following weeks.\n\n"
                        "4. Use warehouse receipt financing: Instead of distress-selling at harvest lows, store graded produce in WDRA-accredited "
                        "warehouses and take short-term pledge credit until prices recover."
                    ),
                    "https://www.enam.gov.in/",
                    0,
                    now,
                ),
                (
                    "Complete guide to Kisan Credit Card (KCC) & 4% interest loans",
                    "Schemes & credit",
                    "4 min read",
                    "🏦",
                    "Eligibility, documents, interest subvention rules, and direct official portals for low-cost farm credit.",
                    (
                        "The Kisan Credit Card (KCC) provides timely working capital for seeds, fertilizers, pesticides, and harvest expenses.\n\n"
                        "1. Interest rate advantage: Base short-term crop loan interest is 7% p.a. Farmers who repay promptly receive an extra "
                        "3% interest subvention — bringing the effective rate down to just 4% p.a. (up to ₹3 lakh).\n\n"
                        "2. Collateral-free limit: Loans up to ₹2 lakh (recently revised from ₹1.6 lakh by RBI) require no collateral security.\n\n"
                        "3. Documents needed: Aadhaar, PAN/voter ID, land ownership/lease record (Chitta/Adangal/Patta/7/12), passport photo, "
                        "and bank passbook.\n\n"
                        "4. Apply online: Use the official JanSamarth portal, PM-KISAN portal, or visit your nearest cooperative / commercial bank."
                    ),
                    "https://www.jansamarth.in/",
                    0,
                    now,
                ),
            ]
            conn.executemany(
                """
                INSERT INTO articles
                (title, cat, read_time, emoji, summary, body, source_url, bookmarked, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                seed_articles,
            )

        # Ensure a clean welcome message exists if chat is empty
        msg_count = conn.execute("SELECT COUNT(*) FROM chat_messages WHERE session_id = 'default'").fetchone()[0]
        if msg_count == 0:
            conn.execute(
                """
                INSERT INTO chat_messages (session_id, role, content, context_summary, engine, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    "default",
                    "bot",
                    (
                        "Vanakkam! I am **KARSHA AI**, your real-time farming assistant. "
                        "Ask me **anything you want** — in **English, Tamil (தமிழ்), Tanglish, or Hindi**! "
                        "I use your live location, weather, soil profile, crop options, local & global market prices, "
                        "and government scheme details to give tailored answers."
                    ),
                    "Ready for live context",
                    "KARSHA AI",
                    utc_now_iso(),
                ),
            )

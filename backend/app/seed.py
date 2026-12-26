from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Article, ChatMessage, FarmTask, Product
from .services import WELCOME_MESSAGES


def seed_database(db: Session) -> None:
    if db.scalar(select(func.count(Product.id))) == 0:
        db.add_all(
            [
                Product(
                    name="Organic Neem Cake",
                    category="Soil care",
                    price_display="₹420",
                    price_value=420,
                    seller="Green Roots Co.",
                    tag="Organic",
                    icon="🌿",
                    description="Natural neem cake soil conditioner suitable for basal application.",
                ),
                Product(
                    name="Drip Irrigation Kit",
                    category="Irrigation",
                    price_display="₹2,850",
                    price_value=2850,
                    seller="AquaFarm Systems",
                    tag="Popular",
                    icon="💧",
                    description="Starter drip kit designed to deliver water efficiently to the root zone.",
                ),
                Product(
                    name="Paddy Seeds — ADT Dhan",
                    category="Seeds",
                    price_display="₹780",
                    price_value=780,
                    seller="Thanjai Seeds",
                    tag="Seeds",
                    icon="🌾",
                    description="Quality paddy seed pack; confirm regional variety guidance before sowing.",
                ),
                Product(
                    name="Soil Testing Service",
                    category="Services",
                    price_display="₹350",
                    price_value=350,
                    seller="AgriLab Tamil Nadu",
                    tag="Service",
                    icon="🧪",
                    description="Basic laboratory soil pH and NPK test reporting package.",
                ),
            ]
        )

    if db.scalar(select(func.count(Article.id))) == 0:
        db.add_all(
            [
                Article(
                    title="A practical guide to soil health",
                    category="Soil management",
                    read_time="6 min read",
                    emoji="🌱",
                    featured=True,
                    summary=(
                        "Explore the basics of soil structure, organic matter and responsible "
                        "nutrient management."
                    ),
                    body=(
                        "Healthy soil holds water, feeds roots, and supports beneficial microbes. "
                        "Start every season with a soil test to check pH and primary nutrients (N, P, K).\n\n"
                        "Build organic matter gradually with compost, farmyard manure, or crop residue "
                        "mulching. Avoid heavy tillage when soil is wet, and rotate deep-rooted crops "
                        "with legumes to reduce compaction and nutrient depletion."
                    ),
                ),
                Article(
                    title="Planning irrigation during dry spells",
                    category="Water management",
                    read_time="4 min read",
                    emoji="💧",
                    featured=False,
                    summary="Simple routines to protect moisture and prioritize sensitive crop stages.",
                    body=(
                        "During low-rainfall periods, prioritize irrigation during flowering and "
                        "grain-filling stages when moisture stress affects yield the most.\n\n"
                        "Irrigate in early morning or late evening to cut evaporation losses, "
                        "inspect lines for leaks, and mulch around row crops to keep topsoil cooler."
                    ),
                ),
                Article(
                    title="Understanding common rice crop stress",
                    category="Crop health",
                    read_time="8 min read",
                    emoji="🌾",
                    featured=False,
                    summary="Recognize early signs of water, nutrient, or pest stress in paddy fields.",
                    body=(
                        "Yellowing leaves, stunted tillers, or uneven field patches can signal "
                        "nitrogen deficiency, drainage issues, salinity, or pest pressure.\n\n"
                        "Walk your field weekly, inspect leaf undersides, and compare affected "
                        "spots against healthy areas before deciding on any intervention. Consult "
                        "a local extension officer for accurate diagnosis."
                    ),
                ),
            ]
        )

    if db.scalar(select(func.count(ChatMessage.id))) == 0:
        db.add(ChatMessage(sender="bot", text=WELCOME_MESSAGES["en"], lang="en"))

    if db.scalar(select(func.count(FarmTask.id))) == 0:
        db.add_all(
            [
                FarmTask(title="Collect topsoil sample for pH testing", role_scope="farmer", due_label="This week"),
                FarmTask(title="Inspect drip lines and emitter flow", role_scope="farmer", due_label="In 3 days"),
                FarmTask(title="Review monsoon sowing calendar", role_scope="farmer", due_label="Next week"),
                FarmTask(title="Update seasonal seed stock pricing", role_scope="business", due_label="This week"),
                FarmTask(title="Respond to open farmer enquiries", role_scope="business", due_label="Today"),
                FarmTask(title="Verify product descriptions in catalog", role_scope="business", due_label="Next week"),
            ]
        )

    db.commit()

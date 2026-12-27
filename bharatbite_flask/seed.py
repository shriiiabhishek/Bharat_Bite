"""Seed script for BharatBite Phase 1 SQLite database.

Run once after setting up the virtual environment:
    python seed.py
"""
from decimal import Decimal

from app import create_app
from extensions import db
from models import Category, FestivalOffer, Headquarters, Product, State

STATES_AND_UTS = [
    ("Andhra Pradesh", "AP", "South India", False, "Telugu"),
    ("Arunachal Pradesh", "AR", "Northeast India", False, "English"),
    ("Assam", "AS", "Northeast India", False, "Assamese"),
    ("Bihar", "BR", "East India", False, "Hindi"),
    ("Chhattisgarh", "CG", "Central India", False, "Hindi"),
    ("Goa", "GA", "West India", False, "Konkani"),
    ("Gujarat", "GJ", "West India", False, "Gujarati"),
    ("Haryana", "HR", "North India", False, "Hindi"),
    ("Himachal Pradesh", "HP", "North India", False, "Hindi"),
    ("Jharkhand", "JH", "East India", False, "Hindi"),
    ("Karnataka", "KA", "South India", False, "Kannada"),
    ("Kerala", "KL", "South India", False, "Malayalam"),
    ("Madhya Pradesh", "MP", "Central India", False, "Hindi"),
    ("Maharashtra", "MH", "West India", False, "Marathi"),
    ("Manipur", "MN", "Northeast India", False, "Manipuri"),
    ("Meghalaya", "ML", "Northeast India", False, "English"),
    ("Mizoram", "MZ", "Northeast India", False, "English"),
    ("Nagaland", "NL", "Northeast India", False, "English"),
    ("Odisha", "OD", "East India", False, "Odia"),
    ("Punjab", "PB", "North India", False, "Punjabi"),
    ("Rajasthan", "RJ", "North India", False, "Hindi"),
    ("Sikkim", "SK", "Northeast India", False, "Nepali"),
    ("Tamil Nadu", "TN", "South India", False, "Tamil"),
    ("Telangana", "TS", "South India", False, "Telugu"),
    ("Tripura", "TR", "Northeast India", False, "Bengali"),
    ("Uttar Pradesh", "UP", "North India", False, "Hindi"),
    ("Uttarakhand", "UK", "North India", False, "Hindi"),
    ("West Bengal", "WB", "East India", False, "Bengali"),
    ("Andaman and Nicobar Islands", "AN", "Union Territory", True, "Hindi"),
    ("Chandigarh", "CH", "Union Territory", True, "Punjabi"),
    ("Dadra and Nagar Haveli and Daman and Diu", "DN", "Union Territory", True, "Gujarati"),
    ("Delhi (NCT)", "DL", "North India", True, "Hindi"),
    ("Jammu and Kashmir", "JK", "North India", True, "Urdu"),
    ("Ladakh", "LA", "North India", True, "Hindi"),
    ("Lakshadweep", "LD", "Union Territory", True, "Malayalam"),
    ("Puducherry", "PY", "South India", True, "Tamil"),
]

PROPOSED_HQS = [
    ("North India HQ", "BB-HQ-DEL", "North India", "New Delhi", "DL"),
    ("Central India HQ", "BB-HQ-IDR", "Central India", "Indore", "MP"),
    ("West India HQ", "BB-HQ-BOM", "West India", "Mumbai", "MH"),
    ("South India HQ", "BB-HQ-BLR", "South India", "Bengaluru", "KA"),
    ("East India HQ", "BB-HQ-CCU", "East India", "Kolkata", "WB"),
    ("Northeast India HQ", "BB-HQ-GAU", "Northeast India", "Guwahati", "AS"),
]

CATEGORIES = [
    ("Indian Meals", "indian-meals", 1),
    ("South Indian", "south-indian", 2),
    ("North Indian", "north-indian", 3),
    ("Fast Food", "fast-food", 4),
    ("Beverages", "beverages", 5),
    ("Ice Cream & Desserts", "desserts", 6),
    ("Hotel Essentials", "hotel-essentials", 7),
]

INITIAL_PRODUCTS = [
    ("Indori Poha & Jalebi", "indian-meals", "MP", "Steamed flattened rice topped with sev, pomegranate, lime and saffron jalebi.", "120.00", "Plate", True),
    ("Dal Baati Churma", "north-indian", "RJ", "Baked wheat baatis glazed in ghee served with panchmel dal and almond churma.", "240.00", "Plate", True),
    ("Masala Dosa", "south-indian", "TN", "Crisp golden fermented crepe folded with spiced potato masala, chutneys and sambar.", "110.00", "Plate", True),
    ("Special Royal Veg Thali", "indian-meals", "UP", "Paneer butter masala, slow-cooked dal makhani, jeera rice, butter roti and gulab jamun.", "290.00", "Plate", False),
    ("Khaman Dhokla", "indian-meals", "GJ", "Steamed gram flour cakes tempered with mustard seeds, green chili and coriander.", "95.00", "Plate", True),
    ("Rasgulla & Mishti Doi", "desserts", "WB", "Soft chhena dumplings in light cardamom syrup paired with caramelized sweet yogurt.", "140.00", "Plate", True),
    ("Masala Chai", "beverages", "AS", "Assam tea simmered with crushed green cardamom, fresh ginger and creamy milk.", "35.00", "Glass", False),
    ("Mineral Water", "hotel-essentials", None, "Packaged sealed drinking water bottle suitable for dining and hotel rooms.", "20.00", "Bottle", False),
]

FESTIVALS = [
    ("Normal Day", "All India", "0.00", "Standard regional menu pricing with home-state specialty offers active.", "default", True),
    ("Diwali", "All India", "15.00", "Festive celebration savings across thalis, sweets and family platters (configurable dates).", "diwali", False),
    ("Holi", "North & Central India", "12.00", "Seasonal savings on beverages, thandai pairings and festive snacks (configurable dates).", "holi", False),
    ("Pongal", "South India", "12.00", "Harvest menu celebration savings on South Indian platters (configurable dates).", "pongal", False),
    ("Durga Puja", "East India", "15.00", "Puja bhog specials and sweet box savings (configurable dates).", "puja", False),
    ("New Year", "All India", "10.00", "Year-end celebration dining and catering offer (configurable dates).", "newyear", False),
]


def run_seed():
    app = create_app()
    with app.app_context():
        db.create_all()

        state_map = {}
        for name, code, region, is_ut, lang in STATES_AND_UTS:
            state = State.query.filter_by(code=code).first()
            if not state:
                state = State(
                    name=name,
                    code=code,
                    region=region,
                    is_union_territory=is_ut,
                    default_language=lang,
                    is_active=True,
                )
                db.session.add(state)
            state_map[code] = state
        db.session.flush()

        for hq_name, code, zone, city, state_code in PROPOSED_HQS:
            if not Headquarters.query.filter_by(code=code).first():
                db.session.add(
                    Headquarters(
                        name=hq_name,
                        code=code,
                        zone=zone,
                        city_name=city,
                        state_id=state_map[state_code].id,
                        contact_email=f"{code.lower()}@example.invalid",
                        is_active=True,
                        is_proposed=True,
                    )
                )

        cat_map = {}
        for name, slug, order in CATEGORIES:
            cat = Category.query.filter_by(slug=slug).first()
            if not cat:
                cat = Category(name=name, slug=slug, sort_order=order)
                db.session.add(cat)
            cat_map[slug] = cat
        db.session.flush()

        for name, cat_slug, st_code, desc, price, unit, is_regional in INITIAL_PRODUCTS:
            if not Product.query.filter_by(name=name).first():
                db.session.add(
                    Product(
                        name=name,
                        category_id=cat_map[cat_slug].id,
                        origin_state_id=state_map[st_code].id if st_code else None,
                        description=desc,
                        regular_price=Decimal(price),
                        unit=unit,
                        is_famous_regional=is_regional,
                        is_available=True,
                    )
                )

        for name, region, pct, msg, theme_key, is_active in FESTIVALS:
            if not FestivalOffer.query.filter_by(name=name).first():
                db.session.add(
                    FestivalOffer(
                        name=name,
                        region=region,
                        discount_percent=Decimal(pct),
                        banner_message=msg,
                        theme_key=theme_key,
                        is_active=is_active,
                    )
                )

        db.session.commit()
        print(
            f"Seeded {State.query.count()} states/UTs, "
            f"{Headquarters.query.count()} proposed HQs, "
            f"{Category.query.count()} categories, "
            f"{Product.query.count()} products, "
            f"{FestivalOffer.query.count()} festival configs."
        )


if __name__ == "__main__":
    run_seed()

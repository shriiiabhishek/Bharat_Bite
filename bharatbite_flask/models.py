from datetime import datetime, timezone

from extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class State(db.Model):
    """Indian states and union territories (28 States + 8 UTs)."""

    __tablename__ = "states"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True, index=True)
    code = db.Column(db.String(10), nullable=False, unique=True)
    region = db.Column(db.String(40), nullable=False)
    is_union_territory = db.Column(db.Boolean, default=False, nullable=False)
    default_language = db.Column(db.String(50), nullable=False, default="Hindi")
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    headquarters = db.relationship("Headquarters", back_populates="state", lazy=True)
    products = db.relationship("Product", back_populates="origin_state", lazy=True)


class Headquarters(db.Model):
    """Proposed configurable regional headquarters (not claimed real offices)."""

    __tablename__ = "headquarters"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(20), nullable=False, unique=True, index=True)
    zone = db.Column(db.String(60), nullable=False)
    city_name = db.Column(db.String(80), nullable=False)
    state_id = db.Column(db.Integer, db.ForeignKey("states.id"), nullable=False)
    contact_email = db.Column(db.String(120), nullable=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    is_proposed = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    state = db.relationship("State", back_populates="headquarters")


class Category(db.Model):
    """Food and hospitality product categories."""

    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    slug = db.Column(db.String(80), nullable=False, unique=True, index=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    products = db.relationship("Product", back_populates="category", lazy=True)


class Product(db.Model):
    """Phase 1 catalog table for regional dishes and hospitality essentials."""

    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(140), nullable=False, index=True)
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=False)
    origin_state_id = db.Column(db.Integer, db.ForeignKey("states.id"), nullable=True)
    description = db.Column(db.Text, nullable=False, default="")
    regular_price = db.Column(db.Numeric(10, 2), nullable=False)
    unit = db.Column(db.String(30), nullable=False, default="Plate")
    is_famous_regional = db.Column(db.Boolean, default=False, nullable=False)
    is_available = db.Column(db.Boolean, default=True, nullable=False)
    stock_quantity = db.Column(db.Integer, default=50, nullable=False)
    created_at = db.Column(db.DateTime, default=utcnow, nullable=False)

    category = db.relationship("Category", back_populates="products")
    origin_state = db.relationship("State", back_populates="products")


class FestivalOffer(db.Model):
    """Configurable Indian festival calendar entries and discount rules."""

    __tablename__ = "festival_offers"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    region = db.Column(db.String(80), nullable=False, default="All India")
    discount_percent = db.Column(db.Numeric(5, 2), nullable=False, default=0)
    banner_message = db.Column(db.String(220), nullable=False, default="")
    theme_key = db.Column(db.String(40), nullable=False, default="default")
    is_active = db.Column(db.Boolean, default=False, nullable=False)
    start_date = db.Column(db.Date, nullable=True)
    end_date = db.Column(db.Date, nullable=True)

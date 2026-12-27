import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
INSTANCE_DIR = BASE_DIR / "instance"
INSTANCE_DIR.mkdir(exist_ok=True)


class Config:
    """Base configuration for BharatBite Phase 1 (Flask + SQLite)."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-bharatbite-change-in-production")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", f"sqlite:///{INSTANCE_DIR / 'bharatbite.db'}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
    }

    # Brand & Localization Defaults
    APP_NAME = "BharatBite"
    TAGLINE = "One India. Every Taste. Every Celebration."
    DEFAULT_COUNTRY = "India"
    DEFAULT_CURRENCY = "INR"
    DEFAULT_TAX_RATE = 0.05  # 5% GST default (configurable per branch/product)
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8 MB upload ceiling

    # Discount Stacking Policy (Phase 1 default: transparent, no double-counting)
    REGIONAL_DISCOUNT_PERCENT = 10.0
    ALLOW_DISCOUNT_STACKING = False

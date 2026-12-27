from decimal import Decimal
from flask import Flask, jsonify, render_template, request

from config import Config
from extensions import db, login_manager
from models import Category, FestivalOffer, Headquarters, Product, State


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id):
        # User authentication model is introduced in Phase 3.
        return None

    with app.app_context():
        db.create_all()

    @app.route("/")
    def index():
        states = State.query.order_by(State.name.asc()).all()
        headquarters = Headquarters.query.filter_by(is_active=True).all()
        categories = Category.query.order_by(Category.sort_order.asc()).all()
        products = Product.query.filter_by(is_available=True).all()
        active_festival = FestivalOffer.query.filter_by(is_active=True).first()
        stats = {
            "states_count": len(states),
            "hq_count": len(headquarters),
            "categories_count": len(categories),
            "products_count": len(products),
        }
        return render_template(
            "index.html",
            app_name=app.config["APP_NAME"],
            tagline=app.config["TAGLINE"],
            states=states,
            headquarters=headquarters,
            categories=categories,
            products=products,
            active_festival=active_festival,
            stats=stats,
        )

    @app.route("/api/health")
    def api_health():
        return jsonify({"status": "ok", "app": app.config["APP_NAME"], "phase": 1})

    @app.route("/api/locations")
    def api_locations():
        states = State.query.order_by(State.name.asc()).all()
        hqs = Headquarters.query.filter_by(is_active=True).all()
        return jsonify(
            {
                "states": [
                    {
                        "id": s.id,
                        "name": s.name,
                        "code": s.code,
                        "region": s.region,
                        "default_language": s.default_language,
                        "is_union_territory": s.is_union_territory,
                    }
                    for s in states
                ],
                "headquarters": [
                    {
                        "id": h.id,
                        "name": h.name,
                        "code": h.code,
                        "zone": h.zone,
                        "city_name": h.city_name,
                        "is_proposed": h.is_proposed,
                    }
                    for h in hqs
                ],
            }
        )

    @app.route("/api/products")
    def api_products():
        selected_state_code = request.args.get("state", "").upper()
        active_festival = FestivalOffer.query.filter_by(is_active=True).first()
        festival_pct = (
            Decimal(active_festival.discount_percent) if active_festival else Decimal("0")
        )
        regional_pct = Decimal(str(app.config["REGIONAL_DISCOUNT_PERCENT"]))

        products = Product.query.filter_by(is_available=True).all()
        payload = []
        for p in products:
            base = Decimal(p.regular_price)
            origin_code = p.origin_state.code if p.origin_state else None
            eligible_regional = (
                p.is_famous_regional
                and selected_state_code
                and origin_code == selected_state_code
            )
            applied_regional = regional_pct if eligible_regional else Decimal("0")
            applied_festival = festival_pct

            # Single best discount rule (no accidental double-discounting in Phase 1).
            if not app.config["ALLOW_DISCOUNT_STACKING"]:
                effective_pct = max(applied_regional, applied_festival)
            else:
                effective_pct = min(applied_regional + applied_festival, Decimal("40"))

            discount_amt = (base * effective_pct / Decimal("100")).quantize(Decimal("0.01"))
            final_price = (base - discount_amt).quantize(Decimal("0.01"))

            payload.append(
                {
                    "id": p.id,
                    "name": p.name,
                    "category": p.category.name,
                    "origin_state": p.origin_state.name if p.origin_state else "All India",
                    "origin_code": origin_code,
                    "description": p.description,
                    "unit": p.unit,
                    "regular_price": float(base),
                    "regional_discount_pct": float(applied_regional),
                    "festival_discount_pct": float(applied_festival),
                    "effective_discount_pct": float(effective_pct),
                    "final_price": float(final_price),
                    "is_famous_regional": p.is_famous_regional,
                }
            )
        return jsonify({"products": payload})

    return app


app = create_app()

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)

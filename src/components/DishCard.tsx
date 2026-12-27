import { useState } from "react";
import {
  calculateProductPricing,
  ProductRecord,
} from "../data/bharatbiteData";

interface DishCardProps {
  product: ProductRecord;
  selectedStateCode: string;
  festivalDiscountPct: number;
  festivalName: string;
  quantityInCart: number;
  onAddToCart: (product: ProductRecord) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onBuyNow: (product: ProductRecord) => void;
  isCustom?: boolean;
  index: number;
}

export function DishCard({
  product,
  selectedStateCode,
  festivalDiscountPct,
  festivalName,
  quantityInCart,
  onAddToCart,
  onUpdateQty,
  onBuyNow,
  isCustom,
  index,
}: DishCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const pricing = calculateProductPricing(
    product,
    selectedStateCode,
    festivalDiscountPct
  );

  const showImage = Boolean(product.image) && !imgFailed;

  return (
    <article
      className={`bb-food-card bb-anim-card ${pricing.isHomeRegion ? "is-home-highlight" : ""}`}
      style={{ animationDelay: `${Math.min(index * 35, 220)}ms` }}
    >
      <div className="bb-food-media">
        {showImage ? (
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="bb-food-svg-fallback" role="img" aria-label={product.name}>
            <svg
              width="72"
              height="72"
              viewBox="0 0 80 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="40" cy="40" r="34" stroke="#143628" strokeOpacity="0.28" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="24" fill="#143628" fillOpacity="0.1" stroke="#D96B27" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="9" fill="#D96B27" fillOpacity="0.82" />
            </svg>
            <span
              style={{
                fontFamily: "var(--bb-font-display)",
                fontSize: "0.95rem",
                fontWeight: 600,
                marginTop: 8,
              }}
            >
              {product.hindiName || product.name}
            </span>
          </div>
        )}
      </div>

      <div className="bb-food-body">
        <div className="bb-food-meta">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.originStateName}</span>
          {isCustom && (
            <>
              <span aria-hidden="true">·</span>
              <span className="bb-food-meta-highlight">Added by you</span>
            </>
          )}
          {!isCustom && pricing.isHomeRegion && (
            <>
              <span aria-hidden="true">·</span>
              <span className="bb-food-meta-highlight">Home Region</span>
            </>
          )}
        </div>

        <h3 className="bb-food-name">{product.name}</h3>
        <p className="bb-food-desc">{product.description}</p>

        <div className="bb-food-footer" style={{ flexWrap: "wrap" }}>
          <div className="bb-price-stack">
            <div className="bb-price-row">
              <span className="bb-price-final">₹{pricing.finalPrice.toFixed(2)}</span>
              {pricing.effectivePct > 0 && (
                <span className="bb-price-orig">₹{product.regularPrice.toFixed(2)}</span>
              )}
              <span style={{ fontSize: "0.75rem", color: "var(--bb-ink-muted)" }}>
                / {product.unit}
              </span>
            </div>
            {pricing.effectivePct > 0 && (
              <span className="bb-price-note">
                {pricing.appliedSource === "regional"
                  ? `${pricing.effectivePct}% Regional Offer`
                  : `${pricing.effectivePct}% ${festivalName} Offer`}
              </span>
            )}
          </div>

          <div className="bb-card-actions">
            {quantityInCart > 0 ? (
              <div className="bb-qty-control" aria-label={`Quantity for ${product.name}`}>
                <button
                  type="button"
                  className="bb-qty-btn"
                  onClick={() => onUpdateQty(product.id, -1)}
                  aria-label={`Decrease quantity of ${product.name}`}
                >
                  −
                </button>
                <span className="bb-qty-value">{quantityInCart}</span>
                <button
                  type="button"
                  className="bb-qty-btn"
                  onClick={() => onUpdateQty(product.id, 1)}
                  aria-label={`Increase quantity of ${product.name}`}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="bb-btn bb-btn-outline bb-btn-sm"
                onClick={() => onAddToCart(product)}
              >
                Add
              </button>
            )}
            <button
              type="button"
              className="bb-btn bb-btn-primary bb-btn-sm"
              onClick={() => onBuyNow(product)}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

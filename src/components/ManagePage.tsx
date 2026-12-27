import { FormEvent, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  CATERING_IMAGE,
  CATERING_PACKAGES,
  FESTIVAL_PRESETS,
  FestivalPreset,
  ProductRecord,
  REGIONAL_DISCOUNT_PERCENT,
} from "../data/bharatbiteData";
import { FlaskBlueprintSection } from "./FlaskBlueprintSection";

interface ManagePageProps {
  products: ProductRecord[];
  customProductIds: string[];
  activeFestival: FestivalPreset;
  onSelectFestival: (id: string) => void;
  onOpenAddProduct: () => void;
  onEditProduct: (product: ProductRecord) => void;
  onDeleteProduct: (productId: string) => void;
  onToast: (msg: string) => void;
}

export function ManagePage({
  products,
  customProductIds,
  activeFestival,
  onSelectFestival,
  onOpenAddProduct,
  onEditProduct,
  onDeleteProduct,
  onToast,
}: ManagePageProps) {
  const [tab, setTab] = useState<"products" | "festivals" | "catering" | "flask">("products");

  // Catering state
  const [eventType, setEventType] = useState("Wedding");
  const [eventGuests, setEventGuests] = useState(150);
  const [eventPackageId, setEventPackageId] = useState(CATERING_PACKAGES[1].id);
  const [eventDiet, setEventDiet] = useState("Vegetarian");
  const [eventVenue, setEventVenue] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventContact, setEventContact] = useState("");
  const [cateringSubmitted, setCateringSubmitted] = useState<string | null>(null);
  const [cateringError, setCateringError] = useState<string | null>(null);
  const [cateringImgFailed, setCateringImgFailed] = useState(false);

  const activePackage =
    CATERING_PACKAGES.find((p) => p.id === eventPackageId) ?? CATERING_PACKAGES[0];
  const estimatedCateringTotal = eventGuests * activePackage.perPlate;

  const handleCateringSubmit = (e: FormEvent) => {
    e.preventDefault();
    setCateringError(null);
    setCateringSubmitted(null);

    if (!eventDate) {
      setCateringError("Please choose an event date.");
      return;
    }
    if (!eventVenue.trim()) {
      setCateringError("Please enter the city or venue address.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(eventContact.trim())) {
      setCateringError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setCateringSubmitted(
      `Quotation prepared for ${eventType} (${eventGuests} guests, ${eventDiet}, ${activePackage.name}) in ${eventVenue}. Estimated base value: ₹${estimatedCateringTotal.toLocaleString("en-IN")}.`
    );
    onToast("Catering quotation request saved");
  };

  return (
    <section className="bb-view-shell">
      <div className="bb-container">
        <div className="bb-section-header" style={{ marginBottom: 20 }}>
          <div>
            <h2 className="bb-section-title">Manage &amp; Setup</h2>
            <p className="bb-section-desc">
              Configure products, festival offers, catering quotes, and Phase 1 Python/Flask source
              files in one organized place.
            </p>
          </div>
        </div>

        <div className="bb-filter-bar" role="tablist" aria-label="Manage tabs">
          {[
            { key: "products", label: `Manage Products (${products.length})` },
            { key: "festivals", label: "Festival Offers" },
            { key: "catering", label: "Wedding & Catering" },
            { key: "flask", label: "Flask Phase 1 Files" },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              className={`bb-filter-tab ${tab === item.key ? "is-active" : ""}`}
              onClick={() => setTab(item.key as typeof tab)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "products" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
                marginBottom: 16,
              }}
            >
              <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--bb-ink-secondary)" }}>
                Any product you add or edit here updates immediately in the Products shopping view.
              </p>
              <button
                type="button"
                className="bb-btn bb-btn-primary bb-btn-sm"
                onClick={onOpenAddProduct}
              >
                <Plus size={15} />
                Add Product
              </button>
            </div>

            <div className="bb-manage-table-wrap">
              <table className="bb-manage-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Origin State</th>
                    <th>Price</th>
                    <th>Type</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const isCustom = customProductIds.includes(product.id);
                    return (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                        </td>
                        <td>{product.category}</td>
                        <td>{product.originStateName}</td>
                        <td className="bb-mono">
                          ₹{product.regularPrice.toFixed(2)} / {product.unit}
                        </td>
                        <td>{isCustom ? "Added by you" : product.isFamousRegional ? "Regional" : "Standard"}</td>
                        <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                          <button
                            type="button"
                            className="bb-icon-btn"
                            style={{ marginRight: 6 }}
                            aria-label={`Edit ${product.name}`}
                            onClick={() => onEditProduct(product)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="bb-icon-btn"
                            aria-label={`Delete ${product.name}`}
                            onClick={() => onDeleteProduct(product.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "festivals" && (
          <div
            style={{
              background: "var(--bb-green)",
              borderRadius: "var(--bb-radius-md)",
              padding: 28,
              color: "#fbf8f3",
            }}
          >
            <h3
              style={{
                fontFamily: "var(--bb-font-display)",
                fontSize: "1.5rem",
                margin: "0 0 8px",
              }}
            >
              Active Festival Theme: {activeFestival.name}
            </h3>
            <p style={{ margin: "0 0 24px", fontSize: "0.9rem", color: "rgba(251,248,243,0.8)" }}>
              Switching a festival here immediately updates the top banner and recalculates prices
              in Products and Checkout (single highest discount applies—never double-discounted).
            </p>
            <div className="bb-festival-grid">
              {FESTIVAL_PRESETS.map((fest) => (
                <button
                  key={fest.id}
                  type="button"
                  className={`bb-festival-card ${activeFestival.id === fest.id ? "is-active" : ""}`}
                  onClick={() => {
                    onSelectFestival(fest.id);
                    onToast(`${fest.name} offer activated (${fest.discountPercent}%)`);
                  }}
                >
                  <div className="bb-festival-card-meta">
                    {fest.region} · {fest.dateNote}
                  </div>
                  <h4 className="bb-festival-card-title">
                    {fest.name}{" "}
                    <span className="bb-mono" style={{ fontSize: "0.95rem", color: fest.accentColor }}>
                      {fest.discountPercent > 0 ? `${fest.discountPercent}%` : "Standard"}
                    </span>
                  </h4>
                  <p className="bb-festival-card-desc">{fest.bannerMessage}</p>
                </button>
              ))}
            </div>
            <div className="bb-rule-note">
              <span>
                Discount Policy: Best single offer applies (Regional {REGIONAL_DISCOUNT_PERCENT}%
                vs. Festival {activeFestival.discountPercent}%).
              </span>
            </div>
          </div>
        )}

        {tab === "catering" && (
          <div className="bb-catering-layout">
            <div className="bb-catering-media">
              {!cateringImgFailed ? (
                <img
                  src={CATERING_IMAGE}
                  alt="Indian wedding catering buffet spread"
                  referrerPolicy="no-referrer"
                  onError={() => setCateringImgFailed(true)}
                />
              ) : (
                <div style={{ width: "100%", height: "100%", background: "var(--bb-green-deep)" }} />
              )}
            </div>

            <form className="bb-form-panel" onSubmit={handleCateringSubmit} noValidate>
              <div className="bb-form-grid">
                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventType">
                    Event Category
                  </label>
                  <select
                    id="mEventType"
                    className="bb-select"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  >
                    <option>Wedding</option>
                    <option>Reception</option>
                    <option>Engagement</option>
                    <option>Birthday</option>
                    <option>Corporate Event</option>
                    <option>Festival Party</option>
                  </select>
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventGuests">
                    Guest Count
                  </label>
                  <input
                    id="mEventGuests"
                    type="number"
                    min={20}
                    max={5000}
                    className="bb-input bb-tabular"
                    value={eventGuests}
                    onChange={(e) => setEventGuests(Math.max(20, Number(e.target.value) || 20))}
                  />
                </div>

                <div className="bb-field bb-field-full">
                  <label className="bb-label" htmlFor="mEventPkg">
                    Catering Package
                  </label>
                  <select
                    id="mEventPkg"
                    className="bb-select"
                    value={eventPackageId}
                    onChange={(e) => setEventPackageId(e.target.value)}
                  >
                    {CATERING_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} — ₹{pkg.perPlate} / plate
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventDiet">
                    Food Preference
                  </label>
                  <select
                    id="mEventDiet"
                    className="bb-select"
                    value={eventDiet}
                    onChange={(e) => setEventDiet(e.target.value)}
                  >
                    <option>Vegetarian</option>
                    <option>Jain Pure Veg</option>
                    <option>Veg &amp; Non-Veg</option>
                  </select>
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventDate">
                    Event Date
                  </label>
                  <input
                    id="mEventDate"
                    type="date"
                    className="bb-input"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventVenue">
                    City / Venue
                  </label>
                  <input
                    id="mEventVenue"
                    type="text"
                    className="bb-input"
                    placeholder="e.g. Indore Heritage Lawn"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="mEventContact">
                    Contact Mobile
                  </label>
                  <input
                    id="mEventContact"
                    type="tel"
                    className="bb-input"
                    placeholder="10-digit mobile number"
                    value={eventContact}
                    onChange={(e) => setEventContact(e.target.value)}
                  />
                </div>
              </div>

              {cateringError && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "14px 0 0" }}>
                  {cateringError}
                </p>
              )}

              {cateringSubmitted && (
                <p className="bb-alert-success" style={{ marginTop: 14, marginBottom: 0 }}>
                  {cateringSubmitted}
                </p>
              )}

              <div className="bb-quote-summary">
                <div>
                  <div style={{ fontSize: "0.78rem", color: "var(--bb-ink-muted)" }}>
                    Estimated Base Value
                  </div>
                  <div className="bb-quote-total">
                    ₹{estimatedCateringTotal.toLocaleString("en-IN")}
                  </div>
                </div>
                <button type="submit" className="bb-btn bb-btn-primary">
                  Prepare Quotation
                </button>
              </div>
            </form>
          </div>
        )}

        {tab === "flask" && (
          <div style={{ marginInline: -24 }}>
            <FlaskBlueprintSection />
          </div>
        )}
      </div>
    </section>
  );
}

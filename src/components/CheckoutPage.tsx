import { FormEvent, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  calculateProductPricing,
  FestivalPreset,
  HeadquartersRecord,
  ProductRecord,
  StateRecord,
} from "../data/bharatbiteData";

export interface CartEntry {
  product: ProductRecord;
  quantity: number;
}

interface CheckoutPageProps {
  items: CartEntry[];
  selectedState: StateRecord;
  selectedCity: string;
  selectedHQ: HeadquartersRecord;
  selectedServiceType: string;
  activeFestival: FestivalPreset;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  onCustomerNameChange: (v: string) => void;
  onCustomerMobileChange: (v: string) => void;
  onCustomerAddressChange: (v: string) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onBrowseProducts: () => void;
  onChangeLocation: () => void;
  onPlaceOrder: (payload: { paymentMethod: string; notes: string }) => void;
}

const PAYMENT_METHODS = ["Cash on Delivery", "UPI / QR", "Card"];

export function CheckoutPage({
  items,
  selectedState,
  selectedCity,
  selectedHQ,
  selectedServiceType,
  activeFestival,
  customerName,
  customerMobile,
  customerAddress,
  onCustomerNameChange,
  onCustomerMobileChange,
  onCustomerAddressChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onBrowseProducts,
  onChangeLocation,
  onPlaceOrder,
}: CheckoutPageProps) {
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const computedLines = items.map((entry) => {
    const pricing = calculateProductPricing(
      entry.product,
      selectedState.code,
      activeFestival.discountPercent
    );
    return {
      ...entry,
      pricing,
      origTotal: entry.product.regularPrice * entry.quantity,
      lineDiscount: pricing.discountAmount * entry.quantity,
      finalLineTotal: pricing.finalPrice * entry.quantity,
    };
  });

  const subtotal = computedLines.reduce((sum, l) => sum + l.origTotal, 0);
  const regionalSavings = computedLines
    .filter((l) => l.pricing.appliedSource === "regional")
    .reduce((sum, l) => sum + l.lineDiscount, 0);
  const festivalSavings = computedLines
    .filter((l) => l.pricing.appliedSource === "festival")
    .reduce((sum, l) => sum + l.lineDiscount, 0);
  const taxableAmount = subtotal - regionalSavings - festivalSavings;
  const gstAmount = Math.round(taxableAmount * 0.05 * 100) / 100;
  const finalTotal = Math.round((taxableAmount + gstAmount) * 100) / 100;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError("Add at least one product before placing an order.");
      return;
    }
    if (!customerName.trim()) {
      setFormError("Please enter your full name (saved once for future orders).");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(customerMobile.trim())) {
      setFormError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (selectedServiceType !== "Takeaway & Parcel" && !customerAddress.trim()) {
      setFormError("Please enter your delivery address or table/room number.");
      return;
    }

    onPlaceOrder({ paymentMethod, notes });
  };

  if (items.length === 0) {
    return (
      <section className="bb-view-shell">
        <div className="bb-container">
          <div className="bb-checkout-panel" style={{ textAlign: "center", paddingBlock: 56 }}>
            <h2 className="bb-section-title" style={{ marginBottom: 10 }}>
              Your Cart is Empty
            </h2>
            <p
              className="bb-section-desc"
              style={{ marginInline: "auto", marginBottom: 24 }}
            >
              Choose dishes or your own added products from Step 2 to review pricing and place
              an order.
            </p>
            <button
              type="button"
              className="bb-btn bb-btn-primary"
              onClick={onBrowseProducts}
            >
              Go to Products
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bb-view-shell">
      <div className="bb-container">
        <div className="bb-section-header" style={{ marginBottom: 24 }}>
          <div>
            <h2 className="bb-section-title">Cart &amp; Checkout</h2>
            <p className="bb-section-desc">
              Review your items, confirm delivery details once, and place your order.
            </p>
          </div>
          <button
            type="button"
            className="bb-btn bb-btn-outline bb-btn-sm"
            onClick={onBrowseProducts}
          >
            Add More Items
          </button>
        </div>

        <div className="bb-context-banner">
          <span>
            Delivering to <strong>{selectedCity}, {selectedState.name}</strong> ·{" "}
            {selectedHQ.name} · {selectedServiceType}
          </span>
          <button type="button" className="bb-btn bb-btn-ghost bb-btn-sm" onClick={onChangeLocation}>
            Change Location
          </button>
        </div>

        <form className="bb-checkout-grid" onSubmit={handleSubmit} noValidate>
          <div style={{ display: "grid", gap: 24 }}>
            {/* Items */}
            <div className="bb-checkout-panel">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <h3 style={{ margin: 0, fontFamily: "var(--bb-font-display)", fontSize: "1.25rem", color: "var(--bb-green)" }}>
                  Order Items ({items.reduce((s, i) => s + i.quantity, 0)})
                </h3>
                <button
                  type="button"
                  className="bb-btn bb-btn-ghost bb-btn-sm"
                  onClick={onClearCart}
                >
                  Clear Cart
                </button>
              </div>

              {computedLines.map((line) => (
                <div key={line.product.id} className="bb-cart-item">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>{line.product.name}</p>
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontSize: "0.78rem",
                        color: "var(--bb-ink-muted)",
                      }}
                      className="bb-tabular"
                    >
                      ₹{line.pricing.finalPrice.toFixed(2)} / {line.product.unit}
                      {line.pricing.effectivePct > 0 && (
                        <span style={{ color: "var(--bb-saffron)" }}>
                          {" "}
                          · {line.pricing.effectivePct}% {line.pricing.appliedSource}
                        </span>
                      )}
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="bb-qty-control">
                      <button
                        type="button"
                        className="bb-qty-btn"
                        onClick={() => onUpdateQty(line.product.id, -1)}
                        aria-label={`Decrease quantity of ${line.product.name}`}
                      >
                        −
                      </button>
                      <span className="bb-qty-value">{line.quantity}</span>
                      <button
                        type="button"
                        className="bb-qty-btn"
                        onClick={() => onUpdateQty(line.product.id, 1)}
                        aria-label={`Increase quantity of ${line.product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <span className="bb-mono" style={{ minWidth: 74, textAlign: "right", fontSize: "0.88rem", fontWeight: 600 }}>
                      ₹{line.finalLineTotal.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      className="bb-icon-btn"
                      onClick={() => onRemoveItem(line.product.id)}
                      aria-label={`Remove ${line.product.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Customer Details (entered once and remembered) */}
            <div className="bb-checkout-panel">
              <h3 style={{ margin: "0 0 6px", fontFamily: "var(--bb-font-display)", fontSize: "1.25rem", color: "var(--bb-green)" }}>
                Customer &amp; Delivery Details
              </h3>
              <p style={{ margin: "0 0 18px", fontSize: "0.84rem", color: "var(--bb-ink-muted)" }}>
                Entered once and automatically reused for your next order.
              </p>

              <div className="bb-form-grid">
                <div className="bb-field">
                  <label className="bb-label" htmlFor="chkName">
                    Full Name
                  </label>
                  <input
                    id="chkName"
                    type="text"
                    className="bb-input"
                    value={customerName}
                    onChange={(e) => onCustomerNameChange(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="chkMobile">
                    Mobile Number
                  </label>
                  <input
                    id="chkMobile"
                    type="tel"
                    className="bb-input"
                    value={customerMobile}
                    onChange={(e) => onCustomerMobileChange(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>

                <div className="bb-field bb-field-full">
                  <label className="bb-label" htmlFor="chkAddress">
                    Delivery Address / Room or Table Number
                  </label>
                  <input
                    id="chkAddress"
                    type="text"
                    className="bb-input"
                    value={customerAddress}
                    onChange={(e) => onCustomerAddressChange(e.target.value)}
                    placeholder={`Address in ${selectedCity}, ${selectedState.name}`}
                  />
                </div>

                <div className="bb-field bb-field-full">
                  <label className="bb-label" htmlFor="chkNotes">
                    Special Instructions (optional)
                  </label>
                  <input
                    id="chkNotes"
                    type="text"
                    className="bb-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Less spicy, extra chutney"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Summary & Pay */}
          <div className="bb-checkout-panel" style={{ position: "sticky", top: 92 }}>
            <h3 style={{ margin: "0 0 16px", fontFamily: "var(--bb-font-display)", fontSize: "1.25rem", color: "var(--bb-green)" }}>
              Bill Summary
            </h3>

            <div className="bb-summary-line">
              <span>Subtotal</span>
              <span className="bb-mono">₹{subtotal.toFixed(2)}</span>
            </div>
            {regionalSavings > 0 && (
              <div className="bb-summary-line" style={{ color: "var(--bb-saffron)" }}>
                <span>Regional Specialty Discount</span>
                <span className="bb-mono">−₹{regionalSavings.toFixed(2)}</span>
              </div>
            )}
            {festivalSavings > 0 && (
              <div className="bb-summary-line" style={{ color: "var(--bb-saffron)" }}>
                <span>{activeFestival.name} Festival Discount</span>
                <span className="bb-mono">−₹{festivalSavings.toFixed(2)}</span>
              </div>
            )}
            <div className="bb-summary-line">
              <span>GST (5%)</span>
              <span className="bb-mono">₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="bb-summary-total">
              <span>Total Payable</span>
              <span className="bb-mono">₹{finalTotal.toFixed(2)}</span>
            </div>

            <div className="bb-label" style={{ marginTop: 18 }}>
              Payment Method
            </div>
            <div className="bb-payment-grid" role="radiogroup" aria-label="Payment method">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  role="radio"
                  aria-checked={paymentMethod === method}
                  className={`bb-payment-option ${paymentMethod === method ? "is-active" : ""}`}
                  onClick={() => setPaymentMethod(method)}
                >
                  {method}
                </button>
              ))}
            </div>

            {formError && (
              <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "0 0 12px" }}>
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="bb-btn bb-btn-primary"
              style={{ width: "100%", paddingBlock: 13 }}
            >
              Place Order — ₹{finalTotal.toFixed(2)}
            </button>

            <p style={{ margin: "12px 0 0", fontSize: "0.75rem", color: "var(--bb-ink-muted)" }}>
              Completing this creates your Order ID and printable invoice locally. Payment gateway
              integration is simulated in this preview.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

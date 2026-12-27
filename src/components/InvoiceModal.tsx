import { Printer, X } from "lucide-react";

export interface PlacedOrderLine {
  productId: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  discountPct: number;
  finalLineTotal: number;
}

export interface PlacedOrder {
  orderId: string;
  invoiceNumber: string;
  userId?: string;
  createdAt: string;
  customerName: string;
  customerMobile: string;
  address: string;
  stateName: string;
  stateCode: string;
  city: string;
  hqName: string;
  hqCode: string;
  serviceType: string;
  paymentMethod: string;
  paymentStatus: string;
  status: "Confirmed" | "Preparing" | "Ready" | "Completed";
  festivalName: string;
  notes: string;
  items: PlacedOrderLine[];
  subtotal: number;
  regionalSavings: number;
  festivalSavings: number;
  gstAmount: number;
  finalTotal: number;
}

interface InvoiceModalProps {
  order: PlacedOrder | null;
  onClose: () => void;
}

export function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  if (!order) return null;

  return (
    <div
      className="bb-backdrop bb-backdrop-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bb-modal bb-modal-anim bb-printable-invoice">
        <div className="bb-panel-header bb-no-print">
          <h2 className="bb-panel-title">Tax Invoice · {order.invoiceNumber}</h2>
          <button
            type="button"
            className="bb-icon-btn"
            onClick={onClose}
            aria-label="Close invoice"
          >
            <X size={18} />
          </button>
        </div>

        <div className="bb-panel-body">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 16,
              paddingBottom: 16,
              borderBottom: "1px solid var(--bb-border)",
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: "var(--bb-font-display)",
                  fontSize: "1.45rem",
                  fontWeight: 700,
                  color: "var(--bb-green)",
                  margin: 0,
                }}
              >
                BharatBite
              </p>
              <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: "var(--bb-ink-muted)" }}>
                {order.hqName} ({order.hqCode}) · {order.city}, {order.stateName}
              </p>
            </div>
            <div style={{ textAlign: "right", fontSize: "0.8rem" }} className="bb-mono">
              <div style={{ fontWeight: 600 }}>{order.invoiceNumber}</div>
              <div style={{ color: "var(--bb-ink-muted)" }}>{order.orderId}</div>
              <div style={{ color: "var(--bb-ink-muted)" }}>{order.createdAt}</div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
              marginTop: 14,
              fontSize: "0.83rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ color: "var(--bb-ink-muted)", fontSize: "0.74rem" }}>Billed To</div>
              <strong>{order.customerName}</strong>
              <div className="bb-mono" style={{ fontSize: "0.78rem" }}>
                {order.customerMobile}
              </div>
              {order.address && (
                <div style={{ color: "var(--bb-ink-secondary)", fontSize: "0.78rem", maxWidth: 260 }}>
                  {order.address}
                </div>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ color: "var(--bb-ink-muted)", fontSize: "0.74rem" }}>
                Payment &amp; Fulfillment
              </div>
              <strong>
                {order.paymentMethod} · {order.paymentStatus}
              </strong>
              <div style={{ fontSize: "0.78rem", color: "var(--bb-ink-secondary)" }}>
                {order.serviceType} · {order.status}
              </div>
            </div>
          </div>

          <table className="bb-invoice-table">
            <thead>
              <tr>
                <th>Item</th>
                <th className="num">Qty</th>
                <th className="num">Unit</th>
                <th className="num">Discount</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((line) => (
                <tr key={line.productId}>
                  <td>{line.name}</td>
                  <td className="num">{line.quantity}</td>
                  <td className="num">₹{line.unitPrice.toFixed(2)}</td>
                  <td className="num">{line.discountPct}%</td>
                  <td className="num">₹{line.finalLineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ maxWidth: 260, marginLeft: "auto" }}>
            <div className="bb-summary-line">
              <span>Subtotal</span>
              <span className="bb-mono">₹{order.subtotal.toFixed(2)}</span>
            </div>
            {order.regionalSavings > 0 && (
              <div className="bb-summary-line">
                <span>Regional Discount</span>
                <span className="bb-mono">−₹{order.regionalSavings.toFixed(2)}</span>
              </div>
            )}
            {order.festivalSavings > 0 && (
              <div className="bb-summary-line">
                <span>{order.festivalName} Offer</span>
                <span className="bb-mono">−₹{order.festivalSavings.toFixed(2)}</span>
              </div>
            )}
            <div className="bb-summary-line">
              <span>GST (5%)</span>
              <span className="bb-mono">₹{order.gstAmount.toFixed(2)}</span>
            </div>
            <div className="bb-summary-total">
              <span>Total Paid</span>
              <span className="bb-mono">₹{order.finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {order.notes && (
            <p style={{ marginTop: 12, fontSize: "0.78rem", color: "var(--bb-ink-secondary)" }}>
              <strong>Special Instructions:</strong> {order.notes}
            </p>
          )}

          <p style={{ marginTop: 16, fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>
            Simulated local order receipt for preview purposes. No real bank charge was made.
          </p>
        </div>

        <div
          className="bb-panel-footer bb-no-print"
          style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}
        >
          <button
            type="button"
            className="bb-btn bb-btn-outline bb-btn-sm"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="bb-btn bb-btn-forest bb-btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={15} />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}

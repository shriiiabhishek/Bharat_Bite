import { PlacedOrder } from "./InvoiceModal";

interface OrdersPageProps {
  orders: PlacedOrder[];
  justPlacedOrderId: string | null;
  onViewInvoice: (order: PlacedOrder) => void;
  onAdvanceStatus: (orderId: string) => void;
  onReorder: (order: PlacedOrder) => void;
  onBrowseProducts: () => void;
}

const NEXT_STATUS: Record<PlacedOrder["status"], PlacedOrder["status"] | null> = {
  Confirmed: "Preparing",
  Preparing: "Ready",
  Ready: "Completed",
  Completed: null,
};

export function OrdersPage({
  orders,
  justPlacedOrderId,
  onViewInvoice,
  onAdvanceStatus,
  onReorder,
  onBrowseProducts,
}: OrdersPageProps) {
  return (
    <section className="bb-view-shell">
      <div className="bb-container">
        <div className="bb-section-header" style={{ marginBottom: 24 }}>
          <div>
            <h2 className="bb-section-title">My Orders &amp; Invoices</h2>
            <p className="bb-section-desc">
              Every completed purchase appears here with its permanent invoice snapshot, status
              updates, and one-click reorder.
            </p>
          </div>
          <button
            type="button"
            className="bb-btn bb-btn-outline bb-btn-sm"
            onClick={onBrowseProducts}
          >
            New Order
          </button>
        </div>

        {justPlacedOrderId && (
          <div className="bb-alert-success" role="status">
            <strong>Order placed successfully ({justPlacedOrderId}).</strong> Your invoice is saved
            below and ready to print anytime.
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bb-checkout-panel" style={{ textAlign: "center", paddingBlock: 56 }}>
            <h3 style={{ margin: "0 0 8px", fontFamily: "var(--bb-font-display)", color: "var(--bb-green)" }}>
              No Orders Yet
            </h3>
            <p style={{ margin: "0 0 22px", color: "var(--bb-ink-muted)", fontSize: "0.92rem" }}>
              Add items from the Products screen and complete checkout to see your orders and
              invoices here.
            </p>
            <button
              type="button"
              className="bb-btn bb-btn-primary"
              onClick={onBrowseProducts}
            >
              Browse Products
            </button>
          </div>
        ) : (
          orders.map((order) => {
            const nextStatus = NEXT_STATUS[order.status];
            return (
              <article key={order.orderId} className="bb-order-card bb-anim-card">
                <div className="bb-order-header">
                  <div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--bb-ink-muted)",
                        marginBottom: 4,
                      }}
                    >
                      <span className="bb-mono">{order.orderId}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="bb-mono">{order.invoiceNumber}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{order.createdAt}</span>
                    </div>
                    <h3
                      style={{
                        margin: 0,
                        fontFamily: "var(--bb-font-display)",
                        fontSize: "1.2rem",
                        color: "var(--bb-green)",
                      }}
                    >
                      {order.customerName} — {order.city}, {order.stateName}
                    </h3>
                    <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "var(--bb-ink-secondary)" }}>
                      Status: <strong>{order.status}</strong> · {order.paymentMethod} ({order.paymentStatus})
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>
                      Total Paid
                    </div>
                    <div
                      className="bb-mono"
                      style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--bb-green)" }}
                    >
                      ₹{order.finalTotal.toFixed(2)}
                    </div>
                  </div>
                </div>

                <ul className="bb-order-items-list">
                  {order.items.map((item) => (
                    <li key={item.productId}>
                      <span>
                        <strong>{item.quantity}×</strong> {item.name}
                      </span>
                      <span className="bb-mono">₹{item.finalLineTotal.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <div className="bb-order-footer">
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="bb-btn bb-btn-forest bb-btn-sm"
                      onClick={() => onViewInvoice(order)}
                    >
                      View / Print Invoice
                    </button>
                    <button
                      type="button"
                      className="bb-btn bb-btn-outline bb-btn-sm"
                      onClick={() => onReorder(order)}
                    >
                      Order Again
                    </button>
                  </div>

                  {nextStatus && (
                    <button
                      type="button"
                      className="bb-btn bb-btn-ghost bb-btn-sm"
                      onClick={() => onAdvanceStatus(order.orderId)}
                    >
                      Mark as {nextStatus} →
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

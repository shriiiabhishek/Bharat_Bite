import { useEffect, useMemo, useState } from "react";
import { Check, Menu, Mic, Plus, Search, ShoppingBag, X } from "lucide-react";
import {
  calculateProductPricing,
  FESTIVAL_PRESETS,
  HERO_IMAGE,
  INDIAN_LANGUAGES,
  ProductRecord,
  PRODUCTS as DEFAULT_PRODUCTS,
  PROPOSED_HEADQUARTERS,
  REGIONAL_DISCOUNT_PERCENT,
  SERVICE_TYPES,
  STATES_AND_UTS,
  UI_TRANSLATIONS,
} from "./data/bharatbiteData";
import { AddProductModal } from "./components/AddProductModal";
import { AuthPage } from "./components/AuthPage";
import { CartEntry, CheckoutPage } from "./components/CheckoutPage";
import { DishCard } from "./components/DishCard";
import { InvoiceModal, PlacedOrder } from "./components/InvoiceModal";
import { ManagePage } from "./components/ManagePage";
import { OrdersPage } from "./components/OrdersPage";
import { VoiceAssistantModal } from "./components/VoiceAssistantModal";
import {
  getSessionUserId,
  loadUsers,
  saveUsers,
  setSessionUserId,
  UserAccount,
  validateLocationMatch,
} from "./utils/authStorage";

type ActiveView = "location" | "auth" | "products" | "checkout" | "orders" | "manage";

const STORAGE_KEYS = {
  setupDone: "bb_setup_done_v2",
  stateCode: "bb_state_code_v2",
  city: "bb_city_v2",
  hqId: "bb_hq_id_v2",
  serviceType: "bb_service_type_v2",
  language: "bb_language_v2",
  festivalId: "bb_festival_id_v2",
  products: "bb_products_v2",
  customIds: "bb_custom_product_ids_v2",
  cart: "bb_cart_v2",
  orders: "bb_orders_v2",
  customer: "bb_customer_v2",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getInitialUser(): UserAccount | null {
  const sessionId = getSessionUserId();
  if (!sessionId) return null;
  const users = loadUsers();
  return users.find((u) => u.id === sessionId) ?? null;
}

export default function App() {
  const [setupCompleted, setSetupCompleted] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.setupDone, false)
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => getInitialUser());
  const [postAuthTarget, setPostAuthTarget] = useState<ActiveView>("products");
  const [authRedirectNotice, setAuthRedirectNotice] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>(() => {
    const hasSetup = readStorage(STORAGE_KEYS.setupDone, false);
    const hasUser = Boolean(getInitialUser());
    if (!hasSetup) return "location";
    if (!hasUser) return "auth";
    return "products";
  });

  // Saved Location (configured once, editable anytime)
  const [selectedStateCode, setSelectedStateCode] = useState<string>(() =>
    readStorage(STORAGE_KEYS.stateCode, "MP")
  );
  const [selectedCity, setSelectedCity] = useState<string>(() =>
    readStorage(STORAGE_KEYS.city, "Indore")
  );
  const [selectedHQId, setSelectedHQId] = useState<string>(() =>
    readStorage(STORAGE_KEYS.hqId, "hq-idr")
  );
  const [selectedServiceType, setSelectedServiceType] = useState<string>(() =>
    readStorage(STORAGE_KEYS.serviceType, SERVICE_TYPES[0])
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>(() =>
    readStorage(STORAGE_KEYS.language, "English")
  );
  const [activeFestivalId, setActiveFestivalId] = useState<string>(() =>
    readStorage(STORAGE_KEYS.festivalId, "normal")
  );

  // Saved Products (seeded defaults + user-added/edited items)
  const [products, setProducts] = useState<ProductRecord[]>(() =>
    readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
  );
  const [customProductIds, setCustomProductIds] = useState<string[]>(() =>
    readStorage(STORAGE_KEYS.customIds, [])
  );

  // Saved Cart & Orders
  const [cart, setCart] = useState<CartEntry[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<PlacedOrder[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );

  // Saved Customer Profile (auto-populated from authenticated user)
  const savedCustomer = readStorage(STORAGE_KEYS.customer, {
    name: "",
    mobile: "",
    address: "",
  });
  const [customerName, setCustomerName] = useState(
    currentUser?.fullName || savedCustomer.name
  );
  const [customerMobile, setCustomerMobile] = useState(
    currentUser?.mobile || savedCustomer.mobile
  );
  const [customerAddress, setCustomerAddress] = useState(
    currentUser?.fullAddress || savedCustomer.address
  );

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductRecord | null>(null);
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<PlacedOrder | null>(null);
  const [justPlacedOrderId, setJustPlacedOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Persist changes automatically
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.setupDone, JSON.stringify(setupCompleted));
  }, [setupCompleted]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.stateCode, JSON.stringify(selectedStateCode));
    localStorage.setItem(STORAGE_KEYS.city, JSON.stringify(selectedCity));
    localStorage.setItem(STORAGE_KEYS.hqId, JSON.stringify(selectedHQId));
    localStorage.setItem(STORAGE_KEYS.serviceType, JSON.stringify(selectedServiceType));
    localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(selectedLanguage));
  }, [selectedStateCode, selectedCity, selectedHQId, selectedServiceType, selectedLanguage]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.festivalId, JSON.stringify(activeFestivalId));
  }, [activeFestivalId]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    localStorage.setItem(STORAGE_KEYS.customIds, JSON.stringify(customProductIds));
  }, [products, customProductIds]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.customer,
      JSON.stringify({ name: customerName, mobile: customerMobile, address: customerAddress })
    );
  }, [customerName, customerMobile, customerAddress]);

  const selectedState = useMemo(
    () => STATES_AND_UTS.find((s) => s.code === selectedStateCode) ?? STATES_AND_UTS[12],
    [selectedStateCode]
  );
  const selectedHQ = useMemo(
    () => PROPOSED_HEADQUARTERS.find((h) => h.id === selectedHQId) ?? PROPOSED_HEADQUARTERS[1],
    [selectedHQId]
  );
  const activeFestival = useMemo(
    () => FESTIVAL_PRESETS.find((f) => f.id === activeFestivalId) ?? FESTIVAL_PRESETS[0],
    [activeFestivalId]
  );

  const locationValidation = useMemo(
    () =>
      currentUser
        ? validateLocationMatch(selectedState.code, selectedCity, currentUser)
        : null,
    [currentUser, selectedState.code, selectedCity]
  );

  const userOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((o) => !o.userId || o.userId === currentUser.id);
  }, [orders, currentUser]);

  const t = UI_TRANSLATIONS[selectedLanguage] ?? UI_TRANSLATIONS.English;

  useEffect(() => {
    document.documentElement.style.setProperty("--bb-festival-banner-bg", activeFestival.bannerBg);
    document.documentElement.style.setProperty(
      "--bb-festival-banner-accent",
      activeFestival.accentColor
    );
  }, [activeFestival]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => setToast(msg);

  const handleStateChange = (newCode: string) => {
    setSelectedStateCode(newCode);
    const nextState = STATES_AND_UTS.find((s) => s.code === newCode);
    if (nextState) {
      setSelectedCity(nextState.cities[0] ?? nextState.name);
      const matchingHQ = PROPOSED_HEADQUARTERS.find((h) => h.stateCode === newCode);
      if (matchingHQ) setSelectedHQId(matchingHQ.id);
    }
  };

  const goToView = (view: ActiveView) => {
    setMobileMenuOpen(false);
    if (view !== "orders") setJustPlacedOrderId(null);

    if ((view === "checkout" || view === "orders") && !currentUser) {
      setPostAuthTarget(view);
      setAuthRedirectNotice(
        view === "checkout"
          ? "Please sign in or register once to proceed to checkout."
          : "Please sign in to view your orders and invoices."
      );
      setActiveView("auth");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setAuthRedirectNotice(null);
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 1 completion -> routes to Step 2 Auth if signed out, or validates location if signed in
  const handleConfirmLocation = () => {
    setSetupCompleted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!currentUser) {
      setPostAuthTarget("products");
      setAuthRedirectNotice(
        `Location saved (${selectedCity}, ${selectedState.name}). Now sign in or register to verify your account.`
      );
      setActiveView("auth");
      showToast(`Location saved · Please sign in to continue`);
      return;
    }

    const validation = validateLocationMatch(selectedState.code, selectedCity, currentUser);
    if (!validation.isValid) {
      setActiveView("auth");
      showToast("Location differs from your saved address — please confirm.");
      return;
    }

    setActiveView("products");
    showToast(`Location verified: ${selectedCity}, ${selectedState.name}`);
  };

  // Auth lifecycle handlers
  const handleAuthSuccess = (user: UserAccount) => {
    setSessionUserId(user.id);
    setCurrentUser(user);
    setCustomerName(user.fullName);
    setCustomerMobile(user.mobile);
    setCustomerAddress(user.fullAddress);
    setSelectedLanguage(user.preferredLanguage);
    setAuthRedirectNotice(null);

    const validation = validateLocationMatch(selectedState.code, selectedCity, user);
    if (validation.isValid) {
      setActiveView(postAuthTarget);
      setPostAuthTarget("products");
      showToast(`Welcome, ${user.fullName} · Location verified`);
    } else {
      // Keep user on Account/Verification screen so they explicitly resolve the mismatch
      setActiveView("auth");
      showToast(`Signed in as ${user.fullName} · Please confirm your delivery location`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    setSessionUserId(null);
    setCurrentUser(null);
    setAuthRedirectNotice("You have been signed out. Sign in again to access checkout and orders.");
    setActiveView("auth");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Signed out successfully");
  };

  const handleUpdateUserProfile = (updated: UserAccount) => {
    const users = loadUsers();
    const nextUsers = users.map((u) => (u.id === updated.id ? updated : u));
    saveUsers(nextUsers);
    setCurrentUser(updated);
    setCustomerName(updated.fullName);
    setCustomerMobile(updated.mobile);
    setCustomerAddress(updated.fullAddress);
  };

  const handleSyncSelectedLocationToUser = (stateCode: string, city: string) => {
    setSelectedStateCode(stateCode);
    setSelectedCity(city);
    const matchingHQ = PROPOSED_HEADQUARTERS.find((h) => h.stateCode === stateCode);
    if (matchingHQ) setSelectedHQId(matchingHQ.id);
    showToast(`Selected location updated to ${city}. Location verified!`);
    setActiveView(postAuthTarget);
    setPostAuthTarget("products");
  };

  // Cart actions
  const addToCart = (product: ProductRecord, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    showToast(`Added ${qty}× ${product.name}`);
  };

  const handleBuyNow = (product: ProductRecord) => {
    addToCart(product, 1);
    goToView("checkout");
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const totalCartItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartFinalTotal = cart.reduce((sum, i) => {
    const pricing = calculateProductPricing(
      i.product,
      selectedState.code,
      activeFestival.discountPercent
    );
    return sum + pricing.finalPrice * i.quantity;
  }, 0);

  // Add / Edit / Delete Products
  const handleSaveProduct = (saved: ProductRecord) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
    if (!products.some((p) => p.id === saved.id)) {
      setCustomProductIds((prev) => [saved.id, ...prev]);
    }
    setCart((prev) =>
      prev.map((entry) => (entry.product.id === saved.id ? { ...entry, product: saved } : entry))
    );
    setEditingProduct(null);
    showToast(`Saved "${saved.name}" — ready to buy`);
  };

  const handleDeleteProduct = (productId: string) => {
    const target = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCustomProductIds((prev) => prev.filter((id) => id !== productId));
    setCart((prev) => prev.filter((entry) => entry.product.id !== productId));
    showToast(target ? `Removed "${target.name}"` : "Product removed");
  };

  // Place real local order & generate permanent invoice snapshot
  const handlePlaceOrder = ({
    paymentMethod,
    notes,
  }: {
    paymentMethod: string;
    notes: string;
  }) => {
    if (!currentUser) {
      goToView("checkout");
      return;
    }

    const computedLines = cart.map((entry) => {
      const pricing = calculateProductPricing(
        entry.product,
        selectedState.code,
        activeFestival.discountPercent
      );
      return {
        productId: entry.product.id,
        name: entry.product.name,
        unit: entry.product.unit,
        quantity: entry.quantity,
        unitPrice: entry.product.regularPrice,
        discountPct: pricing.effectivePct,
        appliedSource: pricing.appliedSource,
        lineDiscount: pricing.discountAmount * entry.quantity,
        origTotal: entry.product.regularPrice * entry.quantity,
        finalLineTotal: Math.round(pricing.finalPrice * entry.quantity * 100) / 100,
      };
    });

    const subtotal = computedLines.reduce((sum, l) => sum + l.origTotal, 0);
    const regionalSavings = computedLines
      .filter((l) => l.appliedSource === "regional")
      .reduce((sum, l) => sum + l.lineDiscount, 0);
    const festivalSavings = computedLines
      .filter((l) => l.appliedSource === "festival")
      .reduce((sum, l) => sum + l.lineDiscount, 0);
    const taxable = subtotal - regionalSavings - festivalSavings;
    const gstAmount = Math.round(taxable * 0.05 * 100) / 100;
    const finalTotal = Math.round((taxable + gstAmount) * 100) / 100;

    const now = new Date();
    const serial = String(now.getTime()).slice(-5);
    const newOrder: PlacedOrder = {
      orderId: `ORD-${serial}`,
      invoiceNumber: `INV-${selectedState.code}-${now.getFullYear()}-${serial}`,
      userId: currentUser.id,
      createdAt: now.toLocaleString("en-IN"),
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      address: customerAddress.trim(),
      stateName: selectedState.name,
      stateCode: selectedState.code,
      city: selectedCity,
      hqName: selectedHQ.name,
      hqCode: selectedHQ.code,
      serviceType: selectedServiceType,
      paymentMethod,
      paymentStatus: paymentMethod === "Cash on Delivery" ? "Pay on Delivery" : "Paid (Demo)",
      status: "Confirmed",
      festivalName: activeFestival.name,
      notes: notes.trim(),
      items: computedLines.map((l) => ({
        productId: l.productId,
        name: l.name,
        unit: l.unit,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
        discountPct: l.discountPct,
        finalLineTotal: l.finalLineTotal,
      })),
      subtotal,
      regionalSavings,
      festivalSavings,
      gstAmount,
      finalTotal,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setJustPlacedOrderId(newOrder.orderId);
    setActiveView("orders");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(`Order ${newOrder.orderId} confirmed`);
  };

  const handleAdvanceStatus = (orderId: string) => {
    const nextMap: Record<PlacedOrder["status"], PlacedOrder["status"]> = {
      Confirmed: "Preparing",
      Preparing: "Ready",
      Ready: "Completed",
      Completed: "Completed",
    };
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: nextMap[o.status] } : o))
    );
  };

  const handleReorder = (order: PlacedOrder) => {
    let added = 0;
    order.items.forEach((line) => {
      const prod = products.find((p) => p.id === line.productId);
      if (prod) {
        addToCart(prod, line.quantity);
        added += 1;
      }
    });
    if (added > 0) {
      goToView("checkout");
    } else {
      showToast("Those products are no longer in the catalog.");
    }
  };

  // Filtered product catalog
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.originStateName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      if (!matchesQuery) return false;
      if (categoryFilter === "ALL") return true;
      if (categoryFilter === "MINE") return customProductIds.includes(p.id);
      if (categoryFilter === "HOME") {
        return p.originStateCode === selectedState.code && p.isFamousRegional;
      }
      return p.category === categoryFilter;
    });
  }, [products, searchQuery, categoryFilter, customProductIds, selectedState.code]);

  const getCartQty = (productId: string) =>
    cart.find((entry) => entry.product.id === productId)?.quantity ?? 0;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Clean Top Bar — Strictly 3 Zones */}
      <header className="bb-header">
        <div className="bb-header-inner">
          <button
            type="button"
            className="bb-brand"
            style={{ background: "transparent", border: 0, cursor: "pointer", padding: 0 }}
            onClick={() => goToView(!setupCompleted ? "location" : !currentUser ? "auth" : "products")}
          >
            BharatBite
          </button>

          <nav
            className={`bb-nav ${mobileMenuOpen ? "is-open" : ""}`}
            aria-label="Primary navigation"
          >
            {[
              { id: "location", label: "Location" },
              { id: "auth", label: currentUser ? "Account" : "Sign In" },
              { id: "products", label: "Products" },
              {
                id: "orders",
                label: userOrders.length > 0 ? `Orders (${userOrders.length})` : "Orders",
              },
              { id: "manage", label: "Manage" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`bb-nav-tab ${activeView === item.id ? "is-active" : ""}`}
                onClick={() => goToView(item.id as ActiveView)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="bb-header-action">
            <button
              type="button"
              className="bb-btn bb-btn-primary bb-btn-sm bb-tabular"
              onClick={() => goToView("checkout")}
            >
              <ShoppingBag size={15} />
              Cart ({totalCartItems})
            </button>
          </div>

          <button
            type="button"
            className="bb-mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Guided 5-Step Progress Strip (Location -> Sign In -> Products -> Checkout -> Orders) */}
      <div className="bb-step-strip">
        <div className="bb-step-strip-inner" role="navigation" aria-label="Workflow steps">
          <button
            type="button"
            className={`bb-step-item ${activeView === "location" ? "is-active" : ""} ${
              setupCompleted ? "is-done" : ""
            }`}
            onClick={() => goToView("location")}
          >
            <span className="bb-step-num">{setupCompleted ? <Check size={12} /> : "1"}</span>
            <span>Location</span>
          </button>
          <span className="bb-step-sep" aria-hidden="true">→</span>
          <button
            type="button"
            className={`bb-step-item ${activeView === "auth" ? "is-active" : ""} ${
              Boolean(currentUser) && Boolean(locationValidation?.isValid) ? "is-done" : ""
            }`}
            onClick={() => goToView("auth")}
          >
            <span className="bb-step-num">
              {currentUser && locationValidation?.isValid ? <Check size={12} /> : "2"}
            </span>
            <span>Sign In &amp; Verify</span>
          </button>
          <span className="bb-step-sep" aria-hidden="true">→</span>
          <button
            type="button"
            className={`bb-step-item ${activeView === "products" ? "is-active" : ""} ${
              totalCartItems > 0 || userOrders.length > 0 ? "is-done" : ""
            }`}
            onClick={() => goToView("products")}
          >
            <span className="bb-step-num">
              {totalCartItems > 0 || userOrders.length > 0 ? <Check size={12} /> : "3"}
            </span>
            <span>Products</span>
          </button>
          <span className="bb-step-sep" aria-hidden="true">→</span>
          <button
            type="button"
            className={`bb-step-item ${activeView === "checkout" ? "is-active" : ""} ${
              userOrders.length > 0 && totalCartItems === 0 ? "is-done" : ""
            }`}
            onClick={() => goToView("checkout")}
          >
            <span className="bb-step-num">
              {userOrders.length > 0 && totalCartItems === 0 ? <Check size={12} /> : "4"}
            </span>
            <span>Checkout</span>
          </button>
          <span className="bb-step-sep" aria-hidden="true">→</span>
          <button
            type="button"
            className={`bb-step-item ${activeView === "orders" ? "is-active" : ""} ${
              userOrders.length > 0 ? "is-done" : ""
            }`}
            onClick={() => goToView("orders")}
          >
            <span className="bb-step-num">{userOrders.length > 0 ? <Check size={12} /> : "5"}</span>
            <span>Orders</span>
          </button>
        </div>
      </div>

      <main style={{ flex: 1 }}>
        {/* STEP 1: LOCATION */}
        {activeView === "location" && (
          <section className="bb-hero" style={{ borderBottom: 0 }}>
            <div className="bb-container">
              <div className="bb-hero-grid">
                <div className="bb-hero-copy bb-anim-fade-up">
                  <p className="bb-kicker">Step 1 of 5 · Set Once</p>
                  <h1 className="bb-hero-title">{t.heroTitle}</h1>
                  <p className="bb-hero-subtitle">
                    Select your state, city, service type, and language once. Next, you will sign
                    in or register so we can verify your account and delivery address separately.
                  </p>

                  <div className="bb-form-panel" style={{ padding: 22 }}>
                    <div className="bb-form-grid">
                      <div className="bb-field">
                        <label className="bb-label" htmlFor="stepState">
                          State / Union Territory
                        </label>
                        <select
                          id="stepState"
                          className="bb-select"
                          value={selectedStateCode}
                          onChange={(e) => handleStateChange(e.target.value)}
                        >
                          {STATES_AND_UTS.map((s) => (
                            <option key={s.code} value={s.code}>
                              {s.name} ({s.code})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="bb-field">
                        <label className="bb-label" htmlFor="stepCity">
                          City
                        </label>
                        <select
                          id="stepCity"
                          className="bb-select"
                          value={selectedCity}
                          onChange={(e) => setSelectedCity(e.target.value)}
                        >
                          {selectedState.cities.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="bb-field">
                        <label className="bb-label" htmlFor="stepService">
                          Service Type
                        </label>
                        <select
                          id="stepService"
                          className="bb-select"
                          value={selectedServiceType}
                          onChange={(e) => setSelectedServiceType(e.target.value)}
                        >
                          {SERVICE_TYPES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="bb-field">
                        <label className="bb-label" htmlFor="stepLanguage">
                          Preferred Language
                        </label>
                        <select
                          id="stepLanguage"
                          className="bb-select"
                          value={selectedLanguage}
                          onChange={(e) => setSelectedLanguage(e.target.value)}
                        >
                          {INDIAN_LANGUAGES.map((lang) => (
                            <option key={lang} value={lang}>
                              {lang}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div
                      style={{
                        marginTop: 18,
                        paddingTop: 16,
                        borderTop: "1px solid var(--bb-border)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <span style={{ fontSize: "0.8125rem", color: "var(--bb-ink-muted)" }}>
                        Zone HQ: <strong>{selectedHQ.name}</strong> ({selectedHQ.city})
                      </span>
                      <button
                        type="button"
                        className="bb-btn bb-btn-primary"
                        onClick={handleConfirmLocation}
                      >
                        {currentUser ? "Save & Continue →" : "Save & Continue to Sign In →"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bb-hero-media">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Grand Indian hospitality thali spread on dark forest green marble with brass vessels"
                      className="bb-hero-image"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: "radial-gradient(circle at 30% 30%, #245740 0%, #0e261c 100%)",
                      }}
                    />
                  )}
                  <div className="bb-hero-media-scrim">
                    <p className="bb-hero-media-label">One India. Every Taste.</p>
                    <p className="bb-hero-media-caption">
                      Location selection and account authentication stay clearly separated so your
                      account, saved address, and orders work together seamlessly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: AUTHENTICATION & SEPARATE LOCATION VALIDATION */}
        {activeView === "auth" && (
          <AuthPage
            selectedState={selectedState}
            selectedCity={selectedCity}
            selectedLanguage={selectedLanguage}
            currentUser={currentUser}
            redirectNotice={authRedirectNotice}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onUpdateUserProfile={handleUpdateUserProfile}
            onSyncSelectedLocationToUser={handleSyncSelectedLocationToUser}
            onContinueToProducts={() => goToView("products")}
            onGoToLocation={() => goToView("location")}
            onToast={showToast}
          />
        )}

        {/* STEP 3: PRODUCTS */}
        {activeView === "products" && (
          <section className="bb-view-shell">
            <div className="bb-container">
              <div className="bb-context-banner">
                <span>
                  {currentUser ? (
                    <>
                      Signed in as <strong>{currentUser.fullName}</strong> ({currentUser.role}) ·{" "}
                    </>
                  ) : (
                    <>
                      <strong>Guest Mode</strong> ·{" "}
                    </>
                  )}
                  <strong>{selectedCity}, {selectedState.name}</strong> ·{" "}
                  <strong>{activeFestival.name}</strong>{" "}
                  {activeFestival.discountPercent > 0
                    ? `(${activeFestival.discountPercent}% offer)`
                    : `(${REGIONAL_DISCOUNT_PERCENT}% home-state offer)`}
                </span>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  {currentUser ? (
                    <button
                      type="button"
                      className="bb-btn bb-btn-ghost bb-btn-sm"
                      onClick={() => goToView("auth")}
                    >
                      Account
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="bb-btn bb-btn-outline bb-btn-sm"
                      onClick={() => goToView("auth")}
                    >
                      Sign In
                    </button>
                  )}
                  <button
                    type="button"
                    className="bb-btn bb-btn-ghost bb-btn-sm"
                    onClick={() => goToView("location")}
                  >
                    Change Location
                  </button>
                </div>
              </div>

              {currentUser && locationValidation && !locationValidation.isValid && (
                <div
                  style={{
                    padding: "12px 18px",
                    background: "var(--bb-saffron-soft)",
                    border: "1px solid var(--bb-saffron)",
                    borderRadius: "var(--bb-radius-md)",
                    marginBottom: 20,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    flexWrap: "wrap",
                    fontSize: "0.86rem",
                    color: "#7c3711",
                  }}
                >
                  <span>{locationValidation.reason}</span>
                  <button
                    type="button"
                    className="bb-btn bb-btn-outline bb-btn-sm"
                    onClick={() => goToView("auth")}
                  >
                    Resolve Location
                  </button>
                </div>
              )}

              <div className="bb-section-header" style={{ marginBottom: 20 }}>
                <div>
                  <h1 className="bb-section-title">{t.flavoursHeading}</h1>
                  <p className="bb-section-desc">
                    Browse dishes or add your own product. Click <strong>Add</strong> or{" "}
                    <strong>Buy Now</strong> to proceed to checkout.
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="bb-btn bb-btn-outline bb-btn-sm"
                    onClick={() => setVoiceOpen(true)}
                  >
                    <Mic size={15} />
                    Voice Order
                  </button>
                  <button
                    type="button"
                    className="bb-btn bb-btn-primary bb-btn-sm"
                    onClick={() => {
                      setEditingProduct(null);
                      setAddProductOpen(true);
                    }}
                  >
                    <Plus size={15} />
                    Add Your Product
                  </button>
                </div>
              </div>

              <div className="bb-catalog-toolbar">
                <div className="bb-search-wrap">
                  <Search size={16} className="bb-search-icon" />
                  <input
                    type="search"
                    className="bb-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dishes, categories, or states..."
                    aria-label="Search products"
                  />
                </div>
                <span
                  style={{ fontSize: "0.84rem", color: "var(--bb-ink-muted)" }}
                  className="bb-tabular"
                >
                  Showing {filteredProducts.length} of {products.length} products
                </span>
              </div>

              <div className="bb-filter-bar" role="tablist" aria-label="Filter products by category">
                {[
                  { key: "ALL", label: "All Products" },
                  ...(customProductIds.length > 0
                    ? [{ key: "MINE", label: `Added by You (${customProductIds.length})` }]
                    : []),
                  { key: "HOME", label: `${selectedState.name} Specials` },
                  { key: "Indian Meals", label: "Indian Meals" },
                  { key: "South Indian", label: "South Indian" },
                  { key: "North Indian", label: "North Indian" },
                  { key: "Fast Food", label: "Fast Food" },
                  { key: "Beverages", label: "Beverages" },
                  { key: "Ice Cream & Desserts", label: "Desserts" },
                  { key: "Hotel Essentials", label: "Hotel Essentials" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={categoryFilter === tab.key}
                    className={`bb-filter-tab ${categoryFilter === tab.key ? "is-active" : ""}`}
                    onClick={() => setCategoryFilter(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bb-checkout-panel" style={{ textAlign: "center", paddingBlock: 48 }}>
                  <p style={{ margin: "0 0 14px", color: "var(--bb-ink-secondary)" }}>
                    No products match your current search or filter.
                  </p>
                  <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="bb-btn bb-btn-outline bb-btn-sm"
                      onClick={() => {
                        setSearchQuery("");
                        setCategoryFilter("ALL");
                      }}
                    >
                      Show All Products
                    </button>
                    <button
                      type="button"
                      className="bb-btn bb-btn-primary bb-btn-sm"
                      onClick={() => {
                        setEditingProduct(null);
                        setAddProductOpen(true);
                      }}
                    >
                      Add Your Product
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bb-food-grid">
                  {filteredProducts.map((product, idx) => (
                    <DishCard
                      key={product.id}
                      product={product}
                      selectedStateCode={selectedState.code}
                      festivalDiscountPct={activeFestival.discountPercent}
                      festivalName={activeFestival.name}
                      quantityInCart={getCartQty(product.id)}
                      onAddToCart={(p) => addToCart(p, 1)}
                      onUpdateQty={updateCartQty}
                      onBuyNow={handleBuyNow}
                      isCustom={customProductIds.includes(product.id)}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* STEP 4: CHECKOUT & PAY */}
        {activeView === "checkout" && (
          <CheckoutPage
            items={cart}
            selectedState={selectedState}
            selectedCity={selectedCity}
            selectedHQ={selectedHQ}
            selectedServiceType={selectedServiceType}
            activeFestival={activeFestival}
            customerName={customerName}
            customerMobile={customerMobile}
            customerAddress={customerAddress}
            onCustomerNameChange={setCustomerName}
            onCustomerMobileChange={setCustomerMobile}
            onCustomerAddressChange={setCustomerAddress}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeCartItem}
            onClearCart={() => setCart([])}
            onBrowseProducts={() => goToView("products")}
            onChangeLocation={() => goToView("location")}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {/* STEP 5: ORDERS & INVOICES */}
        {activeView === "orders" && (
          <OrdersPage
            orders={userOrders}
            justPlacedOrderId={justPlacedOrderId}
            onViewInvoice={(order) => setActiveInvoiceOrder(order)}
            onAdvanceStatus={handleAdvanceStatus}
            onReorder={handleReorder}
            onBrowseProducts={() => goToView("products")}
          />
        )}

        {/* MANAGE & SETUP */}
        {activeView === "manage" && (
          <ManagePage
            products={products}
            customProductIds={customProductIds}
            activeFestival={activeFestival}
            onSelectFestival={(id) => setActiveFestivalId(id)}
            onOpenAddProduct={() => {
              setEditingProduct(null);
              setAddProductOpen(true);
            }}
            onEditProduct={(p) => {
              setEditingProduct(p);
              setAddProductOpen(true);
            }}
            onDeleteProduct={handleDeleteProduct}
            onToast={showToast}
          />
        )}
      </main>

      {/* Compact Sticky Checkout Bar */}
      {activeView === "products" && totalCartItems > 0 && (
        <div className="bb-sticky-cart-bar bb-anim-card" role="region" aria-label="Cart summary">
          <div className="bb-tabular">
            <strong>{totalCartItems}</strong> {totalCartItems === 1 ? "item" : "items"} in cart ·{" "}
            <span className="bb-mono">₹{cartFinalTotal.toFixed(2)}</span>
          </div>
          <button
            type="button"
            className="bb-btn bb-btn-primary bb-btn-sm"
            onClick={() => goToView("checkout")}
          >
            {currentUser ? "Proceed to Checkout →" : "Sign In & Checkout →"}
          </button>
        </div>
      )}

      {/* Required Footer */}
      <footer className="bb-footer">
        <div className="bb-container">
          <div className="bb-footer-bottom" style={{ paddingTop: 0, borderTop: 0 }}>
            <div>
              <strong
                style={{
                  color: "#fbf8f3",
                  fontFamily: "var(--bb-font-display)",
                  fontSize: "1.15rem",
                }}
              >
                BharatBite
              </strong>
              <p style={{ margin: "6px 0 0", maxWidth: "56ch", fontSize: "0.82rem" }}>
                © 2026 BharatBite | All Rights Reserved. Designed &amp; Developed by Abhishek
                Shrivastava.
              </p>
            </div>
            <button
              type="button"
              className="bb-festival-strip-btn"
              onClick={() => goToView("manage")}
            >
              Manage &amp; Flask Setup
            </button>
          </div>
        </div>
      </footer>

      <AddProductModal
        key={editingProduct?.id ?? (addProductOpen ? "new-open" : "closed")}
        isOpen={addProductOpen}
        onClose={() => {
          setAddProductOpen(false);
          setEditingProduct(null);
        }}
        defaultStateCode={selectedState.code}
        editingProduct={editingProduct}
        onSave={handleSaveProduct}
      />

      <VoiceAssistantModal
        isOpen={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        products={products}
        onConfirmAdd={(items) => {
          items.forEach((entry) => addToCart(entry.product, entry.quantity));
          goToView("checkout");
        }}
      />

      <InvoiceModal
        order={activeInvoiceOrder}
        onClose={() => setActiveInvoiceOrder(null)}
      />

      {toast && (
        <div className="bb-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

import { FormEvent, useState } from "react";
import { Check, LogOut, ShieldCheck } from "lucide-react";
import {
  INDIAN_LANGUAGES,
  STATES_AND_UTS,
  StateRecord,
} from "../data/bharatbiteData";
import {
  findUserByIdentifier,
  generateDemoOtp,
  generateSalt,
  hashPassword,
  loadUsers,
  saveUsers,
  UserAccount,
  UserRole,
  validateLocationMatch,
  verifyPassword,
} from "../utils/authStorage";

interface AuthPageProps {
  selectedState: StateRecord;
  selectedCity: string;
  selectedLanguage: string;
  currentUser: UserAccount | null;
  redirectNotice: string | null;
  onAuthSuccess: (user: UserAccount) => void;
  onLogout: () => void;
  onUpdateUserProfile: (updated: UserAccount) => void;
  onSyncSelectedLocationToUser: (stateCode: string, city: string) => void;
  onContinueToProducts: () => void;
  onGoToLocation: () => void;
  onToast: (msg: string) => void;
}

type AuthMode = "login" | "register" | "forgot";

export function AuthPage({
  selectedState,
  selectedCity,
  selectedLanguage,
  currentUser,
  redirectNotice,
  onAuthSuccess,
  onLogout,
  onUpdateUserProfile,
  onSyncSelectedLocationToUser,
  onContinueToProducts,
  onGoToLocation,
  onToast,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");

  // Login form
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Registration form (pre-filled with Step 1 selected location)
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("Customer");
  const [regStateCode, setRegStateCode] = useState(selectedState.code);
  const [regCity, setRegCity] = useState(selectedCity);
  const [district, setDistrict] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState(selectedLanguage);

  // Temporary in-memory OTP verification (never persisted)
  const [pendingUser, setPendingUser] = useState<UserAccount | null>(null);
  const [expectedOtp, setExpectedOtp] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState("");

  // Forgot password state
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetUser, setResetUser] = useState<UserAccount | null>(null);
  const [resetOtpExpected, setResetOtpExpected] = useState<string | null>(null);
  const [resetOtpInput, setResetOtpInput] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");

  // Edit registered address state (when signed in)
  const [editingAddress, setEditingAddress] = useState(false);
  const [editStateCode, setEditStateCode] = useState(currentUser?.stateCode ?? selectedState.code);
  const [editCity, setEditCity] = useState(currentUser?.city ?? selectedCity);
  const [editDistrict, setEditDistrict] = useState(currentUser?.district ?? "");
  const [editFullAddress, setEditFullAddress] = useState(currentUser?.fullAddress ?? "");
  const [editPinCode, setEditPinCode] = useState(currentUser?.pinCode ?? "");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const regStateObj =
    STATES_AND_UTS.find((s) => s.code === regStateCode) ?? selectedState;
  const editStateObj =
    STATES_AND_UTS.find((s) => s.code === editStateCode) ?? selectedState;

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginIdentifier.trim() || !loginPassword) {
      setError("Enter your registered email or mobile number and password.");
      return;
    }

    setSubmitting(true);
    try {
      const users = loadUsers();
      const user = findUserByIdentifier(users, loginIdentifier);
      if (!user) {
        setError("No account found with that email or mobile number. Please register first.");
        return;
      }
      const valid = await verifyPassword(loginPassword, user.salt, user.passwordHash);
      if (!valid) {
        setError("Incorrect password. Please try again or reset it.");
        return;
      }
      onAuthSuccess(user);
      setLoginPassword("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterStart = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) return setError("Please enter your full name.");
    if (!/^[6-9]\d{9}$/.test(mobile.trim()))
      return setError("Please enter a valid 10-digit Indian mobile number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("Please enter a valid email address.");
    if (password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (!fullAddress.trim())
      return setError("Please enter your full delivery/service address.");
    if (!/^\d{6}$/.test(pinCode.trim()))
      return setError("Please enter a valid 6-digit Indian PIN code.");

    const existingUsers = loadUsers();
    if (
      existingUsers.some(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() || u.mobile === mobile.trim()
      )
    ) {
      return setError("An account with this email or mobile number already exists. Please sign in.");
    }

    setSubmitting(true);
    try {
      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const user: UserAccount = {
        id: `usr-${Date.now()}`,
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        salt,
        role,
        stateCode: regStateObj.code,
        stateName: regStateObj.name,
        city: regCity.trim() || regStateObj.cities[0] || regStateObj.name,
        district: district.trim() || regCity.trim(),
        fullAddress: fullAddress.trim(),
        pinCode: pinCode.trim(),
        preferredLanguage,
        isVerified: true,
        createdAt: new Date().toLocaleString("en-IN"),
      };
      const otp = generateDemoOtp();
      setPendingUser(user);
      setExpectedOtp(otp);
      setEnteredOtp("");
      onToast(`Demo OTP generated: ${otp} (SMS provider configurable in production)`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmRegisterOtp = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!pendingUser || !expectedOtp) return;
    if (enteredOtp.trim() !== expectedOtp) {
      setError("Invalid OTP code. Check the displayed demo code and try again.");
      return;
    }

    const users = loadUsers();
    saveUsers([pendingUser, ...users]);
    const verifiedUser = pendingUser;
    setPendingUser(null);
    setExpectedOtp(null);
    setEnteredOtp("");
    setPassword("");
    onAuthSuccess(verifiedUser);
  };

  const handleForgotStart = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const users = loadUsers();
    const found = findUserByIdentifier(users, resetIdentifier);
    if (!found) {
      setError("No registered account matched that email or mobile number.");
      return;
    }
    const otp = generateDemoOtp();
    setResetUser(found);
    setResetOtpExpected(otp);
    setResetOtpInput("");
    onToast(`Demo reset OTP generated: ${otp}`);
  };

  const handleForgotConfirm = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!resetUser || !resetOtpExpected) return;
    if (resetOtpInput.trim() !== resetOtpExpected) {
      setError("Invalid OTP code.");
      return;
    }
    if (resetNewPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      const salt = generateSalt();
      const passwordHash = await hashPassword(resetNewPassword, salt);
      const users = loadUsers();
      const updated = users.map((u) =>
        u.id === resetUser.id ? { ...u, salt, passwordHash } : u
      );
      saveUsers(updated);
      setResetUser(null);
      setResetOtpExpected(null);
      setResetNewPassword("");
      setResetOtpInput("");
      setMode("login");
      setLoginIdentifier(resetUser.email);
      onToast("Password updated. You can sign in now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAddressEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!editFullAddress.trim() || !/^\d{6}$/.test(editPinCode.trim())) {
      setError("Enter a valid address and 6-digit PIN code.");
      return;
    }
    const updated: UserAccount = {
      ...currentUser,
      stateCode: editStateObj.code,
      stateName: editStateObj.name,
      city: editCity.trim() || editStateObj.cities[0] || editStateObj.name,
      district: editDistrict.trim() || editCity.trim(),
      fullAddress: editFullAddress.trim(),
      pinCode: editPinCode.trim(),
    };
    onUpdateUserProfile(updated);
    setEditingAddress(false);
    setError(null);
    onToast("Address updated and revalidated against your selected location.");
  };

  // Signed-in Profile & Separate Location Validation screen
  if (currentUser) {
    const validation = validateLocationMatch(selectedState.code, selectedCity, currentUser);

    return (
      <section className="bb-view-shell">
        <div className="bb-container" style={{ maxWidth: 820 }}>
          <div className="bb-section-header" style={{ marginBottom: 22 }}>
            <div>
              <h1 className="bb-section-title">Account &amp; Location Verification</h1>
              <p className="bb-section-desc">
                Authentication (identity) and location validation (delivery address match) are
                verified separately.
              </p>
            </div>
            <button
              type="button"
              className="bb-btn bb-btn-outline bb-btn-sm"
              onClick={onLogout}
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>

          <div className="bb-checkout-panel" style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <ShieldCheck size={20} color="var(--bb-green)" />
              <strong style={{ color: "var(--bb-green)", fontSize: "1.02rem" }}>
                Identity Authenticated — {currentUser.fullName}
              </strong>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: 14,
                fontSize: "0.86rem",
                color: "var(--bb-ink-secondary)",
              }}
            >
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>Role</div>
                <strong>{currentUser.role}</strong>
              </div>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>Mobile</div>
                <span className="bb-mono">{currentUser.mobile}</span>
              </div>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>Email</div>
                <span>{currentUser.email}</span>
              </div>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>Language</div>
                <span>{currentUser.preferredLanguage}</span>
              </div>
            </div>
          </div>

          <div className="bb-checkout-panel">
            <h2
              style={{
                margin: "0 0 8px",
                fontFamily: "var(--bb-font-display)",
                fontSize: "1.25rem",
                color: "var(--bb-green)",
              }}
            >
              Location Validation Status
            </h2>

            {validation.isValid ? (
              <div className="bb-alert-success" style={{ marginTop: 12, marginBottom: 18 }}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <Check size={16} /> Location Verified
                </strong>
                <p style={{ margin: "6px 0 0", fontSize: "0.86rem" }}>{validation.reason}</p>
              </div>
            ) : (
              <div
                style={{
                  padding: "14px 18px",
                  background: "var(--bb-saffron-soft)",
                  border: "1px solid var(--bb-saffron)",
                  borderRadius: "var(--bb-radius-md)",
                  color: "#7c3711",
                  marginTop: 12,
                  marginBottom: 18,
                  fontSize: "0.88rem",
                }}
              >
                <strong>Location Mismatch Detected</strong>
                <p style={{ margin: "6px 0 0" }}>{validation.reason}</p>
              </div>
            )}

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                paddingBlock: 12,
                borderTop: "1px solid var(--bb-border)",
                borderBottom: "1px solid var(--bb-border)",
                fontSize: "0.86rem",
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>
                  Selected Service Location (Step 1)
                </div>
                <strong>
                  {selectedCity}, {selectedState.name}
                </strong>
              </div>
              <div>
                <div style={{ fontSize: "0.74rem", color: "var(--bb-ink-muted)" }}>
                  Registered Delivery Address
                </div>
                <strong>
                  {currentUser.city}, {currentUser.stateName} — {currentUser.pinCode}
                </strong>
                <div style={{ color: "var(--bb-ink-secondary)", fontSize: "0.8rem" }}>
                  {currentUser.fullAddress}
                </div>
              </div>
            </div>

            {editingAddress ? (
              <form onSubmit={handleSaveAddressEdit} noValidate>
                <div className="bb-form-grid">
                  <div className="bb-field">
                    <label className="bb-label" htmlFor="editState">
                      State
                    </label>
                    <select
                      id="editState"
                      className="bb-select"
                      value={editStateCode}
                      onChange={(e) => {
                        const code = e.target.value;
                        setEditStateCode(code);
                        const obj = STATES_AND_UTS.find((s) => s.code === code);
                        if (obj) setEditCity(obj.cities[0] ?? obj.name);
                      }}
                    >
                      {STATES_AND_UTS.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="bb-field">
                    <label className="bb-label" htmlFor="editCity">
                      City
                    </label>
                    <input
                      id="editCity"
                      type="text"
                      className="bb-input"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                    />
                  </div>
                  <div className="bb-field">
                    <label className="bb-label" htmlFor="editDistrict">
                      District
                    </label>
                    <input
                      id="editDistrict"
                      type="text"
                      className="bb-input"
                      value={editDistrict}
                      onChange={(e) => setEditDistrict(e.target.value)}
                    />
                  </div>
                  <div className="bb-field">
                    <label className="bb-label" htmlFor="editPin">
                      PIN Code
                    </label>
                    <input
                      id="editPin"
                      type="text"
                      className="bb-input bb-mono"
                      maxLength={6}
                      value={editPinCode}
                      onChange={(e) => setEditPinCode(e.target.value)}
                    />
                  </div>
                  <div className="bb-field bb-field-full">
                    <label className="bb-label" htmlFor="editAddr">
                      Full Address
                    </label>
                    <input
                      id="editAddr"
                      type="text"
                      className="bb-input"
                      value={editFullAddress}
                      onChange={(e) => setEditFullAddress(e.target.value)}
                    />
                  </div>
                </div>
                {error && (
                  <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "12px 0 0" }}>
                    {error}
                  </p>
                )}
                <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                  <button type="submit" className="bb-btn bb-btn-primary bb-btn-sm">
                    Save &amp; Revalidate
                  </button>
                  <button
                    type="button"
                    className="bb-btn bb-btn-outline bb-btn-sm"
                    onClick={() => setEditingAddress(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                {validation.isValid ? (
                  <button
                    type="button"
                    className="bb-btn bb-btn-primary"
                    onClick={onContinueToProducts}
                  >
                    Continue to Products →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="bb-btn bb-btn-primary"
                    onClick={() =>
                      onSyncSelectedLocationToUser(currentUser.stateCode, currentUser.city)
                    }
                  >
                    Switch Selected Location to {currentUser.city}, {currentUser.stateName}
                  </button>
                )}

                <button
                  type="button"
                  className="bb-btn bb-btn-outline bb-btn-sm"
                  onClick={() => {
                    setEditStateCode(currentUser.stateCode);
                    setEditCity(currentUser.city);
                    setEditDistrict(currentUser.district);
                    setEditFullAddress(currentUser.fullAddress);
                    setEditPinCode(currentUser.pinCode);
                    setEditingAddress(true);
                  }}
                >
                  Edit My Address
                </button>
                <button
                  type="button"
                  className="bb-btn bb-btn-ghost bb-btn-sm"
                  onClick={onGoToLocation}
                >
                  Change Step 1 Location
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Logged-out Auth Screen: Login / Register / Forgot Password
  return (
    <section className="bb-view-shell">
      <div className="bb-container" style={{ maxWidth: 680 }}>
        <div className="bb-context-banner">
          <span>
            Selected Location: <strong>{selectedCity}, {selectedState.name}</strong> ·{" "}
            {selectedLanguage}
          </span>
          <button type="button" className="bb-btn bb-btn-ghost bb-btn-sm" onClick={onGoToLocation}>
            Change Location
          </button>
        </div>

        {redirectNotice && (
          <div
            style={{
              padding: "12px 16px",
              background: "var(--bb-gold-soft)",
              border: "1px solid var(--bb-gold)",
              borderRadius: "var(--bb-radius-sm)",
              fontSize: "0.86rem",
              marginBottom: 18,
              color: "#5f430b",
            }}
          >
            {redirectNotice}
          </div>
        )}

        <div className="bb-checkout-panel">
          <div className="bb-section-header" style={{ marginBottom: 18 }}>
            <div>
              <p className="bb-kicker" style={{ marginBottom: 6 }}>
                Step 2 of 5 · Account Verification
              </p>
              <h1 className="bb-section-title" style={{ fontSize: "1.85rem", marginBottom: 6 }}>
                {mode === "login"
                  ? "Sign in to BharatBite"
                  : mode === "register"
                    ? "Create Your Account"
                    : "Reset Your Password"}
              </h1>
              <p className="bb-section-desc" style={{ fontSize: "0.9rem" }}>
                Sign in once to unlock personalized menus, saved delivery addresses, checkout, and
                order history. Passwords are stored as salted SHA-256 hashes.
              </p>
            </div>
          </div>

          <div className="bb-filter-bar" role="tablist" aria-label="Authentication mode">
            {[
              { key: "login", label: "Login" },
              { key: "register", label: "Register" },
              { key: "forgot", label: "Forgot Password" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={mode === item.key}
                className={`bb-filter-tab ${mode === item.key ? "is-active" : ""}`}
                onClick={() => {
                  setMode(item.key as AuthMode);
                  setError(null);
                  setPendingUser(null);
                  setResetUser(null);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLogin} noValidate>
              <div className="bb-field" style={{ marginBottom: 14 }}>
                <label className="bb-label" htmlFor="loginId">
                  Email or Mobile Number
                </label>
                <input
                  id="loginId"
                  type="text"
                  className="bb-input"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="name@example.com or 10-digit mobile"
                />
              </div>

              <div className="bb-field" style={{ marginBottom: 16 }}>
                <label className="bb-label" htmlFor="loginPwd">
                  Password
                </label>
                <input
                  id="loginPwd"
                  type="password"
                  className="bb-input"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                />
              </div>

              {error && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "0 0 12px" }}>
                  {error}
                </p>
              )}

              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="submit"
                  className="bb-btn bb-btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Signing in..." : "Sign In & Continue"}
                </button>
                <button
                  type="button"
                  className="bb-btn bb-btn-ghost bb-btn-sm"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                  }}
                >
                  New here? Register
                </button>
              </div>
            </form>
          )}

          {/* REGISTER */}
          {mode === "register" && !pendingUser && (
            <form onSubmit={handleRegisterStart} noValidate>
              <div className="bb-form-grid">
                <div className="bb-field">
                  <label className="bb-label" htmlFor="regName">
                    Full Name
                  </label>
                  <input
                    id="regName"
                    type="text"
                    className="bb-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Abhishek Shrivastava"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regMobile">
                    Mobile Number
                  </label>
                  <input
                    id="regMobile"
                    type="tel"
                    className="bb-input"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regEmail">
                    Email
                  </label>
                  <input
                    id="regEmail"
                    type="email"
                    className="bb-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regPassword">
                    Password (min 6 chars)
                  </label>
                  <input
                    id="regPassword"
                    type="password"
                    className="bb-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regState">
                    State / UT
                  </label>
                  <select
                    id="regState"
                    className="bb-select"
                    value={regStateCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      setRegStateCode(code);
                      const obj = STATES_AND_UTS.find((s) => s.code === code);
                      if (obj) setRegCity(obj.cities[0] ?? obj.name);
                    }}
                  >
                    {STATES_AND_UTS.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regCity">
                    City
                  </label>
                  <input
                    id="regCity"
                    type="text"
                    className="bb-input"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="City"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regDistrict">
                    District
                  </label>
                  <input
                    id="regDistrict"
                    type="text"
                    className="bb-input"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="District"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regPin">
                    PIN Code
                  </label>
                  <input
                    id="regPin"
                    type="text"
                    maxLength={6}
                    className="bb-input bb-mono"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="452001"
                  />
                </div>

                <div className="bb-field bb-field-full">
                  <label className="bb-label" htmlFor="regAddress">
                    Full Address
                  </label>
                  <input
                    id="regAddress"
                    type="text"
                    className="bb-input"
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="House/Flat No., Street, Landmark"
                  />
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regLang">
                    Preferred Language
                  </label>
                  <select
                    id="regLang"
                    className="bb-select"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value)}
                  >
                    {INDIAN_LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bb-field">
                  <label className="bb-label" htmlFor="regRole">
                    Account Role
                  </label>
                  <select
                    id="regRole"
                    className="bb-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                  >
                    <option value="Customer">Customer</option>
                    <option value="Branch Manager">Branch Manager</option>
                  </select>
                </div>
              </div>

              {error && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "14px 0 0" }}>
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="bb-btn bb-btn-primary"
                style={{ marginTop: 18 }}
                disabled={submitting}
              >
                {submitting ? "Preparing verification..." : "Send OTP & Verify Account"}
              </button>
            </form>
          )}

          {/* REGISTER OTP CONFIRM */}
          {mode === "register" && pendingUser && expectedOtp && (
            <form onSubmit={handleConfirmRegisterOtp} noValidate>
              <div className="bb-alert-success" style={{ marginBottom: 16 }}>
                <strong>Demo OTP Verification:</strong> Enter code{" "}
                <span className="bb-mono" style={{ fontSize: "1rem", fontWeight: 700 }}>
                  {expectedOtp}
                </span>{" "}
                to verify <strong>{pendingUser.mobile}</strong>. (No real SMS is sent in this local
                preview; SMS provider is configurable in production.)
              </div>

              <div className="bb-field" style={{ maxWidth: 260, marginBottom: 14 }}>
                <label className="bb-label" htmlFor="otpInput">
                  6-Digit OTP Code
                </label>
                <input
                  id="otpInput"
                  type="text"
                  maxLength={6}
                  className="bb-input bb-mono"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                />
              </div>

              {error && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "0 0 12px" }}>
                  {error}
                </p>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="bb-btn bb-btn-primary">
                  Verify &amp; Create Account
                </button>
                <button
                  type="button"
                  className="bb-btn bb-btn-outline"
                  onClick={() => {
                    setPendingUser(null);
                    setExpectedOtp(null);
                  }}
                >
                  Back
                </button>
              </div>
            </form>
          )}

          {/* FORGOT PASSWORD */}
          {mode === "forgot" && !resetUser && (
            <form onSubmit={handleForgotStart} noValidate>
              <div className="bb-field" style={{ marginBottom: 14 }}>
                <label className="bb-label" htmlFor="forgotId">
                  Registered Email or Mobile Number
                </label>
                <input
                  id="forgotId"
                  type="text"
                  className="bb-input"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="you@example.com or 10-digit mobile"
                />
              </div>

              {error && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "0 0 12px" }}>
                  {error}
                </p>
              )}

              <button type="submit" className="bb-btn bb-btn-primary">
                Send Reset OTP
              </button>
            </form>
          )}

          {mode === "forgot" && resetUser && resetOtpExpected && (
            <form onSubmit={handleForgotConfirm} noValidate>
              <div className="bb-alert-success" style={{ marginBottom: 16 }}>
                <strong>Demo Reset OTP:</strong>{" "}
                <span className="bb-mono" style={{ fontWeight: 700 }}>
                  {resetOtpExpected}
                </span>
              </div>

              <div className="bb-form-grid">
                <div className="bb-field">
                  <label className="bb-label" htmlFor="resetOtp">
                    OTP Code
                  </label>
                  <input
                    id="resetOtp"
                    type="text"
                    maxLength={6}
                    className="bb-input bb-mono"
                    value={resetOtpInput}
                    onChange={(e) => setResetOtpInput(e.target.value)}
                    placeholder="6-digit OTP"
                  />
                </div>
                <div className="bb-field">
                  <label className="bb-label" htmlFor="resetNewPwd">
                    New Password (min 6 chars)
                  </label>
                  <input
                    id="resetNewPwd"
                    type="password"
                    className="bb-input"
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                </div>
              </div>

              {error && (
                <p style={{ color: "#a12622", fontSize: "0.84rem", margin: "12px 0 0" }}>
                  {error}
                </p>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button type="submit" className="bb-btn bb-btn-primary" disabled={submitting}>
                  Update Password
                </button>
                <button
                  type="button"
                  className="bb-btn bb-btn-outline"
                  onClick={() => {
                    setResetUser(null);
                    setResetOtpExpected(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

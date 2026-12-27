export type UserRole = "Customer" | "Branch Manager";

export interface UserAccount {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  stateCode: string;
  stateName: string;
  city: string;
  district: string;
  fullAddress: string;
  pinCode: string;
  preferredLanguage: string;
  isVerified: boolean;
  createdAt: string;
}

export interface LocationValidationResult {
  matchesState: boolean;
  matchesCity: boolean;
  isValid: boolean;
  reason: string;
}

const USERS_KEY = "bb_users_v1";
const SESSION_KEY = "bb_session_user_id_v1";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

/** Salted SHA-256 hash using Web Crypto API (never stores plaintext passwords). */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return toHex(digest);
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  const computed = await hashPassword(password, salt);
  return computed === expectedHash;
}

export function loadUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserAccount[];
  } catch {
    return [];
  }
}

export function saveUsers(users: UserAccount[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSessionUserId(userId: string | null): void {
  if (userId) {
    localStorage.setItem(SESSION_KEY, userId);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function findUserByIdentifier(users: UserAccount[], identifier: string): UserAccount | undefined {
  const normalized = identifier.trim().toLowerCase();
  return users.find(
    (u) => u.email.toLowerCase() === normalized || u.mobile === identifier.trim()
  );
}

/**
 * Generates a temporary in-memory 6-digit OTP code.
 * Never persisted to localStorage.
 */
export function generateDemoOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

/**
 * Separate Location Validation check:
 * Compares selected active service area against the authenticated customer's saved address.
 * Never used as identity verification.
 */
export function validateLocationMatch(
  selectedStateCode: string,
  selectedCity: string,
  user: UserAccount
): LocationValidationResult {
  const matchesState = user.stateCode === selectedStateCode;
  const matchesCity = user.city.trim().toLowerCase() === selectedCity.trim().toLowerCase();

  if (matchesState && matchesCity) {
    return {
      matchesState: true,
      matchesCity: true,
      isValid: true,
      reason: `Selected service location (${selectedCity}, ${user.stateName}) matches your saved delivery address.`,
    };
  }

  if (matchesState && !matchesCity) {
    return {
      matchesState: true,
      matchesCity: false,
      isValid: false,
      reason: `Selected city (${selectedCity}) differs from your registered address city (${user.city}, ${user.stateName}). Update one to continue.`,
    };
  }

  return {
    matchesState: false,
    matchesCity: false,
    isValid: false,
    reason: `Selected state differs from your registered address (${user.city}, ${user.stateName}). Authentication succeeded, but please align your delivery location.`,
  };
}

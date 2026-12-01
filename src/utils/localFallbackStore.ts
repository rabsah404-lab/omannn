import { SavedFavorite, UserProfile, UserTrip } from '../types/travel';

// ============================================================================
// PER-EMAIL LOCAL STORAGE FALLBACK STORE
// Used automatically whenever Firebase keys are not yet pasted or when offline/local
// accounts are used, ensuring zero demo data leakage across users.
// ============================================================================

const ACCOUNTS_KEY = 'oman_local_accounts_v2';
const ACTIVE_SESSION_EMAIL_KEY = 'oman_local_active_email_v2';

export interface LocalAccountRecord {
  email: string;
  passwordHash: string;
  profile: UserProfile;
  trips: UserTrip[];
  favorites: SavedFavorite[];
}

function hashLocalPassword(raw: string): string {
  // Deterministic lightweight digest for local-only fallback storage
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `loc-${(4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36)}`;
}

function readAccountsMap(): Record<string, LocalAccountRecord> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, LocalAccountRecord>) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function getActiveLocalEmail(): string | null {
  try {
    return localStorage.getItem(ACTIVE_SESSION_EMAIL_KEY);
  } catch {
    return null;
  }
}

export function setActiveLocalEmail(email: string | null) {
  try {
    if (email) {
      localStorage.setItem(ACTIVE_SESSION_EMAIL_KEY, email.trim().toLowerCase());
    } else {
      localStorage.removeItem(ACTIVE_SESSION_EMAIL_KEY);
    }
  } catch {
    // Ignore
  }
}

export function getLocalAccount(email: string): LocalAccountRecord | null {
  const norm = email.trim().toLowerCase();
  const map = readAccountsMap();
  return map[norm] || null;
}

export function createLocalAccount(params: {
  email: string;
  password: string;
  fullName: string;
  homeCountry: string;
  uid?: string;
}): { ok: boolean; error?: string; record?: LocalAccountRecord } {
  const norm = params.email.trim().toLowerCase();
  const map = readAccountsMap();
  if (map[norm]) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const now = new Date().toISOString();
  const uid = params.uid || `loc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const record: LocalAccountRecord = {
    email: norm,
    passwordHash: hashLocalPassword(params.password),
    profile: {
      id: uid,
      email: norm,
      fullName: params.fullName.trim(),
      avatarUrl: '',
      homeCountry: params.homeCountry.trim() || 'Sultanate of Oman',
      preferredCurrency: 'OMR',
      preferredPace: 'Balanced',
      selectedRegionIds: [],
      travelInterests: [],
      savedNotes: '',
      recentlyViewedDestinationIds: [],
      createdAt: now,
    },
    trips: [],
    favorites: [],
  };

  map[norm] = record;
  writeAccountsMap(map);
  setActiveLocalEmail(norm);
  return { ok: true, record };
}

export function authenticateLocalAccount(
  email: string,
  password: string
): { ok: boolean; error?: string; record?: LocalAccountRecord } {
  const norm = email.trim().toLowerCase();
  const map = readAccountsMap();
  const existing = map[norm];
  if (!existing) {
    return { ok: false, error: 'No account found for this email. Please create an account first.' };
  }
  if (existing.passwordHash !== hashLocalPassword(password)) {
    return { ok: false, error: 'Incorrect password for this account.' };
  }
  setActiveLocalEmail(norm);
  return { ok: true, record: existing };
}

export function saveLocalAccountState(
  email: string,
  updater: (current: LocalAccountRecord) => LocalAccountRecord
): LocalAccountRecord | null {
  const norm = email.trim().toLowerCase();
  const map = readAccountsMap();
  const existing = map[norm];
  if (!existing) return null;
  const updated = updater(existing);
  map[norm] = updated;
  writeAccountsMap(map);
  return updated;
}

export function upsertLocalBackupForCloudUser(
  profile: UserProfile,
  trips: UserTrip[],
  favorites: SavedFavorite[]
) {
  const norm = profile.email.trim().toLowerCase();
  if (!norm) return;
  const map = readAccountsMap();
  const existing = map[norm];
  map[norm] = {
    email: norm,
    passwordHash: existing?.passwordHash || '',
    profile,
    trips,
    favorites,
  };
  writeAccountsMap(map);
}

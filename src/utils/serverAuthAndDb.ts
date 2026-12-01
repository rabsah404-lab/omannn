/**
 * OMAN — Beyond the Ordinary | Server-Side Security, Cryptography & Persistence Engine
 * Provides production-grade scrypt password hashing, session tokens, rate limiting,
 * atomic JSON-database persistence, and strict per-user ownership verification.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { UserTrip, SavedFavorite, UserProfile, CurrencyCode } from '../types/travel';

export interface StoredUser {
  id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  fullName: string;
  avatarUrl?: string;
  homeCountry: string;
  preferredCurrency: CurrencyCode;
  preferredPace: 'Relaxed' | 'Balanced' | 'Active';
  travelInterests: string[];
  savedNotes: string;
  recentlyViewedDestinationIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string; // ISO string
}

export interface PasswordResetToken {
  token: string;
  email: string;
  expiresAt: number; // epoch ms
  used: boolean;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

interface DatabaseSchema {
  version: number;
  users: Record<string, StoredUser>; // userId -> StoredUser
  sessions: Record<string, StoredSession>; // token -> StoredSession
  trips: Record<string, UserTrip[]>; // userId -> trips
  favorites: Record<string, SavedFavorite[]>; // userId -> favorites
  resetTokens: Record<string, PasswordResetToken>; // token -> record
  inquiries: ContactInquiry[];
}

// ============================================================================
// 1. CRYPTOGRAPHIC SECURITY FUNCTIONS (scrypt & timingSafeEqual)
// ============================================================================

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const computedHash = crypto.scryptSync(password, salt, 64).toString('hex');
    const computedBuf = Buffer.from(computedHash, 'hex');
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    if (computedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(computedBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function generateSecureToken(byteLength = 32): string {
  return crypto.randomBytes(byteLength).toString('hex');
}

// ============================================================================
// 2. AUTHENTICATION RATE LIMITING (Brute-force protection)
// ============================================================================

interface RateLimitRecord {
  attempts: number;
  firstAttemptTime: number;
  lockedUntil?: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes lockout

export function checkAuthRateLimit(identifier: string): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record) {
    return { allowed: true };
  }

  if (record.lockedUntil && now < record.lockedUntil) {
    const remaining = Math.ceil((record.lockedUntil - now) / 1000);
    return { allowed: false, retryAfterSeconds: remaining };
  }

  // If window expired, reset
  if (now - record.firstAttemptTime > WINDOW_MS) {
    rateLimitStore.delete(identifier);
    return { allowed: true };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
    const remaining = Math.ceil(LOCKOUT_MS / 1000);
    return { allowed: false, retryAfterSeconds: remaining };
  }

  return { allowed: true };
}

export function recordFailedAuthAttempt(identifier: string): void {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now - record.firstAttemptTime > WINDOW_MS) {
    rateLimitStore.set(identifier, {
      attempts: 1,
      firstAttemptTime: now,
    });
  } else {
    record.attempts += 1;
    if (record.attempts >= MAX_ATTEMPTS) {
      record.lockedUntil = now + LOCKOUT_MS;
    }
  }
}

export function clearAuthAttempts(identifier: string): void {
  rateLimitStore.delete(identifier);
}

// ============================================================================
// 3. PERSISTENT ATOMIC DATABASE STORE
// ============================================================================

export class PersistentDatabase {
  private dbPath: string;
  private memoryData: DatabaseSchema;
  private isLoaded = false;

  constructor(filePath?: string) {
    this.dbPath = filePath || path.resolve(process.cwd(), 'data', 'oman_store.json');
    this.memoryData = this.getInitialSchema();
    this.init();
  }

  private getInitialSchema(): DatabaseSchema {
    return {
      version: 1,
      users: {},
      sessions: {},
      trips: {},
      favorites: {},
      resetTokens: {},
      inquiries: [],
    };
  }

  private init() {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(this.dbPath)) {
        const raw = fs.readFileSync(this.dbPath, 'utf-8');
        this.memoryData = JSON.parse(raw);
        this.isLoaded = true;
      } else {
        this.persist();
        this.isLoaded = true;
      }
    } catch {
      this.memoryData = this.getInitialSchema();
      this.isLoaded = true;
    }
  }

  private persist() {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tempPath = `${this.dbPath}.tmp.${Date.now()}`;
      fs.writeFileSync(tempPath, JSON.stringify(this.memoryData, null, 2), 'utf-8');
      fs.renameSync(tempPath, this.dbPath);
    } catch (err) {
      console.error('[PersistentDatabase] Failed to write atomic store:', err);
    }
  }

  // --------------------------------------------------------------------------
  // User Operations
  // --------------------------------------------------------------------------

  public findUserByEmail(email: string): StoredUser | null {
    const normalized = email.trim().toLowerCase();
    for (const u of Object.values(this.memoryData.users)) {
      if (u.email.toLowerCase() === normalized) return u;
    }
    return null;
  }

  public findUserById(id: string): StoredUser | null {
    return this.memoryData.users[id] || null;
  }

  public createUser(userData: Omit<StoredUser, 'createdAt' | 'updatedAt'>): StoredUser {
    const now = new Date().toISOString();
    const user: StoredUser = {
      ...userData,
      email: userData.email.trim().toLowerCase(),
      createdAt: now,
      updatedAt: now,
    };
    this.memoryData.users[user.id] = user;
    if (!this.memoryData.trips[user.id]) {
      this.memoryData.trips[user.id] = [];
    }
    if (!this.memoryData.favorites[user.id]) {
      this.memoryData.favorites[user.id] = [];
    }
    this.persist();
    return user;
  }

  public updateUser(userId: string, updates: Partial<StoredUser>): StoredUser | null {
    const user = this.memoryData.users[userId];
    if (!user) return null;

    const updated: StoredUser = {
      ...user,
      ...updates,
      id: user.id, // Immutable ID
      email: user.email, // Email change requires dedicated flow
      updatedAt: new Date().toISOString(),
    };
    this.memoryData.users[userId] = updated;
    this.persist();
    return updated;
  }

  public updatePassword(userId: string, newPlainPassword: string): boolean {
    const user = this.memoryData.users[userId];
    if (!user) return false;

    const { salt, hash } = hashPassword(newPlainPassword);
    user.passwordSalt = salt;
    user.passwordHash = hash;
    user.updatedAt = new Date().toISOString();

    // Revoke all existing sessions for this user on password change
    this.revokeAllUserSessions(userId);

    this.persist();
    return true;
  }

  // --------------------------------------------------------------------------
  // Session Operations
  // --------------------------------------------------------------------------

  public createSession(userId: string, ttlDays = 7): string {
    const token = generateSecureToken(32);
    const now = new Date();
    const expires = new Date(now.getTime() + ttlDays * 24 * 60 * 60 * 1000);

    const session: StoredSession = {
      token,
      userId,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    this.memoryData.sessions[token] = session;
    this.persist();
    return token;
  }

  public getSessionUser(token: string): StoredUser | null {
    if (!token) return null;
    const session = this.memoryData.sessions[token];
    if (!session) return null;

    // Check expiration
    if (new Date(session.expiresAt).getTime() < Date.now()) {
      delete this.memoryData.sessions[token];
      this.persist();
      return null;
    }

    return this.findUserById(session.userId);
  }

  public revokeSession(token: string): void {
    if (this.memoryData.sessions[token]) {
      delete this.memoryData.sessions[token];
      this.persist();
    }
  }

  public revokeAllUserSessions(userId: string): void {
    let changed = false;
    for (const [token, sess] of Object.entries(this.memoryData.sessions)) {
      if (sess.userId === userId) {
        delete this.memoryData.sessions[token];
        changed = true;
      }
    }
    if (changed) this.persist();
  }

  // --------------------------------------------------------------------------
  // Verified Password Reset Flows
  // --------------------------------------------------------------------------

  public createPasswordResetToken(email: string, ttlMinutes = 15): string | null {
    const user = this.findUserByEmail(email);
    if (!user) return null;

    const token = generateSecureToken(24);
    const expiresAt = Date.now() + ttlMinutes * 60 * 1000;

    this.memoryData.resetTokens[token] = {
      token,
      email: user.email,
      expiresAt,
      used: false,
    };

    this.persist();
    return token;
  }

  public verifyAndConsumeResetToken(token: string, newPlainPassword: string): { success: boolean; error?: string } {
    const record = this.memoryData.resetTokens[token];
    if (!record) {
      return { success: false, error: 'Invalid or unrecognized reset token.' };
    }

    if (record.used) {
      return { success: false, error: 'This reset token has already been consumed.' };
    }

    if (Date.now() > record.expiresAt) {
      return { success: false, error: 'This reset token has expired. Please request a new one.' };
    }

    if (!newPlainPassword || newPlainPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters with letters and numbers.' };
    }

    const user = this.findUserByEmail(record.email);
    if (!user) {
      return { success: false, error: 'Account associated with token not found.' };
    }

    // Mark consumed
    record.used = true;

    // Update password with fresh salt
    this.updatePassword(user.id, newPlainPassword);
    this.persist();

    return { success: true };
  }

  // --------------------------------------------------------------------------
  // User Trips (Strict Owner Isolation)
  // --------------------------------------------------------------------------

  public getUserTrips(userId: string): UserTrip[] {
    return this.memoryData.trips[userId] || [];
  }

  public saveUserTrip(userId: string, trip: UserTrip): { success: boolean; trip: UserTrip; error?: string } {
    const userTrips = this.memoryData.trips[userId] || [];
    const tripId = trip.id || `trip-${Date.now()}-${generateSecureToken(4)}`;

    const existingIdx = userTrips.findIndex((t) => t.id === tripId);
    if (existingIdx >= 0) {
      // Ensure ownership integrity
      if (userTrips[existingIdx].userId !== userId) {
        return { success: false, trip, error: 'Forbidden: Cannot edit another user trip.' };
      }
    }

    const finalizedTrip: UserTrip = {
      ...trip,
      id: tripId,
      userId, // Strictly enforce owner
      updatedAt: new Date().toISOString(),
      createdAt: trip.createdAt || new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      userTrips[existingIdx] = finalizedTrip;
    } else {
      userTrips.unshift(finalizedTrip);
    }

    this.memoryData.trips[userId] = userTrips;
    this.persist();
    return { success: true, trip: finalizedTrip };
  }

  public deleteUserTrip(userId: string, tripId: string): boolean {
    const userTrips = this.memoryData.trips[userId] || [];
    const filtered = userTrips.filter((t) => !(t.id === tripId && t.userId === userId));
    const wasDeleted = filtered.length < userTrips.length;
    this.memoryData.trips[userId] = filtered;
    if (wasDeleted) this.persist();
    return wasDeleted;
  }

  // --------------------------------------------------------------------------
  // User Favorites (Strict Owner Isolation)
  // --------------------------------------------------------------------------

  public getUserFavorites(userId: string): SavedFavorite[] {
    return this.memoryData.favorites[userId] || [];
  }

  public toggleUserFavorite(
    userId: string,
    itemType: SavedFavorite['itemType'],
    itemId: string
  ): SavedFavorite[] {
    const favs = this.memoryData.favorites[userId] || [];
    const existingIdx = favs.findIndex((f) => f.itemType === itemType && f.itemId === itemId);

    if (existingIdx >= 0) {
      favs.splice(existingIdx, 1);
    } else {
      favs.unshift({
        id: `fav-${Date.now()}-${generateSecureToken(4)}`,
        userId,
        itemType,
        itemId,
        savedAt: new Date().toISOString(),
      });
    }

    this.memoryData.favorites[userId] = favs;
    this.persist();
    return favs;
  }

  // --------------------------------------------------------------------------
  // Contact Inquiries
  // --------------------------------------------------------------------------

  public recordContactInquiry(inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>): ContactInquiry {
    const saved: ContactInquiry = {
      ...inquiry,
      id: `OMN-INQ-${Date.now()}-${generateSecureToken(3).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    this.memoryData.inquiries.unshift(saved);
    this.persist();
    return saved;
  }
}

export const persistentDb = new PersistentDatabase();

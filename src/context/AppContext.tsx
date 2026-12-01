import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile as updateFirebaseAuthProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  UserProfile,
  UserTrip,
  SavedFavorite,
  CurrencyCode,
} from '../types/travel';
import { SAMPLE_ITINERARIES, DESTINATIONS } from '../data/omanData';
import {
  generateBalancedItineraryDays,
  estimateDefaultBudgetOmr,
} from '../utils/tripCalculations';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  OperationType,
  handleFirestoreError,
} from '../lib/firebase';
import {
  getActiveLocalEmail,
  setActiveLocalEmail,
  getLocalAccount,
  createLocalAccount,
  authenticateLocalAccount,
  saveLocalAccountState,
  upsertLocalBackupForCloudUser,
} from '../utils/localFallbackStore';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning';
}

interface GenerateSelectionsOptions {
  name?: string;
  startDate?: string;
  daysCount?: number;
  pace?: 'Relaxed' | 'Balanced' | 'Active';
}

interface AppContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  user: UserProfile | null;
  authReady: boolean;
  isAuthenticated: boolean;
  isCloudSyncActive: boolean;
  needsEmailVerification: boolean;
  trips: UserTrip[];
  favorites: SavedFavorite[];
  selectedRegionIds: string[];
  travelInterests: string[];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  customExchangeRate: number | undefined;
  setCustomExchangeRate: (r: number | undefined) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isConciergeOpen: boolean;
  setIsConciergeOpen: (open: boolean) => void;
  isQuizOpen: boolean;
  setIsQuizOpen: (open: boolean) => void;
  isSimulatorOpen: boolean;
  setIsSimulatorOpen: (open: boolean) => void;
  isPackingOpen: boolean;
  setIsPackingOpen: (open: boolean) => void;
  isCostCalcOpen: boolean;
  setIsCostCalcOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  showToast: (text: string, type?: 'success' | 'info' | 'warning') => void;
  addToast: (text: string, type?: 'success' | 'info' | 'warning') => void;
  dismissToast: (id: string) => void;
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signupWithCredentials: (
    fullName: string,
    email: string,
    password: string,
    homeCountry: string
  ) => Promise<{ ok: boolean; error?: string }>;
  sendCloudPasswordReset: (
    email: string
  ) => Promise<{ ok: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  toggleSelectedRegion: (destinationId: string) => Promise<void>;
  toggleTravelInterest: (interest: string) => Promise<void>;
  toggleFavorite: (
    itemType: 'destination' | 'activity' | 'accommodation' | 'itinerary',
    itemId: string
  ) => Promise<void>;
  isFavorite: (
    itemType: 'destination' | 'activity' | 'accommodation' | 'itinerary',
    itemId: string
  ) => boolean;
  saveTrip: (trip: UserTrip) => Promise<UserTrip>;
  deleteTrip: (tripId: string) => Promise<void>;
  generateTripFromSelections: (
    options?: GenerateSelectionsOptions
  ) => Promise<UserTrip | null>;
  addDestinationToActiveTrip: (destinationId: string) => void;
  createTripFromSampleItinerary: (itineraryId: string) => void;
  recordDestinationView: (destinationId: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const GUEST_STORAGE_KEYS = {
  TRIPS: 'oman_guest_trips_v2',
  FAVS: 'oman_guest_favs_v2',
  REGIONS: 'oman_guest_regions_v2',
  INTERESTS: 'oman_guest_interests_v2',
};

function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}_${Date.now()}`;
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function formatFutureDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function readGuestJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [trips, setTrips] = useState<UserTrip[]>(() =>
    readGuestJson<UserTrip[]>(GUEST_STORAGE_KEYS.TRIPS, [])
  );
  const [favorites, setFavorites] = useState<SavedFavorite[]>(() =>
    readGuestJson<SavedFavorite[]>(GUEST_STORAGE_KEYS.FAVS, [])
  );
  const [guestRegionIds, setGuestRegionIds] = useState<string[]>(() =>
    readGuestJson<string[]>(GUEST_STORAGE_KEYS.REGIONS, [])
  );
  const [guestInterests, setGuestInterests] = useState<string[]>(() =>
    readGuestJson<string[]>(GUEST_STORAGE_KEYS.INTERESTS, [])
  );

  const [currency, setCurrencyState] = useState<CurrencyCode>('OMR');
  const [customExchangeRate, setCustomExchangeRate] = useState<
    number | undefined
  >(undefined);
  const setCurrency = useCallback((nextCurrency: CurrencyCode) => {
    setCurrencyState(nextCurrency);
    setCustomExchangeRate(undefined);
  }, []);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isPackingOpen, setIsPackingOpen] = useState(false);
  const [isCostCalcOpen, setIsCostCalcOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const addToast = showToast;

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Global keyboard shortcut Cmd/Ctrl + K for Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Persist anonymous guest selections locally ONLY when signed out
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(GUEST_STORAGE_KEYS.TRIPS, JSON.stringify(trips));
      localStorage.setItem(GUEST_STORAGE_KEYS.FAVS, JSON.stringify(favorites));
      localStorage.setItem(
        GUEST_STORAGE_KEYS.REGIONS,
        JSON.stringify(guestRegionIds)
      );
      localStorage.setItem(
        GUEST_STORAGE_KEYS.INTERESTS,
        JSON.stringify(guestInterests)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [user, trips, favorites, guestRegionIds, guestInterests]);

  // Keep per-email local backup synchronized for signed-in users
  useEffect(() => {
    if (!user) return;
    upsertLocalBackupForCloudUser(user, trips, favorites);
  }, [user, trips, favorites]);

  const isCloudVerifiedUser = Boolean(
    isFirebaseConfigured &&
      db &&
      firebaseUser &&
      firebaseUser.emailVerified
  );

  // Restore local fallback session on boot when Firebase is not signed in
  useEffect(() => {
    if (isFirebaseConfigured && firebaseUser) return;
    const localEmail = getActiveLocalEmail();
    if (!localEmail) return;
    const record = getLocalAccount(localEmail);
    if (record) {
      setUser(record.profile);
      setTrips(record.trips);
      setFavorites(record.favorites);
      setCurrency(record.profile.preferredCurrency || 'OMR');
    }
  }, [firebaseUser]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser) {
        // Check if there is an active local-only email session
        const activeLocal = getActiveLocalEmail();
        if (activeLocal) {
          const rec = getLocalAccount(activeLocal);
          if (rec) {
            setUser(rec.profile);
            setTrips(rec.trips);
            setFavorites(rec.favorites);
            setCurrency(rec.profile.preferredCurrency || 'OMR');
            setAuthReady(true);
            return;
          }
        }
        setUser(null);
        setTrips(readGuestJson<UserTrip[]>(GUEST_STORAGE_KEYS.TRIPS, []));
        setFavorites(
          readGuestJson<SavedFavorite[]>(GUEST_STORAGE_KEYS.FAVS, [])
        );
        setAuthReady(true);
        return;
      }

      // If email is NOT yet verified (e.g. brand-new email/password signup),
      // use per-email local storage until verification completes so rules are respected.
      if (!fbUser.emailVerified && fbUser.email) {
        const existingLocal = getLocalAccount(fbUser.email);
        if (existingLocal) {
          setUser(existingLocal.profile);
          setTrips(existingLocal.trips);
          setFavorites(existingLocal.favorites);
        } else {
          const created = createLocalAccount({
            email: fbUser.email,
            password: fbUser.uid,
            fullName: fbUser.displayName || fbUser.email.split('@')[0],
            homeCountry: 'Sultanate of Oman',
            uid: fbUser.uid,
          });
          if (created.record) {
            setUser(created.record.profile);
            setTrips([]);
            setFavorites([]);
          }
        }
        setAuthReady(true);
        return;
      }

      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  // Attach real-time Firestore listeners ONLY when authenticated & verified
  useEffect(() => {
    if (!authReady || !isCloudVerifiedUser || !db || !firebaseUser) return;

    const firestoreDb = db;
    const uid = sanitizeId(firebaseUser.uid, 'usr');
    const profilePath = `users/${uid}`;
    const tripsPath = `users/${uid}/trips`;
    const favsPath = `users/${uid}/favorites`;

    let unsubProfile: (() => void) | undefined;
    let unsubTrips: (() => void) | undefined;
    let unsubFavs: (() => void) | undefined;
    let cancelled = false;

    const initAndSubscribe = async () => {
      const userDocRef = doc(firestoreDb, 'users', uid);

      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists() && !cancelled) {
          // Brand-new cloud user: zero demo data! Start completely clean.
          const emailLower = (firebaseUser.email || '').trim().toLowerCase();
          const localDraft = emailLower ? getLocalAccount(emailLower) : null;
          const cleanName = (
            firebaseUser.displayName ||
            localDraft?.profile.fullName ||
            emailLower.split('@')[0] ||
            'Oman Traveler'
          )
            .trim()
            .slice(0, 80);

          const initialProfilePayload = {
            uid,
            email: emailLower.slice(0, 120),
            fullName: cleanName || 'Oman Traveler',
            avatarUrl: (firebaseUser.photoURL || '').slice(0, 2048),
            homeCountry: (
              localDraft?.profile.homeCountry || 'Sultanate of Oman'
            ).slice(0, 60),
            preferredCurrency: (
              localDraft?.profile.preferredCurrency || 'OMR'
            ) as CurrencyCode,
            preferredPace: (
              localDraft?.profile.preferredPace || 'Balanced'
            ) as 'Relaxed' | 'Balanced' | 'Active',
            selectedRegionIds: (
              localDraft?.profile.selectedRegionIds || []
            ).slice(0, 20),
            travelInterests: (localDraft?.profile.travelInterests || []).slice(
              0,
              15
            ),
            savedNotes: (localDraft?.profile.savedNotes || '').slice(0, 2000),
            recentlyViewedDestinationIds: (
              localDraft?.profile.recentlyViewedDestinationIds || []
            ).slice(0, 10),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(userDocRef, initialProfilePayload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, profilePath);
      }

      if (cancelled) return;

      // Real-time Profile listener
      unsubProfile = onSnapshot(
        userDocRef,
        (docSnap) => {
          if (!docSnap.exists()) return;
          const data = docSnap.data();
          const loadedProfile: UserProfile = {
            id: uid,
            email: String(data.email || ''),
            fullName: String(data.fullName || 'Oman Traveler'),
            avatarUrl: data.avatarUrl ? String(data.avatarUrl) : '',
            homeCountry: String(data.homeCountry || 'Sultanate of Oman'),
            preferredCurrency: (data.preferredCurrency || 'OMR') as CurrencyCode,
            preferredPace: (data.preferredPace || 'Balanced') as
              | 'Relaxed'
              | 'Balanced'
              | 'Active',
            selectedRegionIds: Array.isArray(data.selectedRegionIds)
              ? data.selectedRegionIds.map(String)
              : [],
            travelInterests: Array.isArray(data.travelInterests)
              ? data.travelInterests.map(String)
              : [],
            savedNotes: String(data.savedNotes || ''),
            recentlyViewedDestinationIds: Array.isArray(
              data.recentlyViewedDestinationIds
            )
              ? data.recentlyViewedDestinationIds.map(String)
              : [],
            createdAt: timestampToIso(data.createdAt),
          };
          setUser(loadedProfile);
          setCurrency(loadedProfile.preferredCurrency);
        },
        (error) => {
          handleFirestoreError(error, OperationType.GET, profilePath);
        }
      );

      // Real-time Trips subcollection listener
      unsubTrips = onSnapshot(
        collection(firestoreDb, 'users', uid, 'trips'),
        (querySnap) => {
          const loadedTrips: UserTrip[] = querySnap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: String(data.id || d.id),
                userId: uid,
                name: String(data.name || 'My Oman Trip'),
                status: (data.status || 'upcoming') as UserTrip['status'],
                startDate: String(data.startDate || formatFutureDate(7)),
                endDate: String(data.endDate || formatFutureDate(11)),
                adults: Number(data.adults || 2),
                children: Number(data.children || 0),
                startingLocation: String(data.startingLocation || 'muscat'),
                interests: Array.isArray(data.interests)
                  ? data.interests.map(String)
                  : [],
                pace: (data.pace || 'Balanced') as UserTrip['pace'],
                budgetTier: (data.budgetTier ||
                  'Mid-Range') as UserTrip['budgetTier'],
                targetBudgetOmr: Number(data.targetBudgetOmr || 0),
                transportPreference: (data.transportPreference ||
                  '4x4 Rental SUV') as UserTrip['transportPreference'],
                accommodationPreference: (data.accommodationPreference ||
                  'Resorts') as UserTrip['accommodationPreference'],
                selectedDestinationIds: Array.isArray(
                  data.selectedDestinationIds
                )
                  ? data.selectedDestinationIds.map(String)
                  : [],
                days: Array.isArray(data.days) ? data.days : [],
                budget: data.budget || {
                  accommodation: 0,
                  transportation: 0,
                  food: 0,
                  activities: 0,
                  tickets: 0,
                  shopping: 0,
                  miscellaneous: 0,
                },
                generalNotes: String(data.generalNotes || ''),
                createdAt: timestampToIso(data.createdAt),
                updatedAt: timestampToIso(data.updatedAt),
              };
            })
            .sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );
          setTrips(loadedTrips);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, tripsPath);
        }
      );

      // Real-time Favorites subcollection listener
      unsubFavs = onSnapshot(
        collection(firestoreDb, 'users', uid, 'favorites'),
        (querySnap) => {
          const loadedFavs: SavedFavorite[] = querySnap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: String(data.id || d.id),
                userId: uid,
                itemType: data.itemType as SavedFavorite['itemType'],
                itemId: String(data.itemId || ''),
                savedAt: timestampToIso(data.savedAt),
              };
            })
            .sort(
              (a, b) =>
                new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime()
            );
          setFavorites(loadedFavs);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, favsPath);
        }
      );
    };

    void initAndSubscribe();

    return () => {
      cancelled = true;
      unsubProfile?.();
      unsubTrips?.();
      unsubFavs?.();
    };
  }, [authReady, isCloudVerifiedUser, firebaseUser]);

  // Google Sign-In (Works immediately with provisioned Firebase)
  const loginWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      return {
        ok: false,
        error:
          'Firebase credentials are not configured yet. Please sign in with email for local storage or add your Firebase config in src/lib/firebase.ts.',
      };
    }

    try {
      setActiveLocalEmail(null);
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        `Signed in as ${cred.user.displayName || cred.user.email}`,
        'success'
      );
      return { ok: true };
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        return { ok: false, error: 'Sign-in popup was closed before completing.' };
      }
      if (code === 'auth/popup-blocked') {
        return {
          ok: false,
          error:
            'Your browser blocked the sign-in popup. Please allow popups for this site and try again.',
        };
      }
      return {
        ok: false,
        error: err?.message || 'Could not sign in with Google.',
      };
    }
  };

  // Email & Password Sign-In (Firebase Auth with graceful local fallback)
  const loginWithCredentials = async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { ok: false, error: 'Email and password are required.' };
    }

    if (isFirebaseConfigured && auth) {
      try {
        setActiveLocalEmail(null);
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        showToast(
          `Welcome back, ${cred.user.displayName || cleanEmail}`,
          'success'
        );
        return { ok: true };
      } catch (err: any) {
        const code = err?.code || '';
        if (code === 'auth/operation-not-allowed') {
          // Email/Password not yet enabled in Firebase Console — allow local per-email fallback if they created one locally
          const localRes = authenticateLocalAccount(cleanEmail, password);
          if (localRes.ok && localRes.record) {
            setUser(localRes.record.profile);
            setTrips(localRes.record.trips);
            setFavorites(localRes.record.favorites);
            setCurrency(localRes.record.profile.preferredCurrency || 'OMR');
            showToast(
              `Signed in locally (${localRes.record.profile.fullName})`,
              'info'
            );
            return { ok: true };
          }
          return {
            ok: false,
            error:
              'Email/Password sign-in is not yet enabled in Firebase Console. Use "Continue with Google" above for instant cloud sync.',
          };
        }
        if (
          code === 'auth/invalid-credential' ||
          code === 'auth/wrong-password' ||
          code === 'auth/user-not-found'
        ) {
          return { ok: false, error: 'Invalid email or password.' };
        }
        return {
          ok: false,
          error: err?.message || 'Could not sign in.',
        };
      }
    }

    // Safe local per-email fallback when Firebase keys are blank
    const localRes = authenticateLocalAccount(cleanEmail, password);
    if (!localRes.ok || !localRes.record) {
      return { ok: false, error: localRes.error || 'Login failed.' };
    }
    setUser(localRes.record.profile);
    setTrips(localRes.record.trips);
    setFavorites(localRes.record.favorites);
    setCurrency(localRes.record.profile.preferredCurrency || 'OMR');
    showToast(`Welcome back, ${localRes.record.profile.fullName}`, 'success');
    return { ok: true };
  };

  // Email & Password Sign-Up (Firebase Auth with graceful local fallback)
  const signupWithCredentials = async (
    fullName: string,
    email: string,
    password: string,
    homeCountry: string
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim().slice(0, 80);

    if (isFirebaseConfigured && auth) {
      try {
        setActiveLocalEmail(null);
        const cred = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );
        await updateFirebaseAuthProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user).catch(() => {});

        // Seed clean per-email local state until email verification link is clicked
        createLocalAccount({
          email: cleanEmail,
          password,
          fullName: cleanName,
          homeCountry,
          uid: cred.user.uid,
        });

        showToast(
          `Welcome to Oman, ${cleanName}! Verification link sent to ${cleanEmail}.`,
          'success'
        );
        return { ok: true };
      } catch (err: any) {
        const code = err?.code || '';
        if (code === 'auth/operation-not-allowed') {
          // Graceful fallback to per-email local account so app never breaks before Email/Password toggle is enabled
          const localRes = createLocalAccount({
            email: cleanEmail,
            password,
            fullName: cleanName,
            homeCountry,
          });
          if (!localRes.ok || !localRes.record) {
            return {
              ok: false,
              error: localRes.error || 'Could not create account.',
            };
          }
          setUser(localRes.record.profile);
          setTrips([]);
          setFavorites([]);
          showToast(
            `Account created locally for ${cleanName}. Enable Email/Password in Firebase or use Google for cross-device sync.`,
            'info'
          );
          return { ok: true };
        }
        if (code === 'auth/email-already-in-use') {
          return {
            ok: false,
            error: 'An account with this email address already exists.',
          };
        }
        return {
          ok: false,
          error: err?.message || 'Could not create account.',
        };
      }
    }

    // Safe local per-email fallback
    const localRes = createLocalAccount({
      email: cleanEmail,
      password,
      fullName: cleanName,
      homeCountry,
    });
    if (!localRes.ok || !localRes.record) {
      return { ok: false, error: localRes.error || 'Could not create account.' };
    }
    setUser(localRes.record.profile);
    setTrips([]);
    setFavorites([]);
    showToast(`Welcome to Oman, ${cleanName}!`, 'success');
    return { ok: true };
  };

  const sendCloudPasswordReset = async (
    email: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error:
          'Cloud password reset emails require Firebase keys to be configured.',
      };
    }
    try {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      return { ok: true };
    } catch (err: any) {
      return {
        ok: false,
        error: err?.message || 'Could not send password reset email.',
      };
    }
  };

  const resendVerificationEmail = async () => {
    if (firebaseUser && !firebaseUser.emailVerified) {
      try {
        await sendEmailVerification(firebaseUser);
        showToast(
          `Verification link sent to ${firebaseUser.email}`,
          'success'
        );
      } catch {
        showToast('Please wait a moment before requesting another email.', 'warning');
      }
    }
  };

  const logout = async () => {
    setActiveLocalEmail(null);
    if (isFirebaseConfigured && auth && firebaseUser) {
      try {
        await signOut(auth);
      } catch {
        // Continue state teardown
      }
    }
    setUser(null);
    setTrips([]);
    setFavorites([]);
    setGuestRegionIds([]);
    setGuestInterests([]);
    try {
      localStorage.removeItem(GUEST_STORAGE_KEYS.TRIPS);
      localStorage.removeItem(GUEST_STORAGE_KEYS.FAVS);
      localStorage.removeItem(GUEST_STORAGE_KEYS.REGIONS);
      localStorage.removeItem(GUEST_STORAGE_KEYS.INTERESTS);
    } catch {
      // Ignore
    }
    showToast('Signed out cleanly', 'info');
    navigate('/');
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const sanitizedNotes = (
      updates.savedNotes !== undefined ? updates.savedNotes : user.savedNotes
    ).slice(0, 2000);
    const sanitizedName = (
      updates.fullName !== undefined ? updates.fullName : user.fullName
    )
      .trim()
      .slice(0, 80) || user.fullName;
    const sanitizedCountry = (
      updates.homeCountry !== undefined ? updates.homeCountry : user.homeCountry
    )
      .trim()
      .slice(0, 60);
    const sanitizedAvatar =
      updates.avatarUrl !== undefined
        ? updates.avatarUrl.length <= 2048
          ? updates.avatarUrl
          : user.avatarUrl || ''
        : user.avatarUrl || '';

    const merged: UserProfile = {
      ...user,
      ...updates,
      fullName: sanitizedName,
      homeCountry: sanitizedCountry,
      avatarUrl: sanitizedAvatar,
      savedNotes: sanitizedNotes,
      selectedRegionIds: (
        updates.selectedRegionIds ??
        user.selectedRegionIds ??
        []
      ).slice(0, 20),
      travelInterests: (
        updates.travelInterests ??
        user.travelInterests ??
        []
      ).slice(0, 15),
      recentlyViewedDestinationIds: (
        updates.recentlyViewedDestinationIds ??
        user.recentlyViewedDestinationIds ??
        []
      ).slice(0, 10),
    };

    setUser(merged);
    if (updates.preferredCurrency) setCurrency(updates.preferredCurrency);

    saveLocalAccountState(user.email, (rec) => ({
      ...rec,
      profile: merged,
    }));

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          fullName: merged.fullName,
          avatarUrl: merged.avatarUrl || '',
          homeCountry: merged.homeCountry,
          preferredCurrency: merged.preferredCurrency,
          preferredPace: merged.preferredPace,
          selectedRegionIds: merged.selectedRegionIds || [],
          travelInterests: merged.travelInterests,
          savedNotes: merged.savedNotes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      showToast('Saved to your account', 'success');
      return;
    }

    showToast('Saved to your account', 'success');
  };

  const selectedRegionIds = useMemo(() => {
    if (user) return user.selectedRegionIds || [];
    return guestRegionIds;
  }, [user, guestRegionIds]);

  const travelInterests = useMemo(() => {
    if (user) return user.travelInterests || [];
    return guestInterests;
  }, [user, guestInterests]);

  const toggleSelectedRegion = async (destinationId: string) => {
    const current = selectedRegionIds;
    const exists = current.includes(destinationId);
    const next = exists
      ? current.filter((id) => id !== destinationId)
      : [...current, destinationId].slice(0, 20);

    if (!user) {
      setGuestRegionIds(next);
      showToast(
        exists
          ? 'Region removed locally (sign in to save across devices)'
          : 'Region selected locally (sign in to save across devices)',
        'info'
      );
      return;
    }

    const updatedUser: UserProfile = { ...user, selectedRegionIds: next };
    setUser(updatedUser);
    saveLocalAccountState(user.email, (rec) => ({
      ...rec,
      profile: updatedUser,
    }));

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          selectedRegionIds: next,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    showToast('Saved to your account', 'success');
  };

  const toggleTravelInterest = async (interest: string) => {
    const current = travelInterests;
    const exists = current.includes(interest);
    const next = exists
      ? current.filter((item) => item !== interest)
      : [...current, interest].slice(0, 15);

    if (!user) {
      setGuestInterests(next);
      showToast(
        exists
          ? 'Interest removed locally'
          : 'Interest selected locally (sign in to save across devices)',
        'info'
      );
      return;
    }

    const updatedUser: UserProfile = { ...user, travelInterests: next };
    setUser(updatedUser);
    saveLocalAccountState(user.email, (rec) => ({
      ...rec,
      profile: updatedUser,
    }));

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const path = `users/${uid}`;
      try {
        await updateDoc(doc(db, 'users', uid), {
          travelInterests: next,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    showToast('Saved to your account', 'success');
  };

  const toggleFavorite = async (
    itemType: 'destination' | 'activity' | 'accommodation' | 'itinerary',
    itemId: string
  ) => {
    const existing = favorites.find(
      (f) => f.itemType === itemType && f.itemId === itemId
    );
    const favDocId = sanitizeId(`${itemType}_${itemId}`, 'fav');

    const nextFavorites = existing
      ? favorites.filter(
          (f) => !(f.itemType === itemType && f.itemId === itemId)
        )
      : [
          {
            id: favDocId,
            userId: user?.id || 'guest',
            itemType,
            itemId: sanitizeId(itemId, 'item'),
            savedAt: new Date().toISOString(),
          },
          ...favorites,
        ];

    setFavorites(nextFavorites);

    if (user) {
      saveLocalAccountState(user.email, (rec) => ({
        ...rec,
        favorites: nextFavorites,
      }));
    }

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const favPath = `users/${uid}/favorites/${favDocId}`;
      try {
        if (existing) {
          await deleteDoc(doc(db, 'users', uid, 'favorites', existing.id));
        } else {
          await setDoc(doc(db, 'users', uid, 'favorites', favDocId), {
            id: favDocId,
            userId: uid,
            itemType,
            itemId: sanitizeId(itemId, 'item'),
            savedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existing ? OperationType.DELETE : OperationType.CREATE,
          favPath
        );
      }
    }

    showToast(
      existing
        ? 'Removed from Saved Places'
        : user
        ? 'Saved to your account'
        : 'Saved locally (sign in to sync across devices)',
      existing ? 'info' : 'success'
    );
  };

  const isFavorite = useCallback(
    (
      itemType: 'destination' | 'activity' | 'accommodation' | 'itinerary',
      itemId: string
    ) => {
      return favorites.some(
        (f) => f.itemType === itemType && f.itemId === itemId
      );
    },
    [favorites]
  );

  const saveTrip = async (tripToSave: UserTrip): Promise<UserTrip> => {
    const tripId = sanitizeId(tripToSave.id || `trip_${Date.now()}`, 'trip');
    const ownerUid = user?.id || 'guest';
    const existingTrip = trips.find((t) => t.id === tripId);
    const nowIso = new Date().toISOString();

    const finalized: UserTrip = {
      ...tripToSave,
      id: tripId,
      userId: ownerUid,
      name: (tripToSave.name || 'My Oman Journey').trim().slice(0, 120),
      adults: Math.max(1, Math.min(50, Math.round(Number(tripToSave.adults || 2)))),
      children: Math.max(0, Math.min(50, Math.round(Number(tripToSave.children || 0)))),
      interests: (tripToSave.interests || []).slice(0, 15),
      selectedDestinationIds: (tripToSave.selectedDestinationIds || []).slice(
        0,
        20
      ),
      days: (tripToSave.days || []).slice(0, 31),
      budget: {
        accommodation: Number(tripToSave.budget?.accommodation || 0),
        transportation: Number(tripToSave.budget?.transportation || 0),
        food: Number(tripToSave.budget?.food || 0),
        activities: Number(tripToSave.budget?.activities || 0),
        tickets: Number(tripToSave.budget?.tickets || 0),
        shopping: Number(tripToSave.budget?.shopping || 0),
        miscellaneous: Number(tripToSave.budget?.miscellaneous || 0),
      },
      generalNotes: (tripToSave.generalNotes || '').slice(0, 2000),
      createdAt: tripToSave.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const nextTrips = existingTrip
      ? trips.map((t) => (t.id === tripId ? finalized : t))
      : [finalized, ...trips];

    setTrips(nextTrips);

    if (user) {
      saveLocalAccountState(user.email, (rec) => ({
        ...rec,
        trips: nextTrips,
      }));
    }

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const tripPath = `users/${uid}/trips/${tripId}`;
      const tripDocRef = doc(db, 'users', uid, 'trips', tripId);

      const firestorePayload = {
        id: tripId,
        userId: uid,
        name: finalized.name,
        status: finalized.status,
        startDate: finalized.startDate.slice(0, 20),
        endDate: finalized.endDate.slice(0, 20),
        adults: finalized.adults,
        children: finalized.children,
        startingLocation: finalized.startingLocation.slice(0, 64),
        interests: finalized.interests,
        pace: finalized.pace,
        budgetTier: finalized.budgetTier,
        targetBudgetOmr: Number(finalized.targetBudgetOmr || 0),
        transportPreference: finalized.transportPreference.slice(0, 64),
        accommodationPreference: finalized.accommodationPreference.slice(0, 64),
        selectedDestinationIds: finalized.selectedDestinationIds,
        days: finalized.days,
        budget: finalized.budget,
        generalNotes: finalized.generalNotes,
        updatedAt: serverTimestamp(),
      };

      try {
        if (existingTrip) {
          await updateDoc(tripDocRef, firestorePayload);
        } else {
          await setDoc(tripDocRef, {
            ...firestorePayload,
            createdAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingTrip ? OperationType.UPDATE : OperationType.CREATE,
          tripPath
        );
      }
    }

    showToast(
      user
        ? `Saved "${finalized.name}" to your account`
        : `Saved "${finalized.name}" locally`,
      'success'
    );
    return finalized;
  };

  const deleteTrip = async (tripId: string) => {
    const nextTrips = trips.filter((t) => t.id !== tripId);
    setTrips(nextTrips);

    if (user) {
      saveLocalAccountState(user.email, (rec) => ({
        ...rec,
        trips: nextTrips,
      }));
    }

    if (isCloudVerifiedUser && db && firebaseUser) {
      const uid = sanitizeId(firebaseUser.uid, 'usr');
      const cleanTripId = sanitizeId(tripId, 'trip');
      const tripPath = `users/${uid}/trips/${cleanTripId}`;
      try {
        await deleteDoc(doc(db, 'users', uid, 'trips', cleanTripId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, tripPath);
      }
    }

    showToast('Trip removed from your account', 'info');
  };

  const generateTripFromSelections = async (
    options?: GenerateSelectionsOptions
  ): Promise<UserTrip | null> => {
    const pickedRegions =
      selectedRegionIds.length > 0 ? selectedRegionIds : ['muscat'];
    const pickedInterests =
      travelInterests.length > 0 ? travelInterests : ['History and heritage'];
    const pace = options?.pace || user?.preferredPace || 'Balanced';
    const durationDays = Math.max(
      pickedRegions.length,
      Math.min(14, options?.daysCount || Math.max(3, pickedRegions.length))
    );
    const startDate = options?.startDate || formatFutureDate(14);
    const endObj = new Date(startDate);
    endObj.setDate(endObj.getDate() + durationDays - 1);
    const endDate = endObj.toISOString().split('T')[0];

    const firstRegionName =
      DESTINATIONS.find((d) => d.id === pickedRegions[0])?.name || 'Oman';
    const tripName =
      options?.name ||
      (pickedRegions.length === 1
        ? `${firstRegionName} Escape`
        : `${firstRegionName} & ${pickedRegions.length - 1} More Regions`);

    const requires4wd = pickedRegions.some(
      (id) =>
        id === 'jebel-akhdar' || id === 'jebel-shams' || id === 'wahiba-sands'
    );
    const transport = requires4wd ? '4x4 Rental SUV' : 'Standard Saloon Car';
    const budget = estimateDefaultBudgetOmr(
      durationDays,
      2,
      0,
      'Mid-Range',
      transport
    );
    const totalOmr = Object.values(budget).reduce((s, v) => s + v, 0);

    const newTrip: UserTrip = {
      id: `trip_${Date.now()}`,
      userId: user?.id || 'guest',
      name: tripName,
      status: 'upcoming',
      startDate,
      endDate,
      adults: 2,
      children: 0,
      startingLocation: pickedRegions[0],
      interests: pickedInterests,
      pace,
      budgetTier: 'Mid-Range',
      targetBudgetOmr: totalOmr,
      transportPreference: transport,
      accommodationPreference: 'Resorts',
      selectedDestinationIds: pickedRegions,
      days: generateBalancedItineraryDays(
        startDate,
        endDate,
        pickedRegions,
        pace
      ),
      budget,
      generalNotes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return saveTrip(newTrip);
  };

  const addDestinationToActiveTrip = (destinationId: string) => {
    const dest = DESTINATIONS.find((d) => d.id === destinationId);
    if (!dest) return;

    if (trips.length === 0) {
      const startDate = formatFutureDate(14);
      const endObj = new Date(startDate);
      endObj.setDate(endObj.getDate() + Math.max(1, dest.recommendedDays - 1));
      const endDate = endObj.toISOString().split('T')[0];
      const budget = estimateDefaultBudgetOmr(
        Math.max(1, dest.recommendedDays),
        2,
        0,
        'Mid-Range',
        '4x4 Rental SUV'
      );
      const newTrip: UserTrip = {
        id: `trip_${Date.now()}`,
        userId: user?.id || 'guest',
        name: `${dest.name} Trip`,
        status: 'upcoming',
        startDate,
        endDate,
        adults: 2,
        children: 0,
        startingLocation: dest.id,
        interests: travelInterests,
        pace: user?.preferredPace || 'Balanced',
        budgetTier: 'Mid-Range',
        targetBudgetOmr: Object.values(budget).reduce((s, v) => s + v, 0),
        transportPreference: '4x4 Rental SUV',
        accommodationPreference: 'Resorts',
        selectedDestinationIds: [dest.id],
        days: generateBalancedItineraryDays(
          startDate,
          endDate,
          [dest.id],
          user?.preferredPace || 'Balanced'
        ),
        budget,
        generalNotes: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      void saveTrip(newTrip);
      return;
    }

    const active = trips[0];
    const alreadyIn = active.selectedDestinationIds.includes(destinationId);
    const updatedDestIds = alreadyIn
      ? active.selectedDestinationIds
      : [...active.selectedDestinationIds, destinationId];

    const newDayNumber = active.days.length + 1;
    const baseDate = new Date(active.endDate || formatFutureDate(14));
    baseDate.setDate(baseDate.getDate() + 1);
    const nextDateStr = baseDate.toISOString().split('T')[0];

    const updatedTrip: UserTrip = {
      ...active,
      endDate: nextDateStr,
      selectedDestinationIds: updatedDestIds,
      days: [
        ...active.days,
        {
          id: `day-${Date.now()}`,
          dayNumber: newDayNumber,
          date: nextDateStr,
          destinationId: dest.id,
          notes: `Added ${dest.name} (${dest.governorate}) to itinerary.`,
          items: [
            {
              id: `item-${Date.now()}`,
              title: `Explore ${dest.name} & ${dest.attractions[0]?.name || 'Key Sights'}`,
              category: 'Cultural tours',
              durationHours: 3.5,
              timeSlot: 'Morning',
              notes: dest.practicalAdvice.vehicleRequirement,
            },
          ],
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    void saveTrip(updatedTrip);
  };

  const createTripFromSampleItinerary = (itineraryId: string) => {
    const sample = SAMPLE_ITINERARIES.find((s) => s.id === itineraryId);
    if (!sample) return;

    const startDate = formatFutureDate(14);
    const endObj = new Date(startDate);
    endObj.setDate(endObj.getDate() + sample.durationDays - 1);
    const endDate = endObj.toISOString().split('T')[0];

    const newTrip: UserTrip = {
      id: `trip_from_${sanitizeId(sample.id, 'it')}_${Date.now()}`,
      userId: user?.id || 'guest',
      name: sample.title,
      status: 'upcoming',
      startDate,
      endDate,
      adults: 2,
      children: 0,
      startingLocation: sample.majorStops[0] || 'muscat',
      interests: travelInterests,
      pace: sample.pace,
      budgetTier: 'Mid-Range',
      targetBudgetOmr: sample.estimatedBudgetOmr * 2,
      transportPreference:
        sample.majorStops.includes('jebel-akhdar') ||
        sample.majorStops.includes('wahiba-sands')
          ? '4x4 Rental SUV'
          : 'Standard Saloon Car',
      accommodationPreference: 'Resorts',
      selectedDestinationIds: sample.majorStops,
      days: sample.days.map((d, i) => {
        const dt = new Date(startDate);
        dt.setDate(dt.getDate() + i);
        return {
          id: `day-${Date.now()}-${i}`,
          dayNumber: d.day,
          date: dt.toISOString().split('T')[0],
          destinationId: d.destinationId,
          notes: d.summary,
          items: d.activities.map((actTitle, idx) => ({
            id: `item-${Date.now()}-${i}-${idx}`,
            title: actTitle,
            category: 'Guided tours',
            durationHours: 3,
            timeSlot: idx === 0 ? 'Morning' : 'Afternoon',
            notes: d.headline,
          })),
        };
      }),
      budget: estimateDefaultBudgetOmr(
        sample.durationDays,
        2,
        0,
        'Mid-Range',
        sample.majorStops.includes('jebel-akhdar')
          ? '4x4 Rental SUV'
          : 'Standard Saloon Car'
      ),
      generalNotes: sample.currencyAssumptions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    void saveTrip(newTrip).then((saved) => {
      navigate(`/trips/${saved.id}`);
    });
  };

  const recordDestinationView = useCallback(
    (destinationId: string) => {
      if (!user) return;
      const existing = user.recentlyViewedDestinationIds || [];
      if (existing[0] === destinationId) return;
      const updated = [
        destinationId,
        ...existing.filter((id) => id !== destinationId),
      ].slice(0, 6);
      const nextUser = { ...user, recentlyViewedDestinationIds: updated };
      setUser(nextUser);

      saveLocalAccountState(user.email, (rec) => ({
        ...rec,
        profile: nextUser,
      }));

      if (isCloudVerifiedUser && db && firebaseUser) {
        const uid = sanitizeId(firebaseUser.uid, 'usr');
        updateDoc(doc(db, 'users', uid), {
          recentlyViewedDestinationIds: updated,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Non-blocking analytics view update
        });
      }
    },
    [user, isCloudVerifiedUser, firebaseUser]
  );

  return (
    <AppContext.Provider
      value={{
        currentPath,
        navigate,
        user,
        authReady,
        isAuthenticated: Boolean(user),
        isCloudSyncActive: isCloudVerifiedUser,
        needsEmailVerification: Boolean(
          isFirebaseConfigured && firebaseUser && !firebaseUser.emailVerified
        ),
        trips,
        favorites,
        selectedRegionIds,
        travelInterests,
        currency,
        setCurrency,
        customExchangeRate,
        setCustomExchangeRate,
        isSearchOpen,
        setIsSearchOpen,
        isConciergeOpen,
        setIsConciergeOpen,
        isQuizOpen,
        setIsQuizOpen,
        isSimulatorOpen,
        setIsSimulatorOpen,
        isPackingOpen,
        setIsPackingOpen,
        isCostCalcOpen,
        setIsCostCalcOpen,
        toasts,
        showToast,
        addToast,
        dismissToast,
        loginWithGoogle,
        loginWithCredentials,
        signupWithCredentials,
        sendCloudPasswordReset,
        resendVerificationEmail,
        logout,
        updateProfile,
        toggleSelectedRegion,
        toggleTravelInterest,
        toggleFavorite,
        isFavorite,
        saveTrip,
        deleteTrip,
        generateTripFromSelections,
        addDestinationToActiveTrip,
        createTripFromSampleItinerary,
        recordDestinationView,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

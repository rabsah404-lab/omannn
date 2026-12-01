import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import {
  persistentDb,
  hashPassword,
  verifyPassword,
  checkAuthRateLimit,
  recordFailedAuthAttempt,
  clearAuthAttempts,
  StoredUser,
} from './src/utils/serverAuthAndDb';
import { DESTINATIONS, ACTIVITIES, ACCOMMODATIONS, SAMPLE_ITINERARIES } from './src/data/omanData';
import { CurrencyCode, UserTrip } from './src/types/travel';

dotenv.config();

const app = express();
app.use(express.json({ limit: '5mb' }));

// Request logging & security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// Zero hardcoded demo users are seeded; accounts are strictly user-created.

// Helper to extract authenticated user from Bearer session token
function getAuthenticatedUser(req: express.Request): StoredUser | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return null;
  return persistentDb.getSessionUser(token);
}

// Sanitize user profile to never expose cryptographic salts or hashes
function sanitizeUser(u: StoredUser) {
  const { passwordSalt, passwordHash, ...safe } = u;
  return safe;
}

// Email syntax validator
function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
}

// ============================================================================
// 1. AUTHENTICATION & PROFILE ENDPOINTS (Production-Grade Security)
// ============================================================================

app.post('/api/auth/login', (req, res) => {
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'ip';
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const rateLimitKey = `${clientIp}_${normalizedEmail}`;

  // Rate Limiting Check
  const rateStatus = checkAuthRateLimit(rateLimitKey);
  if (!rateStatus.allowed) {
    return res.status(429).json({
      error: `Too many sign-in attempts. Please try again in ${rateStatus.retryAfterSeconds} seconds.`,
      retryAfterSeconds: rateStatus.retryAfterSeconds,
    });
  }

  const user = persistentDb.findUserByEmail(normalizedEmail);
  if (!user || !verifyPassword(String(password), user.passwordSalt, user.passwordHash)) {
    recordFailedAuthAttempt(rateLimitKey);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // Clear rate limits on successful authentication
  clearAuthAttempts(rateLimitKey);

  // Generate cryptographically secure session token
  const token = persistentDb.createSession(user.id);
  const trips = persistentDb.getUserTrips(user.id);
  const favorites = persistentDb.getUserFavorites(user.id);

  return res.json({
    token,
    user: sanitizeUser(user),
    trips,
    favorites,
  });
});

app.post('/api/auth/signup', (req, res) => {
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || 'ip';
  const { email, password, fullName, homeCountry } = req.body || {};

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Full name, email, and password are required.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const trimmedName = String(fullName).trim();
  if (trimmedName.length < 2 || trimmedName.length > 80) {
    return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
  }

  const pwdStr = String(password);
  if (pwdStr.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }
  if (!/[A-Za-z]/.test(pwdStr) || !/[0-9]/.test(pwdStr)) {
    return res.status(400).json({ error: 'Password must contain at least one letter and one number.' });
  }

  const rateLimitKey = `signup_${clientIp}`;
  const rateStatus = checkAuthRateLimit(rateLimitKey);
  if (!rateStatus.allowed) {
    return res.status(429).json({ error: 'Too many account registrations from this IP. Please wait.' });
  }

  const existing = persistentDb.findUserByEmail(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email address already exists.' });
  }

  // Hash with random 16-byte salt via scrypt
  const { salt, hash } = hashPassword(pwdStr);
  const newId = `usr-${Date.now()}-${persistentDb.findUserByEmail(normalizedEmail) ? '1' : '0'}`;

  const newUser = persistentDb.createUser({
    id: newId,
    email: normalizedEmail,
    passwordSalt: salt,
    passwordHash: hash,
    fullName: trimmedName,
    homeCountry: String(homeCountry || 'Sultanate of Oman').trim().slice(0, 60),
    preferredCurrency: 'OMR',
    preferredPace: 'Balanced',
    travelInterests: ['Nature', 'History and heritage'],
    savedNotes: '',
    recentlyViewedDestinationIds: ['muscat'],
  });

  const token = persistentDb.createSession(newUser.id);

  return res.status(201).json({
    token,
    user: sanitizeUser(newUser),
    trips: [],
    favorites: [],
  });
});

// Step 1: Request Password Reset Token (prevents account enumeration)
app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email || !isValidEmail(String(email))) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const resetToken = persistentDb.createPasswordResetToken(normalizedEmail, 15);

  const isDevOrPreview = process.env.NODE_ENV !== 'production';

  return res.json({
    success: true,
    message: 'If an account exists with this email, password reset instructions and a verification code have been dispatched.',
    // In production, verification tokens are dispatched strictly via authenticated email/SMS channels.
    // In local development / preview testing, the token is returned to allow instant end-to-end testing.
    verificationToken: isDevOrPreview && resetToken ? resetToken : undefined,
  });
});

// Step 2: Confirm Verified Password Reset with Token
app.post('/api/auth/reset-password', (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token) {
    return res.status(400).json({ error: 'Password reset verification token is required.' });
  }
  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters with letters and numbers.' });
  }

  const result = persistentDb.verifyAndConsumeResetToken(String(token).trim(), String(newPassword));
  if (!result.success) {
    return res.status(400).json({ error: result.error || 'Failed to verify reset token.' });
  }

  return res.json({
    success: true,
    message: 'Password successfully updated. All previous sessions have been revoked. Please sign in with your new password.',
  });
});

// Current Authenticated User Session Verification
app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Session invalid or expired.' });
  }
  const trips = persistentDb.getUserTrips(user.id);
  const favorites = persistentDb.getUserFavorites(user.id);

  return res.json({
    user: sanitizeUser(user),
    trips,
    favorites,
  });
});

// Session Revocation (Logout)
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    persistentDb.revokeSession(token);
  }
  return res.json({ success: true, message: 'Signed out successfully.' });
});

app.put('/api/profile', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized: Please sign in.' });

  const {
    fullName,
    avatarUrl,
    homeCountry,
    preferredCurrency,
    preferredPace,
    travelInterests,
    savedNotes,
    recentlyViewedDestinationIds,
  } = req.body || {};

  const updates: Partial<StoredUser> = {};

  if (fullName !== undefined) {
    const fn = String(fullName).trim();
    if (fn.length >= 2 && fn.length <= 80) updates.fullName = fn;
  }
  if (avatarUrl !== undefined) {
    updates.avatarUrl = String(avatarUrl).slice(0, 10000);
  }
  if (homeCountry !== undefined) {
    updates.homeCountry = String(homeCountry).trim().slice(0, 60);
  }
  if (preferredCurrency && ['OMR', 'USD', 'EUR', 'GBP', 'AED'].includes(preferredCurrency)) {
    updates.preferredCurrency = preferredCurrency as CurrencyCode;
  }
  if (preferredPace && ['Relaxed', 'Balanced', 'Active'].includes(preferredPace)) {
    updates.preferredPace = preferredPace;
  }
  if (Array.isArray(travelInterests)) {
    updates.travelInterests = travelInterests.filter((t) => typeof t === 'string').slice(0, 10);
  }
  if (savedNotes !== undefined) {
    updates.savedNotes = String(savedNotes).slice(0, 2000);
  }
  if (Array.isArray(recentlyViewedDestinationIds)) {
    updates.recentlyViewedDestinationIds = recentlyViewedDestinationIds
      .filter((id) => DESTINATIONS.some((d) => d.id === id))
      .slice(0, 8);
  }

  const updatedUser = persistentDb.updateUser(user.id, updates);
  if (!updatedUser) {
    return res.status(500).json({ error: 'Failed to update profile.' });
  }

  return res.json({ user: sanitizeUser(updatedUser) });
});

// ============================================================================
// 2. PROTECTED TRIPS & FAVORITES ENDPOINTS (Strict Owner Access Control)
// ============================================================================

app.get('/api/trips', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const trips = persistentDb.getUserTrips(user.id);
  return res.json({ trips });
});

app.post('/api/trips', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const tripData = req.body;
  if (!tripData || !tripData.name || typeof tripData.name !== 'string') {
    return res.status(400).json({ error: 'Valid trip name is required.' });
  }

  const result = persistentDb.saveUserTrip(user.id, tripData);
  if (!result.success) {
    return res.status(403).json({ error: result.error || 'Cannot modify another user’s trip.' });
  }

  const userTrips = persistentDb.getUserTrips(user.id);
  return res.json({ trip: result.trip, trips: userTrips });
});

app.delete('/api/trips/:id', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const deleted = persistentDb.deleteUserTrip(user.id, req.params.id);
  const userTrips = persistentDb.getUserTrips(user.id);
  return res.json({ success: deleted, trips: userTrips });
});

app.post('/api/favorites/toggle', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { itemType, itemId } = req.body || {};
  if (!itemType || !itemId) {
    return res.status(400).json({ error: 'itemType and itemId are required.' });
  }

  const favs = persistentDb.toggleUserFavorite(user.id, itemType, String(itemId));
  return res.json({ favorites: favs });
});

// ============================================================================
// 3. CONTACT FORM INQUIRIES ENDPOINT
// ============================================================================

app.post('/api/contact', (req, res) => {
  const { name, email, topic, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  if (!isValidEmail(String(email))) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const inquiry = persistentDb.recordContactInquiry({
    name: String(name).trim().slice(0, 100),
    email: String(email).trim().toLowerCase(),
    topic: String(topic || 'General Inquiry').slice(0, 100),
    message: String(message).trim().slice(0, 3000),
  });

  return res.json({
    success: true,
    referenceId: inquiry.id,
    message: `Your inquiry (${inquiry.id}) has been logged by our Muscat planning desk. Our team will review your travel requirements.`,
  });
});

// ============================================================================
// 4. GENUINE WEATHER API INTEGRATION (Open-Meteo Live Meteorological Data)
// ============================================================================

function mapWmoWeatherCode(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1 || code === 2) return 'Mainly Clear / Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Coastal Mist / Fog';
  if (code >= 51 && code <= 57) return 'Light Drizzle (Khareef Mist)';
  if (code >= 61 && code <= 67) return 'Rain Showers';
  if (code >= 80 && code <= 82) return 'Localized Showers';
  if (code >= 95) return 'Thunderstorm (Flash Flood Hazard)';
  return 'Fair Conditions';
}

app.get('/api/weather', async (req, res) => {
  const destinationId = String(req.query.destinationId || 'muscat');
  const dest = DESTINATIONS.find((d) => d.id === destinationId) || DESTINATIONS[0];
  const [lat, lon] = dest.coordinates;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FMuscat`;
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }
    const data: any = await response.json();
    const dailyDates: string[] = data?.daily?.time || [];
    const dailyMax: number[] = data?.daily?.temperature_2m_max || [];
    const dailyMin: number[] = data?.daily?.temperature_2m_min || [];
    const dailyCodes: number[] = data?.daily?.weathercode || [];
    const dailyPrecip: number[] = data?.daily?.precipitation_sum || [];

    const daily = dailyDates.map((dateStr, idx) => ({
      date: dateStr,
      tempMax: dailyMax[idx] ?? 28,
      tempMin: dailyMin[idx] ?? 20,
      weatherCode: dailyCodes[idx] ?? 0,
      conditionLabel: mapWmoWeatherCode(dailyCodes[idx] ?? 0),
      precipitationSumMm: dailyPrecip[idx] ?? 0,
    }));

    return res.json({
      destinationId: dest.id,
      destinationName: dest.name,
      coordinates: dest.coordinates,
      isLiveApi: true,
      fetchedAtUtc: new Date().toISOString(),
      units: {
        temperature: '°C',
        windspeed: 'km/h',
      },
      current: data.current_weather
        ? {
            temperature: data.current_weather.temperature,
            windspeed: data.current_weather.windspeed,
            weatherCode: data.current_weather.weathercode,
            conditionLabel: mapWmoWeatherCode(data.current_weather.weathercode),
          }
        : null,
      daily,
      seasonalGuidanceNote: `Recommended visiting window for ${dest.name}: ${dest.bestTimeToVisit}. For dates beyond the 7-day meteorological forecast horizon, rely on historical seasonal climatology.`,
    });
  } catch {
    // Graceful offline fallback: Never fabricate live weather if external network is unreachable
    return res.json({
      destinationId: dest.id,
      destinationName: dest.name,
      coordinates: dest.coordinates,
      isLiveApi: false,
      fetchedAtUtc: new Date().toISOString(),
      units: {
        temperature: '°C',
        windspeed: 'km/h',
      },
      current: null,
      daily: [],
      seasonalGuidanceNote: `Live meteorological provider is currently unreachable. Historical seasonal guidance for ${dest.name}: ${dest.bestTimeToVisit}.`,
    });
  }
});

// ============================================================================
// 5. SERVER-SIDE GEMINI AI TRAVEL CONCIERGE (@google/genai)
// ============================================================================

app.post('/api/ai/travel-assistant', async (req, res) => {
  const { prompt, tripContext } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }

  const cleanPrompt = prompt.trim().slice(0, 1000);

  const catalogSummary = DESTINATIONS.map(
    (d) =>
      `- ${d.name} (id: "${d.id}", region: ${d.governorate}, bestTime: ${d.bestTimeToVisit}, vehicle: ${d.practicalAdvice.vehicleRequirement}, categories: ${d.categories.join(', ')})`
  ).join('\n');

  const activitiesSummary = ACTIVITIES.map(
    (a) =>
      `- ${a.title} (dest: ${a.destinationId}, duration: ${a.durationHours}h, indicativeCost: ${a.indicativeCostOmr ?? 0} OMR)`
  ).join('\n');

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim().length > 10) {
    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = `You are the OMAN — Beyond the Ordinary Travel Concierge.
You help travelers plan realistic trips in the Sultanate of Oman using ONLY the verified application catalog below.
Never claim that you have checked live traffic, live hotel availability, or live opening hours.
Always mention 4WD checkpoint rules for Jebel Akhdar and tire pressure safety for Wahiba Sands when relevant.
Always warn against entering wadis (like Wadi Shab) during mountain rain forecasts.
All generated destination IDs MUST exactly match the verified IDs in the catalog below.

Verified Oman Destinations:
${catalogSummary}

Verified Oman Activities:
${activitiesSummary}

Current User Trip Context: ${JSON.stringify(tripContext || {})}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: cleanPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyTitle: { type: Type.STRING },
              replyMarkdown: { type: Type.STRING },
              suggestedDestinationIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              culturalOrSafetyTip: { type: Type.STRING },
              proposedItineraryDays: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayNumber: { type: Type.INTEGER },
                    destinationId: { type: Type.STRING },
                    headline: { type: Type.STRING },
                    activities: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    estimatedDailyOmr: { type: Type.NUMBER },
                  },
                },
              },
            },
            required: [
              'replyTitle',
              'replyMarkdown',
              'suggestedDestinationIds',
              'culturalOrSafetyTip',
            ],
          },
        },
      });

      const rawText = response.text || '{}';
      const parsed = JSON.parse(rawText);

      // Validate destination IDs against verified catalog
      const validDestIds = (parsed.suggestedDestinationIds || []).filter((id: string) =>
        DESTINATIONS.some((d) => d.id === id)
      );

      const validDays = (parsed.proposedItineraryDays || []).map((day: any, idx: number) => ({
        dayNumber: day.dayNumber || idx + 1,
        destinationId: DESTINATIONS.some((d) => d.id === day.destinationId)
          ? day.destinationId
          : 'muscat',
        headline: String(day.headline || 'Oman Discovery Day').slice(0, 100),
        activities: Array.isArray(day.activities) ? day.activities.slice(0, 4) : [],
        estimatedDailyOmr: typeof day.estimatedDailyOmr === 'number' ? day.estimatedDailyOmr : 95,
      }));

      return res.json({
        mode: 'gemini-ai',
        replyTitle: parsed.replyTitle || 'Custom Omani Journey Plan',
        replyMarkdown: parsed.replyMarkdown || 'Here is your bespoke itinerary for Oman.',
        suggestedDestinationIds: validDestIds.length > 0 ? validDestIds : ['muscat', 'nizwa', 'wadi-shab'],
        culturalOrSafetyTip: parsed.culturalOrSafetyTip || 'Wear modest clothing when visiting historical forts and mosques.',
        proposedItineraryDays: validDays,
      });
    } catch {
      // Fall through to deterministic recommendation engine if API key is invalid or quota exceeded
    }
  }

  // Deterministic Catalog Recommendation Fallback (when GEMINI_API_KEY is not configured or offline)
  const lower = cleanPrompt.toLowerCase();
  const isWeatherQuery = lower.includes('rain') || lower.includes('weather') || lower.includes('heat') || lower.includes('summer');
  const isBudgetQuery = lower.includes('budget') || lower.includes('cheap') || lower.includes('cost') || lower.includes('omr');
  const isCultureQuery = lower.includes('culture') || lower.includes('fort') || lower.includes('dress') || lower.includes('mosque');

  if (isWeatherQuery) {
    return res.json({
      mode: 'deterministic-catalog',
      replyTitle: 'Weather & Seasonal Adaptation across Oman',
      replyMarkdown:
        'If mountain rain is forecast in the Al Hajar range, **never enter canyon wadis such as Wadi Shab** due to flash-flood hazard. Instead, pivot to indoor and high-ground cultural landmarks: the **National Museum & Royal Opera House in Muscat**, **Nizwa Fort & Castle**, or **Sohar Fort**. If traveling during the June–September summer, head to **Jebel Akhdar** (2,000m elevation, 15°C cooler) or fly south to **Salalah** for the misty Khareef monsoon.',
      suggestedDestinationIds: ['muscat', 'nizwa', 'jebel-akhdar', 'salalah'],
      culturalOrSafetyTip:
        'Royal Oman Police Civil Defence strictly advises staying out of wadi channels whenever convective clouds form over the Hajar peaks.',
      proposedItineraryDays: SAMPLE_ITINERARIES[0].days.map((d) => ({
        dayNumber: d.day,
        destinationId: d.destinationId,
        headline: d.headline,
        activities: d.activities,
        estimatedDailyOmr: 85,
      })),
    });
  }

  if (isBudgetQuery) {
    return res.json({
      mode: 'deterministic-catalog',
      replyTitle: 'OMR Budget Optimization & 2WD Coastal Route',
      replyMarkdown:
        'To reduce your trip cost by ~35% in OMR, choose the **Coastal Oman Road Trip** (Sohar → Muscat → Wadi Shab → Sur → Ras Al Jinz). Every stop on this coastal corridor is accessible by a standard **2WD saloon car** (~18–22 OMR/day vs. 40+ OMR/day for a 4WD SUV), and public access to Wadi Shab (1 OMR boat crossing) and Bimmah Sinkhole (free) keeps activity costs minimal.',
      suggestedDestinationIds: ['muscat', 'wadi-shab', 'sur', 'ras-al-jinz', 'sohar'],
      culturalOrSafetyTip:
        'Visiting the Sultan Qaboos Grand Mosque during morning visiting hours (Sat–Thu 08:00–11:00) is free of charge.',
      proposedItineraryDays: SAMPLE_ITINERARIES[4].days.map((d) => ({
        dayNumber: d.day,
        destinationId: d.destinationId,
        headline: d.headline,
        activities: d.activities,
        estimatedDailyOmr: 72,
      })),
    });
  }

  if (isCultureQuery) {
    return res.json({
      mode: 'deterministic-catalog',
      replyTitle: 'Omani Heritage, Forts & Cultural Etiquette',
      replyMarkdown:
        'Oman’s architectural and cultural heritage shines brightest in **Nizwa** (17th-century cylindrical fort, Friday morning goat auction, and UNESCO-listed Bahla Fort & Falaj Daris nearby), **Muscat** (Sultan Qaboos Grand Mosque & Mutrah Souq), and **Sur** (traditional wooden dhow shipyards along Khor Al Batah).',
      suggestedDestinationIds: ['nizwa', 'muscat', 'sur', 'jebel-akhdar'],
      culturalOrSafetyTip:
        'Always ask permission before photographing local residents, cover knees and shoulders in souqs and villages, and accept Omani kahwa (cardamom coffee) with your right hand.',
      proposedItineraryDays: SAMPLE_ITINERARIES[2].days.slice(0, 5).map((d) => ({
        dayNumber: d.day,
        destinationId: d.destinationId,
        headline: d.headline,
        activities: d.activities,
        estimatedDailyOmr: 95,
      })),
    });
  }

  return res.json({
    mode: 'deterministic-catalog',
    replyTitle: 'Curated 5-Day Northern Oman Signature Loop',
    replyMarkdown:
      'Based on our verified Sultanate catalog, we recommend pairing **Muscat’s whitewashed harbor** with a canyon swim in **Wadi Shab**, a starlit Bedouin camp night in **Wahiba Sands**, the 17th-century keep of **Nizwa Fort**, and the 2,000-meter terraced rose villages of **Jebel Akhdar**. You can apply this schedule directly to your Trip Planner below and customize every stop.',
    suggestedDestinationIds: ['muscat', 'wadi-shab', 'wahiba-sands', 'nizwa', 'jebel-akhdar'],
    culturalOrSafetyTip:
      'A true 4WD vehicle is mandatory to pass the Royal Oman Police checkpoint at Birkat Al Mouz ascending to Jebel Akhdar.',
    proposedItineraryDays: SAMPLE_ITINERARIES[1].days.map((d) => ({
      dayNumber: d.day,
      destinationId: d.destinationId,
      headline: d.headline,
      activities: d.activities,
      estimatedDailyOmr: 98,
    })),
  });
});

// ============================================================================
// 6. HEALTH CHECK & SYSTEM STATUS
// ============================================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    name: 'OMAN — Beyond the Ordinary',
    timestamp: new Date().toISOString(),
    catalogDestinations: DESTINATIONS.length,
    security: {
      passwordHashing: 'scrypt',
      sessions: 'token-based',
      rateLimiting: 'active',
      persistence: 'atomic-json-store',
    },
  });
});

// ============================================================================
// VITE MIDDLEWARE & SERVER STARTUP (Port 3000)
// ============================================================================
async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OMAN — Beyond the Ordinary server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

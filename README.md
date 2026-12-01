# OMAN — Beyond the Ordinary

An editorial Oman travel discovery, multi-day itinerary planner, and cultural explorer built with React 19, TypeScript, Vite, Express, Leaflet, and Google Gemini AI.

---

## 1. Project Overview

**OMAN — Beyond the Ordinary** provides authentic travel intelligence across all 11 official governorates of the Sultanate of Oman. The platform pairs verified geographic coordinates, real-world road distances, and realistic 4x4 terrain requirements with dynamic Omani Rial (OMR) budget breakdowns, an AI travel concierge, live meteorological forecasts, and interactive cultural tools.

### Key Highlights
- **14 Verified Destinations**: Muscat, Salalah, Nizwa, Sur, Sohar, Jebel Akhdar, Wahiba Sands, Wadi Shab, Musandam, Ras Al Jinz, Rustaq & Nakhal, Ibri & Bat, Al Buraimi, and Barr Al Hikman.
- **5-Step Itinerary Planner**: Auto-distributes destinations across user-selected dates, validates driving feasibility, flags single-day overload or domestic flight needs (e.g., Muscat ↔ Salalah), and calculates per-traveler and daily costs.
- **Living Culture & Heritage**: Interactive exhibits on Omani traditions, including Razha sword dance rhythms, subterranean Shuwa feasts, Damask rose harvesting, and sacred architectural sites.
- **Server-Side AI Concierge**: Powered by `@google/genai` (Gemini 3.8 Flash) with a deterministic catalog fallback when offline.
- **Live Open-Meteo Integration**: Real-time meteorological data for destination coordinates with historical seasonal guidance.
- **Secure Persistence & Cryptography**: Atomic JSON database with scrypt password derivation, brute-force rate limiting, and session isolation. Complete PostgreSQL/Supabase schema with Row-Level Security (RLS) provided in `supabase/schema.sql`.

---

## 2. Architecture & Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Motion (framer-motion), Lucide React.
- **Mapping & Geodesy**: Leaflet with custom tiles, Haversine formula, and terrain winding models.
- **Server**: Express running Vite middlewares (`server.ts`) on port 3000.
- **AI Engine**: `@google/genai` with model `gemini-3.8-flash`.
- **Database & Security**:
  - Primary: Atomic JSON file store (`data/oman_store.json`) with atomic write buffers.
  - Relational Option: Supabase / PostgreSQL schema with strict RLS policies (`supabase/schema.sql`).
  - Auth: `crypto.scryptSync` with 16-byte random salts and `timingSafeEqual`.

---

## 3. Getting Started

### Prerequisites
- Node.js 20+ or 22+
- npm or bun

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/oman-travel.git
cd oman-travel

# Install dependencies
npm install

# Start the full-stack development server
npm run dev
```

The application runs on `http://localhost:3000`.

### Environment Configuration
Copy `.env.example` to `.env`:
```env
# Optional: Server-side Gemini AI concierge
GEMINI_API_KEY="your-gemini-api-key"

# Optional: External Supabase configuration
VITE_SUPABASE_URL=""
VITE_SUPABASE_ANON_KEY=""

# Application Host URL
APP_URL="http://localhost:3000"
```

*Note: The platform functions completely out of the box without external API keys via its built-in deterministic recommendation engine and public Open-Meteo forecasts.*

---

## 4. Verification & Testing

Run the automated test suite and linter:

```bash
# Run unit & integration tests
npm run test

# Run TypeScript compilation and lint check
npm run lint

# Build production bundle
npm run build
```

---

## 5. Security & Ownership Rules

- **Zero Plain-Text Credentials**: Passwords use scrypt key derivation with per-user salts.
- **Session Tokens**: Cryptographically random 32-byte hexadecimal bearer tokens.
- **Strict Data Isolation**: Users can only read, update, or delete their own trips, itineraries, and saved favorites.
- **Rate Limiting**: Brute-force protection on `/api/auth/login` and `/api/auth/signup` (5 attempts per 15-minute window).
- **Safe Password Reset**: Two-step verified flow preventing account enumeration.

---

## 6. License
Designed and engineered for Oman travel discovery. Open for educational and portfolio demonstration.

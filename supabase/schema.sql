-- ============================================================================
-- OMAN — Beyond the Ordinary | Relational Schema & Row-Level Security Policies
-- Compatible with PostgreSQL 15+ / Supabase
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  home_country TEXT DEFAULT 'Sultanate of Oman',
  preferred_currency TEXT DEFAULT 'OMR' CHECK (preferred_currency IN ('OMR', 'USD', 'EUR', 'GBP', 'AED')),
  preferred_pace TEXT DEFAULT 'Balanced' CHECK (preferred_pace IN ('Relaxed', 'Balanced', 'Active')),
  travel_interests TEXT[] DEFAULT ARRAY['Nature', 'Culture & Heritage'],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. DESTINATIONS TABLE (Public read, Admin write)
CREATE TABLE IF NOT EXISTS public.destinations (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  governorate TEXT NOT NULL,
  region TEXT NOT NULL,
  short_description TEXT NOT NULL,
  overview TEXT NOT NULL,
  latitude NUMERIC(9, 6) NOT NULL,
  longitude NUMERIC(9, 6) NOT NULL,
  best_time_to_visit TEXT NOT NULL,
  recommended_duration_days INTEGER NOT NULL DEFAULT 2,
  categories TEXT[] NOT NULL DEFAULT '{}',
  suitable_seasons TEXT[] NOT NULL DEFAULT '{}',
  accessibility_notes TEXT NOT NULL,
  difficulty_level TEXT NOT NULL,
  verified_status BOOLEAN NOT NULL DEFAULT TRUE,
  last_verified_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hero_image TEXT NOT NULL
);

-- 3. ACTIVITIES TABLE
CREATE TABLE IF NOT EXISTS public.activities (
  id TEXT PRIMARY KEY,
  destination_id TEXT NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  duration_hours NUMERIC(4, 1) NOT NULL,
  estimated_cost_omr NUMERIC(8, 2),
  price_verified_note TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  description TEXT NOT NULL
);

-- 4. ACCOMMODATIONS TABLE
CREATE TABLE IF NOT EXISTS public.accommodations (
  id TEXT PRIMARY KEY,
  destination_id TEXT NOT NULL REFERENCES public.destinations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Hotels', 'Resorts', 'Guesthouses', 'Desert camps', 'Mountain stays')),
  location_label TEXT NOT NULL,
  description TEXT NOT NULL,
  indicative_nightly_omr NUMERIC(8, 2),
  price_verification_note TEXT NOT NULL,
  inquiry_url TEXT NOT NULL
);

-- 5. TRIPS TABLE (Strict Owner RLS)
CREATE TABLE IF NOT EXISTS public.trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('draft', 'upcoming', 'completed')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  adults INTEGER NOT NULL DEFAULT 2 CHECK (adults >= 1),
  children INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0),
  starting_location TEXT NOT NULL DEFAULT 'Muscat',
  pace TEXT NOT NULL DEFAULT 'Balanced',
  budget_tier TEXT NOT NULL DEFAULT 'Mid-Range',
  target_budget_omr NUMERIC(10, 2) NOT NULL DEFAULT 650.00,
  transport_preference TEXT NOT NULL DEFAULT '4x4 Rental SUV',
  accommodation_preference TEXT NOT NULL DEFAULT 'Resorts',
  interests TEXT[] NOT NULL DEFAULT '{}',
  selected_destination_ids TEXT[] NOT NULL DEFAULT '{}',
  budget_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  general_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. ITINERARY DAYS TABLE
CREATE TABLE IF NOT EXISTS public.itinerary_days (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES public.trips(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  date_str DATE NOT NULL,
  destination_id TEXT NOT NULL REFERENCES public.destinations(id),
  accommodation_id TEXT,
  notes TEXT DEFAULT '',
  UNIQUE(trip_id, day_number)
);

-- 7. ITINERARY ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.itinerary_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  itinerary_day_id UUID NOT NULL REFERENCES public.itinerary_days(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  duration_hours NUMERIC(4, 1) NOT NULL DEFAULT 2.0,
  time_slot TEXT NOT NULL DEFAULT 'Morning',
  notes TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 8. FAVORITES TABLE (Strict Owner RLS)
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('destination', 'activity', 'accommodation', 'itinerary')),
  item_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, item_type, item_id)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Ensures users can ONLY access and modify their own private trip & profile data
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can CRUD own trips" ON public.trips
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can CRUD own itinerary days" ON public.itinerary_days
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.trips t WHERE t.id = trip_id AND t.user_id = auth.uid())
  );

CREATE POLICY "Users can CRUD own itinerary items" ON public.itinerary_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.itinerary_days d
      JOIN public.trips t ON t.id = d.trip_id
      WHERE d.id = itinerary_day_id AND t.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can CRUD own favorites" ON public.favorites
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

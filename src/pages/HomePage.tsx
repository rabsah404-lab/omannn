import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Heart,
  ArrowRight,
  ChevronDown,
  Compass,
  Calendar,
  MapPin,
  Sparkles,
  Sun,
  Luggage,
  Calculator,
  Briefcase,
  Route,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  EXPERIENCE_CATEGORIES,
  SEASONAL_GUIDE,
  SAMPLE_ITINERARIES,
  GENERATED_IMAGES,
} from '../data/omanData';
import { ResilientImage } from '../components/ResilientImage';
import { CulturalEtiquetteDeck } from '../components/CulturalEtiquetteDeck';
import { MoreAboutOmanSection } from '../components/MoreAboutOmanSection';

export const HomePage: React.FC = () => {
  const {
    navigate,
    user,
    isAuthenticated,
    trips,
    favorites,
    selectedRegionIds,
    currency,
    toggleFavorite,
    isFavorite,
    createTripFromSampleItinerary,
    setIsQuizOpen,
    setIsSimulatorOpen,
    setIsPackingOpen,
    setIsCostCalcOpen,
  } = useApp();

  const [heroQuery, setHeroQuery] = useState('');
  const [selectedSeasonId, setSelectedSeasonId] = useState(SEASONAL_GUIDE[0].id);

  const heroSuggestions = DESTINATIONS.filter(
    (d) =>
      heroQuery.trim().length > 0 &&
      (d.name.toLowerCase().includes(heroQuery.toLowerCase()) ||
        d.governorate.toLowerCase().includes(heroQuery.toLowerCase()) ||
        d.categories.some((c) => c.toLowerCase().includes(heroQuery.toLowerCase())))
  );

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSuggestions.length === 1) {
      navigate(`/destinations/${heroSuggestions[0].slug}`);
    } else {
      navigate(`/destinations?q=${encodeURIComponent(heroQuery.trim())}`);
    }
  };

  const activeSeason =
    SEASONAL_GUIDE.find((s) => s.id === selectedSeasonId) || SEASONAL_GUIDE[0];

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#18222B]">
      {/* =====================================================================
          1. CINEMATIC HERO SECTION
      ===================================================================== */}
      <section className="relative min-h-[86vh] flex flex-col justify-between overflow-hidden bg-[#0B2538]">
        {/* Hero Image with Gentle Reveal & Scale */}
        <motion.div
          initial={{ scale: 1.06, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <ResilientImage
            src={GENERATED_IMAGES.wadiShabHero}
            alt="Emerald canyon waters and limestone cliffs of Wadi Shab, Sultanate of Oman"
            className="w-full h-full object-cover"
            priority
          />
          {/* Measured Contrast Scrim for 4.5:1+ Legibility */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B2538]/95 via-[#0B2538]/55 to-[#0B2538]/35"
            aria-hidden="true"
          />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-12 pt-12 sm:pt-16 pb-10 sm:pb-12 my-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-5 sm:space-y-6"
          >
            {/* Warm Welcome Kicker */}
            <div className="flex items-center gap-2 text-xs font-medium tracking-widest text-[#E8D5B5]">
              <MapPin className="w-3.5 h-3.5 text-[#B8863B] shrink-0" />
              <span>
                {isAuthenticated && user
                  ? `Marhaba, ${user.fullName.split(' ')[0]} · Welcome Back to Oman`
                  : 'Marhaba · Welcome to the Sultanate of Oman'}
              </span>
            </div>

            {/* Large Editorial Headline */}
            <h1
              className="font-display text-white font-semibold tracking-tight leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 4.25rem)' }}
            >
              {isAuthenticated && user
                ? 'Welcome Back. Discover Oman, Your Way.'
                : 'Welcome to Oman, Your Way.'}
            </h1>

            {/* Supporting Text */}
            <p className="text-sm sm:text-lg text-[#E6ECEF] max-w-2xl leading-relaxed">
              {isAuthenticated && trips.length > 0
                ? `You have ${trips.length} saved ${trips.length === 1 ? 'trip' : 'trips'} and ${selectedRegionIds.length} chosen ${selectedRegionIds.length === 1 ? 'region' : 'regions'}. Pick up where you left off or explore new wadis and desert horizons.`
                : 'From hidden wadis to endless desert horizons, pick your regions, build a day-by-day route, and plan your OMR budget effortlessly.'}
            </p>

            {/* Primary & Secondary CTAs (Clear Hierarchy Tailored to Traveler State) */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              {isAuthenticated && trips.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-lg bg-[#B8863B] text-white text-sm font-semibold hover:bg-[#a1732f] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Open My Saved Trip ({trips.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/planner')}
                    className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold transition-colors flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xs"
                  >
                    Plan New Trip
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/planner')}
                    className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-lg bg-[#B8863B] text-white text-sm font-semibold hover:bg-[#a1732f] transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
                  >
                    <span>
                      {selectedRegionIds.length > 0
                        ? `Plan Trip (${selectedRegionIds.length} Regions Ready)`
                        : 'Start Planning Your Trip'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/destinations')}
                    className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold transition-colors flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xs"
                  >
                    Explore Destinations
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setIsCostCalcOpen(true)}
                className="w-full sm:w-auto px-3 py-2.5 min-h-[44px] text-xs font-medium text-[#E8D5B5] hover:text-white underline underline-offset-4 transition-colors flex items-center justify-center sm:justify-start gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5 text-[#FDE047]" />
                <span>Estimate Trip Cost ({currency})</span>
              </button>
            </div>

            {/* Interactive Destination Search Field */}
            <div className="pt-3 max-w-xl relative space-y-2.5">
              <form
                onSubmit={handleHeroSearchSubmit}
                className="flex items-center bg-[#F9F7F2] rounded-xl p-1.5 shadow-xl border border-[#E2DBD0]"
              >
                <Search className="w-4 h-4 text-[#0F766E] ml-3 mr-2 shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Try: Salalah during Khareef, Wadi Shab, or Wahiba Sands..."
                  aria-label="Search destinations in Oman"
                  className="w-full py-2.5 px-2 text-sm bg-transparent text-[#18222B] placeholder:text-[#687787] focus:outline-none"
                />
                {heroQuery && (
                  <button
                    type="button"
                    onClick={() => setHeroQuery('')}
                    className="px-2 text-xs text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Search
                </button>
              </form>

              {/* Helpful Quick Search Examples */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#D0D9E0]">
                <span className="text-[#9FB0BE]">Popular:</span>
                {['Muscat', 'Wadi Shab', 'Jebel Akhdar', 'Salalah'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setHeroQuery(sample)}
                    className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[#F9F7F2] transition-colors cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {/* Live Dropdown Matches */}
              {heroQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl shadow-2xl overflow-hidden z-30">
                  {heroSuggestions.length > 0 ? (
                    heroSuggestions.slice(0, 5).map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => navigate(`/destinations/${dest.slug}`)}
                        className="w-full text-left px-4 py-3 hover:bg-[#EFECE6] flex items-center justify-between border-b border-[#E2DBD0] last:border-none cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0B2538]">{dest.name}</div>
                          <div className="text-xs text-[#4E5D6C]">
                            {dest.governorate} · Recommended {dest.recommendedDays} days
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#0F766E]" />
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-xs text-[#4E5D6C] flex items-center justify-between gap-3">
                      <span>No destination directly matches &ldquo;{heroQuery}&rdquo;.</span>
                      <button
                        type="button"
                        onClick={() => navigate(`/destinations?q=${encodeURIComponent(heroQuery.trim())}`)}
                        className="font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Search full catalog →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Subtle Animated Scroll Indicator */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-12 pb-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#D0D9E0]">
          <span>Verified Coordinates · Realistic 4WD Route Checks · OMR Budgeting</span>
          <a
            href="#welcome-quick-start"
            className="flex items-center gap-1.5 text-[#E8D5B5] hover:text-white transition-colors"
          >
            <span>Scroll to start</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.span>
          </a>
        </div>
      </section>

      {/* =====================================================================
          1B. EFFORTLESS 3-STEP WELCOME HUB
      ===================================================================== */}
      <section
        id="welcome-quick-start"
        className="bg-[#F1ECE1] border-b border-[#E2DBD0] py-10 sm:py-12 px-4 sm:px-6 lg:px-12"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#0F766E] uppercase tracking-wide">
                Simple 3-Step Journey Hub
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B2538]">
                Where Would You Like to Go?
              </h2>
            </div>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-xs font-semibold text-[#0B2538] hover:text-[#0F766E] underline underline-offset-4 self-start sm:self-end cursor-pointer"
              >
                Sign in to save trips across devices →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono-tabular text-[#4E5D6C]">
                    Step 1 · {DESTINATIONS.length} Regions
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  Explore & Pick Regions
                </h3>
                <p className="text-xs text-[#4E5D6C] leading-relaxed">
                  Browse Muscat, Salalah, Wahiba Sands, and Jebel Akhdar. Tap to select your favorite spots ({selectedRegionIds.length} chosen).
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/destinations')}
                className="w-full py-2.5 min-h-[42px] px-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] hover:border-[#0B2538] text-[#0B2538] text-xs font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>Browse Regions</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-[#B8863B]/15 text-[#8C6D23] flex items-center justify-center">
                    <Route className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono-tabular text-[#4E5D6C]">
                    Step 2 · 5-Step Wizard
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  Build Your Trip & Budget
                </h3>
                <p className="text-xs text-[#4E5D6C] leading-relaxed">
                  Choose dates, order your stops, customize daily activities, and calculate your budget in OMR or {currency}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/planner')}
                className="w-full py-2.5 min-h-[42px] px-4 rounded-xl bg-[#0B2538] hover:bg-[#0F766E] text-white text-xs font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>Open Trip Planner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-[#0B2538]/10 text-[#0B2538] flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-mono-tabular text-[#4E5D6C]">
                    {trips.length} Trips · {favorites.length} Bookmarks
                  </span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  My Saved Trip & Cost Tool
                </h3>
                <p className="text-xs text-[#4E5D6C] leading-relaxed">
                  Review your saved itineraries or run a fast multi-currency cost estimate before locking your route.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="py-2.5 min-h-[42px] px-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] hover:border-[#0B2538] text-[#0B2538] text-xs font-semibold cursor-pointer"
                >
                  My Saved Trip
                </button>
                <button
                  type="button"
                  onClick={() => setIsCostCalcOpen(true)}
                  className="py-2.5 min-h-[42px] px-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] hover:border-[#0F766E] text-[#0F766E] text-xs font-semibold cursor-pointer"
                >
                  Cost Calculator
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. FEATURED DESTINATIONS (Curated Top 6 Overview on Home)
      ===================================================================== */}
      <section
        id="featured-destinations"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-16 sm:py-20 space-y-10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
              01. Curated Atlas of the Sultanate
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Featured Destinations Across Oman
            </h2>
            <p className="text-sm text-[#4E5D6C] max-w-2xl">
              Fourteen verified regions spanning all 11 Omani governorates—from the fjords of Musandam and the 2,000-meter Saiq Plateau to Sharqiyah’s dunes and Dhofar’s monsoon valleys.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/destinations')}
            className="px-5 py-2.5 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 self-start md:self-end cursor-pointer"
          >
            <span>Explore All {DESTINATIONS.length} Destinations</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {DESTINATIONS.slice(0, 6).map((dest, idx) => {
            const fav = isFavorite('destination', dest.id);
            return (
              <motion.article
                key={dest.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.24) }}
                className="group bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#0B2538]/40"
              >
                <div>
                  {/* Image Container with Gentle Zoom on Hover */}
                  <div className="relative h-56 overflow-hidden">
                    <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                      <ResilientImage
                        src={dest.heroImage}
                        alt={`${dest.name} in ${dest.governorate}, Oman`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite('destination', dest.id)}
                      aria-label={fav ? `Remove ${dest.name} from favorites` : `Save ${dest.name} to favorites`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#0B2538]/75 text-white flex items-center justify-center hover:bg-[#0B2538] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          fav ? 'fill-[#B8863B] text-[#B8863B]' : 'text-white'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Card Body — Zero-Pill Unboxed Metadata */}
                  <div className="p-6 space-y-3">
                    <div className="text-xs text-[#4E5D6C] flex flex-wrap items-center gap-1.5">
                      <span>{dest.governorate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{dest.recommendedDays}d recommended</span>
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-[#0B2538] group-hover:text-[#0F766E] transition-colors">
                      <a
                        href={`/destinations/${dest.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/destinations/${dest.slug}`);
                        }}
                      >
                        {dest.name}
                      </a>
                    </h3>

                    <p className="text-sm text-[#4E5D6C] leading-relaxed line-clamp-2">
                      {dest.shortDescription}
                    </p>

                    <div className="pt-1 text-xs text-[#4E5D6C]">
                      <span className="font-semibold text-[#18222B]">Best season: </span>
                      <span>{dest.bestTimeToVisit}</span>
                    </div>

                    <div className="text-xs text-[#0F766E]">
                      {dest.categories.join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3.5 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between">
                  <span className="text-[11px] text-[#4E5D6C]">
                    Verified {dest.verification.lastChecked}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/destinations/${dest.slug}`)}
                    className="text-xs font-semibold text-[#0B2538] hover:text-[#0F766E] flex items-center gap-1 cursor-pointer"
                  >
                    <span>Explore {dest.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          3. EXPLORE BY EXPERIENCE (8 Distinctive Categories)
      ===================================================================== */}
      <section className="bg-[#F1ECE1] border-y border-[#E2DBD0] py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
                02. Tailored Discovery
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
                Explore Oman by Experience
              </h2>
            </div>
            <p className="text-sm text-[#4E5D6C] max-w-md">
              Select a travel interest to filter destinations and activities matched to your pace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {EXPERIENCE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  navigate(`/destinations?category=${encodeURIComponent(cat.id)}`)
                }
                className="group text-left bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl overflow-hidden hover:border-[#0B2538] transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div className="h-36 overflow-hidden relative">
                  <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                    <ResilientImage
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538] group-hover:text-[#0F766E] transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    {cat.subtitle}
                  </p>
                  <div className="pt-2 text-xs font-semibold text-[#0F766E] flex items-center gap-1">
                    <span>Filter destinations</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. SEASONAL TRAVEL SECTION (Verified Climatology & Khareef)
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
              03. Verified Seasonal Intelligence
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              When to Visit the Sultanate
            </h2>
          </div>

          {/* Interactive Segmented Season Selector */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EFECE6] rounded-lg">
            {SEASONAL_GUIDE.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSeasonId(s.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedSeasonId === s.id
                    ? 'bg-[#0B2538] text-white shadow-xs'
                    : 'text-[#4E5D6C] hover:text-[#18222B]'
                }`}
              >
                {s.months}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E2DBD0] rounded-xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs text-[#0F766E] font-semibold flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{activeSeason.months}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSeason.verifiedNote}</span>
              </div>
              <h3 className="font-display text-3xl font-semibold text-[#0B2538]">
                {activeSeason.title}
              </h3>
              <p className="text-sm text-[#18222B] leading-relaxed">
                {activeSeason.summary}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] space-y-1.5">
              <div className="text-xs font-semibold text-[#0B2538]">
                Seasonal Accessibility & Safety Note
              </div>
              <p className="text-xs text-[#4E5D6C] leading-relaxed">
                {activeSeason.cautionNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B2538] text-[#F9F7F2] rounded-xl p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs text-[#B8863B] font-semibold">
                Recommended Destinations for {activeSeason.months}
              </div>
              <h4 className="font-display text-2xl font-semibold text-white">
                Where to Focus Your Route
              </h4>
              <div className="space-y-2.5 pt-2">
                {activeSeason.recommendedDestinationIds.map((destId) => {
                  const d = DESTINATIONS.find((x) => x.id === destId);
                  if (!d) return null;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate(`/destinations/${d.slug}`)}
                      className="w-full text-left p-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-semibold text-white">{d.name}</div>
                        <div className="text-xs text-[#D0D9E0]">{d.governorate}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#B8863B]" />
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/weather-guide')}
              className="w-full py-3 px-4 rounded-lg bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] transition-colors cursor-pointer"
            >
              View Live Destination Weather & Etiquette Guide
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. FEATURED ITINERARIES (With Explicit OMR Budget & Assumptions)
      ===================================================================== */}
      <section className="bg-[#0B2538] text-[#F9F7F2] py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#B8863B] tracking-wide">
                04. Field-Tested Route Blueprints
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                Featured Omani Itineraries
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/itineraries')}
              className="text-xs font-semibold text-[#E8D5B5] hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <span>Compare all 5 sample itineraries</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {SAMPLE_ITINERARIES.map((itin) => {
              const stopNames = itin.majorStops
                .map((id) => DESTINATIONS.find((d) => d.id === id)?.name || id)
                .join(' → ');

              return (
                <article
                  key={itin.id}
                  className="bg-white/5 border border-white/15 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-48 relative overflow-hidden">
                      <ResilientImage
                        src={itin.heroImage}
                        alt={itin.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <div className="text-xs text-[#E8D5B5] flex items-center gap-2 font-mono-tabular">
                        <span>{itin.durationDays} Days</span>
                        <span aria-hidden="true">·</span>
                        <span>{itin.tripStyle}</span>
                        <span aria-hidden="true">·</span>
                        <span>Est. {itin.estimatedBudgetOmr} OMR</span>
                      </div>

                      <h3 className="font-display text-2xl font-semibold text-white">
                        {itin.title}
                      </h3>

                      <p className="text-xs text-[#D0D9E0] leading-relaxed">
                        {itin.subtitle}
                      </p>

                      <div className="pt-2 text-xs text-[#D0D9E0]">
                        <span className="font-semibold text-white">Route: </span>
                        <span>{stopNames}</span>
                      </div>

                      <p className="text-[11px] text-[#9FB0BE] leading-relaxed pt-1">
                        {itin.currencyAssumptions}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-white/5 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/itineraries')}
                      className="text-xs text-[#D0D9E0] hover:text-white cursor-pointer"
                    >
                      View day-by-day
                    </button>
                    <button
                      type="button"
                      onClick={() => createTripFromSampleItinerary(itin.id)}
                      className="px-3.5 py-2 rounded-lg bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Customize in Planner
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. INTERACTIVE EXPEDITION TOOLS & SIMULATORS (Animation & Travel Tech)
      ===================================================================== */}
      <section className="bg-[#F1ECE1] border-t border-[#E2DBD0] py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
                05. Interactive Expedition Tools
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
                Interactive Tools for the Curious Traveler
              </h2>
            </div>
            <p className="text-sm text-[#4E5D6C] max-w-md">
              Immerse yourself in authentic Omani journeys with interactive light simulators, traveler profiling, dynamic gear preparation, and live expense estimators.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Tool 1: Travel DNA Quiz */}
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#0B2538] transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 rounded-xl bg-[#B8863B]/10 text-[#B8863B]">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B8863B]">
                    01 · Profiler
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    Discover Your Travel DNA
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    Answer 4 quick questions to match your pace with Omani regions and experiences.
                  </p>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => setIsQuizOpen(true)}
                  className="w-full py-2.5 px-3.5 min-h-[40px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Launch DNA Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Tool 2: 360° Light & Golden Hour Simulator */}
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#0B2538] transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600">
                    <Sun className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                    02 · 360° Light
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    360° Light Simulator
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    Preview dawn, golden hour, and stargazing across dunes and canyons with camera tips.
                  </p>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => setIsSimulatorOpen(true)}
                  className="w-full py-2.5 px-3.5 min-h-[40px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Explore 360° Lighting</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Tool 3: Dynamic Packing Assistant */}
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#0B2538] transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
                    <Luggage className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0F766E]">
                    03 · Gear Guide
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    Expedition Packing Dossier
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    Checklist tailored for canyon swims, 4WD dune driving, cool mountain nights, and mosques.
                  </p>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => setIsPackingOpen(true)}
                  className="w-full py-2.5 px-3.5 min-h-[40px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Open Packing Checklist</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Tool 4: Live Budget Estimator */}
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 flex flex-col justify-between shadow-xs hover:border-[#0B2538] transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="p-2.5 rounded-xl bg-[#0B2538]/10 text-[#0B2538]">
                    <Calculator className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B2538]">
                    04 · OMR Estimator
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    Travel Budget Calculator
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    Simulate 4WD vs sedan costs, camp tiers, and group size in OMR and global currencies.
                  </p>
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => setIsCostCalcOpen(true)}
                  className="w-full py-2.5 px-3.5 min-h-[40px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Simulate Trip Budget</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. LIVING TRADITIONS, FOOD, DANCE, COCONUTS, MOSQUES & OCCASIONS
      ===================================================================== */}
      <MoreAboutOmanSection />

      {/* =====================================================================
          8. CULTURAL ETIQUETTE & ARABIC AUDIO PHRASEBOOK DECK
      ===================================================================== */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-20">
        <CulturalEtiquetteDeck />
      </section>
    </div>
  );
};

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  LogOut,
  User,
  Save,
  Upload,
  Search,
  Check,
  Compass,
  Mountain,
  Waves,
  Tent,
  Landmark,
  Trees,
  Utensils,
  Sparkles,
  MapPin,
  Calendar,
  Cloud,
  HardDrive,
  MailCheck,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACTIVITIES,
  ACCOMMODATIONS,
  SAMPLE_ITINERARIES,
  EXPERIENCE_CATEGORIES,
} from '../data/omanData';
import { CurrencyCode } from '../types/travel';
import { ResilientImage } from '../components/ResilientImage';

const INTEREST_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  'Beaches and coastlines': Waves,
  'Mountains and hiking': Mountain,
  'Deserts and camping': Tent,
  'History and heritage': Landmark,
  'Wildlife and nature': Trees,
  'Food and local culture': Utensils,
  'Adventure activities': Compass,
  'Luxury escapes': Sparkles,
};

const FEATURED_REGION_IDS = [
  'muscat',
  'salalah',
  'wahiba-sands',
  'jebel-akhdar',
  'nizwa',
  'wadi-shab',
  'sur',
  'khasab',
];

// ============================================================================
// ROUTE 14: MY SAVED TRIP & PERSONAL TRAVEL DASHBOARD (/dashboard)
// ============================================================================
export const UserDashboardPage: React.FC = () => {
  const {
    user,
    isAuthenticated,
    isCloudSyncActive,
    needsEmailVerification,
    resendVerificationEmail,
    trips,
    favorites,
    selectedRegionIds,
    travelInterests,
    toggleSelectedRegion,
    toggleTravelInterest,
    generateTripFromSelections,
    navigate,
    deleteTrip,
    updateProfile,
    logout,
  } = useApp();

  const [personalNotes, setPersonalNotes] = useState(user?.savedNotes || '');
  const [showPicker, setShowPicker] = useState(false);
  const [showAllRegions, setShowAllRegions] = useState(false);
  const [generatingTrip, setGeneratingTrip] = useState(false);
  const [confirmDeleteTripId, setConfirmDeleteTripId] = useState<string | null>(
    null
  );
  const pickerRef = useRef<HTMLDivElement>(null);

  // Sync personalNotes whenever signed-in user changes
  useEffect(() => {
    setPersonalNotes(user?.savedNotes || '');
  }, [user]);

  const isBrandNewEmptyState =
    trips.length === 0 &&
    selectedRegionIds.length === 0 &&
    travelInterests.length === 0;

  useEffect(() => {
    if (selectedRegionIds.length > 0 || travelInterests.length > 0) {
      setShowPicker(true);
    }
  }, [selectedRegionIds.length, travelInterests.length]);

  const visibleRegions = useMemo(() => {
    if (showAllRegions) return DESTINATIONS;
    return DESTINATIONS.filter((d) => FEATURED_REGION_IDS.includes(d.id));
  }, [showAllRegions]);

  const recentDestinations = useMemo(() => {
    const ids = user?.recentlyViewedDestinationIds || [];
    return ids
      .map((id) => DESTINATIONS.find((d) => d.id === id))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));
  }, [user]);

  const favDestinations = useMemo(() => {
    return favorites
      .filter((f) => f.itemType === 'destination')
      .map((f) => DESTINATIONS.find((d) => d.id === f.itemId))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));
  }, [favorites]);

  const handleOpenPicker = () => {
    setShowPicker(true);
    setTimeout(() => {
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleQuickBuildTrip = async () => {
    setGeneratingTrip(true);
    const created = await generateTripFromSelections();
    setGeneratingTrip(false);
    if (created) {
      navigate(`/trips/${created.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-8 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        {/* Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
              {isCloudSyncActive ? (
                <>
                  <Cloud className="w-4 h-4 shrink-0" />
                  <span>
                    Synced to Cloud Account · {user?.email}
                  </span>
                </>
              ) : isAuthenticated ? (
                <>
                  <HardDrive className="w-4 h-4 shrink-0 text-[#B8863B]" />
                  <span>
                    Saved Locally for {user?.email}
                  </span>
                </>
              ) : (
                <span>
                  Guest Session · Sign in to save across devices
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              {user ? `${user.fullName}’s Oman Trip` : 'My Saved Oman Trip'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleOpenPicker}
              className="px-4 py-3 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#F1ECE1] flex items-center gap-1.5 cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#0F766E]" />
              <span>Choose Regions & Interests</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/planner')}
              className="px-4 py-3 min-h-[44px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Plan Custom Trip</span>
            </button>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className="px-4 py-3 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#F1ECE1] flex items-center gap-1.5 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="px-4 py-3 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#9A3412] text-xs font-semibold hover:bg-[#FEE2E2] flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-5 py-3 min-h-[44px] rounded-xl bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] cursor-pointer"
              >
                Sign In to Sync
              </button>
            )}
          </div>
        </div>

        {/* Email Verification Notice (for Email/Password accounts pending verification) */}
        {needsEmailVerification && (
          <div className="p-4 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#78350F]">
            <div className="flex items-start gap-2.5">
              <MailCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
              <div>
                <strong className="font-semibold">
                  Verify your email to enable cross-device cloud sync:
                </strong>{' '}
                Your choices are safely saved on this device right now. Click the link sent to{' '}
                <span className="font-semibold">{user?.email}</span>, then sign back in.
              </div>
            </div>
            <button
              type="button"
              onClick={() => void resendVerificationEmail()}
              className="px-3.5 py-2 rounded-lg bg-[#0B2538] text-white font-semibold shrink-0 cursor-pointer hover:bg-[#0F766E]"
            >
              Resend Link
            </button>
          </div>
        )}

        {/* Welcoming Empty State for Brand-New Users (Zero Demo Data) */}
        {isBrandNewEmptyState && (
          <section className="bg-white border border-[#E2DBD0] rounded-2xl p-8 sm:p-12 text-center space-y-5 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#F1ECE1] text-[#0F766E] flex items-center justify-center mx-auto">
              <Compass className="w-7 h-7" />
            </div>
            <div className="max-w-xl mx-auto space-y-2.5">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
                Welcome to Oman! Let’s plan your first trip
              </h2>
              <p className="text-sm text-[#4E5D6C] leading-relaxed">
                Your account starts completely fresh — no sample trips or dummy data. Pick the Omani regions and travel styles that excite you, and everything saves automatically to your profile.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleOpenPicker}
                className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0B2538] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Choose Destinations & Interests</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/destinations')}
                className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-xl bg-[#F1ECE1] text-[#0B2538] text-sm font-semibold hover:bg-[#E2DBD0] transition-colors cursor-pointer"
              >
                Explore All 14 Regions
              </button>
            </div>
          </section>
        )}

        {/* Interactive Visual Card Selector: Regions & Travel Interests */}
        {showPicker && (
          <section
            ref={pickerRef}
            className="bg-white border border-[#E2DBD0] rounded-2xl p-5 sm:p-8 space-y-8 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2DBD0] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#0F766E] uppercase tracking-wider">
                  Tap Cards to Save Instantly
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B2538]">
                  Your Oman Regions & Interests
                </h2>
              </div>
              <div className="text-xs text-[#4E5D6C] font-mono-tabular">
                {selectedRegionIds.length} regions · {travelInterests.length} interests saved
              </div>
            </div>

            {/* Step A: Tappable Region Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  1. Where in Oman do you want to go?
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAllRegions((p) => !p)}
                  className="text-xs font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>
                    {showAllRegions ? 'Show Featured 8' : `Show All ${DESTINATIONS.length}`}
                  </span>
                  {showAllRegions ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {visibleRegions.map((dest) => {
                  const isSelected = selectedRegionIds.includes(dest.id);
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => void toggleSelectedRegion(dest.id)}
                      aria-pressed={isSelected}
                      className={`group text-left rounded-xl border-2 overflow-hidden transition-all cursor-pointer flex flex-col ${
                        isSelected
                          ? 'border-[#0F766E] bg-[#F0FDF9] shadow-sm'
                          : 'border-[#E2DBD0] bg-[#F9F7F2] hover:border-[#0B2538]'
                      }`}
                    >
                      <div className="h-28 w-full relative overflow-hidden">
                        <ResilientImage
                          src={dest.heroImage}
                          alt={dest.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div
                          className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                            isSelected
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-white/90 text-[#4E5D6C]'
                          }`}
                        >
                          {isSelected ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                      <div className="p-3.5 space-y-1 flex-1">
                        <div className="text-[11px] font-medium text-[#0F766E]">
                          {dest.governorate}
                        </div>
                        <div className="font-display text-lg font-semibold text-[#0B2538]">
                          {dest.name}
                        </div>
                        <div className="text-[11px] text-[#4E5D6C]">
                          {dest.recommendedDays} days · {dest.bestTimeToVisit}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step B: Tappable Travel Interest Cards with Icons */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                2. What do you enjoy most?
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {EXPERIENCE_CATEGORIES.map((cat) => {
                  const Icon = INTEREST_ICON_MAP[cat.id] || Compass;
                  const isSelected = travelInterests.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => void toggleTravelInterest(cat.id)}
                      aria-pressed={isSelected}
                      className={`p-4 min-h-[88px] rounded-xl border-2 text-left transition-all flex flex-col justify-between gap-2.5 cursor-pointer ${
                        isSelected
                          ? 'border-[#0B2538] bg-[#0B2538] text-white shadow-sm'
                          : 'border-[#E2DBD0] bg-[#F9F7F2] text-[#0B2538] hover:border-[#0B2538]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Icon
                          className={`w-5 h-5 ${
                            isSelected ? 'text-[#B8863B]' : 'text-[#0F766E]'
                          }`}
                        />
                        {isSelected && <Check className="w-4 h-4 text-[#2DD4BF]" />}
                      </div>
                      <div className="text-xs sm:text-sm font-semibold leading-snug">
                        {cat.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step C: Generate & Save Itinerary CTA */}
            {(selectedRegionIds.length > 0 || travelInterests.length > 0) && (
              <div className="p-5 rounded-xl bg-[#0B2538] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#E8D5B5]">
                    Ready from your selections
                  </div>
                  <div className="text-sm text-[#E6ECEF]">
                    {selectedRegionIds.length > 0
                      ? `${selectedRegionIds.length} region(s) selected`
                      : 'Muscat starting route'}{' '}
                    · {travelInterests.length} interest(s)
                  </div>
                </div>
                <button
                  type="button"
                  disabled={generatingTrip}
                  onClick={() => void handleQuickBuildTrip()}
                  className="w-full sm:w-auto px-5 py-3 min-h-[46px] rounded-xl bg-[#B8863B] text-white text-xs sm:text-sm font-semibold hover:bg-[#a1732f] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>
                    {generatingTrip
                      ? 'Building & Saving Trip...'
                      : 'Build & Save My Itinerary'}
                  </span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* Saved Trips & Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                  My Saved Trips ({trips.length})
                </h2>
                {trips.length > 0 && (
                  <button
                    type="button"
                    onClick={() => navigate('/planner')}
                    className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    + New Itinerary
                  </button>
                )}
              </div>

              {trips.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white border border-[#E2DBD0] text-center space-y-3">
                  <p className="text-sm text-[#4E5D6C]">
                    No saved itineraries yet. Pick your favorite Oman regions above or build one in the Trip Planner.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/planner')}
                    className="px-5 py-3 min-h-[44px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                  >
                    Open Trip Planner
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {trips.map((t) => {
                    const isDeleting = confirmDeleteTripId === t.id;
                    return (
                      <div
                        key={t.id}
                        className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2DBD0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="text-xs text-[#0F766E] font-mono-tabular">
                            {t.startDate} to {t.endDate} · {t.days.length} Days ·{' '}
                            {t.selectedDestinationIds.length} Stops
                          </div>
                          <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                            {t.name}
                          </h3>
                          <p className="text-xs text-[#4E5D6C]">
                            {t.adults} Adults
                            {t.children > 0 ? `, ${t.children} Children` : ''} ·{' '}
                            {t.transportPreference} · {t.pace} Pace
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/trips/${t.id}`)}
                            className="px-4 py-2.5 min-h-[42px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                          >
                            View Trip
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/planner/edit/${t.id}`)}
                            className="p-2.5 min-h-[42px] min-w-[42px] rounded-xl bg-[#F1ECE1] text-[#0B2538] hover:bg-[#E2DBD0] flex items-center justify-center cursor-pointer"
                            title="Edit Trip"
                            aria-label={`Edit ${t.name}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {isDeleting ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  void deleteTrip(t.id);
                                  setConfirmDeleteTripId(null);
                                }}
                                className="px-3 py-2 min-h-[42px] rounded-xl bg-[#9A3412] text-white text-xs font-semibold cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTripId(null)}
                                className="px-3 py-2 min-h-[42px] rounded-xl bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTripId(t.id)}
                              className="p-2.5 min-h-[42px] min-w-[42px] rounded-xl bg-[#F1ECE1] text-[#9A3412] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
                              title="Delete Trip"
                              aria-label={`Delete ${t.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Recently Viewed (Strictly Real History Only — Hidden if Empty) */}
            {recentDestinations.length > 0 && (
              <section className="space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                  Recently Viewed Destinations
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {recentDestinations.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => navigate(`/destinations/${d.slug}`)}
                      className="p-4 rounded-xl bg-white border border-[#E2DBD0] hover:border-[#0B2538] text-left space-y-1 cursor-pointer"
                    >
                      <div className="text-xs text-[#4E5D6C]">
                        {d.governorate}
                      </div>
                      <div className="font-display text-lg font-semibold text-[#0B2538]">
                        {d.name}
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Saved Bookmarks & Personal Notes */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  Saved Places ({favDestinations.length})
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/saved')}
                  className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  All Saved ({favorites.length}) →
                </button>
              </div>
              {favDestinations.length === 0 ? (
                <p className="text-xs text-[#4E5D6C] leading-relaxed">
                  No saved destinations yet. Tap the heart icon while exploring Oman to bookmark places here.
                </p>
              ) : (
                <div className="space-y-2">
                  {favDestinations.map((fd) => (
                    <button
                      key={fd.id}
                      type="button"
                      onClick={() => navigate(`/destinations/${fd.slug}`)}
                      className="w-full text-left p-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] flex items-center justify-between text-xs hover:border-[#0B2538] cursor-pointer"
                    >
                      <span className="font-semibold text-[#0B2538]">
                        {fd.name}
                      </span>
                      <span className="text-[#4E5D6C]">{fd.governorate}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E2DBD0] rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                Personal Travel Notes
              </h3>
              <textarea
                rows={4}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="Write your own packing reminders, flight times, or places you want to visit..."
                className="w-full p-3.5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-xs text-[#18222B] focus:outline-none focus:border-[#0F766E]"
              />
              <button
                type="button"
                onClick={() => void updateProfile({ savedNotes: personalNotes })}
                className="w-full py-3 min-h-[44px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Notes to Account</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 15: SAVED PLACES PAGE (/saved)
// ============================================================================
export const SavedPlacesPage: React.FC = () => {
  const {
    favorites,
    toggleFavorite,
    addDestinationToActiveTrip,
    createTripFromSampleItinerary,
    navigate,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<
    'all' | 'destination' | 'activity' | 'accommodation' | 'itinerary'
  >('all');

  const resolvedItems = useMemo(() => {
    return favorites
      .map((f) => {
        if (f.itemType === 'destination') {
          const d = DESTINATIONS.find((x) => x.id === f.itemId);
          if (!d) return null;
          return {
            fav: f,
            title: d.name,
            subtitle: `${d.governorate} · ${d.shortDescription}`,
            image: d.heroImage,
            destinationId: d.id,
            path: `/destinations/${d.slug}`,
          };
        }
        if (f.itemType === 'activity') {
          const a = ACTIVITIES.find((x) => x.id === f.itemId);
          if (!a) return null;
          return {
            fav: f,
            title: a.title,
            subtitle: `${a.destinationName} · ${a.category}`,
            image: a.image,
            destinationId: a.destinationId,
            path: '/experiences',
          };
        }
        if (f.itemType === 'accommodation') {
          const acc = ACCOMMODATIONS.find((x) => x.id === f.itemId);
          if (!acc) return null;
          return {
            fav: f,
            title: acc.name,
            subtitle: `${acc.category} · ${acc.locationLabel}`,
            image: acc.image,
            destinationId: acc.destinationId,
            path: '/accommodations',
          };
        }
        if (f.itemType === 'itinerary') {
          const it = SAMPLE_ITINERARIES.find((x) => x.id === f.itemId);
          if (!it) return null;
          return {
            fav: f,
            title: it.title,
            subtitle: `${it.durationDays} Days · ${it.tripStyle}`,
            image: it.heroImage,
            itineraryId: it.id,
            path: '/itineraries',
          };
        }
        return null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((item) => {
        const matchesType =
          filterType === 'all' || item.fav.itemType === filterType;
        const q = query.trim().toLowerCase();
        const matchesQ =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q);
        return matchesType && matchesQ;
      });
  }, [favorites, filterType, query]);

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] uppercase tracking-wide">
              Your Bookmarked Collection
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Saved Places & Favorites ({favorites.length})
            </h1>
          </div>
          <p className="text-sm text-[#4E5D6C] max-w-md">
            Filter your bookmarked destinations, activities, stays, and itineraries, or add any item directly to your trip.
          </p>
        </div>

        <div className="bg-white border border-[#E2DBD0] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try: Wadi Shab, Nizwa Fort, or Desert camp..."
              aria-label="Search your saved places"
              className="w-full pl-10 pr-14 py-2.5 min-h-[42px] text-xs rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                'all',
                'destination',
                'activity',
                'accommodation',
                'itinerary',
              ] as const
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`px-3 py-2 min-h-[38px] rounded-md text-xs font-medium capitalize cursor-pointer ${
                  filterType === t
                    ? 'bg-[#0B2538] text-white'
                    : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                }`}
              >
                {t === 'all' ? 'All Saved' : `${t}s`}
              </button>
            ))}
          </div>
        </div>

        {resolvedItems.length === 0 ? (
          <div className="bg-white border border-[#E2DBD0] rounded-2xl p-10 sm:p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              {favorites.length === 0
                ? 'No saved places yet'
                : 'No saved places match your filter'}
            </h2>
            <p className="text-xs text-[#4E5D6C]">
              Explore Oman destinations, activities, and desert camps to bookmark places to your account.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {(query || filterType !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setFilterType('all');
                  }}
                  className="px-4 py-2.5 min-h-[42px] rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold cursor-pointer"
                >
                  Reset Saved Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/destinations')}
                className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer"
              >
                Explore Oman
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resolvedItems.map((item) => (
              <article
                key={item.fav.id}
                className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 relative">
                    <ResilientImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="text-xs text-[#0F766E] capitalize">
                      {item.fav.itemType}
                    </div>
                    <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#4E5D6C] line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between gap-2">
                  {item.destinationId ? (
                    <button
                      type="button"
                      onClick={() =>
                        addDestinationToActiveTrip(item.destinationId!)
                      }
                      className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Trip</span>
                    </button>
                  ) : item.itineraryId ? (
                    <button
                      type="button"
                      onClick={() =>
                        createTripFromSampleItinerary(item.itineraryId!)
                      }
                      className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] cursor-pointer"
                    >
                      Load Itinerary
                    </button>
                  ) : null}

                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => navigate(item.path)}
                      className="text-xs font-semibold text-[#0B2538] hover:underline cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void toggleFavorite(item.fav.itemType, item.fav.itemId)
                      }
                      className="p-1.5 text-[#9A3412] hover:bg-[#FEE2E2] rounded cursor-pointer"
                      title="Remove from favorites"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// ROUTE 16: PROFILE SETTINGS PAGE (/profile)
// ============================================================================
export const ProfileSettingsPage: React.FC = () => {
  const { user, isAuthenticated, updateProfile, navigate } = useApp();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [homeCountry, setHomeCountry] = useState(
    user?.homeCountry || 'Sultanate of Oman'
  );
  const [preferredCurrency, setPreferredCurrency] = useState<CurrencyCode>(
    user?.preferredCurrency || 'OMR'
  );
  const [preferredPace, setPreferredPace] = useState<
    'Relaxed' | 'Balanced' | 'Active'
  >(user?.preferredPace || 'Balanced');
  const [interests, setInterests] = useState<string[]>(
    user?.travelInterests || []
  );
  const [avatarUrl, setAvatarUrl] = useState<string>(user?.avatarUrl || '');

  // Keep fields synchronized when user signs in or profile updates from cloud
  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName || '');
    setHomeCountry(user.homeCountry || 'Sultanate of Oman');
    setPreferredCurrency(user.preferredCurrency || 'OMR');
    setPreferredPace(user.preferredPace || 'Balanced');
    setInterests(user.travelInterests || []);
    setAvatarUrl(user.avatarUrl || '');
  }, [user]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      // Downscale cleanly to fit safely within Firestore's 2048-char avatarUrl constraint
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 48;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 48, 48);
          const compact = canvas.toDataURL('image/jpeg', 0.6);
          if (compact.length <= 2048) {
            setAvatarUrl(compact);
          }
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const toggleInterest = (cat: string) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      fullName: fullName.trim() || user?.fullName || 'Oman Traveler',
      homeCountry,
      preferredCurrency,
      preferredPace,
      travelInterests: interests,
      avatarUrl,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#E2DBD0] rounded-2xl p-8 text-center space-y-4">
          <User className="w-10 h-10 text-[#0F766E] mx-auto" />
          <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
            Sign In to Edit Profile
          </h1>
          <p className="text-xs text-[#4E5D6C]">
            Sign in with Google or email to save your currency, pace, and travel preferences permanently.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full py-3 min-h-[46px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-[#E2DBD0] pb-6">
          <div>
            <p className="text-xs font-semibold text-[#0F766E]">
              Account & Travel Preferences
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Profile Settings
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#F1ECE1] cursor-pointer"
          >
            Back to My Trip
          </button>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E2DBD0] rounded-2xl p-6 lg:p-8 space-y-6 text-xs"
        >
          <div className="flex items-center gap-5 pb-6 border-b border-[#E2DBD0]">
            <div className="w-20 h-20 rounded-full bg-[#0B2538] text-white flex items-center justify-center overflow-hidden shrink-0 border-2 border-[#B8863B]">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold">
                  {(fullName || 'OM').slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <div className="font-semibold text-[#0B2538] text-sm">
                Traveler Portrait
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#F1ECE1] text-[#0B2538] font-semibold hover:bg-[#E2DBD0] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block font-semibold text-[#0B2538] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#0B2538] mb-1">
                Home Country
              </label>
              <input
                type="text"
                value={homeCountry}
                onChange={(e) => setHomeCountry(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#0B2538] mb-1">
                Default Display Currency
              </label>
              <select
                value={preferredCurrency}
                onChange={(e) =>
                  setPreferredCurrency(e.target.value as CurrencyCode)
                }
                className="w-full px-3.5 py-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm font-mono-tabular"
              >
                <option value="OMR">OMR — Omani Rial</option>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="AED">AED — UAE Dirham</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#0B2538] mb-1">
                Preferred Travel Pace
              </label>
              <select
                value={preferredPace}
                onChange={(e) =>
                  setPreferredPace(
                    e.target.value as 'Relaxed' | 'Balanced' | 'Active'
                  )
                }
                className="w-full px-3.5 py-3 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] text-sm"
              >
                <option value="Relaxed">Relaxed</option>
                <option value="Balanced">Balanced</option>
                <option value="Active">Active</option>
              </select>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block font-semibold text-[#0B2538]">
              Saved Travel Interests
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EXPERIENCE_CATEGORIES.map((c) => {
                const Icon = INTEREST_ICON_MAP[c.id] || Compass;
                const active = interests.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleInterest(c.id)}
                    className={`p-3 rounded-xl border text-left flex items-center gap-2 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0B2538] border-[#0B2538] text-white'
                        : 'bg-[#F9F7F2] border-[#E2DBD0] text-[#0B2538]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#B8863B]' : 'text-[#0F766E]'
                      }`}
                    />
                    <span className="text-xs font-medium leading-tight">
                      {c.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2DBD0] flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3.5 min-h-[48px] rounded-xl bg-[#0B2538] text-white font-semibold hover:bg-[#0F766E] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Profile Preferences</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

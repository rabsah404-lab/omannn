import React, { useState, useMemo } from 'react';
import {
  Search,
  Heart,
  Plus,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACTIVITIES, DESTINATIONS } from '../data/omanData';
import { ActivityCategory, ActivityListing } from '../types/travel';
import { ResilientImage } from '../components/ResilientImage';

export const ExperiencesPage: React.FC = () => {
  const {
    toggleFavorite,
    isFavorite,
    addDestinationToActiveTrip,
    showToast,
    navigate,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDestination, setSelectedDestination] = useState<string>('All');
  const [inquiryActivity, setInquiryActivity] = useState<ActivityListing | null>(null);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryEmail, setInquiryEmail] = useState('');
  const [inquiryDate, setInquiryDate] = useState('2026-11-18');
  const [inquirySent, setInquirySent] = useState(false);

  const categories: ActivityCategory[] = [
    'Guided tours',
    'Hiking',
    'Snorkeling',
    'Diving',
    'Desert experiences',
    'Cultural tours',
    'Wildlife experiences',
  ];

  const filtered = useMemo(() => {
    return ACTIVITIES.filter((act) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.destinationName.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === 'All' || act.category === selectedCategory;
      const matchesDest =
        selectedDestination === 'All' || act.destinationId === selectedDestination;
      return matchesQ && matchesCat && matchesDest;
    });
  }, [query, selectedCategory, selectedDestination]);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryEmail.includes('@')) {
      showToast('Please provide your name and a valid email address.', 'warning');
      return;
    }
    setInquirySent(true);
    showToast(`Operator inquiry logged for ${inquiryActivity?.title}`, 'success');
  };

  const hasActiveFilters =
    Boolean(query.trim()) || selectedCategory !== 'All' || selectedDestination !== 'All';

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedDestination('All');
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide uppercase">
              Experiences & Activities · Verified Local Pursuits
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Curated Activities Across Oman
            </h1>
          </div>
          <p className="text-sm text-[#4E5D6C] max-w-md">
            From keyhole canyon swims and UNESCO falaj walks to nocturnal green turtle conservation and Bedouin astronomy.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-white border border-[#E2DBD0] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try: snorkeling at Daymaniyat, Wadi Shab, or turtle watching..."
                aria-label="Search activities"
                className="w-full pl-10 pr-16 py-2.5 min-h-[44px] text-sm rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4E5D6C] hover:text-[#0B2538] px-1.5 py-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div>
              <select
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value)}
                aria-label="Filter by destination"
                className="w-full px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] focus:outline-none focus:border-[#0F766E]"
              >
                <option value="All">All Destinations</option>
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#0B2538] text-white'
                    : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                }`}
              >
                All Categories ({ACTIVITIES.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0B2538] text-white'
                      : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] underline underline-offset-2 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        {/* Notice on Pricing & Operator Inquiries */}
        <div className="p-4 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] text-xs text-[#4E5D6C]">
          <strong className="text-[#0B2538]">Transparency Note: </strong>
          Indicative costs in Omani Rials (OMR) reflect typical local operator tariffs or public reserve permits as of October 2026. Because live inventory APIs are not connected, use the operator inquiry form to request confirmed availability.
        </div>

        {/* Listings Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2DBD0] rounded-xl p-12 text-center space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              No activities match your current filters
            </h2>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
                setSelectedDestination('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Activity Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((act) => {
              const fav = isFavorite('activity', act.id);
              return (
                <article
                  key={act.id}
                  className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-48 overflow-hidden">
                      <ResilientImage
                        src={act.image}
                        alt={act.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavorite('activity', act.id)}
                        aria-label="Save activity"
                        className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#0B2538]/75 text-white flex items-center justify-center hover:bg-[#0B2538] cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            fav ? 'fill-[#B8863B] text-[#B8863B]' : 'text-white'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="text-xs text-[#4E5D6C] font-mono-tabular">
                        {act.destinationName} · {act.category} · {act.durationHours} hrs · {act.difficulty}
                      </div>

                      <h2 className="font-display text-xl font-semibold text-[#0B2538]">
                        {act.title}
                      </h2>

                      <p className="text-xs text-[#4E5D6C] leading-relaxed">
                        {act.description}
                      </p>

                      <div className="p-3 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[11px] text-[#4E5D6C]">
                        <span className="font-semibold text-[#0B2538] font-mono-tabular">
                          {act.indicativeCostOmr !== null
                            ? `Indicative ~${act.indicativeCostOmr} OMR`
                            : 'Inquiry Only'}
                          :{' '}
                        </span>
                        {act.priceVerificationNote}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3.5 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => addDestinationToActiveTrip(act.destinationId)}
                      className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Itinerary</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInquiryActivity(act);
                        setInquirySent(false);
                      }}
                      className="px-3 py-1.5 rounded bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                    >
                      Operator Inquiry
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Inquiry Modal */}
      {inquiryActivity && (
        <div
          className="fixed inset-0 z-50 bg-[#0B2538]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setInquiryActivity(null)}
        >
          <div
            className="w-full max-w-md bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[#0F766E] font-semibold">
                  Verified Activity Inquiry (Non-Binding)
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                  {inquiryActivity.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInquiryActivity(null)}
                className="p-1 text-[#4E5D6C] hover:text-[#18222B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inquirySent ? (
              <div className="p-5 rounded-lg bg-white border border-[#E2DBD0] text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#0F766E] mx-auto" />
                <h4 className="font-display text-xl font-semibold text-[#0B2538]">
                  Inquiry Dispatched
                </h4>
                <p className="text-xs text-[#4E5D6C]">
                  Your availability and permit inquiry for <strong>{inquiryActivity.title}</strong> on {inquiryDate} has been recorded. You can also add this stop directly to your Trip Planner.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      addDestinationToActiveTrip(inquiryActivity.destinationId);
                      setInquiryActivity(null);
                      navigate('/planner');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer"
                  >
                    Open in Trip Planner
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3 text-xs">
                <p className="text-[#4E5D6C]">
                  {inquiryActivity.priceVerificationNote}
                </p>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DBD0]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={inquiryEmail}
                    onChange={(e) => setInquiryEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DBD0]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={inquiryDate}
                    onChange={(e) => setInquiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#E2DBD0]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0B2538] text-white font-semibold hover:bg-[#0F766E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Availability Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

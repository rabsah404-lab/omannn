import React, { useState, useMemo } from 'react';
import {
  Search,
  Heart,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACCOMMODATIONS, DESTINATIONS } from '../data/omanData';
import { AccommodationCategory } from '../types/travel';
import { ResilientImage } from '../components/ResilientImage';

export const AccommodationsPage: React.FC = () => {
  const {
    toggleFavorite,
    isFavorite,
    addDestinationToActiveTrip,
  } = useApp();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDestination, setSelectedDestination] = useState<string>('All');

  const categories: AccommodationCategory[] = [
    'Hotels',
    'Resorts',
    'Guesthouses',
    'Desert camps',
    'Mountain stays',
  ];

  const filtered = useMemo(() => {
    return ACCOMMODATIONS.filter((acc) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        acc.name.toLowerCase().includes(q) ||
        acc.description.toLowerCase().includes(q) ||
        acc.locationLabel.toLowerCase().includes(q);
      const matchesCat =
        selectedCategory === 'All' || acc.category === selectedCategory;
      const matchesDest =
        selectedDestination === 'All' || acc.destinationId === selectedDestination;
      return matchesQ && matchesCat && matchesDest;
    });
  }, [query, selectedCategory, selectedDestination]);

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
              Accommodation Discovery · Sanctuary & Hospitality
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Places to Stay Across the Sultanate
            </h1>
          </div>
          <p className="text-sm text-[#4E5D6C] max-w-md">
            Explore palace coastal resorts, 2,000-meter canyon lodges, restored mudbrick heritage guesthouses, and solar-lit Bedouin desert camps.
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white border border-[#E2DBD0] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try: Jebel Akhdar canyon resort, Wahiba desert camp, or Nizwa guesthouse..."
                aria-label="Search accommodations"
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
                <option value="All">All Regions</option>
                {DESTINATIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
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
                All Stays ({ACCOMMODATIONS.length})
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
                Reset Stay Filters
              </button>
            )}
          </div>
        </div>

        {/* Price Disclosure Banner */}
        <div className="p-4 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] text-xs text-[#4E5D6C]">
          <strong className="text-[#0B2538]">Rate & Booking Disclosure: </strong>
          Nightly figures in OMR are indicative seasonal estimates for trip budgeting (checked October 2026) and do not represent live room inventory. Outbound links direct to official tourism resources.
        </div>

        {/* Empty State */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E2DBD0] rounded-xl p-10 sm:p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              No stays match your active filters
            </h2>
            <p className="text-sm text-[#4E5D6C] max-w-md mx-auto">
              Try clearing your search term, region, or stay category to view all {ACCOMMODATIONS.length} curated Omani properties.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
            >
              Reset Stay Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((acc) => {
            const fav = isFavorite('accommodation', acc.id);
            return (
              <article
                key={acc.id}
                className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 overflow-hidden">
                    <ResilientImage
                      src={acc.image}
                      alt={acc.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleFavorite('accommodation', acc.id)}
                      aria-label="Save accommodation"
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
                      {acc.category} · {acc.locationLabel}
                    </div>

                    <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                      {acc.name}
                    </h2>

                    <p className="text-xs text-[#4E5D6C] leading-relaxed">
                      {acc.description}
                    </p>

                    <div className="text-xs text-[#0F766E]">
                      {acc.highlights.join(' · ')}
                    </div>

                    <div className="p-3 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[11px] text-[#4E5D6C]">
                      <div className="font-semibold text-[#0B2538] font-mono-tabular">
                        Indicative Budget Estimate: ~{acc.indicativeNightlyOmr} OMR / night
                      </div>
                      <div className="mt-0.5">{acc.priceVerificationNote}</div>
                    </div>
                  </div>
                </div>

                <div className="px-6 py-3.5 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => addDestinationToActiveTrip(acc.destinationId)}
                    className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add to Trip</span>
                  </button>
                  <a
                    href={acc.officialInquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center gap-1"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
};

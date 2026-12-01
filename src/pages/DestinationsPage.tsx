import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Heart,
  LayoutGrid,
  List,
  RotateCcw,
  ArrowRight,
  Plus,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS, EXPERIENCE_CATEGORIES } from '../data/omanData';
import { OmanRegion, TravelSeason } from '../types/travel';
import { ResilientImage } from '../components/ResilientImage';

export const DestinationsPage: React.FC = () => {
  const {
    navigate,
    toggleFavorite,
    isFavorite,
    addDestinationToActiveTrip,
    selectedRegionIds,
    toggleSelectedRegion,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [selectedSeason, setSelectedSeason] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'popularity' | 'alphabetical'>('popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [visibleCount, setVisibleCount] = useState<number>(DESTINATIONS.length);
  const [finderMode, setFinderMode] = useState<'guided' | 'all'>('guided');
  const [guideStep, setGuideStep] = useState<1 | 2 | 3>(1);

  // Sync URL query params if navigated from Hero or Experience category
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const cat = params.get('category');
    if (q) {
      setSearchQuery(q);
      setGuideStep(3);
    }
    if (cat) {
      setSelectedCategory(cat);
      setGuideStep(3);
    }
  }, []);

  const regions: OmanRegion[] = [
    'Muscat Governorate',
    'Dhofar Governorate',
    'Ad Dakhiliyah Governorate',
    'Ash Sharqiyah South',
    'Ash Sharqiyah North',
    'Al Batinah North',
    'Al Batinah South',
    'Ad Dhahirah',
    'Al Buraimi',
    'Al Wusta',
    'Musandam Governorate',
  ];

  const seasons: TravelSeason[] = [
    'Winter (Oct–Apr)',
    'Khareef Monsoon (Jun–Sep)',
    'Spring Rose Harvest (Mar–May)',
    'Turtle Nesting Peak (May–Sep)',
  ];

  const filteredDestinations = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.governorate.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q);

      const matchesRegion = selectedRegion === 'All' || d.governorate === selectedRegion;
      const matchesCat =
        selectedCategory === 'All' ||
        d.categories.some((c) => c === selectedCategory);
      const matchesDuration =
        selectedDuration === 'All' ||
        (selectedDuration === '1' && d.recommendedDays === 1) ||
        (selectedDuration === '2' && d.recommendedDays === 2) ||
        (selectedDuration === '3+' && d.recommendedDays >= 3);
      const matchesSeason =
        selectedSeason === 'All' ||
        d.suitableSeasons.some((s) => s === selectedSeason);

      return (
        matchesSearch &&
        matchesRegion &&
        matchesCat &&
        matchesDuration &&
        matchesSeason
      );
    }).sort((a, b) => {
      if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
      return a.popularityRank - b.popularityRank;
    });
  }, [
    searchQuery,
    selectedRegion,
    selectedCategory,
    selectedDuration,
    selectedSeason,
    sortBy,
  ]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedRegion !== 'All' ||
    selectedCategory !== 'All' ||
    selectedDuration !== 'All' ||
    selectedSeason !== 'All';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedRegion('All');
    setSelectedCategory('All');
    setSelectedDuration('All');
    setSelectedSeason('All');
    setSortBy('popularity');
    setVisibleCount(DESTINATIONS.length);
    setGuideStep(1);
  };

  const displayedDestinations = filteredDestinations.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide uppercase">
              Destination Explorer · {DESTINATIONS.length} Verified Regions
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Explore Verified Omani Destinations
            </h1>
            <p className="text-sm text-[#4E5D6C] max-w-xl">
              Follow the 3-step finder below or search directly by name, governorate, season, or trip length.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex p-1 rounded-lg bg-[#F1ECE1] border border-[#E2DBD0]">
              <button
                type="button"
                onClick={() => setFinderMode('guided')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer min-h-[38px] ${
                  finderMode === 'guided'
                    ? 'bg-[#0B2538] text-white'
                    : 'text-[#4E5D6C] hover:text-[#0B2538]'
                }`}
              >
                Guided Steps
              </button>
              <button
                type="button"
                onClick={() => setFinderMode('all')}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer min-h-[38px] ${
                  finderMode === 'all'
                    ? 'bg-[#0B2538] text-white'
                    : 'text-[#4E5D6C] hover:text-[#0B2538]'
                }`}
              >
                All Filters
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar + Guided 3-Step or Quick All-Filters Control Panel */}
        <div className="bg-white border border-[#E2DBD0] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
          {/* Primary Search Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Try: Salalah during Khareef, Nizwa forts, or turquoise wadis..."
                aria-label="Search destinations"
                className="w-full pl-10 pr-16 py-2.5 min-h-[44px] text-sm rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4E5D6C] hover:text-[#0B2538] px-1.5 py-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] text-xs font-semibold text-[#0B2538] hover:border-[#0F766E] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Choices</span>
              </button>
            )}
          </div>

          {finderMode === 'guided' ? (
            <div className="space-y-5 pt-2 border-t border-[#E2DBD0]">
              {/* Step Indicator Tabs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    step: 1 as const,
                    title: '1. Region & Season',
                    summary:
                      selectedRegion === 'All' && selectedSeason === 'All'
                        ? 'Any governorate · Any season'
                        : `${selectedRegion === 'All' ? 'All governorates' : selectedRegion.replace(' Governorate', '')} · ${selectedSeason === 'All' ? 'All seasons' : selectedSeason.split(' (')[0]}`,
                  },
                  {
                    step: 2 as const,
                    title: '2. Experience & Length',
                    summary:
                      selectedCategory === 'All' && selectedDuration === 'All'
                        ? 'Any style · Any duration'
                        : `${selectedCategory === 'All' ? 'All styles' : selectedCategory} · ${selectedDuration === 'All' ? 'Any length' : `${selectedDuration} days`}`,
                  },
                  {
                    step: 3 as const,
                    title: '3. Matching Places',
                    summary: `${filteredDestinations.length} matching destinations`,
                  },
                ].map((item) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setGuideStep(item.step)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer min-h-[44px] ${
                      guideStep === item.step
                        ? 'bg-[#0B2538] text-[#F9F7F2] border-[#0B2538]'
                        : 'bg-[#F9F7F2] text-[#18222B] border-[#E2DBD0] hover:border-[#0F766E]'
                    }`}
                  >
                    <div className="text-xs font-semibold">{item.title}</div>
                    <div
                      className={`text-[11px] mt-0.5 truncate ${
                        guideStep === item.step ? 'text-[#D0D9E0]' : 'text-[#4E5D6C]'
                      }`}
                    >
                      {item.summary}
                    </div>
                  </button>
                ))}
              </div>

              {/* Step 1: Governorate & Season */}
              {guideStep === 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl p-4 sm:p-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="guided-region"
                      className="block text-xs font-semibold text-[#0B2538]"
                    >
                      Where in Oman would you like to go?
                    </label>
                    <select
                      id="guided-region"
                      value={selectedRegion}
                      onChange={(e) => setSelectedRegion(e.target.value)}
                      className="w-full px-3.5 py-2.5 min-h-[44px] text-sm rounded-lg bg-white border border-[#E2DBD0] text-[#18222B] focus:outline-none focus:border-[#0F766E]"
                    >
                      <option value="All">All Governorates ({regions.length})</option>
                      {regions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[#0B2538]">
                      When are you traveling?
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(['All', ...seasons] as const).map((season) => (
                        <button
                          key={season}
                          type="button"
                          onClick={() => setSelectedSeason(season)}
                          className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            selectedSeason === season
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : 'bg-white text-[#18222B] border-[#E2DBD0] hover:border-[#0B2538]'
                          }`}
                        >
                          {season === 'All' ? 'Any Season' : season}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setGuideStep(2)}
                      className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Next: Choose Experiences</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Experience & Trip Length */}
              {guideStep === 2 && (
                <div className="space-y-5 bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl p-4 sm:p-5">
                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[#0B2538]">
                      What kind of experiences interest you?
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('All')}
                        className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          selectedCategory === 'All'
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-white text-[#18222B] border-[#E2DBD0] hover:border-[#0B2538]'
                        }`}
                      >
                        All Experiences ({EXPERIENCE_CATEGORIES.length})
                      </button>
                      {EXPERIENCE_CATEGORIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedCategory(c.id)}
                          className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            selectedCategory === c.id
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : 'bg-white text-[#18222B] border-[#E2DBD0] hover:border-[#0B2538]'
                          }`}
                        >
                          {c.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-semibold text-[#0B2538]">
                      Recommended stay length per stop:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {['All', '1', '2', '3+'].map((dur) => (
                        <button
                          key={dur}
                          type="button"
                          onClick={() => setSelectedDuration(dur)}
                          className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            selectedDuration === dur
                              ? 'bg-[#0B2538] text-white border-[#0B2538]'
                              : 'bg-white text-[#18222B] border-[#E2DBD0] hover:border-[#0B2538]'
                          }`}
                        >
                          {dur === 'All' ? 'Any Length' : `${dur} ${dur === '1' ? 'Day' : 'Days'}`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setGuideStep(1)}
                      className="px-4 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-xs font-semibold text-[#0B2538] hover:border-[#0B2538] cursor-pointer"
                    >
                      Back to Step 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuideStep(3)}
                      className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View {filteredDestinations.length} Matching Results</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Summary & Quick Edit */}
              {guideStep === 3 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl p-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#0B2538]">
                      Active Discovery Summary
                    </div>
                    <p className="text-xs text-[#4E5D6C]">
                      Region: <strong className="text-[#0B2538]">{selectedRegion}</strong> · Season:{' '}
                      <strong className="text-[#0B2538]">{selectedSeason}</strong> · Experience:{' '}
                      <strong className="text-[#0B2538]">{selectedCategory}</strong> · Length:{' '}
                      <strong className="text-[#0B2538]">
                        {selectedDuration === 'All' ? 'Any' : `${selectedDuration} days`}
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setGuideStep(1)}
                      className="px-3.5 py-2 min-h-[40px] rounded-lg bg-white border border-[#E2DBD0] text-xs font-semibold text-[#0B2538] hover:border-[#0F766E] cursor-pointer"
                    >
                      Edit Choices
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4 pt-2 border-t border-[#E2DBD0]">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Region Filter */}
                <div>
                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    aria-label="Filter by region"
                    className="w-full px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] focus:outline-none focus:border-[#0F766E]"
                  >
                    <option value="All">All Governorates ({regions.length})</option>
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category Filter */}
                <div>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    aria-label="Filter by experience category"
                    className="w-full px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] focus:outline-none focus:border-[#0F766E]"
                  >
                    <option value="All">All Experiences ({EXPERIENCE_CATEGORIES.length})</option>
                    {EXPERIENCE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Season Filter */}
                <div>
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(e.target.value)}
                    aria-label="Filter by travel season"
                    className="w-full px-3 py-2.5 min-h-[44px] text-xs font-medium rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] focus:outline-none focus:border-[#0F766E]"
                  >
                    <option value="All">All Travel Seasons</option>
                    {seasons.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[#4E5D6C]">Duration:</span>
                {['All', '1', '2', '3+'].map((dur) => (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setSelectedDuration(dur)}
                    className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      selectedDuration === dur
                        ? 'bg-[#0B2538] text-white'
                        : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                    }`}
                  >
                    {dur === 'All' ? 'Any Length' : `${dur} ${dur === '1' ? 'Day' : 'Days'}`}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sort & View Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2DBD0]">
            <span className="text-xs font-mono-tabular text-[#4E5D6C]">
              Showing {displayedDestinations.length} of {filteredDestinations.length} matching destinations
            </span>

            <div className="flex flex-wrap items-center gap-3 ml-auto">
              <label className="flex items-center gap-1.5 text-xs text-[#4E5D6C]">
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'popularity' | 'alphabetical')
                  }
                  className="bg-[#F9F7F2] border border-[#E2DBD0] rounded-lg px-2.5 py-1.5 min-h-[38px] text-xs font-medium text-[#18222B]"
                >
                  <option value="popularity">Popularity Rank</option>
                  <option value="alphabetical">Alphabetical (A–Z)</option>
                </select>
              </label>

              {/* View Mode Switcher */}
              <div className="flex items-center gap-1 p-1 bg-[#F1ECE1] rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-2 rounded ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0B2538] shadow-xs'
                      : 'text-[#4E5D6C]'
                  } cursor-pointer`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-2 rounded ${
                    viewMode === 'list'
                      ? 'bg-white text-[#0B2538] shadow-xs'
                      : 'text-[#4E5D6C]'
                  } cursor-pointer`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredDestinations.length === 0 ? (
          <div className="bg-white border border-[#E2DBD0] rounded-xl p-10 sm:p-12 text-center space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              No destinations match your active filters
            </h2>
            <p className="text-sm text-[#4E5D6C] max-w-md mx-auto">
              Try clearing your governorate, season, or experience filter to explore all {DESTINATIONS.length} verified regions of the Sultanate.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedDestinations.map((dest) => {
              const fav = isFavorite('destination', dest.id);
              return (
                <article
                  key={dest.id}
                  className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative h-52 overflow-hidden">
                      <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                        <ResilientImage
                          src={dest.heroImage}
                          alt={dest.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite('destination', dest.id)}
                        aria-label="Toggle favorite"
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
                      <div className="text-xs text-[#4E5D6C]">
                        {dest.governorate} · Recommended {dest.recommendedDays} days
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                        <a
                          href={`/destinations/${dest.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/destinations/${dest.slug}`);
                          }}
                          className="hover:text-[#0F766E]"
                        >
                          {dest.name}
                        </a>
                      </h2>
                      <p className="text-sm text-[#4E5D6C] leading-relaxed">
                        {dest.shortDescription}
                      </p>
                      <div className="text-xs text-[#0F766E]">
                        {dest.categories.join(' · ')}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3.5 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleSelectedRegion(dest.id)}
                      className={`text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                        selectedRegionIds.includes(dest.id)
                          ? 'text-[#0F766E]'
                          : 'text-[#4E5D6C] hover:text-[#0B2538]'
                      }`}
                    >
                      {selectedRegionIds.includes(dest.id) ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Saved Region</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Save Region</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => addDestinationToActiveTrip(dest.id)}
                      className="text-xs font-semibold text-[#0F766E] hover:text-[#0B2538] cursor-pointer"
                    >
                      + Trip
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/destinations/${dest.slug}`)}
                      className="text-xs font-semibold text-[#0B2538] hover:text-[#0F766E] flex items-center gap-1 cursor-pointer"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedDestinations.map((dest) => {
              const fav = isFavorite('destination', dest.id);
              return (
                <article
                  key={dest.id}
                  className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden flex flex-col md:flex-row items-stretch"
                >
                  <div className="md:w-72 h-52 md:h-auto shrink-0">
                    <ResilientImage
                      src={dest.heroImage}
                      alt={dest.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs text-[#4E5D6C]">
                        {dest.governorate} · {dest.bestTimeToVisit} · {dest.recommendedDays} Days
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                        {dest.name}
                      </h2>
                      <p className="text-sm text-[#4E5D6C] leading-relaxed">
                        {dest.overview.slice(0, 220)}...
                      </p>
                      <div className="text-xs text-[#0F766E]">
                        {dest.categories.join(' · ')}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E2DBD0]">
                      <button
                        type="button"
                        onClick={() => navigate(`/destinations/${dest.slug}`)}
                        className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                      >
                        Read Full Destination Guide
                      </button>
                      <button
                        type="button"
                        onClick={() => addDestinationToActiveTrip(dest.id)}
                        className="px-3.5 py-2 rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] cursor-pointer"
                      >
                        + Add to Active Trip
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite('destination', dest.id)}
                        className="ml-auto text-xs font-medium text-[#4E5D6C] hover:text-[#0B2538] flex items-center gap-1 cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            fav ? 'fill-[#B8863B] text-[#B8863B]' : ''
                          }`}
                        />
                        <span>{fav ? 'Saved' : 'Save'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Load More Pagination */}
        {visibleCount < filteredDestinations.length && (
          <div className="pt-6 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 6)}
              className="px-6 py-3 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors cursor-pointer"
            >
              Load All Remaining Destinations ({filteredDestinations.length - visibleCount} more)
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Heart, ArrowRight, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SAMPLE_ITINERARIES, DESTINATIONS } from '../data/omanData';
import { ResilientImage } from '../components/ResilientImage';

export const ItinerariesPage: React.FC = () => {
  const {
    createTripFromSampleItinerary,
    toggleFavorite,
    isFavorite,
    navigate,
  } = useApp();

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-10 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide uppercase">
              Itinerary Inspiration · Curated Route Templates
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Sample Trips Across the Sultanate
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/planner')}
            className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer shrink-0"
          >
            Build Custom Trip from Scratch →
          </button>
        </div>

        <div className="space-y-10">
          {SAMPLE_ITINERARIES.map((itin) => {
            const fav = isFavorite('itinerary', itin.id);
            const stopNames = itin.majorStops
              .map((id) => DESTINATIONS.find((d) => d.id === id)?.name || id)
              .join(' → ');

            return (
              <article
                key={itin.id}
                className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-5 relative min-h-[260px]">
                    <ResilientImage
                      src={itin.heroImage}
                      alt={itin.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleFavorite('itinerary', itin.id)}
                      aria-label="Save itinerary"
                      className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-[#0B2538]/80 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          fav ? 'fill-[#B8863B] text-[#B8863B]' : 'text-white'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="text-xs text-[#0F766E] font-mono-tabular flex flex-wrap items-center gap-2">
                        <span>{itin.durationDays} Days</span>
                        <span aria-hidden="true">·</span>
                        <span>{itin.tripStyle}</span>
                        <span aria-hidden="true">·</span>
                        <span>Pace: {itin.pace}</span>
                        <span aria-hidden="true">·</span>
                        <span>Est. {itin.estimatedBudgetOmr} OMR / traveler</span>
                      </div>

                      <h2 className="font-display text-3xl font-semibold text-[#0B2538]">
                        {itin.title}
                      </h2>

                      <p className="text-sm text-[#4E5D6C]">{itin.subtitle}</p>

                      <div className="text-xs text-[#18222B]">
                        <strong>Major Stops: </strong> {stopNames}
                      </div>

                      <div className="p-3 rounded-lg bg-[#F1ECE1] text-xs text-[#4E5D6C]">
                        <strong className="text-[#0B2538]">Budget & Currency Basis: </strong>
                        {itin.currencyAssumptions}
                      </div>

                      {/* Day-by-Day Preview */}
                      <div className="pt-2 space-y-2">
                        <div className="text-xs font-semibold text-[#0B2538]">
                          Day-by-Day Schedule:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {itin.days.map((d) => {
                            const dest = DESTINATIONS.find((x) => x.id === d.destinationId);
                            return (
                              <div
                                key={d.day}
                                className="p-3 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs"
                              >
                                <div className="font-semibold text-[#0B2538]">
                                  Day {d.day} · {dest?.name || d.destinationId}
                                </div>
                                <div className="text-[#4E5D6C] mt-0.5 line-clamp-2">
                                  {d.headline}: {d.summary}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E2DBD0] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#4E5D6C] flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
                        <span>Recommended window: {itin.seasonRecommendation}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => createTripFromSampleItinerary(itin.id)}
                        className="px-5 py-2.5 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Load & Customize This Itinerary</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

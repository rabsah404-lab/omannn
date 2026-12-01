import React, { useEffect } from 'react';
import {
  Heart,
  Plus,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACTIVITIES,
  SAMPLE_ITINERARIES,
} from '../data/omanData';
import { ResilientImage } from '../components/ResilientImage';
import { OmanLeafletMap, OmanMapMarker } from '../components/OmanLeafletMap';

interface DestinationDetailPageProps {
  slug: string;
}

export const DestinationDetailPage: React.FC<DestinationDetailPageProps> = ({ slug }) => {
  const {
    navigate,
    toggleFavorite,
    isFavorite,
    addDestinationToActiveTrip,
    recordDestinationView,
    createTripFromSampleItinerary,
  } = useApp();

  const destination =
    DESTINATIONS.find((d) => d.slug === slug || d.id === slug) || DESTINATIONS[0];

  useEffect(() => {
    if (destination) {
      recordDestinationView(destination.id);
    }
  }, [destination.id, recordDestinationView]);

  const fav = isFavorite('destination', destination.id);
  const suggestedActivities = ACTIVITIES.filter(
    (a) => a.destinationId === destination.id
  );
  const matchingItineraries = SAMPLE_ITINERARIES.filter((it) =>
    it.majorStops.includes(destination.id)
  );
  const relatedDestinations = DESTINATIONS.filter((d) =>
    destination.relatedDestinationIds.includes(d.id)
  );

  const mapMarkers: OmanMapMarker[] = [
    {
      id: `dest-${destination.id}`,
      title: destination.name,
      subtitle: destination.governorate,
      category: 'Destination',
      coordinates: destination.coordinates,
    },
    ...destination.attractions.map((att, idx) => ({
      id: `att-${idx}`,
      title: att.name,
      subtitle: `${att.type} · ${att.distanceKm} km from center`,
      category: 'Attraction' as const,
      coordinates: att.coordinates,
    })),
  ];

  return (
    <div className="min-h-screen bg-[#F9F7F2] pb-20">
      {/* Photographic Hero */}
      <section className="relative h-[58vh] min-h-[400px] bg-[#0B2538] flex items-end">
        <div className="absolute inset-0">
          <ResilientImage
            src={destination.heroImage}
            alt={`${destination.name}, ${destination.governorate}`}
            className="w-full h-full object-cover"
            priority
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#0B2538]/95 via-[#0B2538]/45 to-transparent"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-12 pb-8 sm:pb-10 space-y-4">
          <button
            type="button"
            onClick={() => navigate('/destinations')}
            className="text-xs font-medium text-[#E8D5B5] hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Destinations</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2">
              <div className="text-xs text-[#E8D5B5] flex flex-wrap items-center gap-2">
                <span>{destination.governorate}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {destination.coordinates[0].toFixed(4)}° N, {destination.coordinates[1].toFixed(4)}° E
                </span>
                <span aria-hidden="true">·</span>
                <span>Recommended {destination.recommendedDays} Days</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white">
                {destination.name}
              </h1>
              <p className="text-sm sm:text-base text-[#E6ECEF] max-w-2xl">
                {destination.shortDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => addDestinationToActiveTrip(destination.id)}
                className="px-5 py-3 rounded-lg bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Trip</span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite('destination', destination.id)}
                className="px-4 py-3 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    fav ? 'fill-[#B8863B] text-[#B8863B]' : 'text-white'
                  }`}
                />
                <span>{fav ? 'Saved in Favorites' : 'Add to Favorites'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-12 space-y-12 sm:space-y-14">
        {/* Verification Banner */}
        <div className="p-4 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#18222B]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>
              <strong>Verified Information Disclosure:</strong> {destination.verification.sourceNote}
            </span>
          </div>
          <span className="font-mono-tabular text-[#4E5D6C] shrink-0">
            Last checked: {destination.verification.lastChecked}
          </span>
        </div>

        {/* Overview & Practical Travel Advice Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-3xl font-semibold text-[#0B2538]">
                Destination Overview
              </h2>
              <p className="text-base text-[#18222B] leading-relaxed">
                {destination.overview}
              </p>
              <div className="pt-2 text-xs text-[#4E5D6C]">
                <strong className="text-[#0B2538]">Categories: </strong>
                {destination.categories.join(' · ')}
              </div>
              <div className="text-xs text-[#4E5D6C]">
                <strong className="text-[#0B2538]">Best Time to Visit: </strong>
                {destination.bestTimeToVisit}
              </div>
            </div>

            {/* Attractions & Nearby Places */}
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                Verified Landmarks & Nearby Attractions
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {destination.attractions.map((att) => (
                  <div
                    key={att.name}
                    className="p-5 rounded-xl bg-white border border-[#E2DBD0] space-y-2"
                  >
                    <div className="text-xs text-[#0F766E] font-mono-tabular">
                      {att.type} · {att.distanceKm === 0 ? 'Central Landmark' : `${att.distanceKm} km away`}
                    </div>
                    <h4 className="font-display text-xl font-semibold text-[#0B2538]">
                      {att.name}
                    </h4>
                    <p className="text-xs text-[#4E5D6C] leading-relaxed">
                      {att.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Practical Travel Advice Card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 space-y-5">
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                Practical Travel & Safety Advice
              </h3>

              <div className="space-y-4 text-xs">
                <div className="pb-3 border-b border-[#E2DBD0]">
                  <div className="font-semibold text-[#0B2538] mb-1">
                    Vehicle & Road Access Requirement
                  </div>
                  <p className="text-[#4E5D6C] leading-relaxed">
                    {destination.practicalAdvice.vehicleRequirement}
                  </p>
                </div>

                <div className="pb-3 border-b border-[#E2DBD0]">
                  <div className="font-semibold text-[#0B2538] mb-1">
                    Accessibility & Terrain Difficulty
                  </div>
                  <p className="text-[#4E5D6C] leading-relaxed">
                    {destination.practicalAdvice.accessibilityAndDifficulty}
                  </p>
                </div>

                <div className="pb-3 border-b border-[#E2DBD0]">
                  <div className="font-semibold text-[#0B2538] mb-1">
                    Cultural Dress Etiquette
                  </div>
                  <p className="text-[#4E5D6C] leading-relaxed">
                    {destination.practicalAdvice.dressCode}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F1ECE1] flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#B8863B] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#0B2538] mb-0.5">
                      Safety Advisory
                    </div>
                    <p className="text-[#4E5D6C] leading-relaxed">
                      {destination.practicalAdvice.safetyNotes}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Photo Gallery */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
            Photographic Gallery
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destination.galleryImages.map((img, i) => (
              <figure
                key={i}
                className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden"
              >
                <div className="h-52">
                  <ResilientImage
                    src={img.url}
                    alt={img.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="p-3.5 text-xs text-[#4E5D6C]">
                  {img.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Suggested Activities */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Suggested Activities in {destination.name}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/experiences')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              View all activities →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {suggestedActivities.map((act) => (
              <div
                key={act.id}
                className="p-6 rounded-xl bg-white border border-[#E2DBD0] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="text-xs text-[#4E5D6C] font-mono-tabular">
                    {act.category} · {act.durationHours} hrs · Difficulty: {act.difficulty}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    {act.title}
                  </h3>
                  <p className="text-xs text-[#4E5D6C] leading-relaxed">
                    {act.description}
                  </p>
                  <p className="text-[11px] text-[#0F766E] pt-1">
                    {act.priceVerificationNote}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E2DBD0]">
                  <span className="text-xs font-mono-tabular font-semibold text-[#0B2538]">
                    {act.indicativeCostOmr !== null
                      ? `Indicative: ~${act.indicativeCostOmr} OMR`
                      : 'Public / Inquiry'}
                  </span>
                  <button
                    type="button"
                    onClick={() => addDestinationToActiveTrip(destination.id)}
                    className="px-3 py-1.5 rounded bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                  >
                    + Add to Trip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Map with Destination & Attraction Markers */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                Geographic Location & Attractions Map
              </h2>
              <p className="text-xs text-[#4E5D6C]">
                Verified coordinates: {destination.coordinates[0]}° N, {destination.coordinates[1]}° E
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/map')}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Open Full Sultanate Map Explorer →
            </button>
          </div>
          <OmanLeafletMap
            markers={mapMarkers}
            center={destination.coordinates}
            zoom={10}
            className="w-full h-[380px]"
          />
        </section>

        {/* Sample Itineraries Featuring This Destination */}
        {matchingItineraries.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Sample Itineraries Visiting {destination.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {matchingItineraries.map((it) => (
                <div
                  key={it.id}
                  className="p-6 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#0F766E] font-mono-tabular">
                      {it.durationDays} Days · {it.tripStyle} · Est. {it.estimatedBudgetOmr} OMR
                    </div>
                    <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                      {it.title}
                    </h3>
                    <p className="text-xs text-[#4E5D6C]">{it.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => createTripFromSampleItinerary(it.id)}
                      className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                    >
                      Load into Trip Planner
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Destinations */}
        {relatedDestinations.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-[#E2DBD0]">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Related Destinations Nearby
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedDestinations.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => navigate(`/destinations/${rel.slug}`)}
                  className="text-left p-5 rounded-xl bg-white border border-[#E2DBD0] hover:border-[#0B2538] transition-colors space-y-2 cursor-pointer"
                >
                  <div className="text-xs text-[#4E5D6C]">{rel.governorate}</div>
                  <div className="font-display text-xl font-semibold text-[#0B2538] flex items-center justify-between">
                    <span>{rel.name}</span>
                    <ArrowRight className="w-4 h-4 text-[#0F766E]" />
                  </div>
                  <p className="text-xs text-[#4E5D6C] line-clamp-2">
                    {rel.shortDescription}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

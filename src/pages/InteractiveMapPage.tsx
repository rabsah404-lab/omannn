import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  ArrowRight,
  Route,
  AlertTriangle,
  RotateCcw,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACTIVITIES,
  ACCOMMODATIONS,
} from '../data/omanData';
import { OmanLeafletMap, OmanMapMarker } from '../components/OmanLeafletMap';
import { estimateRoadTransition } from '../utils/tripCalculations';

export const InteractiveMapPage: React.FC = () => {
  const { navigate, addDestinationToActiveTrip } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | 'Destination' | 'Attraction' | 'Activity' | 'Accommodation'
  >('All');
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>('dest-muscat');
  const [routeDestIds, setRouteDestIds] = useState<string[]>([
    'muscat',
    'wadi-shab',
    'sur',
    'wahiba-sands',
    'nizwa',
  ]);

  const allMarkers = useMemo<OmanMapMarker[]>(() => {
    const list: OmanMapMarker[] = [];

    DESTINATIONS.forEach((d) => {
      list.push({
        id: `dest-${d.id}`,
        title: d.name,
        subtitle: `${d.governorate} · ${d.shortDescription}`,
        category: 'Destination',
        coordinates: d.coordinates,
        slugOrPath: `/destinations/${d.slug}`,
        destinationId: d.id,
      });

      d.attractions.forEach((att, idx) => {
        list.push({
          id: `att-${d.id}-${idx}`,
          title: att.name,
          subtitle: `${d.name} (${att.type}) · ${att.summary}`,
          category: 'Attraction',
          coordinates: att.coordinates,
          slugOrPath: `/destinations/${d.slug}`,
          destinationId: d.id,
        });
      });
    });

    ACTIVITIES.forEach((a) => {
      list.push({
        id: `act-${a.id}`,
        title: a.title,
        subtitle: `${a.destinationName} · ${a.category} (${a.durationHours} hrs)`,
        category: 'Activity',
        coordinates: a.coordinates,
        slugOrPath: '/experiences',
        destinationId: a.destinationId,
      });
    });

    ACCOMMODATIONS.forEach((acc) => {
      list.push({
        id: `acc-${acc.id}`,
        title: acc.name,
        subtitle: `${acc.category} · ${acc.locationLabel}`,
        category: 'Accommodation',
        coordinates: acc.coordinates,
        slugOrPath: '/accommodations',
        destinationId: acc.destinationId,
      });
    });

    return list;
  }, []);

  const filteredMarkers = useMemo(() => {
    return allMarkers.filter((m) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === 'All' || m.category === categoryFilter;
      return matchesQ && matchesCat;
    });
  }, [allMarkers, searchQuery, categoryFilter]);

  const selectedMarker = useMemo(
    () => allMarkers.find((m) => m.id === selectedMarkerId) || filteredMarkers[0] || null,
    [allMarkers, selectedMarkerId, filteredMarkers]
  );

  const routeCoordinates = useMemo<[number, number][]>(() => {
    return routeDestIds
      .map((id) => DESTINATIONS.find((d) => d.id === id)?.coordinates)
      .filter((c): c is [number, number] => Boolean(c));
  }, [routeDestIds]);

  const routeSegments = useMemo(() => {
    const segs = [];
    for (let i = 0; i < routeDestIds.length - 1; i++) {
      const fromId = routeDestIds[i];
      const toId = routeDestIds[i + 1];
      const fromName = DESTINATIONS.find((d) => d.id === fromId)?.name || fromId;
      const toName = DESTINATIONS.find((d) => d.id === toId)?.name || toId;
      segs.push({
        fromName,
        toName,
        ...estimateRoadTransition(fromId, toId),
      });
    }
    return segs;
  }, [routeDestIds]);

  const toggleRouteStop = (destId: string) => {
    setRouteDestIds((prev) =>
      prev.includes(destId) ? prev.filter((x) => x !== destId) : [...prev, destId]
    );
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-8 sm:py-10 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide">
              Interactive Map Explorer · OpenStreetMap & Verified Geodesy
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B2538]">
              Navigate the Sultanate of Oman
            </h1>
          </div>
          <p className="text-sm text-[#4E5D6C] max-w-md">
            Filter markers by category, inspect coordinates, add stops to your active trip, and preview overland route transitions.
          </p>
        </div>

        {/* Search & Marker Category Bar */}
        <div className="bg-white border border-[#E2DBD0] rounded-xl p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-0 sm:min-w-[240px]">
            <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Try: Nizwa Fort, Daymaniyat, Ras Al Jinz..."
              aria-label="Filter map markers"
              className="w-full pl-9 pr-9 py-2.5 text-xs rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] focus:outline-none focus:border-[#0F766E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear marker search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Destination', 'Attraction', 'Activity', 'Accommodation'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#0B2538] text-white'
                      : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                  }`}
                >
                  {cat === 'All' ? `All Markers (${allMarkers.length})` : `${cat}s`}
                </button>
              )
            )}
          </div>
        </div>

        {/* Map + Inspector Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <OmanLeafletMap
              markers={filteredMarkers}
              selectedMarkerId={selectedMarker?.id || null}
              onSelectMarker={(m) => setSelectedMarkerId(m.id)}
              routeCoordinates={routeCoordinates}
              className="w-full h-[360px] sm:h-[460px] lg:h-[540px]"
            />

            {/* Routing Provider Transparency Disclosure */}
            <div className="p-4 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] text-xs text-[#4E5D6C] flex items-start gap-2.5">
              <Route className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#0B2538]">Geodetic Route Fallback Disclosure: </strong>
                Map polylines and driving estimates use verified destination coordinates with an Omani highway terrain multiplier (1.28x Haversine distance) rather than claiming live turn-by-turn traffic API routing.
              </div>
            </div>
          </div>

          {/* Right Panel: Selected Marker Details & Route Builder */}
          <div className="lg:col-span-4 space-y-6">
            {filteredMarkers.length === 0 ? (
              <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 text-center space-y-3">
                <p className="font-display text-xl font-semibold text-[#0B2538]">
                  No Matching Map Markers
                </p>
                <p className="text-xs text-[#4E5D6C]">
                  No landmarks, activities, or stays match "{searchQuery}".
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('All');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                >
                  Reset Map Filters
                </button>
              </div>
            ) : selectedMarker && (
              <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 space-y-4">
                <div className="text-xs text-[#0F766E] font-mono-tabular">
                  {selectedMarker.category} · {selectedMarker.coordinates[0].toFixed(4)}° N,{' '}
                  {selectedMarker.coordinates[1].toFixed(4)}° E
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                  {selectedMarker.title}
                </h2>
                <p className="text-xs text-[#4E5D6C] leading-relaxed">
                  {selectedMarker.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {selectedMarker.destinationId && (
                    <button
                      type="button"
                      onClick={() => addDestinationToActiveTrip(selectedMarker.destinationId!)}
                      className="px-3.5 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Trip</span>
                    </button>
                  )}
                  {selectedMarker.slugOrPath && (
                    <button
                      type="button"
                      onClick={() => navigate(selectedMarker.slugOrPath!)}
                      className="px-3.5 py-2 rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] flex items-center gap-1 cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Route Polyline Builder */}
            <div className="bg-white border border-[#E2DBD0] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  Route Sequence Calculator
                </h3>
                <button
                  type="button"
                  onClick={() => setRouteDestIds(['muscat', 'wadi-shab', 'nizwa'])}
                  className="text-xs text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
              <p className="text-xs text-[#4E5D6C]">
                Toggle destinations below to draw a route line on the map and inspect estimated driving distances:
              </p>

              <div className="flex flex-wrap gap-1.5">
                {DESTINATIONS.map((d) => {
                  const active = routeDestIds.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleRouteStop(d.id)}
                      className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B2538] text-white'
                          : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                      }`}
                    >
                      {active ? `${routeDestIds.indexOf(d.id) + 1}. ` : ''}
                      {d.name}
                    </button>
                  );
                })}
              </div>

              {routeSegments.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#E2DBD0] max-h-64 overflow-y-auto">
                  {routeSegments.map((seg, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-semibold text-[#0B2538]">
                        <span>
                          {seg.fromName} → {seg.toName}
                        </span>
                        <span className="font-mono-tabular text-[#0F766E]">
                          ~{seg.distanceKm} km ({seg.estimatedHours} hrs)
                        </span>
                      </div>
                      {seg.warningMessage && (
                        <div className="text-[11px] text-[#9A3412] flex items-start gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{seg.warningMessage}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

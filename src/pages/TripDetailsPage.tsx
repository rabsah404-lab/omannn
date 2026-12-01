import React, { useMemo, useState } from 'react';
import {
  Printer,
  FileDown,
  Image as ImageIcon,
  Edit3,
  Trash2,
  ArrowLeft,
  AlertTriangle,
  Info,
  Loader2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACCOMMODATIONS,
  DEFAULT_EXCHANGE_RATES,
} from '../data/omanData';
import { CurrencyCode } from '../types/travel';
import {
  calculateBudgetSummary,
  convertFromOmr,
  estimateRoadTransition,
} from '../utils/tripCalculations';
import {
  downloadTripImage,
  downloadTripPdf,
  triggerBrowserPrint,
} from '../utils/tripExport';
import { OmanLeafletMap, OmanMapMarker } from '../components/OmanLeafletMap';

interface TripDetailsPageProps {
  tripId: string;
}

export const TripDetailsPage: React.FC<TripDetailsPageProps> = ({ tripId }) => {
  const {
    trips,
    deleteTrip,
    navigate,
    currency,
    setCurrency,
    customExchangeRate,
    favorites,
    showToast,
  } = useApp();

  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingImg, setExportingImg] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const trip = trips.find((t) => t.id === tripId);

  const transitions = useMemo(() => {
    if (!trip) return [];
    return trip.days.map((d, idx) => {
      if (idx === 0) return estimateRoadTransition(trip.startingLocation, d.destinationId);
      return estimateRoadTransition(trip.days[idx - 1].destinationId, d.destinationId);
    });
  }, [trip]);

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#F9F7F2] py-20 px-6 text-center space-y-4">
        <h1 className="font-display text-3xl font-semibold text-[#0B2538]">
          Trip Not Found
        </h1>
        <p className="text-sm text-[#4E5D6C] max-w-md mx-auto">
          This saved trip could not be found in your current account. You can return to your saved trips or start a new itinerary.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer"
          >
            Go to My Saved Trip
          </button>
          <button
            type="button"
            onClick={() => navigate('/planner')}
            className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#F1ECE1] text-[#0B2538] border border-[#E2DBD0] text-xs font-semibold cursor-pointer"
          >
            Plan New Trip
          </button>
        </div>
      </div>
    );
  }

  const budgetSummary = calculateBudgetSummary(
    trip.budget,
    trip.targetBudgetOmr,
    trip.adults,
    trip.children,
    trip.days.length,
    currency,
    customExchangeRate
  );

  const totalKm = transitions.reduce((acc, t) => acc + t.distanceKm, 0);
  const totalHours = Number(
    transitions.reduce((acc, t) => acc + t.estimatedHours, 0).toFixed(1)
  );

  const mapMarkers: OmanMapMarker[] = trip.selectedDestinationIds
    .map((id, idx): OmanMapMarker | null => {
      const d = DESTINATIONS.find((x) => x.id === id);
      if (!d) return null;
      return {
        id: `trip-stop-${d.id}`,
        title: `${idx + 1}. ${d.name}`,
        subtitle: String(d.governorate),
        category: 'Destination',
        coordinates: d.coordinates,
      };
    })
    .filter((m): m is OmanMapMarker => m !== null);

  const routeCoordinates = mapMarkers.map((m) => m.coordinates);

  const formatLineAmount = (omrVal: number) => {
    const cleanOmr = Number(omrVal || 0);
    if (currency === 'OMR') return `${cleanOmr.toFixed(0)} OMR`;
    const converted = convertFromOmr(cleanOmr, currency, customExchangeRate);
    return `${cleanOmr.toFixed(0)} OMR (${budgetSummary.symbol}${converted.toFixed(0)})`;
  };

  const buildExportContext = () => {
    const savedPlaceNames = favorites.map((f) => {
      const d = DESTINATIONS.find((x) => x.id === f.itemId);
      return d?.name || f.itemId;
    });
    return {
      tripInput: {
        ...trip,
        savedPlaceNames,
      },
      currencyMeta: {
        currency,
        customExchangeRate,
        symbol: budgetSummary.symbol,
        totalOmr: budgetSummary.totalOmr,
        totalConverted: budgetSummary.totalConverted,
        costPerTravelerOmr: budgetSummary.costPerTravelerOmr,
        costPerTravelerConverted: budgetSummary.costPerTravelerConverted,
        dailyCostOmr: budgetSummary.dailyCostOmr,
        dailyCostConverted: budgetSummary.dailyCostConverted,
        rateSourceLabel: budgetSummary.rateSourceLabel,
        rateDisclosure: budgetSummary.rateDisclosure,
      },
    };
  };

  const handleDownloadPdf = () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { tripInput, currencyMeta } = buildExportContext();
      const filename = downloadTripPdf(tripInput, currencyMeta);
      showToast(`Saved PDF dossier (${filename})`, 'success');
    } catch {
      showToast('Could not generate PDF file. Please try again.', 'warning');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadImage = async () => {
    if (exportingImg) return;
    setExportingImg(true);
    try {
      const { tripInput, currencyMeta } = buildExportContext();
      const filename = await downloadTripImage(tripInput, currencyMeta);
      showToast(`Saved itinerary image (${filename})`, 'success');
    } catch {
      showToast('Could not generate itinerary image. Please try again.', 'warning');
    } finally {
      setExportingImg(false);
    }
  };

  const handlePrint = () => {
    triggerBrowserPrint(() => {
      showToast(
        'Browser print dialog was blocked in this preview — use Save as PDF to download your PDF directly.',
        'info'
      );
    });
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-6 sm:py-12 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-10">
        {/* Top Action Bar (Mobile-First Touch Targets) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 no-print">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-xs font-semibold text-[#4E5D6C] hover:text-[#0B2538] flex items-center gap-1.5 min-h-[40px] self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Saved Trip</span>
          </button>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={exportingPdf}
              onClick={handleDownloadPdf}
              className="px-3.5 sm:px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {exportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileDown className="w-4 h-4" />
              )}
              <span>Save as PDF</span>
            </button>

            <button
              type="button"
              disabled={exportingImg}
              onClick={handleDownloadImage}
              className="px-3.5 sm:px-4 py-2.5 min-h-[44px] rounded-xl bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {exportingImg ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ImageIcon className="w-4 h-4" />
              )}
              <span>Download Image</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#F1ECE1] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/planner/edit/${trip.id}`)}
              className="px-3.5 sm:px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Trip</span>
            </button>

            {confirmingDelete ? (
              <div className="col-span-2 sm:col-span-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    await deleteTrip(trip.id);
                    navigate('/dashboard');
                  }}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#9A3412] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="flex-1 sm:flex-initial px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="col-span-2 sm:col-span-1 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#9A3412] text-xs font-semibold hover:bg-[#FEE2E2] flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Trip</span>
              </button>
            )}
          </div>
        </div>

        {/* Dossier Header */}
        <div className="bg-white border border-[#E2DBD0] rounded-2xl p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6">
            <div className="space-y-2 min-w-0">
              <div className="text-xs text-[#0F766E] font-mono-tabular break-words">
                Status: {trip.status.toUpperCase()} · {trip.startDate} to {trip.endDate} ({trip.days.length} Days)
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0B2538] break-words">
                {trip.name}
              </h1>
              <p className="text-xs text-[#4E5D6C] break-words">
                {trip.adults} Adults, {trip.children} Children · Pace: {trip.pace} · Vehicle:{' '}
                {trip.transportPreference}
              </p>
            </div>

            <div className="lg:text-right font-mono-tabular space-y-1 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#E2DBD0]">
              <div className="text-xs text-[#4E5D6C]">Estimated Total Budget</div>
              <div className="text-2xl font-bold text-[#0B2538]">
                {budgetSummary.totalOmr.toFixed(2)} OMR
              </div>
              {currency !== 'OMR' && (
                <div className="text-sm font-semibold text-[#0F766E]">
                  ≈ {budgetSummary.symbol} {budgetSummary.totalConverted.toFixed(2)} {currency}
                </div>
              )}
              <div className="text-xs text-[#4E5D6C]">
                {budgetSummary.costPerTravelerOmr.toFixed(2)} OMR
                {currency !== 'OMR'
                  ? ` (${budgetSummary.symbol}${budgetSummary.costPerTravelerConverted.toFixed(2)})`
                  : ''}{' '}
                / traveler · ~{totalKm} km overland
              </div>
            </div>
          </div>

          {/* Map & Budget Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-7 no-print">
              <OmanLeafletMap
                markers={mapMarkers}
                routeCoordinates={routeCoordinates}
                className="w-full h-[240px] sm:h-[340px]"
              />
            </div>

            <div className="lg:col-span-5 bg-[#F9F7F2] border border-[#E2DBD0] rounded-xl p-4 sm:p-5 space-y-3 text-xs font-mono-tabular">
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="font-sans font-semibold text-sm text-[#0B2538]">
                  Budget Breakdown ({currency})
                </span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  aria-label="Select display currency for trip breakdown"
                  className="bg-white border border-[#DED6C6] rounded-md px-2 py-1 text-xs font-mono-tabular font-semibold text-[#0B2538] cursor-pointer no-print"
                >
                  {Object.keys(DEFAULT_EXCHANGE_RATES).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Accommodation</span>
                <span>{formatLineAmount(trip.budget.accommodation)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Transportation & Fuel</span>
                <span>{formatLineAmount(trip.budget.transportation)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Food & Dining</span>
                <span>{formatLineAmount(trip.budget.food)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Activities & Guides</span>
                <span>{formatLineAmount(trip.budget.activities)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Tickets & Permits</span>
                <span>{formatLineAmount(trip.budget.tickets)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2DBD0]">
                <span>Shopping & Souqs</span>
                <span>{formatLineAmount(trip.budget.shopping)}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Miscellaneous</span>
                <span>{formatLineAmount(trip.budget.miscellaneous)}</span>
              </div>
              <div className="pt-2 border-t border-[#0B2538]/20 flex justify-between font-bold text-[#0B2538]">
                <span>Estimated Overland Driving</span>
                <span>~{totalKm} km (~{totalHours} hrs)</span>
              </div>
              <div className="pt-2 border-t border-[#E2DBD0] font-sans text-[11px] text-[#4E5D6C] flex items-start gap-1.5 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B2538]">{budgetSummary.rateSourceLabel}:</strong>{' '}
                  {budgetSummary.rateDisclosure}
                </span>
              </div>
            </div>
          </div>

          {/* Day-by-Day Schedule */}
          <div className="space-y-4 pt-4">
            <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
              Day-by-Day Expedition Schedule
            </h2>
            {trip.days.map((d, idx) => {
              const dest = DESTINATIONS.find((x) => x.id === d.destinationId);
              const stay = ACCOMMODATIONS.find((x) => x.id === d.accommodationId);
              const trans = transitions[idx];
              return (
                <div
                  key={d.id}
                  className="p-5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-2.5 print-break-inside-avoid"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-display text-xl font-semibold text-[#0B2538]">
                      Day {d.dayNumber} · {d.date} — {dest?.name || d.destinationId}
                    </div>
                    <span className="text-xs font-mono-tabular text-[#0F766E]">
                      {trans?.routeNote}
                    </span>
                  </div>
                  {trans?.warningMessage && (
                    <div className="text-xs text-[#9A3412] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{trans.warningMessage}</span>
                    </div>
                  )}
                  {stay && (
                    <div className="text-xs font-medium text-[#0B2538]">
                      Overnight Accommodation: {stay.name} ({stay.locationLabel})
                    </div>
                  )}
                  {d.notes && <p className="text-xs text-[#4E5D6C]">{d.notes}</p>}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                    {d.items.map((it) => (
                      <div
                        key={it.id}
                        className="p-3 rounded-lg bg-white border border-[#E2DBD0] text-xs"
                      >
                        <div className="font-mono-tabular text-[#0F766E]">
                          {it.timeSlot} · {it.durationHours} hrs · {it.category}
                        </div>
                        <div className="font-semibold text-[#0B2538] mt-0.5">
                          {it.title}
                        </div>
                        {it.notes && (
                          <div className="text-[#4E5D6C] mt-0.5">{it.notes}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {trip.generalNotes && (
            <div className="p-4 rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] text-xs text-[#18222B]">
              <strong>Expedition Notes: </strong> {trip.generalNotes}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

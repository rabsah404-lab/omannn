import {
  CurrencyCode,
  Destination,
  TripBudgetBreakdown,
  TripItineraryDay,
} from '../types/travel';
import { DEFAULT_EXCHANGE_RATES, DESTINATIONS, ACTIVITIES } from '../data/omanData';

/**
 * Calculates great-circle distance in kilometers between two [lat, lon] pairs using the Haversine formula.
 */
export function calculateHaversineKm(coord1: [number, number], coord2: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(coord2[0] - coord1[0]);
  const dLon = toRad(coord2[1] - coord1[1]);
  const lat1 = toRad(coord1[0]);
  const lat2 = toRad(coord2[0]);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Estimates realistic Omani highway driving distance and duration between two destinations.
 * Applies terrain winding factors (mountain grades on Jebel Akhdar, UAE enclave transit to Musandam, desert tracks).
 */
export function estimateRoadTransition(
  fromDestId: string,
  toDestId: string
): {
  distanceKm: number;
  estimatedHours: number;
  routeNote: string;
  isUnrealisticSingleDay: boolean;
  warningMessage: string | null;
} {
  if (fromDestId === toDestId) {
    return {
      distanceKm: 0,
      estimatedHours: 0,
      routeNote: 'Same destination base — local exploration only.',
      isUnrealisticSingleDay: false,
      warningMessage: null,
    };
  }

  const from = DESTINATIONS.find((d) => d.id === fromDestId);
  const to = DESTINATIONS.find((d) => d.id === toDestId);
  if (!from || !to) {
    return {
      distanceKm: 0,
      estimatedHours: 0,
      routeNote: 'Route data unavailable.',
      isUnrealisticSingleDay: false,
      warningMessage: null,
    };
  }

  const straightKm = calculateHaversineKm(from.coordinates, to.coordinates);
  // Road winding multiplier (~1.28x for Omani highway geography)
  const roadKm = Math.round(straightKm * 1.28);
  const estimatedHours = Number((roadKm / 78).toFixed(1));

  const involvesSalalah = from.id === 'salalah' || to.id === 'salalah';
  const involvesMusandam = from.id === 'musandam' || to.id === 'musandam';
  const involves4x4 =
    from.id === 'jebel-akhdar' ||
    to.id === 'jebel-akhdar' ||
    from.id === 'wahiba-sands' ||
    to.id === 'wahiba-sands';

  let routeNote = `Approx. ${roadKm} km via paved Omani highway (~${estimatedHours} hrs driving). Fallback geodetic estimate.`;
  let isUnrealisticSingleDay = false;
  let warningMessage: string | null = null;

  if (involvesSalalah && roadKm > 600) {
    isUnrealisticSingleDay = true;
    routeNote = `Approx. ${roadKm} km across the central desert highway (~${estimatedHours} hrs overland) or 1 hr 40 min domestic flight via Muscat.`;
    warningMessage = `Long-distance transition (${from.name} → ${to.name}, ~${roadKm} km). Consider booking a domestic Oman Air / SalamAir flight or splitting the drive over 2 days.`;
  } else if (involvesMusandam && roadKm > 250) {
    isUnrealisticSingleDay = estimatedHours > 5.5;
    routeNote = `Approx. ${roadKm} km overland (crosses UAE international border checkpoints) or 1 hr domestic flight from Muscat to Khasab.`;
    warningMessage = `Musandam is an exclave separated by the UAE. Overland transit between ${from.name} and ${to.name} requires border clearance and UAE vehicle insurance, or a flight from Muscat.`;
  } else if (estimatedHours > 4.5) {
    isUnrealisticSingleDay = true;
    warningMessage = `Heavy single-day driving (${roadKm} km / ~${estimatedHours} hrs between ${from.name} and ${to.name}). Consider reordering stops to reduce backtracking.`;
  } else if (involves4x4) {
    routeNote += ' Note: 4WD vehicle mandatory for Jebel Akhdar checkpoint and Wahiba Sands dunes.';
  }

  return {
    distanceKm: roadKm,
    estimatedHours,
    routeNote,
    isUnrealisticSingleDay,
    warningMessage,
  };
}

/**
 * Generates an initial day-by-day itinerary distributing selected destinations across the chosen date range.
 */
export function generateBalancedItineraryDays(
  startDate: string,
  endDate: string,
  selectedDestinationIds: string[],
  pace: 'Relaxed' | 'Balanced' | 'Active'
): TripItineraryDay[] {
  const destIds =
    selectedDestinationIds.length > 0 ? selectedDestinationIds : ['muscat', 'wadi-shab', 'nizwa'];

  const parsedStart = startDate ? new Date(`${startDate}T00:00:00`) : new Date();
  const safeStart = Number.isNaN(parsedStart.getTime()) ? new Date() : parsedStart;
  const parsedEnd = endDate ? new Date(`${endDate}T00:00:00`) : new Date(safeStart);
  const safeEnd = Number.isNaN(parsedEnd.getTime()) ? new Date(safeStart) : parsedEnd;

  const diffDays = Math.max(
    1,
    Math.min(21, Math.round((safeEnd.getTime() - safeStart.getTime()) / (1000 * 60 * 60 * 24)) + 1)
  );

  const maxActivitiesPerDay = pace === 'Relaxed' ? 1 : pace === 'Balanced' ? 2 : 3;
  const days: TripItineraryDay[] = [];
  const batchStamp = Date.now();

  for (let i = 0; i < diffDays; i++) {
    const dayDate = new Date(safeStart);
    dayDate.setDate(safeStart.getDate() + i);
    const dateStr = dayDate.toISOString().split('T')[0];

    // Map day index proportionally across selected destinations
    const destIndex = Math.min(
      destIds.length - 1,
      Math.floor((i / diffDays) * destIds.length)
    );
    const destId = destIds[destIndex];
    const dest = DESTINATIONS.find((d) => d.id === destId) || DESTINATIONS[0];
    const matchingActivities = ACTIVITIES.filter((a) => a.destinationId === dest.id);

    const items = matchingActivities.slice(0, maxActivitiesPerDay).map((act, idx) => ({
      id: `item-${i + 1}-${idx + 1}-${batchStamp}`,
      title: act.title,
      category: act.category,
      durationHours: act.durationHours,
      timeSlot: (idx === 0 ? 'Morning' : idx === 1 ? 'Afternoon' : 'Evening') as
        | 'Morning'
        | 'Afternoon'
        | 'Evening',
      notes: act.priceVerificationNote,
      activityId: act.id,
    }));

    if (items.length === 0) {
      items.push({
        id: `item-${i + 1}-1-${batchStamp}`,
        title: `Explore ${dest.name} Historic & Natural Highlights`,
        category: 'Cultural tours',
        durationHours: 3,
        timeSlot: 'Morning',
        notes: dest.practicalAdvice.dressCode,
        activityId: 'custom-explore',
      });
    }

    days.push({
      id: `day-${i + 1}-${batchStamp}`,
      dayNumber: i + 1,
      date: dateStr,
      destinationId: dest.id,
      notes:
        i === 0
          ? `Arrival & orientation in ${dest.name}.`
          : `Exploring ${dest.name} (${dest.governorate}).`,
      items,
    });
  }

  return days;
}

/**
 * Resolves the active exchange rate and rate source metadata for a currency.
 */
export function resolveCurrencyRateInfo(
  currency: CurrencyCode = 'OMR',
  customRateFromOmr?: number
) {
  const rateInfo = DEFAULT_EXCHANGE_RATES[currency] || DEFAULT_EXCHANGE_RATES.OMR;
  const hasValidCustom =
    currency !== 'OMR' &&
    typeof customRateFromOmr === 'number' &&
    Number.isFinite(customRateFromOmr) &&
    customRateFromOmr > 0;
  const activeRate = hasValidCustom ? customRateFromOmr! : rateInfo.rateFromOmr;

  return {
    currency,
    symbol: rateInfo.symbol,
    name: rateInfo.name,
    exchangeRateUsed: activeRate,
    isCustomRate: hasValidCustom,
    rateSourceLabel: hasValidCustom ? 'User Custom Rate Override' : rateInfo.source,
    rateDisclosure: hasValidCustom
      ? `Using manually entered rate: 1 OMR = ${activeRate} ${currency} (overrides reference rate of ${rateInfo.rateFromOmr} ${currency}).`
      : `1 OMR = ${activeRate} ${currency} · ${rateInfo.source}: ${rateInfo.note}`,
  };
}

/**
 * Converts an OMR value to the target currency using either custom or reference rate.
 */
export function convertFromOmr(
  amountOmr: number,
  currency: CurrencyCode = 'OMR',
  customRateFromOmr?: number
): number {
  const { exchangeRateUsed } = resolveCurrencyRateInfo(currency, customRateFromOmr);
  const numeric = Number(amountOmr || 0);
  if (!Number.isFinite(numeric)) return 0;
  return Number((numeric * exchangeRateUsed).toFixed(2));
}

/**
 * Calculates comprehensive trip budget metrics in OMR and optional converted currency.
 */
export function calculateBudgetSummary(
  budget: TripBudgetBreakdown,
  targetBudgetOmr: number,
  adults: number,
  children: number,
  daysCount: number,
  currency: CurrencyCode = 'OMR',
  customRateFromOmr?: number
) {
  const totalOmr =
    Math.max(0, Number(budget.accommodation || 0)) +
    Math.max(0, Number(budget.transportation || 0)) +
    Math.max(0, Number(budget.food || 0)) +
    Math.max(0, Number(budget.activities || 0)) +
    Math.max(0, Number(budget.tickets || 0)) +
    Math.max(0, Number(budget.shopping || 0)) +
    Math.max(0, Number(budget.miscellaneous || 0));

  const totalTravelers = Math.max(1, Number(adults || 1) + Number(children || 0));
  const safeDays = Math.max(1, daysCount);

  const costPerTravelerOmr = totalOmr / totalTravelers;
  const dailyCostOmr = totalOmr / safeDays;
  const remainingBudgetOmr = Number(targetBudgetOmr || 0) - totalOmr;

  const rateMeta = resolveCurrencyRateInfo(currency, customRateFromOmr);
  const convert = (valOmr: number) =>
    Number((valOmr * rateMeta.exchangeRateUsed).toFixed(2));

  return {
    currency,
    symbol: rateMeta.symbol,
    exchangeRateUsed: rateMeta.exchangeRateUsed,
    isCustomRate: rateMeta.isCustomRate,
    rateSourceLabel: rateMeta.rateSourceLabel,
    rateDisclosure: rateMeta.rateDisclosure,
    totalOmr: Number(totalOmr.toFixed(2)),
    totalConverted: convert(totalOmr),
    costPerTravelerOmr: Number(costPerTravelerOmr.toFixed(2)),
    costPerTravelerConverted: convert(costPerTravelerOmr),
    dailyCostOmr: Number(dailyCostOmr.toFixed(2)),
    dailyCostConverted: convert(dailyCostOmr),
    remainingBudgetOmr: Number(remainingBudgetOmr.toFixed(2)),
    remainingBudgetConverted: convert(remainingBudgetOmr),
    isOverBudget: remainingBudgetOmr < 0,
  };
}

/**
 * Estimates initial default budget breakdown in OMR based on trip parameters.
 */
export function estimateDefaultBudgetOmr(
  daysCount: number,
  adults: number,
  children: number,
  budgetTier: 'Essential' | 'Mid-Range' | 'Luxury',
  transportPreference: string
): TripBudgetBreakdown {
  const nights = Math.max(1, daysCount);
  const travelers = Math.max(1, adults + children * 0.6);

  const nightlyStayRate = budgetTier === 'Essential' ? 35 : budgetTier === 'Mid-Range' ? 75 : 165;
  const dailyTransportRate =
    transportPreference === 'Private Chauffeur & Guide'
      ? 85
      : transportPreference === '4x4 Rental SUV'
      ? 38
      : 20;
  const dailyFoodPerPerson = budgetTier === 'Essential' ? 8 : budgetTier === 'Mid-Range' ? 16 : 34;

  return {
    accommodation: Math.round(nights * nightlyStayRate),
    transportation: Math.round(nights * dailyTransportRate),
    food: Math.round(nights * travelers * dailyFoodPerPerson),
    activities: Math.round(nights * travelers * 12),
    tickets: Math.round(nights * travelers * 5),
    shopping: Math.round(35 * travelers),
    miscellaneous: Math.round(25 * nights * 0.4),
  };
}


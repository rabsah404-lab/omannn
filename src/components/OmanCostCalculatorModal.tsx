import React, { useState, useEffect } from 'react';
import {
  X,
  Calculator,
  Users,
  Calendar,
  Compass,
  Sparkles,
  Coins,
  RotateCcw,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CurrencyCode, AccommodationCategory, UserTrip } from '../types/travel';
import { DEFAULT_EXCHANGE_RATES } from '../data/omanData';
import {
  calculateBudgetSummary,
  convertFromOmr,
  generateBalancedItineraryDays,
  resolveCurrencyRateInfo,
} from '../utils/tripCalculations';

type TravelTier = 'autonomous' | 'balanced' | 'luxury';

interface TierConfig {
  id: TravelTier;
  title: string;
  tagline: string;
  dailyVehiclePerGroupOMR: number;
  dailyStayPerPersonOMR: number;
  dailyDiningPerPersonOMR: number;
  dailyActivitiesPerPersonOMR: number;
  accommodationCategory: AccommodationCategory;
  description: string;
}

const TIERS: Record<TravelTier, TierConfig> = {
  autonomous: {
    id: 'autonomous',
    title: 'Autonomous 4WD & Wild Glamping',
    tagline: 'Self-drive adventure, wild desert camping, falaj trails & traditional guesthouses.',
    dailyVehiclePerGroupOMR: 26,
    dailyStayPerPersonOMR: 18,
    dailyDiningPerPersonOMR: 8,
    dailyActivitiesPerPersonOMR: 6,
    accommodationCategory: 'Desert camps',
    description:
      'Ideal for active adventurers who embrace rooftop tents, dramatic wadi wild camping under starry skies, and local village coffee stops.',
  },
  balanced: {
    id: 'balanced',
    title: 'Balanced Roadtrip & Heritage Stays',
    tagline: 'Comfortable 4WD SUV, authentic mountain boutique lodges & bedouin canvas chalets.',
    dailyVehiclePerGroupOMR: 35,
    dailyStayPerPersonOMR: 42,
    dailyDiningPerPersonOMR: 16,
    dailyActivitiesPerPersonOMR: 14,
    accommodationCategory: 'Hotels',
    description:
      'The sweet spot: comfortable air-conditioned 4WD, heritage boutique inns in Nizwa & Misfat, and a private desert camp with dinner included.',
  },
  luxury: {
    id: 'luxury',
    title: 'Ultra-Luxe Oases & Guided Splendor',
    tagline: 'Five-star cliffside resorts, private Bedouin guides, yacht sails & private majlis dining.',
    dailyVehiclePerGroupOMR: 65,
    dailyStayPerPersonOMR: 135,
    dailyDiningPerPersonOMR: 45,
    dailyActivitiesPerPersonOMR: 35,
    accommodationCategory: 'Resorts',
    description:
      'The pinnacle of Arabian indulgence: Anantara Jebel Akhdar canyon-view suites, The Chedi Muscat beachfront, and private chauffeured dune crossings.',
  },
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const OmanCostCalculatorModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const {
    navigate,
    showToast,
    saveTrip,
    user,
    selectedRegionIds,
    travelInterests,
    currency,
    setCurrency,
    customExchangeRate,
    setCustomExchangeRate,
  } = useApp();

  const [durationDays, setDurationDays] = useState(7);
  const [travelerCount, setTravelerCount] = useState(2);
  const [tier, setTier] = useState<TravelTier>('balanced');
  const [manualRateInput, setManualRateInput] = useState<string>(
    customExchangeRate ? String(customExchangeRate) : ''
  );
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    setManualRateInput(customExchangeRate ? String(customExchangeRate) : '');
  }, [customExchangeRate, currency, isOpen]);

  if (!isOpen) return null;

  const currentTier = TIERS[tier];

  // Base calculations in OMR
  const totalVehicleOMR = currentTier.dailyVehiclePerGroupOMR * durationDays;
  const totalStayOMR = currentTier.dailyStayPerPersonOMR * durationDays * travelerCount;
  const totalDiningOMR = currentTier.dailyDiningPerPersonOMR * durationDays * travelerCount;
  const totalActivitiesOMR = currentTier.dailyActivitiesPerPersonOMR * durationDays * travelerCount;

  const budgetBreakdown = {
    accommodation: totalStayOMR,
    transportation: totalVehicleOMR,
    food: totalDiningOMR,
    activities: totalActivitiesOMR,
    tickets: 0,
    shopping: 0,
    miscellaneous: 0,
  };

  const budgetSummary = calculateBudgetSummary(
    budgetBreakdown,
    totalVehicleOMR + totalStayOMR + totalDiningOMR + totalActivitiesOMR,
    travelerCount,
    0,
    durationDays,
    currency,
    customExchangeRate
  );

  const grandTotalOMR = budgetSummary.totalOmr;
  const rateMeta = resolveCurrencyRateInfo(currency, customExchangeRate);

  const hasInvalidManualInput =
    currency !== 'OMR' &&
    manualRateInput.trim() !== '' &&
    (Number.isNaN(parseFloat(manualRateInput)) || parseFloat(manualRateInput) <= 0);

  const formatAmount = (omrAmount: number): string => {
    const converted = convertFromOmr(omrAmount, currency, customExchangeRate);
    if (currency === 'OMR') {
      return `${Math.round(converted).toLocaleString()} OMR`;
    }
    return `${rateMeta.symbol} ${converted.toLocaleString(undefined, {
      minimumFractionDigits: converted >= 100 ? 0 : 2,
      maximumFractionDigits: converted >= 100 ? 0 : 2,
    })} ${currency}`;
  };

  const handleApplyToPlanner = async () => {
    if (isApplying) return;
    setIsApplying(true);
    try {
      const startObj = new Date();
      startObj.setDate(startObj.getDate() + 14);
      const startDate = startObj.toISOString().split('T')[0];

      const endObj = new Date(startObj);
      endObj.setDate(startObj.getDate() + Math.max(0, durationDays - 1));
      const endDate = endObj.toISOString().split('T')[0];

      const routeStops =
        selectedRegionIds.length > 0
          ? selectedRegionIds
          : ['muscat', 'wadi-shab', 'wahiba-sands', 'nizwa'];

      const days = generateBalancedItineraryDays(
        startDate,
        endDate,
        routeStops,
        tier === 'autonomous' ? 'Active' : 'Balanced'
      );

      const newTrip: UserTrip = {
        id: `trip_budget_${Date.now()}`,
        userId: user?.id || 'guest',
        name: `${durationDays}-Day ${currentTier.title}`,
        status: 'upcoming',
        startDate,
        endDate,
        adults: Math.max(1, travelerCount),
        children: 0,
        startingLocation: routeStops[0] || 'muscat',
        interests: travelInterests.length > 0 ? travelInterests : ['Adventure', 'History'],
        pace: tier === 'autonomous' ? 'Active' : 'Balanced',
        budgetTier: tier === 'luxury' ? 'Luxury' : tier === 'autonomous' ? 'Essential' : 'Mid-Range',
        targetBudgetOmr: grandTotalOMR,
        transportPreference: '4x4 Rental SUV',
        accommodationPreference: currentTier.accommodationCategory,
        selectedDestinationIds: routeStops,
        days,
        budget: budgetBreakdown,
        generalNotes: `Budget estimate: ${grandTotalOMR.toFixed(2)} OMR${
          currency !== 'OMR'
            ? ` (~${budgetSummary.symbol} ${budgetSummary.totalConverted.toFixed(2)} ${currency} at 1 OMR = ${rateMeta.exchangeRateUsed} ${currency})`
            : ''
        } for ${travelerCount} ${travelerCount === 1 ? 'traveler' : 'travelers'}.`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const saved = await saveTrip(newTrip);
      showToast(`Loaded ${durationDays}-day estimate into Trip Planner`, 'success');
      onClose();
      navigate(`/planner/edit/${saved.id}`);
    } finally {
      setIsApplying(false);
    }
  };

  const vehiclePct = Math.round((totalVehicleOMR / grandTotalOMR) * 100);
  const stayPct = Math.round((totalStayOMR / grandTotalOMR) * 100);
  const diningPct = Math.round((totalDiningOMR / grandTotalOMR) * 100);
  const activitiesPct = Math.max(0, 100 - (vehiclePct + stayPct + diningPct));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calculator-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#E3DAC9] flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 sm:px-6 py-4 border-b border-[#E3DAC9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#C5A059]/15 text-[#8C6D23]">
              <Calculator className="w-5 h-5" />
            </span>
            <div>
              <h2 id="calculator-modal-title" className="text-base sm:text-lg font-serif font-bold text-[#0B2538]">
                Oman Expedition Budget & Currency Estimator
              </h2>
              <p className="text-xs text-[#5C6F84]">
                Transparent daily breakdowns in OMR with live global currency conversion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 md:p-8 space-y-6 flex-1">
          {/* Currency Switcher + Optional Custom Rate + Source Disclosure */}
          <div className="p-4 rounded-2xl bg-[#F9F7F2] border border-[#E3DAC9] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B2538] flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[#C5A059]" /> Display Currency
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {(Object.keys(DEFAULT_EXCHANGE_RATES) as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      setManualRateInput('');
                    }}
                    className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      currency === code
                        ? 'bg-[#0B2538] text-white shadow'
                        : 'text-[#5C6F84] hover:bg-white'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            {currency !== 'OMR' && (
              <div className="pt-2 border-t border-[#E3DAC9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <label className="text-[#4E5D6C] font-medium flex items-center gap-2">
                  <span>Custom rate (1 OMR =):</span>
                  <input
                    type="number"
                    min="0.0001"
                    step="0.01"
                    value={manualRateInput}
                    onChange={(e) => {
                      setManualRateInput(e.target.value);
                      const v = parseFloat(e.target.value);
                      setCustomExchangeRate(!Number.isNaN(v) && v > 0 ? v : undefined);
                    }}
                    placeholder={`Ref: ${DEFAULT_EXCHANGE_RATES[currency].rateFromOmr}`}
                    aria-label={`Optional custom rate from OMR to ${currency}`}
                    className={`w-28 px-2.5 py-1.5 rounded-lg bg-white border font-mono-tabular text-[#0B2538] ${
                      hasInvalidManualInput ? 'border-[#9A3412]' : 'border-[#DED6C6]'
                    }`}
                  />
                  <span className="font-mono-tabular text-[#0B2538] font-semibold">{currency}</span>
                </label>

                {budgetSummary.isCustomRate && (
                  <button
                    type="button"
                    onClick={() => {
                      setManualRateInput('');
                      setCustomExchangeRate(undefined);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset to Reference ({DEFAULT_EXCHANGE_RATES[currency].rateFromOmr})</span>
                  </button>
                )}
              </div>
            )}

            {hasInvalidManualInput && (
              <p className="text-[11px] text-[#9A3412] font-medium">
                Enter a positive rate greater than 0 to override the reference rate.
              </p>
            )}

            <div className="flex items-start gap-2 text-[11px] text-[#4E5D6C] leading-relaxed">
              <Info className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#0B2538]">
                  Rate Source ({rateMeta.rateSourceLabel}):
                </span>{' '}
                {rateMeta.rateDisclosure}
              </div>
            </div>
          </div>

          {/* Sliders Grid: Days and Travelers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Days Slider */}
            <div className="p-4 rounded-2xl bg-white border border-[#E3DAC9] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B2538] flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C5A059]" /> Expedition Duration
                </span>
                <span className="text-sm font-bold text-[#8C6D23] font-mono">
                  {durationDays} Days
                </span>
              </div>
              <input
                type="range"
                min="3"
                max="21"
                value={durationDays}
                onChange={(e) => setDurationDays(parseInt(e.target.value, 10))}
                className="w-full accent-[#C5A059] h-2 bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Expedition duration in days"
              />
              <div className="flex justify-between text-[10px] text-[#64748B]">
                <span>3 Days (Quick Oasis)</span>
                <span>7 Days (Classic Loop)</span>
                <span>21 Days (Grand Sultanate)</span>
              </div>
            </div>

            {/* Travelers Slider */}
            <div className="p-4 rounded-2xl bg-white border border-[#E3DAC9] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B2538] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#C5A059]" /> Group Size
                </span>
                <span className="text-sm font-bold text-[#8C6D23] font-mono">
                  {travelerCount} {travelerCount === 1 ? 'Traveler' : 'Travelers'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                value={travelerCount}
                onChange={(e) => setTravelerCount(parseInt(e.target.value, 10))}
                className="w-full accent-[#C5A059] h-2 bg-slate-100 rounded-lg cursor-pointer"
                aria-label="Group size in travelers"
              />
              <div className="flex justify-between text-[10px] text-[#64748B]">
                <span>Solo (1)</span>
                <span>Couple (2)</span>
                <span>Family/Group (4-8)</span>
              </div>
            </div>
          </div>

          {/* Travel Style Tier Selector */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2538] mb-2 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C5A059]" /> Select Travel Style
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(Object.keys(TIERS) as TravelTier[]).map((tKey) => {
                const t = TIERS[tKey];
                const isSelected = tier === tKey;

                return (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => setTier(tKey)}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-[#C5A059] bg-[#C5A059]/10 shadow-md ring-2 ring-[#C5A059]/30'
                        : 'border-[#E3DAC9] bg-white hover:border-[#C5A059]/60 hover:bg-[#F9F7F2]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#0B2538]">{t.title}</span>
                      </div>
                      <p className="text-[11px] text-[#5C6F84] line-clamp-2 mt-1 leading-snug">
                        {t.tagline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#EAE6DF] text-[11px] font-semibold text-[#8C6D23]">
                      ~{formatAmount(t.dailyStayPerPersonOMR + t.dailyDiningPerPersonOMR + t.dailyActivitiesPerPersonOMR)} / person / day
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grand Total Hero Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0B2538] to-[#122A3C] text-white shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#E5C378] uppercase tracking-wider">
                  Estimated Total ({durationDays} Days · {travelerCount} {travelerCount === 1 ? 'Traveler' : 'Travelers'})
                </span>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-white mt-1">
                  {formatAmount(grandTotalOMR)}
                </div>
                {currency !== 'OMR' && (
                  <div className="text-xs text-white/75 font-mono mt-0.5">
                    Base estimate: {grandTotalOMR.toLocaleString()} OMR (1 OMR = {rateMeta.exchangeRateUsed} {currency})
                  </div>
                )}
              </div>

              <div className="flex gap-5 sm:text-right">
                <div>
                  <span className="text-[10px] uppercase text-white/60 block">Per Person</span>
                  <span className="text-sm font-bold text-[#E5C378] font-mono">
                    {formatAmount(budgetSummary.costPerTravelerOmr)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-white/60 block">Daily Total</span>
                  <span className="text-sm font-bold text-[#E5C378] font-mono">
                    {formatAmount(budgetSummary.dailyCostOmr)}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Proportional Budget Bar */}
            <div className="pt-2">
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${vehiclePct}%` }}
                  title={`4WD & Fuel: ${vehiclePct}%`}
                />
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${stayPct}%` }}
                  title={`Lodging: ${stayPct}%`}
                />
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${diningPct}%` }}
                  title={`Dining: ${diningPct}%`}
                />
                <div
                  className="h-full bg-purple-500 transition-all duration-300"
                  style={{ width: `${activitiesPct}%` }}
                  title={`Activities: ${activitiesPct}%`}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-[11px] text-white/85">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <span>4WD & Fuel ({formatAmount(totalVehicleOMR)})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                  <span>Stays ({formatAmount(totalStayOMR)})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Dining ({formatAmount(totalDiningOMR)})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shrink-0" />
                  <span>Activities ({formatAmount(totalActivitiesOMR)})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              disabled={isApplying}
              onClick={handleApplyToPlanner}
              className="w-full sm:flex-1 py-3.5 min-h-[46px] px-5 rounded-xl bg-[#C5A059] hover:bg-[#B38F46] disabled:opacity-60 text-[#0B2538] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{isApplying ? 'Opening in Trip Planner...' : 'Open & Customize in Trip Planner'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-3.5 min-h-[46px] px-5 rounded-xl border border-[#C7BFA8] hover:bg-slate-50 text-[#0B2538] text-xs font-semibold transition-colors cursor-pointer"
            >
              Done Exploring
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


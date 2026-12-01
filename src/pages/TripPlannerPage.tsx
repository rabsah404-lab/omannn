import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Copy,
  RotateCcw,
  Save,
  Printer,
  FileDown,
  Image as ImageIcon,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DESTINATIONS,
  ACTIVITIES,
  ACCOMMODATIONS,
  DEFAULT_EXCHANGE_RATES,
} from '../data/omanData';
import {
  AccommodationCategory,
  CurrencyCode,
  TripBudgetBreakdown,
  TripItineraryDay,
  TripStopItem,
  UserTrip,
} from '../types/travel';
import {
  calculateBudgetSummary,
  convertFromOmr,
  estimateDefaultBudgetOmr,
  estimateRoadTransition,
  generateBalancedItineraryDays,
} from '../utils/tripCalculations';
import {
  downloadTripImage,
  downloadTripPdf,
  triggerBrowserPrint,
} from '../utils/tripExport';

interface TripPlannerPageProps {
  editTripId?: string;
}

const INTEREST_OPTIONS = [
  'Nature',
  'Culture',
  'Beaches',
  'Adventure',
  'History',
  'Photography',
  'Food',
  'Luxury',
  'Family activities',
];

function computeDurationDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 5;
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 1;
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1);
}

export const TripPlannerPage: React.FC<TripPlannerPageProps> = ({ editTripId }) => {
  const {
    trips,
    saveTrip,
    navigate,
    currency,
    setCurrency,
    customExchangeRate,
    setCustomExchangeRate,
    favorites,
    user,
    selectedRegionIds,
    travelInterests,
    showToast,
  } = useApp();

  const existingTrip = useMemo(() => {
    if (!editTripId) return null;
    return trips.find((t) => t.id === editTripId) || null;
  }, [editTripId, trips]);

  const defaultDates = useMemo(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() + 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 4);
    return {
      startStr: start.toISOString().split('T')[0],
      endStr: end.toISOString().split('T')[0],
    };
  }, []);

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isSaving, setIsSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingImg, setExportingImg] = useState(false);
  const [nameError, setNameError] = useState('');
  const tripNameInputRef = useRef<HTMLInputElement>(null);
  const hasUserEditedStep2Ref = useRef(false);
  const hasUserEditedInterestsRef = useRef(false);
  const previousEditTripIdRef = useRef<string | undefined>(editTripId);

  // Step 1 State (zero hardcoded demo defaults for new trips)
  const [tripName, setTripName] = useState(existingTrip?.name || '');
  const [startDate, setStartDate] = useState(
    existingTrip?.startDate || defaultDates.startStr
  );
  const [endDate, setEndDate] = useState(
    existingTrip?.endDate || defaultDates.endStr
  );
  const [adults, setAdults] = useState(existingTrip?.adults ?? 2);
  const [children, setChildren] = useState(existingTrip?.children ?? 0);
  const [startingLocation, setStartingLocation] = useState(
    existingTrip?.startingLocation || selectedRegionIds[0] || 'muscat'
  );
  const [interests, setInterests] = useState<string[]>(
    existingTrip?.interests || travelInterests
  );
  const [pace, setPace] = useState<'Relaxed' | 'Balanced' | 'Active'>(
    existingTrip?.pace || user?.preferredPace || 'Balanced'
  );
  const [budgetTier, setBudgetTier] = useState<'Essential' | 'Mid-Range' | 'Luxury'>(
    existingTrip?.budgetTier || 'Mid-Range'
  );
  const [hasManualBudgetEdit, setHasManualBudgetEdit] = useState<boolean>(
    Boolean(existingTrip)
  );
  const [targetBudgetOmr, setTargetBudgetOmr] = useState<number>(() => {
    if (existingTrip?.targetBudgetOmr !== undefined) return existingTrip.targetBudgetOmr;
    const est = estimateDefaultBudgetOmr(5, 2, 0, 'Mid-Range', '4x4 Rental SUV');
    return Object.values(est).reduce((s, v) => s + v, 0);
  });
  const [transportPreference, setTransportPreference] = useState<
    UserTrip['transportPreference']
  >(existingTrip?.transportPreference || '4x4 Rental SUV');
  const [accommodationPreference, setAccommodationPreference] =
    useState<AccommodationCategory>(
      existingTrip?.accommodationPreference || 'Resorts'
    );
  const [generalNotes, setGeneralNotes] = useState(
    existingTrip?.generalNotes || ''
  );

  // Step 2 State: Selected Destination IDs (starts from user's saved regions or empty)
  const [selectedDestIds, setSelectedDestIds] = useState<string[]>(
    existingTrip?.selectedDestinationIds || selectedRegionIds
  );
  const [destSearchQuery, setDestSearchQuery] = useState('');
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  // Step 3 State: Day-by-Day Itinerary & Backup Snapshot
  const [days, setDays] = useState<TripItineraryDay[]>(() => {
    if (existingTrip?.days && existingTrip.days.length > 0) {
      return existingTrip.days;
    }
    if (selectedRegionIds.length > 0) {
      return generateBalancedItineraryDays(
        defaultDates.startStr,
        defaultDates.endStr,
        selectedRegionIds,
        user?.preferredPace || 'Balanced'
      );
    }
    return [];
  });
  const [previousSavedDaysSnapshot, setPreviousSavedDaysSnapshot] = useState<
    TripItineraryDay[]
  >(() => JSON.parse(JSON.stringify(days)));
  const [newCustomActivityTitle, setNewCustomActivityTitle] = useState<
    Record<string, string>
  >({});

  // Step 4 State: Budget Breakdown
  const [budget, setBudget] = useState<TripBudgetBreakdown>(() =>
    existingTrip?.budget ||
    estimateDefaultBudgetOmr(5, 2, 0, 'Mid-Range', '4x4 Rental SUV')
  );
  const [manualRateInput, setManualRateInput] = useState<string>(
    customExchangeRate ? String(customExchangeRate) : ''
  );

  // Keep manualRateInput synchronized with global currency/customExchangeRate
  useEffect(() => {
    setManualRateInput(customExchangeRate ? String(customExchangeRate) : '');
  }, [currency, customExchangeRate]);

  // Hydrate when opening or switching between /planner and /planner/edit/:id
  useEffect(() => {
    if (existingTrip) {
      setTripName(existingTrip.name);
      setStartDate(existingTrip.startDate);
      setEndDate(existingTrip.endDate);
      setAdults(existingTrip.adults);
      setChildren(existingTrip.children);
      setStartingLocation(existingTrip.startingLocation);
      setInterests(existingTrip.interests);
      setPace(existingTrip.pace);
      setBudgetTier(existingTrip.budgetTier);
      setTargetBudgetOmr(existingTrip.targetBudgetOmr);
      setTransportPreference(existingTrip.transportPreference);
      setAccommodationPreference(existingTrip.accommodationPreference);
      setSelectedDestIds(existingTrip.selectedDestinationIds);
      setDays(existingTrip.days);
      setPreviousSavedDaysSnapshot(JSON.parse(JSON.stringify(existingTrip.days)));
      setBudget(existingTrip.budget);
      setGeneralNotes(existingTrip.generalNotes);
      setHasManualBudgetEdit(true);
      setNameError('');
    } else if (previousEditTripIdRef.current && !editTripId) {
      // User switched from editing an existing trip back to a brand-new /planner route
      const freshEst = estimateDefaultBudgetOmr(5, 2, 0, 'Mid-Range', '4x4 Rental SUV');
      const freshTotal = Object.values(freshEst).reduce((s, v) => s + v, 0);
      setStep(1);
      setTripName('');
      setStartDate(defaultDates.startStr);
      setEndDate(defaultDates.endStr);
      setAdults(2);
      setChildren(0);
      setStartingLocation(selectedRegionIds[0] || 'muscat');
      setInterests(travelInterests);
      setPace(user?.preferredPace || 'Balanced');
      setBudgetTier('Mid-Range');
      setTransportPreference('4x4 Rental SUV');
      setAccommodationPreference('Resorts');
      setSelectedDestIds(selectedRegionIds);
      setDays(
        selectedRegionIds.length > 0
          ? generateBalancedItineraryDays(
              defaultDates.startStr,
              defaultDates.endStr,
              selectedRegionIds,
              user?.preferredPace || 'Balanced'
            )
          : []
      );
      setBudget(freshEst);
      setTargetBudgetOmr(freshTotal);
      setGeneralNotes('');
      setHasManualBudgetEdit(false);
      hasUserEditedStep2Ref.current = false;
      hasUserEditedInterestsRef.current = false;
      setNameError('');
    }
    previousEditTripIdRef.current = editTripId;
  }, [existingTrip, editTripId, defaultDates, selectedRegionIds, travelInterests, user?.preferredPace]);

  // Sync newly hydrated saved regions/interests from Firestore on fresh /planner load
  useEffect(() => {
    if (editTripId || existingTrip) return;
    if (!hasUserEditedStep2Ref.current && selectedRegionIds.length > 0) {
      setSelectedDestIds(selectedRegionIds);
      setStartingLocation((prev) => prev || selectedRegionIds[0]);
      setDays((prev) =>
        prev.length === 0
          ? generateBalancedItineraryDays(
              startDate,
              endDate,
              selectedRegionIds,
              pace
            )
          : prev
      );
    }
  }, [editTripId, existingTrip, selectedRegionIds, startDate, endDate, pace]);

  useEffect(() => {
    if (editTripId || existingTrip) return;
    if (!hasUserEditedInterestsRef.current && travelInterests.length > 0) {
      setInterests(travelInterests);
    }
  }, [editTripId, existingTrip, travelInterests]);

  const tripDurationDays = useMemo(
    () => computeDurationDays(startDate, endDate),
    [startDate, endDate]
  );

  // Auto-keep estimated budget & cap aligned with Step 1 choices until manually customized
  useEffect(() => {
    if (hasManualBudgetEdit || existingTrip) return;
    const cappedDays = Math.min(31, tripDurationDays);
    const est = estimateDefaultBudgetOmr(
      cappedDays,
      adults,
      children,
      budgetTier,
      transportPreference
    );
    setBudget(est);
    const estTotal = Object.values(est).reduce((s, v) => s + v, 0);
    setTargetBudgetOmr(estTotal);
  }, [
    hasManualBudgetEdit,
    existingTrip,
    tripDurationDays,
    adults,
    children,
    budgetTier,
    transportPreference,
  ]);

  const toggleInterest = (interest: string) => {
    hasUserEditedInterestsRef.current = true;
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  // Step 2: Reorder, Add, Remove Destinations
  const moveDestination = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= selectedDestIds.length) return;
    hasUserEditedStep2Ref.current = true;
    const copy = [...selectedDestIds];
    const [removed] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, removed);
    setSelectedDestIds(copy);
  };

  const handleDragStart = (index: number) => {
    setDraggedIdx(index);
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIdx === null || draggedIdx === targetIndex) return;
    hasUserEditedStep2Ref.current = true;
    const copy = [...selectedDestIds];
    const [moved] = copy.splice(draggedIdx, 1);
    copy.splice(targetIndex, 0, moved);
    setSelectedDestIds(copy);
    setDraggedIdx(null);
  };

  const addDestination = (destId: string) => {
    if (selectedDestIds.includes(destId)) {
      showToast('Destination is already in your route sequence.', 'info');
      return;
    }
    if (selectedDestIds.length >= 20) {
      showToast('Maximum 20 destinations supported per trip.', 'warning');
      return;
    }
    hasUserEditedStep2Ref.current = true;
    setSelectedDestIds((prev) => [...prev, destId]);
  };

  const removeDestination = (destId: string) => {
    if (selectedDestIds.length <= 1) {
      showToast('Your trip must include at least one Omani destination.', 'warning');
      return;
    }
    hasUserEditedStep2Ref.current = true;
    setSelectedDestIds((prev) => prev.filter((id) => id !== destId));
  };

  // Auto-distribute destinations across trip dates
  const handleAutoDistributeItinerary = () => {
    if (selectedDestIds.length === 0) {
      showToast('Please select at least 1 Oman destination in Step 2 first.', 'warning');
      return false;
    }
    if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) {
      showToast('Please set a valid date range in Step 1 first.', 'warning');
      setStep(1);
      return false;
    }
    setPreviousSavedDaysSnapshot(JSON.parse(JSON.stringify(days)));
    const generated = generateBalancedItineraryDays(
      startDate,
      endDate,
      selectedDestIds,
      pace
    );
    setDays(generated);
    showToast('Distributed selected destinations across your trip dates.', 'success');
    return true;
  };

  const handleAddBlankDay = () => {
    if (days.length >= 31) {
      showToast('Maximum 31 itinerary days supported per trip.', 'warning');
      return;
    }
    const baseDestId = selectedDestIds[days.length % Math.max(1, selectedDestIds.length)] || 'muscat';
    const baseDest = DESTINATIONS.find((d) => d.id === baseDestId) || DESTINATIONS[0];
    const lastDateStr = days[days.length - 1]?.date || startDate || defaultDates.startStr;
    const nextDt = new Date(`${lastDateStr}T00:00:00`);
    if (days.length > 0 && !Number.isNaN(nextDt.getTime())) {
      nextDt.setDate(nextDt.getDate() + 1);
    }
    const nextDate = Number.isNaN(nextDt.getTime())
      ? defaultDates.startStr
      : nextDt.toISOString().split('T')[0];

    const newDay: TripItineraryDay = {
      id: `day-${Date.now()}-${days.length + 1}`,
      dayNumber: days.length + 1,
      date: nextDate,
      destinationId: baseDest.id,
      notes: `Exploring ${baseDest.name}.`,
      items: [],
    };
    setDays((prev) => [...prev, newDay]);
    showToast(`Added Day ${days.length + 1} (${baseDest.name})`, 'success');
  };

  // Step 3: Day & Activity Operations
  const handleAddActivityToDay = (
    dayId: string,
    activityTitle: string,
    category = 'Guided tours',
    durationHours = 2.5
  ) => {
    const cleaned = activityTitle.trim();
    if (!cleaned) {
      showToast('Enter an activity title first.', 'info');
      return false;
    }
    setDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const newItem: TripStopItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: cleaned,
          category,
          durationHours,
          timeSlot:
            d.items.length === 0
              ? 'Morning'
              : d.items.length === 1
              ? 'Afternoon'
              : 'Evening',
          notes: '',
        };
        return { ...d, items: [...d.items, newItem] };
      })
    );
    return true;
  };

  const handleRemoveActivityFromDay = (dayId: string, itemId: string) => {
    setDays((prev) =>
      prev.map((d) =>
        d.id === dayId ? { ...d, items: d.items.filter((i) => i.id !== itemId) } : d
      )
    );
  };

  const handleReorderActivityInDay = (dayId: string, itemIdx: number, dir: -1 | 1) => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.id !== dayId) return d;
        const nextIdx = itemIdx + dir;
        if (nextIdx < 0 || nextIdx >= d.items.length) return d;
        const copy = [...d.items];
        const [moved] = copy.splice(itemIdx, 1);
        copy.splice(nextIdx, 0, moved);
        return { ...d, items: copy };
      })
    );
  };

  const handleMoveActivityBetweenDays = (
    fromDayId: string,
    itemId: string,
    targetDayId: string
  ) => {
    if (fromDayId === targetDayId) return;
    const sourceDay = days.find((d) => d.id === fromDayId);
    const movedItem = sourceDay?.items.find((i) => i.id === itemId);
    if (!movedItem) return;

    setDays((prev) =>
      prev.map((d) => {
        if (d.id === fromDayId) {
          return { ...d, items: d.items.filter((i) => i.id !== itemId) };
        }
        if (d.id === targetDayId) {
          return { ...d, items: [...d.items, movedItem] };
        }
        return d;
      })
    );
    showToast('Moved activity to selected day', 'info');
  };

  const handleDuplicateDay = (dayIndex: number) => {
    if (days.length >= 31) {
      showToast('Maximum 31 itinerary days supported per trip.', 'warning');
      return;
    }
    setDays((prev) => {
      const source = prev[dayIndex];
      if (!source) return prev;
      const cloned: TripItineraryDay = {
        ...JSON.parse(JSON.stringify(source)),
        id: `day-dup-${Date.now()}`,
        notes: source.notes ? `${source.notes} (Duplicated Day)` : 'Duplicated Day',
      };
      const copy = [...prev];
      copy.splice(dayIndex + 1, 0, cloned);
      return copy.map((d, i) => ({ ...d, dayNumber: i + 1 }));
    });
    showToast(`Duplicated Day ${dayIndex + 1}`, 'success');
  };

  const handleRestoreSavedSnapshot = () => {
    if (!previousSavedDaysSnapshot || previousSavedDaysSnapshot.length === 0) {
      showToast('No earlier itinerary snapshot saved yet.', 'info');
      return;
    }
    setDays(JSON.parse(JSON.stringify(previousSavedDaysSnapshot)));
    showToast('Restored previous saved itinerary snapshot', 'info');
  };

  const handleRecalculateBudget = () => {
    const est = estimateDefaultBudgetOmr(
      Math.max(1, Math.min(31, days.length || tripDurationDays)),
      adults,
      children,
      budgetTier,
      transportPreference
    );
    setBudget(est);
    const total = Object.values(est).reduce((s, v) => s + v, 0);
    setTargetBudgetOmr(total);
    setHasManualBudgetEdit(false);
    showToast('Recalculated OMR budget estimate from trip preferences.', 'success');
  };

  // Calculate route transitions & schedule realism warnings
  const dayTransitions = useMemo(() => {
    return days.map((d, idx) => {
      if (idx === 0) {
        return estimateRoadTransition(startingLocation, d.destinationId);
      }
      return estimateRoadTransition(days[idx - 1].destinationId, d.destinationId);
    });
  }, [days, startingLocation]);

  const totalRoadDistanceKm = useMemo(
    () => dayTransitions.reduce((acc, t) => acc + t.distanceKm, 0),
    [dayTransitions]
  );

  const totalDrivingHours = useMemo(
    () => Number(dayTransitions.reduce((acc, t) => acc + t.estimatedHours, 0).toFixed(1)),
    [dayTransitions]
  );

  // Step 4: Budget Summary Calculation
  const parsedCustomRate = useMemo(() => {
    const val = parseFloat(manualRateInput);
    return !Number.isNaN(val) && val > 0 ? val : undefined;
  }, [manualRateInput]);

  const hasInvalidManualRateInput =
    currency !== 'OMR' &&
    manualRateInput.trim() !== '' &&
    parsedCustomRate === undefined;

  const budgetSummary = useMemo(
    () =>
      calculateBudgetSummary(
        budget,
        targetBudgetOmr,
        adults,
        children,
        days.length || tripDurationDays,
        currency,
        parsedCustomRate
      ),
    [budget, targetBudgetOmr, adults, children, days.length, tripDurationDays, currency, parsedCustomRate]
  );

  const goToStep = (targetStep: 1 | 2 | 3 | 4 | 5) => {
    if (targetStep === 3 && days.length === 0 && selectedDestIds.length > 0 && startDate && endDate && new Date(endDate) >= new Date(startDate)) {
      const generated = generateBalancedItineraryDays(
        startDate,
        endDate,
        selectedDestIds,
        pace
      );
      setDays(generated);
    }
    setStep(targetStep);
  };

  // Save full trip handler
  const handleSaveTrip = async (status: 'draft' | 'upcoming' = 'upcoming') => {
    if (isSaving) return;
    if (!tripName.trim()) {
      setNameError('Please give your trip a name before saving.');
      showToast('Please give your trip a name in Step 1.', 'warning');
      setStep(1);
      setTimeout(() => tripNameInputRef.current?.focus(), 50);
      return;
    }
    if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) {
      showToast('Please select a valid start and end date in Step 1.', 'warning');
      setStep(1);
      return;
    }
    if (selectedDestIds.length === 0) {
      showToast('Please select at least 1 destination in Step 2.', 'warning');
      setStep(2);
      return;
    }

    setIsSaving(true);
    try {
      const finalizedDays =
        days.length > 0
          ? days.slice(0, 31)
          : generateBalancedItineraryDays(startDate, endDate, selectedDestIds, pace).slice(0, 31);

      setPreviousSavedDaysSnapshot(JSON.parse(JSON.stringify(finalizedDays)));

      const payload: UserTrip = {
        id: existingTrip?.id || `trip_${Date.now()}`,
        userId: user?.id || 'guest',
        name: tripName.trim().slice(0, 120),
        status,
        startDate,
        endDate,
        adults: Math.max(1, Math.min(50, Math.round(Number(adults) || 1))),
        children: Math.max(0, Math.min(50, Math.round(Number(children) || 0))),
        startingLocation,
        interests: interests.slice(0, 15),
        pace,
        budgetTier,
        targetBudgetOmr: Math.max(0, Number(targetBudgetOmr) || 0),
        transportPreference,
        accommodationPreference,
        selectedDestinationIds: selectedDestIds.slice(0, 20),
        days: finalizedDays,
        budget,
        generalNotes: generalNotes.slice(0, 2000),
        createdAt: existingTrip?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const saved = await saveTrip(payload);
      return saved;
    } finally {
      setIsSaving(false);
    }
  };

  const stepsMeta = [
    { num: 1, title: '1. Preferences' },
    { num: 2, title: '2. Destinations' },
    { num: 3, title: '3. Itinerary Builder' },
    { num: 4, title: '4. Budget Planner' },
    { num: 5, title: '5. Summary & PDF' },
  ] as const;

  const availableDestinations = DESTINATIONS.filter(
    (d) =>
      !destSearchQuery.trim() ||
      d.name.toLowerCase().includes(destSearchQuery.toLowerCase()) ||
      d.governorate.toLowerCase().includes(destSearchQuery.toLowerCase())
  );

  const hasMissingDates = !startDate || !endDate;
  const isInvalidDateRange = useMemo(() => {
    if (!startDate || !endDate) return false;
    return new Date(endDate) < new Date(startDate);
  }, [startDate, endDate]);
  const isOverMaxDays = !hasMissingDates && !isInvalidDateRange && tripDurationDays > 31;

  const suggestTripName = () => {
    const primaryDestId = selectedDestIds[0] || startingLocation || 'muscat';
    const primaryName =
      DESTINATIONS.find((d) => d.id === primaryDestId)?.name || 'Oman';
    const suggested =
      selectedDestIds.length > 1
        ? `${tripDurationDays}-Day ${primaryName} & ${selectedDestIds.length - 1} Regions`
        : `${tripDurationDays}-Day ${primaryName} Expedition`;
    setTripName(suggested);
    setNameError('');
  };

  const buildPlannerExportContext = () => {
    const finalizedDays =
      days.length > 0
        ? days.slice(0, 31)
        : generateBalancedItineraryDays(startDate, endDate, selectedDestIds, pace).slice(0, 31);
    const savedPlaceNames = favorites.map((f) => {
      const d = DESTINATIONS.find((x) => x.id === f.itemId);
      return d?.name || f.itemId;
    });
    return {
      tripInput: {
        name: tripName.trim() || 'Untitled Oman Journey',
        startDate,
        endDate,
        adults,
        children,
        startingLocation,
        pace,
        transportPreference,
        selectedDestinationIds: selectedDestIds,
        days: finalizedDays,
        budget,
        targetBudgetOmr,
        generalNotes,
        savedPlaceNames,
      },
      currencyMeta: {
        currency,
        customExchangeRate: parsedCustomRate,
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

  const handleDownloadPlannerPdf = () => {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const { tripInput, currencyMeta } = buildPlannerExportContext();
      const filename = downloadTripPdf(tripInput, currencyMeta);
      showToast(`Saved PDF dossier (${filename})`, 'success');
    } catch {
      showToast('Could not generate PDF file. Please try again.', 'warning');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleDownloadPlannerImage = async () => {
    if (exportingImg) return;
    setExportingImg(true);
    try {
      const { tripInput, currencyMeta } = buildPlannerExportContext();
      const filename = await downloadTripImage(tripInput, currencyMeta);
      showToast(`Saved itinerary image (${filename})`, 'success');
    } catch {
      showToast('Could not generate itinerary image. Please try again.', 'warning');
    } finally {
      setExportingImg(false);
    }
  };

  const handlePlannerPrint = () => {
    triggerBrowserPrint(() => {
      showToast(
        'Browser print dialog was blocked in this preview — use Save as PDF to download your PDF directly.',
        'info'
      );
    });
  };

  return (
    <div className="min-h-screen bg-[#F9F7F2] py-6 sm:py-10 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DBD0] pb-6 no-print">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-semibold text-[#0F766E] tracking-wide uppercase">
              Smart Trip Planner · 5-Step Journey Builder
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0B2538] break-words">
              {existingTrip ? `Editing: ${tripName || existingTrip.name}` : 'Design Your Oman Journey'}
            </h1>
            <p className="text-xs text-[#4E5D6C] break-words">
              {user
                ? `Saving directly to your account (${user.email})`
                : 'Planning locally on this device · Sign in anytime to sync across devices'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSaveTrip('draft')}
              className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={async () => {
                const saved = await handleSaveTrip('upcoming');
                if (saved) navigate(`/trips/${saved.id}`);
              }}
              className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
              <span>Save & View Trip</span>
            </button>
          </div>
        </div>

        {/* Wizard Step Progress Bar */}
        <div className="bg-white border border-[#E2DBD0] rounded-xl p-2.5 sm:p-3 no-print">
          <div className="flex sm:grid sm:grid-cols-5 gap-2 overflow-x-auto pb-1 sm:pb-0">
            {stepsMeta.map((s) => {
              const active = step === s.num;
              const completed = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => goToStep(s.num)}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-lg text-xs font-semibold text-left whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B2538] text-white'
                      : completed
                      ? 'bg-[#F1ECE1] text-[#0F766E]'
                      : 'bg-[#F9F7F2] text-[#4E5D6C] hover:text-[#18222B]'
                  }`}
                >
                  {s.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* ===================================================================
            STEP 1: TRIP PREFERENCES
        =================================================================== */}
        {step === 1 && (
          <div className="bg-white border border-[#E2DBD0] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
            <div className="border-b border-[#E2DBD0] pb-4">
              <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                Step 1: Trip Preferences & Traveler Profile
              </h2>
              <p className="text-xs text-[#4E5D6C] mt-1">
                Set your dates, party size, transport, and budget target in Omani Rials (OMR).
              </p>
            </div>

            {(hasMissingDates || isInvalidDateRange || isOverMaxDays) && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#FEF3C7] border border-[#F59E0B]/40 text-xs text-[#92400E] flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {hasMissingDates
                    ? 'Please choose both a start date and an end date.'
                    : isInvalidDateRange
                    ? 'End date cannot be earlier than your start date. Please adjust your travel dates below.'
                    : `Trips are supported up to 31 days (currently ${tripDurationDays} days).`}
                </span>
              </div>
            )}

            {/* Group A: Trip Title & Travel Dates */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                  A. Trip Title & Travel Dates
                </div>
                {!hasMissingDates && !isInvalidDateRange && (
                  <span className="text-xs font-mono-tabular font-semibold text-[#0B2538]">
                    {tripDurationDays} {tripDurationDays === 1 ? 'Day' : 'Days'} ·{' '}
                    {Math.max(0, tripDurationDays - 1)}{' '}
                    {tripDurationDays - 1 === 1 ? 'Night' : 'Nights'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="planner-trip-name"
                      className="block font-semibold text-[#0B2538]"
                    >
                      Trip Name
                    </label>
                    <button
                      type="button"
                      onClick={suggestTripName}
                      className="text-[11px] font-semibold text-[#0F766E] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-fill name</span>
                    </button>
                  </div>
                  <input
                    id="planner-trip-name"
                    ref={tripNameInputRef}
                    type="text"
                    maxLength={120}
                    value={tripName}
                    onChange={(e) => {
                      setTripName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Try: 5-Day Al Hajar & Wadi Shab Expedition"
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border text-sm text-[#18222B] placeholder:text-[#7A8999] focus:outline-none ${
                      nameError
                        ? 'border-[#9A3412]'
                        : 'border-[#E2DBD0] focus:border-[#0F766E]'
                    }`}
                  />
                  {nameError && (
                    <p className="text-[11px] text-[#9A3412] font-medium mt-1">
                      {nameError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm font-mono-tabular focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border text-sm font-mono-tabular focus:outline-none ${
                      isInvalidDateRange
                        ? 'border-[#9A3412]'
                        : 'border-[#E2DBD0] focus:border-[#0F766E]'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Group B: Party Size, Starting Point & Transport */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                B. Travelers, Starting City & Transport
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#0B2538] mb-1.5">
                      Adults (12+)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={adults}
                      onChange={(e) =>
                        setAdults(Math.max(1, Math.min(50, Math.round(Number(e.target.value) || 1))))
                      }
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0B2538] mb-1.5">
                      Children
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={children}
                      onChange={(e) =>
                        setChildren(Math.max(0, Math.min(50, Math.round(Number(e.target.value) || 0))))
                      }
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Starting Location
                  </label>
                  <select
                    value={startingLocation}
                    onChange={(e) => setStartingLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm text-[#18222B]"
                  >
                    {DESTINATIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.governorate})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Transportation Preference
                  </label>
                  <select
                    value={transportPreference}
                    onChange={(e) =>
                      setTransportPreference(
                        e.target.value as UserTrip['transportPreference']
                      )
                    }
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm"
                  >
                    <option value="4x4 Rental SUV">
                      4x4 Rental SUV (Required for Jebel Akhdar & Wahiba)
                    </option>
                    <option value="Standard Saloon Car">
                      Standard Saloon Car (2WD Coastal & Nizwa Highway)
                    </option>
                    <option value="Private Chauffeur & Guide">
                      Private Omani Chauffeur & Guide
                    </option>
                    <option value="Domestic Flights + Local Transfers">
                      Domestic Flights + Local Transfers
                    </option>
                  </select>
                </div>
              </div>
            </div>

            {/* Group C: Pace, Stay Style & Budget Target */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                C. Travel Pace, Stay Style & OMR Budget Target
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Preferred Travel Pace
                  </label>
                  <select
                    value={pace}
                    onChange={(e) =>
                      setPace(e.target.value as 'Relaxed' | 'Balanced' | 'Active')
                    }
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm"
                  >
                    <option value="Relaxed">Relaxed (1 major activity / day)</option>
                    <option value="Balanced">Balanced (2 activities / day)</option>
                    <option value="Active">Active (3 activities / day)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Accommodation Style
                  </label>
                  <select
                    value={accommodationPreference}
                    onChange={(e) =>
                      setAccommodationPreference(
                        e.target.value as AccommodationCategory
                      )
                    }
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm"
                  >
                    <option value="Resorts">Resorts</option>
                    <option value="Hotels">Hotels</option>
                    <option value="Guesthouses">Heritage Guesthouses</option>
                    <option value="Desert camps">Desert Camps</option>
                    <option value="Mountain stays">Mountain Stays</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Budget Tier
                  </label>
                  <select
                    value={budgetTier}
                    onChange={(e) =>
                      setBudgetTier(
                        e.target.value as 'Essential' | 'Mid-Range' | 'Luxury'
                      )
                    }
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm"
                  >
                    <option value="Essential">Essential (~120 OMR / day total)</option>
                    <option value="Mid-Range">Mid-Range (~180 OMR / day total)</option>
                    <option value="Luxury">Luxury (~350+ OMR / day total)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2538] mb-1.5">
                    Target Total Budget (OMR)
                  </label>
                  <input
                    type="number"
                    min={50}
                    step={10}
                    value={targetBudgetOmr}
                    onChange={(e) => setTargetBudgetOmr(Math.max(50, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-white border border-[#E2DBD0] text-sm font-mono-tabular"
                  />
                </div>
              </div>
            </div>

            {/* Interests Multi-Select */}
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#0B2538]">
                Travel Interests (Select all that apply)
              </div>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0B2538] text-white'
                          : 'bg-[#F1ECE1] text-[#4E5D6C] hover:text-[#18222B]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-[#E2DBD0]">
              <button
                type="button"
                disabled={hasMissingDates || isInvalidDateRange || isOverMaxDays}
                onClick={() => {
                  if (!tripName.trim()) {
                    setNameError('Please enter a trip name or click "Auto-fill name" above.');
                    tripNameInputRef.current?.focus();
                    return;
                  }
                  setStep(2);
                }}
                className="px-6 py-3 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] disabled:opacity-50 flex items-center gap-2 cursor-pointer"
              >
                <span>Next: Select Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================
            STEP 2: DESTINATION SELECTION (Draggable & Reorderable Cards)
        =================================================================== */}
        {step === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Left: Selected Draggable Route Sequence */}
            <div className="lg:col-span-6 bg-white border border-[#E2DBD0] rounded-xl p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DBD0] pb-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                    Selected Route Sequence ({selectedDestIds.length})
                  </h2>
                  <p className="text-xs text-[#4E5D6C]">
                    Drag cards or use the ↑↓ arrows to reorder your stops.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (handleAutoDistributeItinerary()) setStep(3);
                  }}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[42px] rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] cursor-pointer"
                >
                  Auto-Build Itinerary →
                </button>
              </div>

              <div className="space-y-3">
                {selectedDestIds.length === 0 ? (
                  <div className="p-6 rounded-xl bg-[#F9F7F2] border border-dashed border-[#DED6C6] text-center text-xs text-[#4E5D6C] space-y-1">
                    <p className="font-semibold text-[#0B2538]">
                      No destinations chosen yet
                    </p>
                    <p>
                      Tap <strong>+ Add Stop</strong> from the catalog below to choose where in Oman you want to travel.
                    </p>
                  </div>
                ) : (
                  selectedDestIds.map((destId, index) => {
                  const dest = DESTINATIONS.find((d) => d.id === destId);
                  if (!dest) return null;
                  return (
                    <div
                      key={dest.id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(index)}
                      className="p-3.5 sm:p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] flex items-center justify-between gap-2.5 sm:gap-3 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <GripVertical className="w-4 h-4 text-[#7A8999] shrink-0 hidden sm:block" />
                        <span className="w-6 h-6 rounded-full bg-[#0B2538] text-white text-xs font-mono-tabular flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-lg font-semibold text-[#0B2538] truncate">
                            {dest.name}
                          </div>
                          <div className="text-xs text-[#4E5D6C] truncate">
                            {dest.governorate} · Recommended {dest.recommendedDays}d
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveDestination(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${dest.name} up`}
                          className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] text-[#0B2538] disabled:opacity-35 hover:bg-[#F1ECE1] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveDestination(index, 1)}
                          disabled={index === selectedDestIds.length - 1}
                          aria-label={`Move ${dest.name} down`}
                          className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] text-[#0B2538] disabled:opacity-35 hover:bg-[#F1ECE1] flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDestination(dest.id)}
                          aria-label={`Remove ${dest.name}`}
                          className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] text-[#9A3412] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-4 border-t border-[#E2DBD0]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (handleAutoDistributeItinerary()) setStep(3);
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Distribute Across Dates (Step 3)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: Search & Add Destinations */}
            <div className="lg:col-span-6 bg-white border border-[#E2DBD0] rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                  Add Destinations from Catalog
                </h2>
                <p className="text-xs text-[#4E5D6C]">
                  Search all {DESTINATIONS.length} Omani destinations and add them to your itinerary sequence.
                </p>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={destSearchQuery}
                  onChange={(e) => setDestSearchQuery(e.target.value)}
                  placeholder="Try: Salalah, Nizwa, Wadi Shab, or Musandam..."
                  className="w-full px-3.5 pr-14 py-2.5 min-h-[42px] text-xs rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
                />
                {destSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setDestSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {availableDestinations.map((dest) => {
                  const isSelected = selectedDestIds.includes(dest.id);
                  return (
                    <div
                      key={dest.id}
                      className="p-3.5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0B2538]">
                          {dest.name}{' '}
                          <span className="text-xs font-normal text-[#4E5D6C]">
                            ({dest.governorate})
                          </span>
                        </div>
                        <div className="text-xs text-[#4E5D6C] truncate">
                          {dest.shortDescription}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          isSelected
                            ? removeDestination(dest.id)
                            : addDestination(dest.id)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#EFECE6] text-[#4E5D6C]'
                            : 'bg-[#0B2538] text-white hover:bg-[#0F766E]'
                        }`}
                      >
                        {isSelected ? 'Added' : '+ Add Stop'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            STEP 3: DAY-BY-DAY ITINERARY BUILDER
        =================================================================== */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2DBD0] rounded-xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                  Step 3: Interactive Day-by-Day Itinerary Builder
                </h2>
                <p className="text-xs text-[#4E5D6C]">
                  Add or remove stops, reorder activities, move stops between days, duplicate days, or restore your last saved snapshot.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAutoDistributeItinerary}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] cursor-pointer"
                >
                  Re-Distribute Dates Automatically
                </button>
                <button
                  type="button"
                  onClick={handleAddBlankDay}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Day</span>
                </button>
                <button
                  type="button"
                  onClick={handleRestoreSavedSnapshot}
                  className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#F1ECE1] text-[#0F766E] text-xs font-semibold hover:bg-[#E2DBD0] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Saved Snapshot</span>
                </button>
              </div>
            </div>

            {days.length > 0 && !hasMissingDates && !isInvalidDateRange && days.length !== tripDurationDays && (
              <div className="p-3.5 rounded-xl bg-[#FEF3C7] border border-[#F59E0B]/40 text-xs text-[#92400E] flex flex-wrap items-center justify-between gap-3">
                <span>
                  Your itinerary currently has <strong>{days.length}</strong> days while Step 1 dates span <strong>{tripDurationDays}</strong> days ({startDate} to {endDate}).
                </span>
                <button
                  type="button"
                  onClick={handleAutoDistributeItinerary}
                  className="px-3 py-1.5 rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                >
                  Sync to {tripDurationDays} Days
                </button>
              </div>
            )}

            {/* Day Cards */}
            <div className="space-y-6">
              {days.length === 0 ? (
                <div className="bg-white border border-dashed border-[#DED6C6] rounded-xl p-8 text-center space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    No Itinerary Days Built Yet
                  </h3>
                  <p className="text-xs text-[#4E5D6C] max-w-md mx-auto">
                    Pick your Omani destinations in Step 2 and auto-build your schedule, or add Day 1 manually.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold cursor-pointer"
                    >
                      ← Choose Destinations (Step 2)
                    </button>
                    <button
                      type="button"
                      onClick={handleAddBlankDay}
                      className="px-4 py-2.5 min-h-[40px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer"
                    >
                      + Add Day 1 Manually
                    </button>
                  </div>
                </div>
              ) : (
              days.map((day, dayIdx) => {
                const dest =
                  DESTINATIONS.find((d) => d.id === day.destinationId) ||
                  DESTINATIONS[0];
                const transition = dayTransitions[dayIdx];
                const catalogActivitiesForDest = ACTIVITIES.filter(
                  (a) => a.destinationId === day.destinationId
                );
                const staysForDest = ACCOMMODATIONS.filter(
                  (acc) => acc.destinationId === day.destinationId
                );

                return (
                  <div
                    key={day.id}
                    className="bg-white border border-[#E2DBD0] rounded-xl overflow-hidden"
                  >
                    {/* Driving Transition Banner */}
                    <div
                      className={`px-6 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DBD0] ${
                        transition?.isUnrealisticSingleDay
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-[#F1ECE1] text-[#4E5D6C]'
                      }`}
                    >
                      <span>
                        <strong>Transition to Day {day.dayNumber}:</strong>{' '}
                        {transition?.routeNote}
                      </span>
                      {transition?.warningMessage && (
                        <span className="font-semibold flex items-center gap-1 text-[#9A3412]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{transition.warningMessage}</span>
                        </span>
                      )}
                    </div>

                    <div className="p-4 sm:p-6 space-y-5">
                      {/* Day Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-[#E2DBD0] pb-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 min-w-0">
                          <span className="px-3 py-1.5 rounded bg-[#0B2538] text-white text-xs font-mono-tabular font-semibold self-start whitespace-nowrap">
                            Day {day.dayNumber} · {day.date}
                          </span>
                          <select
                            value={day.destinationId}
                            onChange={(e) => {
                              const newDestId = e.target.value;
                              setDays((prev) =>
                                prev.map((d) =>
                                  d.id === day.id
                                    ? { ...d, destinationId: newDestId }
                                    : d
                                )
                              );
                            }}
                            aria-label={`Select destination for Day ${day.dayNumber}`}
                            className="w-full sm:w-auto px-3 py-2 min-h-[42px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-sm font-semibold text-[#0B2538]"
                          >
                            {DESTINATIONS.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} ({d.governorate})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDuplicateDay(dayIdx)}
                            className="px-3 py-2 min-h-[40px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs font-medium text-[#0B2538] hover:bg-[#F1ECE1] flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate Day</span>
                          </button>
                          {days.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDays((prev) =>
                                  prev
                                    .filter((d) => d.id !== day.id)
                                    .map((d, i) => ({ ...d, dayNumber: i + 1 }))
                                )
                              }
                              className="px-3 py-2 min-h-[40px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs text-[#9A3412] hover:bg-[#FEE2E2] cursor-pointer"
                            >
                              Remove Day
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Optional Accommodation Selector & Day Notes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div>
                          <label className="block font-semibold text-[#0B2538] mb-1">
                            Optional Overnight Stay in {dest.name}
                          </label>
                          <select
                            value={day.accommodationId || ''}
                            onChange={(e) =>
                              setDays((prev) =>
                                prev.map((d) =>
                                  d.id === day.id
                                    ? { ...d, accommodationId: e.target.value || undefined }
                                    : d
                                )
                              )
                            }
                            className="w-full px-3 py-2 min-h-[42px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                          >
                            <option value="">No specific stay selected</option>
                            {staysForDest.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.name} ({st.category} · ~{st.indicativeNightlyOmr} OMR)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-semibold text-[#0B2538] mb-1">
                            Day {day.dayNumber} Field Notes
                          </label>
                          <input
                            type="text"
                            value={day.notes}
                            onChange={(e) =>
                              setDays((prev) =>
                                prev.map((d) =>
                                  d.id === day.id ? { ...d, notes: e.target.value } : d
                                )
                              )
                            }
                            placeholder="Add logistics, timing, or packing notes for this day..."
                            className="w-full px-3 py-2 min-h-[42px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
                          />
                        </div>
                      </div>

                      {/* Activities List for this Day */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-semibold text-[#0B2538]">
                          Scheduled Stops & Activities ({day.items.length})
                        </div>

                        {day.items.length === 0 ? (
                          <div className="p-4 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs text-[#4E5D6C]">
                            No activities scheduled for Day {day.dayNumber}. Add a suggested stop below.
                          </div>
                        ) : (
                          day.items.map((item, itemIdx) => (
                            <div
                              key={item.id}
                              className="p-3.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                            >
                              <div className="space-y-1 flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono-tabular font-semibold text-[#0F766E]">
                                    {item.timeSlot} · {item.durationHours}h
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-[#4E5D6C]">{item.category}</span>
                                </div>
                                <div className="text-sm font-semibold text-[#0B2538] break-words">
                                  {item.title}
                                </div>
                                <input
                                  type="text"
                                  value={item.notes}
                                  onChange={(e) =>
                                    setDays((prev) =>
                                      prev.map((d) =>
                                        d.id === day.id
                                          ? {
                                              ...d,
                                              items: d.items.map((it) =>
                                                it.id === item.id
                                                  ? { ...it, notes: e.target.value }
                                                  : it
                                              ),
                                            }
                                          : d
                                      )
                                    )
                                  }
                                  placeholder="Stop note..."
                                  className="w-full mt-1 px-2.5 py-1.5 min-h-[36px] rounded bg-white border border-[#E2DBD0] text-xs text-[#4E5D6C]"
                                />
                              </div>

                              {/* Reorder, Move Day, Remove Controls */}
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReorderActivityInDay(day.id, itemIdx, -1)
                                  }
                                  disabled={itemIdx === 0}
                                  className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                  title="Move up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReorderActivityInDay(day.id, itemIdx, 1)
                                  }
                                  disabled={itemIdx === day.items.length - 1}
                                  className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] disabled:opacity-35 flex items-center justify-center cursor-pointer"
                                  title="Move down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>

                                {days.length > 1 && (
                                  <select
                                    value={day.id}
                                    onChange={(e) =>
                                      handleMoveActivityBetweenDays(
                                        day.id,
                                        item.id,
                                        e.target.value
                                      )
                                    }
                                    aria-label="Move activity to another day"
                                    className="px-2.5 py-1.5 min-h-[36px] rounded bg-white border border-[#E2DBD0] text-[11px]"
                                  >
                                    {days.map((targetD) => (
                                      <option key={targetD.id} value={targetD.id}>
                                        {targetD.id === day.id
                                          ? `Day ${targetD.dayNumber}`
                                          : `Move → Day ${targetD.dayNumber}`}
                                      </option>
                                    ))}
                                  </select>
                                )}

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveActivityFromDay(day.id, item.id)
                                  }
                                  className="p-2 min-w-[36px] min-h-[36px] rounded bg-white border border-[#E2DBD0] text-[#9A3412] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer"
                                  title="Remove activity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Quick Add Suggested or Custom Activity */}
                      <div className="pt-3 border-t border-[#E2DBD0] flex flex-wrap items-center gap-2">
                        {catalogActivitiesForDest.map((sug) => (
                          <button
                            key={sug.id}
                            type="button"
                            onClick={() =>
                              handleAddActivityToDay(
                                day.id,
                                sug.title,
                                sug.category,
                                sug.durationHours
                              )
                            }
                            className="px-3 py-2 min-h-[38px] rounded bg-[#F1ECE1] hover:bg-[#E2DBD0] text-[#0B2538] text-xs font-medium text-left max-w-full cursor-pointer"
                          >
                            + {sug.title.length > 38 ? `${sug.title.slice(0, 38)}…` : sug.title}
                          </button>
                        ))}

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto sm:ml-auto">
                          <input
                            type="text"
                            value={newCustomActivityTitle[day.id] || ''}
                            onChange={(e) =>
                              setNewCustomActivityTitle((prev) => ({
                                ...prev,
                                [day.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (
                                  handleAddActivityToDay(
                                    day.id,
                                    newCustomActivityTitle[day.id] || ''
                                  )
                                ) {
                                  setNewCustomActivityTitle((prev) => ({
                                    ...prev,
                                    [day.id]: '',
                                  }));
                                }
                              }
                            }}
                            placeholder="Try: Sunset coffee at Souq..."
                            aria-label={`Custom stop title for Day ${day.dayNumber}`}
                            className="w-full sm:w-48 px-3 py-2 min-h-[42px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                handleAddActivityToDay(
                                  day.id,
                                  newCustomActivityTitle[day.id] || ''
                                )
                              ) {
                                setNewCustomActivityTitle((prev) => ({
                                  ...prev,
                                  [day.id]: '',
                                }));
                              }
                            }}
                            className="px-3.5 py-2 min-h-[42px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] cursor-pointer shrink-0"
                          >
                            + Add Stop
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F1ECE1] text-[#0B2538] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Destinations</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="w-full sm:w-auto px-6 py-3 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Next: Budget Planner (Step 4)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ===================================================================
            STEP 4: BUDGET PLANNER (OMR Default + Reference/Manual Conversion)
        =================================================================== */}
        {step === 4 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white border border-[#E2DBD0] rounded-xl p-6 lg:p-8 space-y-6">
              <div className="border-b border-[#E2DBD0] pb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B2538]">
                    Step 4: Editable Omani Rial (OMR) Budget Planner
                  </h2>
                  <p className="text-xs text-[#4E5D6C] mt-1">
                    Adjust category estimates in OMR. Actual prices vary by season, vehicle class, and accommodation tier.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRecalculateBudget}
                  className="px-3 py-2 rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Recalculate Estimate</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {(
                  [
                    ['accommodation', 'Accommodation & Camps'],
                    ['transportation', 'Transportation & Fuel'],
                    ['food', 'Food & Omani Dining'],
                    ['activities', 'Guided Tours & Activities'],
                    ['tickets', 'Fort & Reserve Entry Tickets'],
                    ['shopping', 'Souq & Frankincense Shopping'],
                    ['miscellaneous', 'Miscellaneous & Contingency'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block font-semibold text-[#0B2538] mb-1">
                      {label} (OMR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={budget[key]}
                      onChange={(e) => {
                        setHasManualBudgetEdit(true);
                        setBudget((prev) => ({
                          ...prev,
                          [key]: Math.max(0, Number(e.target.value) || 0),
                        }));
                      }}
                      className="w-full px-3.5 py-2 min-h-[42px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-sm font-mono-tabular"
                    />
                    {currency !== 'OMR' && (
                      <div className="text-[11px] font-mono-tabular text-[#4E5D6C] mt-1">
                        ≈ {budgetSummary.symbol}{' '}
                        {convertFromOmr(
                          budget[key],
                          currency,
                          parsedCustomRate
                        ).toFixed(2)}{' '}
                        {currency}
                      </div>
                    )}
                  </div>
                ))}

                <div>
                  <label className="block font-semibold text-[#0F766E] mb-1">
                    Target Total Budget Cap (OMR)
                  </label>
                  <input
                    type="number"
                    min={50}
                    step={10}
                    value={targetBudgetOmr}
                    onChange={(e) => {
                      setHasManualBudgetEdit(true);
                      setTargetBudgetOmr(Math.max(0, Number(e.target.value) || 0));
                    }}
                    className="w-full px-3.5 py-2 min-h-[42px] rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] text-sm font-mono-tabular font-semibold"
                  />
                  {currency !== 'OMR' && (
                    <div className="text-[11px] font-mono-tabular text-[#0F766E] mt-1">
                      ≈ {budgetSummary.symbol}{' '}
                      {convertFromOmr(
                        targetBudgetOmr,
                        currency,
                        parsedCustomRate
                      ).toFixed(2)}{' '}
                      {currency}
                    </div>
                  )}
                </div>
              </div>

              {/* Currency Conversion & Rate Source Disclosure */}
              <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-[#0B2538]">
                    Currency Conversion & Rate Source Disclosure
                  </div>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#4E5D6C] mb-1">
                      Display Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => {
                        setCurrency(e.target.value as CurrencyCode);
                        setManualRateInput('');
                      }}
                      className="w-full px-3 py-2 min-h-[40px] rounded bg-white border border-[#E2DBD0] font-mono-tabular"
                    >
                      {Object.entries(DEFAULT_EXCHANGE_RATES).map(([code, info]) => (
                        <option key={code} value={code}>
                          {code} — {info.name} (Ref: 1 OMR = {info.rateFromOmr} {code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[#4E5D6C] mb-1">
                      Optional Custom Exchange Rate (1 OMR =)
                    </label>
                    <input
                      type="number"
                      min="0.0001"
                      step="0.01"
                      disabled={currency === 'OMR'}
                      value={currency === 'OMR' ? '1' : manualRateInput}
                      onChange={(e) => {
                        setManualRateInput(e.target.value);
                        const v = parseFloat(e.target.value);
                        setCustomExchangeRate(!Number.isNaN(v) && v > 0 ? v : undefined);
                      }}
                      placeholder={`Default: ${DEFAULT_EXCHANGE_RATES[currency].rateFromOmr}`}
                      className={`w-full px-3 py-2 min-h-[40px] rounded bg-white border font-mono-tabular disabled:opacity-60 ${
                        hasInvalidManualRateInput ? 'border-[#9A3412]' : 'border-[#E2DBD0]'
                      }`}
                    />
                  </div>
                </div>

                {hasInvalidManualRateInput && (
                  <p className="text-[11px] text-[#9A3412] font-medium">
                    Custom exchange rate must be greater than 0. Falling back to the reference rate until corrected.
                  </p>
                )}

                <div className="flex items-start gap-2 text-[11px] text-[#4E5D6C] leading-relaxed">
                  <Info className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B2538]">{budgetSummary.rateSourceLabel}:</strong>{' '}
                    {budgetSummary.rateDisclosure}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Live Calculated Totals */}
            <div className="lg:col-span-5 bg-[#0B2538] text-[#F9F7F2] rounded-xl p-6 lg:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="text-xs text-[#B8863B] font-semibold">
                  Calculated Trip Financial Summary
                </div>
                <h3 className="font-display text-3xl font-semibold text-white">
                  Estimated Totals
                </h3>

                <div className="space-y-3 pt-2 font-mono-tabular text-sm">
                  <div className="p-4 rounded-lg bg-white/10 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#D0D9E0]">Total Estimated Cost</span>
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">
                        {budgetSummary.totalOmr.toFixed(2)} OMR
                      </div>
                      {currency !== 'OMR' && (
                        <div className="text-xs text-[#E8D5B5]">
                          ≈ {budgetSummary.symbol} {budgetSummary.totalConverted.toFixed(2)} {currency}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#D0D9E0]">
                      Cost per Traveler ({adults + children} guests)
                    </span>
                    <div className="text-right">
                      <div className="font-semibold text-white">
                        {budgetSummary.costPerTravelerOmr.toFixed(2)} OMR
                      </div>
                      {currency !== 'OMR' && (
                        <div className="text-[11px] text-[#E8D5B5]">
                          ≈ {budgetSummary.symbol} {budgetSummary.costPerTravelerConverted.toFixed(2)} {currency}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                    <span className="text-xs text-[#D0D9E0]">
                      Daily Estimated Cost ({days.length || tripDurationDays} days)
                    </span>
                    <div className="text-right">
                      <div className="font-semibold text-white">
                        {budgetSummary.dailyCostOmr.toFixed(2)} OMR / day
                      </div>
                      {currency !== 'OMR' && (
                        <div className="text-[11px] text-[#E8D5B5]">
                          ≈ {budgetSummary.symbol} {budgetSummary.dailyCostConverted.toFixed(2)} {currency} / day
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-lg border flex items-center justify-between gap-2 ${
                      budgetSummary.isOverBudget
                        ? 'bg-[#9A3412]/30 border-[#F87171]'
                        : 'bg-[#0F766E]/30 border-[#2DD4BF]/40'
                    }`}
                  >
                    <span className="text-xs text-white">
                      {budgetSummary.isOverBudget
                        ? 'Over Target Budget By'
                        : 'Remaining Budget Margin'}
                    </span>
                    <div className="text-right">
                      <div className="font-bold text-white">
                        {Math.abs(budgetSummary.remainingBudgetOmr).toFixed(2)} OMR
                      </div>
                      {currency !== 'OMR' && (
                        <div className="text-[11px] text-[#E8D5B5]">
                          ≈ {budgetSummary.symbol} {Math.abs(budgetSummary.remainingBudgetConverted).toFixed(2)} {currency}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/15">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-2.5 min-h-[42px] rounded-lg bg-white/10 text-white text-xs font-semibold cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="px-5 py-2.5 min-h-[42px] rounded-lg bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] cursor-pointer"
                  >
                    Review Full Summary & PDF →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================
            STEP 5: TRIP SUMMARY & CLEAN PDF / PRINT EXPORT
        =================================================================== */}
        {step === 5 && (
          <div className="bg-white border border-[#E2DBD0] rounded-2xl p-4 sm:p-6 lg:p-10 space-y-6 sm:space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2DBD0] pb-6">
              <div className="min-w-0">
                <div className="text-xs text-[#0F766E] font-semibold">
                  OMAN — Beyond the Ordinary · Official Trip Dossier
                </div>
                <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0B2538] break-words">
                  {tripName.trim() || 'Untitled Oman Journey'}
                </h2>
                <p className="text-xs text-[#4E5D6C] font-mono-tabular mt-1 break-words">
                  {startDate} to {endDate} ({days.length} Days) · {adults} Adults, {children} Children ·{' '}
                  {transportPreference}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 no-print shrink-0">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#F1ECE1] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Edit Budget</span>
                </button>
                <button
                  type="button"
                  disabled={exportingPdf}
                  onClick={handleDownloadPlannerPdf}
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
                  onClick={handleDownloadPlannerImage}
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
                  onClick={handlePlannerPrint}
                  className="px-3.5 py-2.5 min-h-[44px] rounded-xl bg-[#F1ECE1] border border-[#E2DBD0] text-[#0B2538] text-xs font-semibold hover:bg-[#E2DBD0] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={async () => {
                    const saved = await handleSaveTrip('upcoming');
                    if (saved) navigate(`/trips/${saved.id}`);
                  }}
                  className="col-span-2 sm:col-span-1 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>Save & Open Trip Dossier</span>
                </button>
              </div>
            </div>

            {/* Key Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono-tabular">
              <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0]">
                <div className="text-xs text-[#4E5D6C]">Destinations</div>
                <div className="text-xl font-bold text-[#0B2538] mt-1">
                  {selectedDestIds.length} Stops
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0]">
                <div className="text-xs text-[#4E5D6C]">Est. Road Distance</div>
                <div className="text-xl font-bold text-[#0B2538] mt-1">
                  ~{totalRoadDistanceKm} km
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0]">
                <div className="text-xs text-[#4E5D6C]">Est. Driving Time</div>
                <div className="text-xl font-bold text-[#0B2538] mt-1">
                  ~{totalDrivingHours} hrs
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0]">
                <div className="text-xs text-[#4E5D6C]">Total Budget</div>
                <div className="text-xl font-bold text-[#0F766E] mt-1">
                  {budgetSummary.totalOmr.toFixed(2)} OMR
                </div>
                {currency !== 'OMR' && (
                  <div className="text-xs text-[#4E5D6C] mt-0.5">
                    ≈ {budgetSummary.symbol} {budgetSummary.totalConverted.toFixed(2)} {currency}
                  </div>
                )}
              </div>
            </div>

            {/* Rate Source Disclosure Banner */}
            <div className="p-4 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] flex items-start gap-2 text-xs text-[#4E5D6C]">
              <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#0B2538]">
                  Currency Conversion & Rate Source Disclosure ({budgetSummary.rateSourceLabel}):
                </span>{' '}
                {budgetSummary.rateDisclosure} All estimates originate in Omani Rials (OMR).
              </div>
            </div>

            {/* Day-by-Day Printable Schedule */}
            <div className="space-y-4">
              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                Day-by-Day Itinerary
              </h3>
              {days.map((d, idx) => {
                const dest = DESTINATIONS.find((x) => x.id === d.destinationId);
                const stay = ACCOMMODATIONS.find((x) => x.id === d.accommodationId);
                const trans = dayTransitions[idx];
                return (
                  <div
                    key={d.id}
                    className="p-5 rounded-xl bg-[#F9F7F2] border border-[#E2DBD0] space-y-2 print-break-inside-avoid"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-display text-xl font-semibold text-[#0B2538]">
                        Day {d.dayNumber} ({d.date}) — {dest?.name || d.destinationId}
                      </div>
                      <span className="text-xs font-mono-tabular text-[#4E5D6C]">
                        {trans?.distanceKm > 0
                          ? `Drive ~${trans.distanceKm} km (~${trans.estimatedHours} hrs)`
                          : 'Local exploration'}
                      </span>
                    </div>
                    {stay && (
                      <div className="text-xs text-[#0F766E]">
                        Overnight Stay: {stay.name} ({stay.category})
                      </div>
                    )}
                    {d.notes && <p className="text-xs text-[#4E5D6C]">{d.notes}</p>}
                    <ul className="space-y-1 pt-1 text-xs text-[#18222B]">
                      {d.items.map((it) => (
                        <li key={it.id}>
                          • <strong>{it.timeSlot}:</strong> {it.title} ({it.durationHours} hrs)
                          {it.notes ? ` — ${it.notes}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Notes & Saved Places Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E2DBD0]">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                    General Expedition Notes
                  </h3>
                  <span className="text-[11px] font-mono-tabular text-[#4E5D6C]">
                    {generalNotes.length}/2000
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  placeholder="Optional packing reminders, flight details, or special dietary notes..."
                  className="w-full p-3 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs text-[#18222B]"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-[#0B2538]">
                  Saved Places Bookmarked ({favorites.length})
                </h3>
                <p className="text-xs text-[#4E5D6C]">
                  {favorites
                    .map((f) => {
                      const d = DESTINATIONS.find((x) => x.id === f.itemId);
                      return d?.name || f.itemId;
                    })
                    .join(' · ') || 'No saved places bookmarked yet.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

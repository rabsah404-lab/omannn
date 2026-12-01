import React, { useState } from 'react';
import { Sparkles, X, Send, CheckCircle2, AlertTriangle, RotateCcw, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../data/omanData';
import { UserTrip } from '../types/travel';
import { estimateDefaultBudgetOmr } from '../utils/tripCalculations';

interface AssistantReply {
  mode: 'gemini-ai' | 'deterministic-catalog';
  replyTitle: string;
  replyMarkdown: string;
  suggestedDestinationIds: string[];
  culturalOrSafetyTip: string;
  proposedItineraryDays?: {
    dayNumber: number;
    destinationId: string;
    headline: string;
    activities: string[];
    estimatedDailyOmr: number;
  }[];
}

const DEFAULT_REPLY: AssistantReply = {
  mode: 'deterministic-catalog',
  replyTitle: 'Oman Travel Concierge & Route Advisor',
  replyMarkdown:
    'Ask me to design a custom Omani itinerary, adapt your trip to a specific OMR budget, recommend indoor or mountain alternatives for extreme weather, or explain cultural etiquette at forts and mosques.',
  suggestedDestinationIds: ['muscat', 'wadi-shab', 'jebel-akhdar', 'wahiba-sands'],
  culturalOrSafetyTip:
    'All recommendations use verified application destination data and require your confirmation before saving to your trips.',
};

const StructuredReplyBody: React.FC<{ text: string }> = ({ text }) => {
  const lines = text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2.5 text-sm text-[#18222B] leading-relaxed">
      {lines.map((line, idx) => {
        const cleaned = line.replace(/^[-*•]\s*/, '');
        const isBullet = /^[-*•]\s+/.test(line);
        const colonIdx = cleaned.indexOf(':');
        const hasBoldPrefix = colonIdx > 0 && colonIdx < 42;

        if (isBullet) {
          return (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0]"
            >
              <span className="text-[#B8863B] font-bold mt-0.5">•</span>
              <span>
                {hasBoldPrefix ? (
                  <>
                    <strong className="text-[#0B2538]">{cleaned.slice(0, colonIdx + 1)}</strong>
                    {cleaned.slice(colonIdx + 1)}
                  </>
                ) : (
                  cleaned.replace(/\*\*/g, '')
                )}
              </span>
            </div>
          );
        }

        return (
          <p key={idx}>
            {hasBoldPrefix ? (
              <>
                <strong className="text-[#0B2538]">{cleaned.slice(0, colonIdx + 1)}</strong>
                {cleaned.slice(colonIdx + 1)}
              </>
            ) : (
              cleaned.replace(/\*\*/g, '')
            )}
          </p>
        );
      })}
    </div>
  );
};

export const AiConciergeDrawer: React.FC = () => {
  const {
    isConciergeOpen,
    setIsConciergeOpen,
    trips,
    saveTrip,
    navigate,
    user,
  } = useApp();

  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastAskedPrompt, setLastAskedPrompt] = useState<string | null>(null);
  const [reply, setReply] = useState<AssistantReply | null>(DEFAULT_REPLY);

  if (!isConciergeOpen) return null;

  const quickPrompts = [
    'Plan a 5-day mountain & wadi itinerary under 500 OMR',
    'What are safe alternatives if rain is forecast near Wadi Shab?',
    'Explain dress etiquette for Sultan Qaboos Grand Mosque & Nizwa Souq',
    'Adapt my trip for a standard 2WD rental car without 4x4 checkpoints',
  ];

  const handleAsk = async (textToSubmit?: string) => {
    const q = (textToSubmit ?? prompt).trim();
    if (!q) return;
    setLoading(true);
    setLastAskedPrompt(q);
    if (!textToSubmit) setPrompt('');

    try {
      const activeTrip = trips[0];
      const res = await fetch('/api/ai/travel-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          tripContext: activeTrip
            ? {
                name: activeTrip.name,
                daysCount: activeTrip.days.length,
                targetBudgetOmr: activeTrip.targetBudgetOmr,
                destinations: activeTrip.selectedDestinationIds,
              }
            : null,
        }),
      });
      const data = await res.json();
      setReply(data);
    } catch {
      setReply({
        mode: 'deterministic-catalog',
        replyTitle: 'Offline Catalog Recommendation',
        replyMarkdown:
          'We recommend combining Muscat, Wadi Shab, Sur, and Nizwa over 5 days for a balanced introduction to Oman’s coast, canyons, and heritage forts.',
        suggestedDestinationIds: ['muscat', 'wadi-shab', 'sur', 'nizwa'],
        culturalOrSafetyTip: 'Never enter wadi canyons during mountain rain warnings.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPrompt('');
    setLastAskedPrompt(null);
    setReply(DEFAULT_REPLY);
  };

  const handleConfirmSaveGeneratedItinerary = async () => {
    if (!reply?.proposedItineraryDays || reply.proposedItineraryDays.length === 0) return;

    const daysCount = reply.proposedItineraryDays.length;
    const startObj = new Date();
    startObj.setDate(startObj.getDate() + 7);
    const startDate = startObj.toISOString().split('T')[0];
    const endObj = new Date(startObj);
    endObj.setDate(startObj.getDate() + daysCount - 1);
    const endDate = endObj.toISOString().split('T')[0];

    const destIds = Array.from(
      new Set(reply.proposedItineraryDays.map((d) => d.destinationId))
    );

    const newTrip: UserTrip = {
      id: `trip-concierge-${Date.now()}`,
      userId: user?.id || 'guest',
      name: reply.replyTitle.slice(0, 48),
      status: 'draft',
      startDate,
      endDate,
      adults: 2,
      children: 0,
      startingLocation: destIds[0] || 'muscat',
      interests: ['History and heritage', 'Mountains and hiking'],
      pace: 'Balanced',
      budgetTier: 'Mid-Range',
      targetBudgetOmr: daysCount * 115,
      transportPreference:
        destIds.includes('jebel-akhdar') || destIds.includes('wahiba-sands')
          ? '4x4 Rental SUV'
          : 'Standard Saloon Car',
      accommodationPreference: 'Resorts',
      selectedDestinationIds: destIds,
      days: reply.proposedItineraryDays.map((d, idx) => {
        const dt = new Date(startDate);
        dt.setDate(dt.getDate() + idx);
        return {
          id: `day-ai-${Date.now()}-${idx}`,
          dayNumber: idx + 1,
          date: dt.toISOString().split('T')[0],
          destinationId: DESTINATIONS.some((x) => x.id === d.destinationId)
            ? d.destinationId
            : 'muscat',
          notes: d.headline,
          items: (d.activities || []).map((actName, aIdx) => ({
            id: `item-ai-${Date.now()}-${idx}-${aIdx}`,
            title: actName,
            category: 'Guided tours',
            durationHours: 3,
            timeSlot: aIdx === 0 ? 'Morning' : 'Afternoon',
            notes: `Estimated daily allocation ~${d.estimatedDailyOmr || 90} OMR`,
          })),
        };
      }),
      budget: estimateDefaultBudgetOmr(daysCount, 2, 0, 'Mid-Range', '4x4 Rental SUV'),
      generalNotes: `${reply.replyMarkdown}\n\nSafety & Etiquette: ${reply.culturalOrSafetyTip}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveTrip(newTrip);
    setIsConciergeOpen(false);
    navigate(`/trips/${saved.id}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B2538]/60 backdrop-blur-xs flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Oman Travel Concierge"
      onClick={() => setIsConciergeOpen(false)}
    >
      <div
        className="w-full sm:max-w-lg bg-[#F9F7F2] h-full flex flex-col border-l border-[#E2DBD0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 bg-[#0B2538] text-[#F9F7F2] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-5 h-5 text-[#B8863B] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-semibold truncate">
                Oman Travel Concierge
              </h2>
              <p className="text-xs text-[#D0D9E0] truncate">
                Grounded in verified Sultanate routes & driving rules
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {lastAskedPrompt && (
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 min-h-[36px] text-[11px] font-semibold text-[#D0D9E0] hover:text-white border border-white/20 rounded flex items-center gap-1 cursor-pointer"
                aria-label="Reset conversation"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsConciergeOpen(false)}
              className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#D0D9E0] hover:text-white rounded cursor-pointer"
              aria-label="Close concierge"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Quick Prompts */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#4E5D6C]">
              Quick travel questions to try:
            </div>
            <div className="grid grid-cols-1 gap-2">
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => handleAsk(qp)}
                  disabled={loading}
                  className="text-left text-xs px-3.5 py-2.5 min-h-[42px] rounded-lg bg-white border border-[#E2DBD0] text-[#18222B] hover:border-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>

          {lastAskedPrompt && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#0B2538]/5 border border-[#E2DBD0] text-xs text-[#4E5D6C]">
              <span className="font-semibold text-[#0B2538]">Your Request: </span>
              {lastAskedPrompt}
            </div>
          )}

          {loading && (
            <div
              role="status"
              aria-busy="true"
              className="p-5 rounded-xl bg-white border border-[#0F766E]/40 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0B2538]">
                <Loader2 className="w-4 h-4 text-[#0F766E] animate-spin shrink-0" />
                <span>Designing your Oman recommendation...</span>
              </div>
              <p className="text-xs text-[#4E5D6C]">
                Checking regional seasons, 4x4 access rules, and realistic travel distances across governorates.
              </p>
              <div className="space-y-2 pt-1">
                <div className="h-3 bg-[#EFECE6] rounded w-3/4" />
                <div className="h-3 bg-[#EFECE6] rounded w-full" />
                <div className="h-3 bg-[#EFECE6] rounded w-5/6" />
              </div>
            </div>
          )}

          {!loading && reply && (
            <div className="p-5 rounded-xl bg-white border border-[#E2DBD0] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4E5D6C] border-b border-[#E2DBD0] pb-2.5">
                <span className="font-semibold text-[#0F766E]">
                  {reply.mode === 'gemini-ai'
                    ? 'AI Route Concierge · Grounded in Catalog'
                    : 'Verified Oman Catalog Engine'}
                </span>
                <span>Draft preview before saving</span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-[#0B2538]">
                {reply.replyTitle}
              </h3>

              <StructuredReplyBody text={reply.replyMarkdown} />

              {/* Cultural or safety guidance */}
              <div className="p-3.5 rounded-lg bg-[#F1ECE1] border border-[#E2DBD0] flex items-start gap-2.5 text-xs text-[#18222B]">
                <AlertTriangle className="w-4 h-4 text-[#B8863B] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#0B2538]">Practical & Safety Note: </span>
                  {reply.culturalOrSafetyTip}
                </div>
              </div>

              {/* Suggested Destinations */}
              {reply.suggestedDestinationIds && reply.suggestedDestinationIds.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#4E5D6C]">
                    Referenced Destinations:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {reply.suggestedDestinationIds.map((id) => {
                      const d = DESTINATIONS.find((x) => x.id === id);
                      if (!d) return null;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setIsConciergeOpen(false);
                            navigate(`/destinations/${d.slug}`);
                          }}
                          className="text-xs px-3 py-2 min-h-[38px] rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#0B2538] hover:border-[#0F766E] font-medium cursor-pointer"
                        >
                          {d.name} →
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Proposed Editable Itinerary Preview */}
              {reply.proposedItineraryDays && reply.proposedItineraryDays.length > 0 && (
                <div className="pt-3 border-t border-[#E2DBD0] space-y-3">
                  <div className="text-xs font-semibold text-[#0B2538]">
                    Proposed Schedule ({reply.proposedItineraryDays.length} Days):
                  </div>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                    {reply.proposedItineraryDays.map((d) => {
                      const destObj = DESTINATIONS.find((x) => x.id === d.destinationId);
                      return (
                        <div
                          key={d.dayNumber}
                          className="p-3 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#0B2538]">
                              Day {d.dayNumber} · {destObj?.name || d.destinationId}
                            </span>
                            {d.estimatedDailyOmr && (
                              <span className="font-mono-tabular text-[11px] font-semibold text-[#0F766E]">
                                ~{d.estimatedDailyOmr} OMR
                              </span>
                            )}
                          </div>
                          <div className="text-[#18222B] font-medium">{d.headline}</div>
                          <ul className="space-y-0.5 text-[#4E5D6C] list-disc list-inside">
                            {d.activities.map((act, aIdx) => (
                              <li key={aIdx}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmSaveGeneratedItinerary}
                    className="w-full py-3 px-4 min-h-[44px] rounded-lg bg-[#0F766E] text-white text-xs font-semibold hover:bg-[#0B2538] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save as Editable Draft Itinerary</span>
                  </button>
                </div>
              )}

              <p className="text-[11px] text-[#4E5D6C]">
                Note: This assistant uses verified catalog data and does not check live traffic, live opening hours, or real-time hotel availability.
              </p>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="p-3.5 sm:p-4 bg-white border-t border-[#E2DBD0] flex items-center gap-2"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Try: 4 days in Salalah during Khareef..."
            aria-label="Ask the Oman travel concierge"
            className="flex-1 min-h-[44px] text-sm px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[#18222B] placeholder:text-[#7A8999] focus:outline-none focus:border-[#0F766E]"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-4 py-2.5 min-h-[44px] rounded-lg bg-[#0B2538] text-white text-xs font-semibold hover:bg-[#0F766E] disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
};

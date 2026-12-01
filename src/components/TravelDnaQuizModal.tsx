import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  Compass,
  MapPin,
  Flame,
  Waves,
  Mountain,
  Landmark,
  Car,
  Heart,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DESTINATIONS } from '../data/omanData';

interface QuizOption {
  id: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  archetypePoints: Record<string, number>;
}

interface QuizQuestion {
  id: number;
  question: string;
  questionArabic: string;
  description: string;
  options: QuizOption[];
}

interface ArchetypeResult {
  id: string;
  title: string;
  arabicTitle: string;
  tagline: string;
  badge: string;
  overview: string;
  recommendedDestinations: string[]; // destination IDs
  signatureExperiences: string[];
  recommendedSeason: string;
  gearHighlight: string;
  accentColor: string;
}

const ARCHETYPES: Record<string, ArchetypeResult> = {
  desert_nomad: {
    id: 'desert_nomad',
    title: 'The Desert Stargazer & Dune Pioneer',
    arabicTitle: 'رائد الصحراء والنجوم',
    tagline: 'Drawn to infinite golden dunes, Bedouin firelight, and the cosmic silence of Wahiba.',
    badge: 'Desert Specialist',
    overview:
      'You find serenity in vast open horizons and dramatic terrain. The towering 100m dunes of Sharqiyah Sands and the ancient camel trade paths resonate with your wanderlust. Your ideal expedition combines thrilling 4WD navigation by day with quiet stargazing around a frankincense-scented fire by night.',
    recommendedDestinations: ['wahiba-sands', 'nizwa', 'jebel-shams'],
    signatureExperiences: [
      'Sunset dune bashing across Sharqiyah crests',
      'Bedouin astronomical folklore & majlis kahwa',
      'Sunrise camel trek over untouched wind ripples',
      'Wild camping beneath the Arabian dark sky sanctuary',
    ],
    recommendedSeason: 'October to April (Crisp desert nights 14°C–18°C)',
    gearHighlight: 'Tire deflator gauge, sand recovery boards, and polarising UV eyewear',
    accentColor: '#D97706',
  },
  canyon_explorer: {
    id: 'canyon_explorer',
    title: 'The Hidden Wadi & Canyon Pioneer',
    arabicTitle: 'مستكشف الوديان والأخاديد',
    tagline: 'Thriving in emerald freshwater pools, towering limestone gorges, and hidden caves.',
    badge: 'Aquatic Trekker',
    overview:
      'You are energized by raw natural geography and active aquatic adventures. The contrast between dramatic desert cliffs and lush turquoise freshwater springs is where you feel most alive. You want to swim into hidden cavern waterfalls and traverse ancient cliffside falaj paths.',
    recommendedDestinations: ['wadi-shab', 'bimmah-sinkhole', 'jebel-akhdar'],
    signatureExperiences: [
      'Swimming into the submerged keyhole cave at Wadi Shab',
      'Cliff jumping into turquoise pools at Wadi Bani Khalid',
      'Balcony trail trekking along Jebel Shams Grand Canyon',
      'Exploring ancient aflaj water mills carved into mountain rock',
    ],
    recommendedSeason: 'November to March (Pleasant hiking temps & pristine clear waters)',
    gearHighlight: 'Grippy neoprene water shoes, 20L submersible dry bag, and reef-safe sunscreen',
    accentColor: '#0284C7',
  },
  heritage_connoisseur: {
    id: 'heritage_connoisseur',
    title: 'The Frankincense & Citadel Chronicler',
    arabicTitle: 'مؤرخ القلاع واللبان',
    tagline: 'Fascinated by 17th-century mudbrick forts, spice souqs, and sacred hospitality rites.',
    badge: 'Cultural Scholar',
    overview:
      'Travel for you is an intimate dialogue with history, architecture, and enduring customs. From the historic cannon towers of Nizwa to the UNESCO-listed frankincense groves and fragrant rosewater distilleries of Jebel Akhdar, you savor the authentic texture of Omani civilization and warmth.',
    recommendedDestinations: ['nizwa', 'muscat', 'jebel-akhdar'],
    signatureExperiences: [
      'Early Friday livestock bidding & silver dagger souq in Nizwa',
      'Sultan Qaboos Grand Mosque architectural walking study',
      'Traditional Kahwa & Halwa etiquette majlis with village elders',
      'UNESCO-listed Bahla Fort & Jabreen castle mural analysis',
    ],
    recommendedSeason: 'October to April, or April/May for the Jebel Akhdar Damask Rose harvest',
    gearHighlight: 'Modest lightweight linen garments, notebook, and slip-on footwear for souqs',
    accentColor: '#B45309',
  },
  ocean_voyager: {
    id: 'ocean_voyager',
    title: 'The Arabian Gulf & Ocean Mariner',
    arabicTitle: 'رحالة بحر العرب والدلافين',
    tagline: 'Enchanted by maritime dhow legacy, sea turtle sanctuaries, and dramatic fjords.',
    badge: 'Coastal Voyager',
    overview:
      'You are magnetically drawn to the sea. Oman’s 3,165 kilometers of pristine Arabian Sea and Gulf of Oman coastline offer you uncrowded coastal cliffs, wild dolphin pods in Musandam fjords, historic wooden dhow shipyards in Sur, and protected green turtle nesting beaches at Ras Al Jinz.',
    recommendedDestinations: ['muscat', 'ras-al-jinz', 'sur'],
    signatureExperiences: [
      'Midnight guided turtle nesting observation at Ras Al Jinz',
      'Traditional hand-carved wooden dhow shipyard tour in Sur',
      'Snorkeling with reef sharks & sea turtles at Daymaniyat Islands',
      'Sunset coastal promenade along historic Mutrah Corniche',
    ],
    recommendedSeason: 'Year-round (May–September peak for turtle nesting; Oct–Apr for breezy boating)',
    gearHighlight: 'Polarized sunglasses, snorkeling mask, and lightweight windbreaker for dhow sails',
    accentColor: '#0D9488',
  },
};

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'What calls most strongly to your sense of discovery?',
    questionArabic: 'ما الذي ينادي روح المغامرة بداخلك؟',
    description: 'Choose the landscape that instinctively captivates your imagination.',
    options: [
      {
        id: 'opt1_desert',
        label: 'Vast amber dunes & endless starlit horizons',
        sublabel: 'Sharqiyah Sands & golden silence',
        icon: <Flame className="w-5 h-5 text-amber-500" />,
        archetypePoints: { desert_nomad: 3, canyon_explorer: 1 },
      },
      {
        id: 'opt1_canyon',
        label: 'Emerald freshwater pools & dramatic mountain gorges',
        sublabel: 'Wadi Shab, wadi swimming & hanging gardens',
        icon: <Waves className="w-5 h-5 text-cyan-500" />,
        archetypePoints: { canyon_explorer: 3, desert_nomad: 1 },
      },
      {
        id: 'opt1_heritage',
        label: 'Historic mudbrick citadels & spice-scented alleyways',
        sublabel: 'Nizwa fortresses, silver souqs & frankincense',
        icon: <Landmark className="w-5 h-5 text-emerald-600" />,
        archetypePoints: { heritage_connoisseur: 3, ocean_voyager: 1 },
      },
      {
        id: 'opt1_ocean',
        label: 'Rugged coastal cliffs, dhow harbors & marine life',
        sublabel: 'Arabian Sea coastline & sea turtle reserves',
        icon: <Compass className="w-5 h-5 text-teal-500" />,
        archetypePoints: { ocean_voyager: 3, heritage_connoisseur: 1 },
      },
    ],
  },
  {
    id: 2,
    question: 'How do you prefer to traverse the Sultanate?',
    questionArabic: 'كيف تفضل التنقل واستكشاف التضاريس؟',
    description: 'Select your ideal travel mode across Oman’s diverse landscapes.',
    options: [
      {
        id: 'opt2_4wd',
        label: 'Autonomous high-clearance 4WD expedition',
        sublabel: 'Deflating tires for dune climbs & mountain switchbacks',
        icon: <Car className="w-5 h-5 text-amber-600" />,
        archetypePoints: { desert_nomad: 3, canyon_explorer: 2 },
      },
      {
        id: 'opt2_trekking',
        label: 'Active hiking & canyon scramble on foot',
        sublabel: 'Balcony ledges, dry wadi boulder navigation & swimming',
        icon: <Mountain className="w-5 h-5 text-emerald-600" />,
        archetypePoints: { canyon_explorer: 3, desert_nomad: 1 },
      },
      {
        id: 'opt2_guided',
        label: 'Chauffeured Omani cultural storyteller',
        sublabel: 'Unlocking oral traditions, ancient aflaj & hidden gems',
        icon: <Heart className="w-5 h-5 text-rose-500" />,
        archetypePoints: { heritage_connoisseur: 3, ocean_voyager: 1 },
      },
      {
        id: 'opt2_coastal_cruiser',
        label: 'Scenic coastal road-trip with luxury seaside lodges',
        sublabel: 'Effortless cruising from Muscat to Sur and Salalah',
        icon: <Compass className="w-5 h-5 text-blue-500" />,
        archetypePoints: { ocean_voyager: 3, heritage_connoisseur: 1 },
      },
    ],
  },
  {
    id: 3,
    question: 'What is your vision of an unforgettable Omani evening?',
    questionArabic: 'كيف تبدو أمسيتك المثالية في عمان؟',
    description: 'As twilight falls across the desert and sea, where are you sitting?',
    options: [
      {
        id: 'opt3_stargaze',
        label: 'Bedouin campfire under the unpolluted Milky Way',
        sublabel: 'Zero light pollution, soft oud music & stories',
        icon: <Flame className="w-5 h-5 text-amber-400" />,
        archetypePoints: { desert_nomad: 3, heritage_connoisseur: 1 },
      },
      {
        id: 'opt3_sunset_swim',
        label: 'Watching the sunset tinting mountain canyon walls pink',
        sublabel: 'A crisp evening breeze atop Jebel Shams balcony',
        icon: <Mountain className="w-5 h-5 text-indigo-500" />,
        archetypePoints: { canyon_explorer: 3, desert_nomad: 1 },
      },
      {
        id: 'opt3_shuwa',
        label: 'Slow-cooked underground Shuwa feast in a heritage village',
        sublabel: 'Savory spiced lamb wrapped in banana leaves with locals',
        icon: <Landmark className="w-5 h-5 text-amber-600" />,
        archetypePoints: { heritage_connoisseur: 3, canyon_explorer: 1 },
      },
      {
        id: 'opt3_dhow',
        label: 'Sunset wooden dhow cruise along Mutrah coastline',
        sublabel: 'Watching sea mists roll over ancient watchtowers',
        icon: <Waves className="w-5 h-5 text-teal-600" />,
        archetypePoints: { ocean_voyager: 3, heritage_connoisseur: 1 },
      },
    ],
  },
  {
    id: 4,
    question: 'What tempo best matches your dream journey?',
    questionArabic: 'ما الإيقاع الزمني المفضل لرحلتك؟',
    description: 'Tailor the daily pace of activities and rest.',
    options: [
      {
        id: 'opt4_thrill',
        label: 'High-adrenaline dawn-to-dusk adventure',
        sublabel: 'Sunrise dune runs, midday canyon swims, sunset peaks',
        icon: <Flame className="w-5 h-5 text-red-500" />,
        archetypePoints: { canyon_explorer: 3, desert_nomad: 2 },
      },
      {
        id: 'opt4_contemplative',
        label: 'Contemplative slow travel & quiet spaces',
        sublabel: 'Long afternoons in mountain mudbrick villages & oases',
        icon: <Heart className="w-5 h-5 text-teal-500" />,
        archetypePoints: { desert_nomad: 3, heritage_connoisseur: 2 },
      },
      {
        id: 'opt4_cultural',
        label: 'Curated cultural deep-dive & craft appreciation',
        sublabel: 'Time for silversmiths, date plantations & museum archives',
        icon: <Landmark className="w-5 h-5 text-yellow-600" />,
        archetypePoints: { heritage_connoisseur: 3, ocean_voyager: 1 },
      },
      {
        id: 'opt4_balanced',
        label: 'Balanced road-trip with scenic relaxation',
        sublabel: 'Morning excursions followed by afternoon coastal leisure',
        icon: <Compass className="w-5 h-5 text-blue-600" />,
        archetypePoints: { ocean_voyager: 3, canyon_explorer: 1 },
      },
    ],
  },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const TravelDnaQuizModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { navigate, showToast, saveTrip } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [calculatedArchetype, setCalculatedArchetype] = useState<ArchetypeResult | null>(null);

  if (!isOpen) return null;

  const handleSelectOption = (questionId: number, optionId: string) => {
    const updated = { ...selectedAnswers, [questionId]: optionId };
    setSelectedAnswers(updated);

    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Calculate archetype tally
      const tally: Record<string, number> = {
        desert_nomad: 0,
        canyon_explorer: 0,
        heritage_connoisseur: 0,
        ocean_voyager: 0,
      };

      QUIZ_QUESTIONS.forEach((q) => {
        const chosenOptionId = updated[q.id];
        const opt = q.options.find((o) => o.id === chosenOptionId);
        if (opt) {
          Object.entries(opt.archetypePoints).forEach(([archetypeKey, pts]) => {
            tally[archetypeKey] = (tally[archetypeKey] || 0) + pts;
          });
        }
      });

      // Find top archetype
      let bestKey = 'desert_nomad';
      let maxPts = -1;
      Object.entries(tally).forEach(([k, pts]) => {
        if (pts > maxPts) {
          maxPts = pts;
          bestKey = k;
        }
      });

      setCalculatedArchetype(ARCHETYPES[bestKey]);
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setCurrentStep(0);
    setCalculatedArchetype(null);
  };

  const handleApplyToPlanner = () => {
    if (!calculatedArchetype) return;

    const startDate = new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0];
    const endObj = new Date(Date.now() + 86400000 * 37);
    const endDate = endObj.toISOString().split('T')[0];

    const newTrip = {
      id: `trip-dna-${Date.now()}`,
      userId: 'guest',
      name: `${calculatedArchetype.title} Expedition`,
      status: 'upcoming' as const,
      startDate,
      endDate,
      adults: 2,
      children: 0,
      startingLocation: calculatedArchetype.recommendedDestinations[0] || 'muscat',
      interests: ['Adventure activities', 'History and heritage', 'Wildlife and nature'],
      pace: 'Balanced' as const,
      budgetTier: 'Mid-Range' as const,
      targetBudgetOmr: 650,
      transportPreference: '4x4 Rental SUV' as const,
      accommodationPreference: 'Desert camps' as const,
      selectedDestinationIds: calculatedArchetype.recommendedDestinations,
      days: calculatedArchetype.recommendedDestinations.map((destId, i) => {
        const dt = new Date(startDate);
        dt.setDate(dt.getDate() + i);
        return {
          id: `day-${Date.now()}-${i}`,
          dayNumber: i + 1,
          date: dt.toISOString().split('T')[0],
          destinationId: destId,
          notes: `Day ${i + 1} dedicated to exploring ${destId}`,
          items: [
            {
              id: `item-${Date.now()}-${i}-0`,
              title: calculatedArchetype.signatureExperiences[i] || 'Signature Landscape Exploration',
              category: 'Adventure activities',
              durationHours: 3,
              timeSlot: 'Morning' as const,
              notes: 'Archetype recommended signature experience',
            },
          ],
        };
      }),
      budget: {
        accommodation: 250,
        transportation: 180,
        food: 120,
        activities: 70,
        tickets: 20,
        shopping: 10,
        miscellaneous: 0,
      },
      generalNotes: `Custom itinerary generated from Omani Travel DNA Quiz (${calculatedArchetype.badge}). Recommended season: ${calculatedArchetype.recommendedSeason}.`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveTrip(newTrip);
    showToast(`Saved personalized "${calculatedArchetype.badge}" expedition to your planner!`, 'success');
    onClose();
    navigate('/planner');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#E3DAC9] flex flex-col">
        {/* Modal Top Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#E3DAC9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-[#C5A059]/15 text-[#8C6D23]">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 id="quiz-modal-title" className="text-base font-serif font-bold text-[#0B2538]">
                Discover Your Omani Travel DNA
              </h2>
              <p className="text-xs text-[#5C6F84]">
                Interactive profiling algorithm calibrated to the Sultanate’s unique biomes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-[#5C6F84] hover:text-[#0B2538] transition-colors"
            aria-label="Close quiz modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 md:p-8 flex-1">
          {!calculatedArchetype ? (
            <div>
              {/* Progress Bar & Indicators */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-xs font-semibold text-[#8C6D23] uppercase tracking-wider mb-2">
                  <span>
                    Question {currentStep + 1} of {QUIZ_QUESTIONS.length}
                  </span>
                  <span>{Math.round(((currentStep + 1) / QUIZ_QUESTIONS.length) * 100)}% Complete</span>
                </div>
                <div className="h-2 w-full bg-[#EAE6DF] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C5A059] to-[#8C6D23] transition-all duration-300 rounded-full"
                    style={{ width: `${((currentStep + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Screen with Motion transition */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="mb-6">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] mb-1.5">
                      Biome Affinity
                    </div>
                    <h3 className="text-xl md:text-2xl font-serif font-bold text-[#0B2538] leading-tight">
                      {QUIZ_QUESTIONS[currentStep].question}
                    </h3>
                    <p className="text-sm font-serif text-[#C5A059] mt-0.5 dir-rtl">
                      {QUIZ_QUESTIONS[currentStep].questionArabic}
                    </p>
                    <p className="text-xs text-[#5C6F84] mt-2">
                      {QUIZ_QUESTIONS[currentStep].description}
                    </p>
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 gap-3">
                    {QUIZ_QUESTIONS[currentStep].options.map((opt) => {
                      const isSelected = selectedAnswers[QUIZ_QUESTIONS[currentStep].id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(QUIZ_QUESTIONS[currentStep].id, opt.id)}
                          className={`p-4 rounded-2xl border text-left flex items-start gap-4 transition-all group ${
                            isSelected
                              ? 'border-[#C5A059] bg-[#C5A059]/10 shadow-md ring-2 ring-[#C5A059]/30'
                              : 'border-[#E3DAC9] bg-white hover:border-[#C5A059]/60 hover:bg-[#F9F7F2]'
                          }`}
                        >
                          <div
                            className={`p-3 rounded-xl shrink-0 transition-transform group-hover:scale-110 ${
                              isSelected ? 'bg-[#0B2538] text-[#E5C378]' : 'bg-[#F2ECE1] text-[#0B2538]'
                            }`}
                          >
                            {opt.icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-sm font-semibold text-[#0B2538] group-hover:text-[#8C6D23] transition-colors">
                              {opt.label}
                            </h4>
                            <p className="text-xs text-[#5C6F84] mt-0.5">{opt.sublabel}</p>
                          </div>
                          <div className="shrink-0 pt-1">
                            <div
                              className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                                isSelected
                                  ? 'border-[#C5A059] bg-[#C5A059] text-white'
                                  : 'border-[#C7BFA8] group-hover:border-[#C5A059]'
                              }`}
                            >
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Back navigation button if > 0 */}
              {currentStep > 0 && (
                <div className="mt-6 flex justify-start">
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev - 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6F84] hover:text-[#0B2538] transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Previous Question
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="animate-in fade-in zoom-in-95 duration-400">
              {/* Badge & Archetype Header */}
              <div className="text-center pb-6 border-b border-[#E3DAC9]">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8C6D23] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{calculatedArchetype.badge}</span>
                </div>

                <h3 className="text-2xl md:text-3xl font-serif font-bold text-[#0B2538]">
                  {calculatedArchetype.title}
                </h3>
                <p className="text-base font-serif text-[#C5A059] mt-1">
                  {calculatedArchetype.arabicTitle}
                </p>
                <p className="text-sm font-medium text-[#5C6F84] mt-2 max-w-lg mx-auto italic">
                  "{calculatedArchetype.tagline}"
                </p>
              </div>

              {/* Archetype Description */}
              <div className="py-5 text-sm text-[#3E4F5E] leading-relaxed border-b border-[#E3DAC9]">
                <p>{calculatedArchetype.overview}</p>
              </div>

              {/* Highlights Matrix */}
              <div className="py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Recommended Destinations */}
                <div className="p-4 rounded-2xl bg-[#F9F7F2] border border-[#E3DAC9]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2538] flex items-center gap-1.5 mb-2">
                    <MapPin className="w-4 h-4 text-[#C5A059]" /> Recommended Sanctuaries
                  </h4>
                  <ul className="space-y-1.5">
                    {calculatedArchetype.recommendedDestinations.map((destId) => {
                      const d = DESTINATIONS.find((dest) => dest.id === destId);
                      return (
                        <li key={destId} className="text-xs font-medium text-[#0B2538] flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                          {d ? `${d.name} (${d.governorate})` : destId}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Signature Experiences */}
                <div className="p-4 rounded-2xl bg-[#F9F7F2] border border-[#E3DAC9]">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2538] flex items-center gap-1.5 mb-2">
                    <Compass className="w-4 h-4 text-[#C5A059]" /> Signature Encounters
                  </h4>
                  <ul className="space-y-1.5">
                    {calculatedArchetype.signatureExperiences.map((exp, i) => (
                      <li key={i} className="text-xs text-[#3E4F5E] flex items-start gap-1.5">
                        <span className="text-[#C5A059] mt-0.5 font-bold">›</span>
                        <span>{exp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Best Season & Equipment */}
              <div className="p-4 rounded-2xl bg-[#0B2538] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#E5C378]">
                    <Calendar className="w-3.5 h-3.5" /> Best Expedition Season
                  </div>
                  <p className="text-xs font-semibold text-white">
                    {calculatedArchetype.recommendedSeason}
                  </p>
                  <p className="text-[11px] text-white/70">
                    <span className="text-[#E5C378]">Key Gear:</span> {calculatedArchetype.gearHighlight}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleApplyToPlanner}
                  className="w-full sm:flex-1 py-3 px-5 rounded-xl bg-[#C5A059] hover:bg-[#B38F46] active:scale-95 text-[#0B2538] font-semibold text-sm flex items-center justify-center gap-2 shadow-lg transition-transform"
                >
                  <Compass className="w-4 h-4" /> Load Archetype into Trip Planner
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto py-3 px-4 rounded-xl border border-[#C7BFA8] hover:bg-slate-50 text-[#0B2538] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

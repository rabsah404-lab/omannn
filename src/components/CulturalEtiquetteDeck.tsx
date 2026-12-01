import React, { useState } from 'react';
import {
  Volume2,
  Sparkles,
  RotateCw,
  Coffee,
  CheckCircle2,
  AlertTriangle,
  Landmark,
  Heart,
  Car,
  Waves,
} from 'lucide-react';

interface EtiquetteCard {
  id: string;
  category: string;
  title: string;
  arabicTitle: string;
  icon: React.ReactNode;
  summary: string;
  dos: string[];
  donts: string[];
  insiderTip: string;
}

const ETIQUETTE_CARDS: EtiquetteCard[] = [
  {
    id: 'kahwa-protocol',
    category: 'Hospitality Rituals',
    title: 'Kahwa & Finjan Protocol',
    arabicTitle: 'إتيكيت القهوة العمانية والفنجان',
    icon: <Coffee className="w-6 h-6 text-amber-700" />,
    summary:
      'Kahwa is Oman’s national symbol of unconditional warmth, infused with freshly ground cardamom, cloves, and rosewater, always served with Omani dates.',
    dos: [
      'Always receive and hold the finjan (handleless cup) with your right hand.',
      'Enjoy 1 to 3 cups; when you have had enough, gently tilt and shake the cup from side to side 2 or 3 times before handing it back.',
      'Eat an odd number of dates (1, 3, or 5) before or between sips to balance the spice.',
    ],
    donts: [
      'Never receive or pass the finjan with your left hand.',
      'Do not place the empty cup on the floor or carpet—hand it directly back to the host or pourer (saaqi).',
      'Do not decline the first cup offered; it is a heartfelt gesture of peace and honor.',
    ],
    insiderTip:
      'If you simply hand the cup back without shaking it, your host will graciously refill it continuously!',
  },
  {
    id: 'mosque-attire',
    category: 'Sacred Spaces',
    title: 'Grand Mosque & Sacred Attire',
    arabicTitle: 'آداب زيارة جامع السلطان قابوس',
    icon: <Landmark className="w-6 h-6 text-emerald-700" />,
    summary:
      'The Sultan Qaboos Grand Mosque in Muscat welcomes international visitors of all faiths with deep reverence and architectural majesty.',
    dos: [
      'Dress modestly: Men should wear long trousers and shirts covering the shoulders.',
      'Women must cover their hair, arms to wrists, and legs to ankles (loose-fitting, non-transparent garments). An abaya and shayla can be rented or purchased at the visitors center.',
      'Remove shoes before stepping onto the hand-woven Persian prayer carpet and place them in the wooden cubbies.',
      'Speak in hushed, respectful tones and switch mobile phones to silent.',
    ],
    donts: [
      'No shorts, sleeveless tops, tight activewear, or transparent fabrics.',
      'Do not touch or lean on Quranic scripture stands (rihal).',
      'Do not walk across prayer rows while worshippers are prostrating.',
    ],
    insiderTip:
      'Visit between 08:00 AM and 11:00 AM (Saturday through Thursday) when morning light streams through the 35 stained glass windows.',
  },
  {
    id: 'greetings-majlis',
    category: 'Social Etiquette',
    title: 'Greetings & The Omani Majlis',
    arabicTitle: 'الترحيب والسلام في المجلس العماني',
    icon: <Heart className="w-6 h-6 text-rose-700" />,
    summary:
      'Omanis are renowned across the world for genuine humility and peaceful hospitality. Greetings are unhurried ceremonies of goodwill.',
    dos: [
      'Greet with "As-salamu alaykum" (Peace be upon you). Place your right hand over your heart after a handshake as a sign of sincere respect.',
      'When entering a traditional majlis, greet the elders first, moving counter-clockwise around the room.',
      'Sit comfortably cross-legged or with knees folded, keeping the soles of your feet tucked away from pointing directly at anyone.',
    ],
    donts: [
      'Men should wait for an Omani woman to extend her hand first for a handshake; if she does not, a polite nod and hand over the heart is customary.',
      'Do not rush greetings—asking gently about health ("Kayf halak?") before business is cherished.',
    ],
    insiderTip:
      'Placing your right hand on your chest is the most universal and graceful non-verbal gesture of gratitude across Oman.',
  },
  {
    id: 'frankincense-ritual',
    category: 'Dhofar Heritage',
    title: 'Frankincense (Luban) Rituals',
    arabicTitle: 'طقوس اللبان العماني والمبخرة',
    icon: <Sparkles className="w-6 h-6 text-amber-600" />,
    summary:
      'Boswellia sacra resin from Dhofar was traded to Pharaohs and Roman emperors. Today it purifies every Omani home, hotel, and souq.',
    dos: [
      'When a host brings the clay or silver mabkhara (incense burner), gently cup your hands to waft the fragrant smoke toward your chest and face.',
      'Appreciate the grade: Hojari Luban from the Nejd desert is pale green/white and considered the pinnacle of world resins.',
      'Store purchased frankincense resin in an airtight container away from direct sunlight.',
    ],
    donts: [
      'Never step directly over a burning incense burner.',
      'Do not blow harshly into the coal bed, as hot sparks can scatter.',
    ],
    insiderTip:
      'In Salalah, locals chew edible grade frankincense resin as a natural breath freshener and digestive tonic.',
  },
  {
    id: 'wadi-swimming',
    category: 'Nature & Communities',
    title: 'Wadi Swimming & Village Sensitivity',
    arabicTitle: 'آداب السباحة في الوديان والقرى',
    icon: <Waves className="w-6 h-6 text-cyan-700" />,
    summary:
      'Omani wadis are living ecosystems and drinking water lifelines for cliffside agricultural villages dating back two millennia.',
    dos: [
      'Wear respectful swim attire: Boardshorts and quick-dry t-shirts/rashguards are strongly recommended, especially in wadis inhabited by local families (e.g. Wadi Bani Khalid).',
      'Always ask politely before photographing village residents or local craftsmen ("Mumkin soorah?").',
      'Pack out 100% of your trash—leave pristine crystal pools cleaner than you found them.',
    ],
    donts: [
      'Do not wear string bikinis or revealing brief swimsuits in public wadis and shared family pools.',
      'Never swim in active flash-flood warnings; canyon waters can rise 3 meters in 15 minutes during rain.',
      'Never use chemical shampoos or soaps inside the natural freshwater pools or irrigation aflaj.',
    ],
    insiderTip:
      'Carry water shoes with deep tread—the limestone rocks submerged in wadi waters can be smooth and slippery.',
  },
  {
    id: 'desert-stewardship',
    category: 'Expedition Readiness',
    title: '4WD Dune Navigation & Stewardship',
    arabicTitle: 'قيادة الدفع الرباعي والمحافظة على البيئة',
    icon: <Car className="w-6 h-6 text-amber-800" />,
    summary:
      'Traversing the Sharqiyah Sands and high passes of Jebel Shams demands technical preparation and profound respect for fragile desert crusts.',
    dos: [
      'Always deflate your tires to 15–18 PSI before entering deep sand dunes to broaden the tread footprint.',
      'Re-inflate tires at the gas station immediately upon returning to tarmac pavement.',
      'Travel in a convoy of at least two vehicles or hire an experienced Bedouin desert escort when crossing deep interior dunes.',
      'Carry at least 5 liters of drinking water per person per day.',
    ],
    donts: [
      'Never drive through ancient stone aflaj irrigation canals or farm terrace borders.',
      'Never brake suddenly on a steep dune slope—steer straight down with engine compression.',
      'Do not leave campfire coals burning in the sand; extinguish thoroughly with water.',
    ],
    insiderTip:
      'Buy an analog brass tire pressure deflator in Muscat or Nizwa for 4 OMR—it is the single best investment for peace of mind.',
  },
];

interface SpokenPhrase {
  arabic: string;
  transliteration: string;
  english: string;
  context: string;
}

const ESSENTIAL_PHRASES: SpokenPhrase[] = [
  {
    arabic: 'السَّلَامُ عَلَيْكُمْ',
    transliteration: 'As-salamu alaykum',
    english: 'Peace be upon you (Universal greeting)',
    context: 'Use when entering any room, shop, hotel, or taxi.',
  },
  {
    arabic: 'وَعَلَيْكُمُ السَّلَام',
    transliteration: 'Wa alaykum as-salam',
    english: 'And upon you be peace (Greeting response)',
    context: 'The courteous reply whenever someone greets you.',
  },
  {
    arabic: 'شُكْراً جَزِيلاً',
    transliteration: 'Shukran jazeelan',
    english: 'Thank you very much',
    context: 'Expressing gratitude for hospitality, kahwa, or assistance.',
  },
  {
    arabic: 'أَهْلاً وَسَهْلاً',
    transliteration: 'Ahlan wa sahlan',
    english: 'Welcome / Make yourself at home',
    context: 'Warmly heard everywhere from souq elders to mountain guides.',
  },
  {
    arabic: 'كَيْفَ الحَال؟',
    transliteration: 'Kayf al-hal?',
    english: 'How are you?',
    context: 'Friendly inquiry before initiating conversation or shopping.',
  },
  {
    arabic: 'قَهْوَة طَيِّبَة',
    transliteration: 'Kahwa tayyiba',
    english: 'Delicious coffee',
    context: 'A delightful compliment to your host when offered Omani kahwa.',
  },
  {
    arabic: 'كَمِ الثَّمَن؟',
    transliteration: 'Kam ath-thaman?',
    english: 'How much does this cost?',
    context: 'Polite inquiry when browsing dates, frankincense, or silver souqs.',
  },
  {
    arabic: 'مَعَ السَّلَامَة',
    transliteration: "Ma'a as-salama",
    english: 'Go with peace (Farewell)',
    context: 'Saying goodbye with warmth upon departure.',
  },
];

export const CulturalEtiquetteDeck: React.FC = () => {
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [playingPhrase, setPlayingPhrase] = useState<string | null>(null);

  const toggleFlip = (id: string) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const speakPhrase = (phrase: SpokenPhrase) => {
    setPlayingPhrase(phrase.transliteration);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase.arabic);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;

      utterance.onend = () => {
        setPlayingPhrase(null);
      };
      utterance.onerror = () => {
        setPlayingPhrase(null);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setPlayingPhrase(null), 1200);
    }
  };

  return (
    <div className="space-y-12">
      {/* Etiquette 3D Flip Cards Section */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8C6D23] mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>3D Interactive Etiquette Guide</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#0B2538]">
            Sacred Hospitality & Cultural Customs
          </h3>
          <p className="text-xs sm:text-sm text-[#5C6F84] mt-2">
            Click any card to flip and reveal essential Omani protocol, do’s & don’ts, and respectful traveler secrets.
          </p>
        </div>

        {/* 3D Flip Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ETIQUETTE_CARDS.map((card) => {
            const isFlipped = !!flippedCards[card.id];

            return (
              <div
                key={card.id}
                className="h-[380px] perspective-1000 cursor-pointer select-none group"
                onClick={() => toggleFlip(card.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFlip(card.id);
                  }
                }}
                aria-label={`${card.title}. Click to flip card.`}
              >
                <div
                  className={`relative w-full h-full duration-500 transform-style-3d transition-transform rounded-3xl ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT SIDE */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-white border border-[#E3DAC9] p-6 flex flex-col justify-between shadow-md hover:shadow-xl transition-shadow">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8C6D23]">
                          {card.category}
                        </span>
                        <div className="p-2 rounded-2xl bg-[#F9F7F2] text-[#0B2538] group-hover:scale-110 transition-transform">
                          {card.icon}
                        </div>
                      </div>

                      <h4 className="text-lg font-serif font-bold text-[#0B2538] mt-4 leading-snug">
                        {card.title}
                      </h4>
                      <p className="text-xs font-serif text-[#C5A059] mt-0.5 dir-rtl">
                        {card.arabicTitle}
                      </p>

                      <p className="text-xs text-[#5C6F84] mt-3 leading-relaxed">
                        {card.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EAE6DF] flex items-center justify-between text-xs text-[#8C6D23] font-medium">
                      <span className="flex items-center gap-1.5 group-hover:translate-x-0.5 transition-transform">
                        <RotateCw className="w-3.5 h-3.5" /> Click to flip & read protocol
                      </span>
                      <span className="text-[10px] text-[#A0AEC0]">3D Flip</span>
                    </div>
                  </div>

                  {/* BACK SIDE */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-gradient-to-br from-[#0B2538] to-[#122A3C] text-white p-6 flex flex-col justify-between shadow-xl border border-[#C5A059]/40 overflow-y-auto">
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5C378]">
                          Protocol & Etiquette
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlip(card.id);
                          }}
                          className="text-white/60 hover:text-white p-1"
                          aria-label="Flip back"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Do's */}
                      <div className="mt-3">
                        <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wide flex items-center gap-1 mb-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Respectful Practices
                        </div>
                        <ul className="space-y-1 text-[11px] text-white/90">
                          {card.dos.slice(0, 2).map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-400 font-bold">✓</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Don'ts */}
                      <div className="mt-3">
                        <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wide flex items-center gap-1 mb-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> What to Avoid
                        </div>
                        <ul className="space-y-1 text-[11px] text-white/90">
                          {card.donts.slice(0, 2).map((item, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-rose-400 font-bold">✕</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Insider Secret */}
                    <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-[#E5C378] italic">
                      💡 {card.insiderTip}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Spoken Arabic Phrasebook Section */}
      <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-[#F9F7F2] border border-[#E3DAC9]">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#8C6D23] flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-[#C5A059]" /> Interactive Audio Phrasebook
            </span>
            <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#0B2538] mt-1">
              Essential Spoken Omani Arabic
            </h4>
            <p className="text-xs text-[#5C6F84] mt-1">
              Click the audio icon next to any phrase to hear natural pronunciation via text-to-speech.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ESSENTIAL_PHRASES.map((phrase) => {
            const isSpeaking = playingPhrase === phrase.transliteration;

            return (
              <div
                key={phrase.transliteration}
                className="p-4 rounded-2xl bg-white border border-[#E3DAC9] hover:border-[#C5A059] transition-all flex flex-col justify-between group shadow-sm hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-lg font-serif font-bold text-[#0B2538] dir-rtl text-right">
                      {phrase.arabic}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakPhrase(phrase)}
                      className={`p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition-all cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#C5A059] text-[#0B2538] shadow'
                          : 'bg-[#F2ECE1] text-[#0B2538] hover:bg-[#C5A059] hover:text-[#0B2538]'
                      }`}
                      title="Listen to pronunciation"
                      aria-label={`Listen to ${phrase.transliteration}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs font-semibold text-[#8C6D23] mt-2">
                    {phrase.transliteration}
                  </p>
                  <p className="text-xs font-medium text-[#18222B] mt-0.5">
                    {phrase.english}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#EAE6DF] text-[10px] text-[#5C6F84] italic">
                  {phrase.context}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

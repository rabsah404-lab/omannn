import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Compass,
  ArrowRight,
  Flame,
  Music,
  Utensils,
  Sun,
  Shield,
  Landmark,
  Heart,
  Volume2,
  CheckCircle2,
  Search,
  MapPin,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Building,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GENERATED_IMAGES, DESTINATIONS } from '../data/omanData';
import { ResilientImage } from './ResilientImage';

export type CategoryFilterKey = 'festivals' | 'tombs' | 'mosques' | 'food';

export interface CulturalCatalogItem {
  id: string;
  category: CategoryFilterKey;
  title: string;
  arabicTitle: string;
  cityName: string;
  governorate: string;
  destinationId: string;
  summary: string;
  highlights: string[];
  bestTimingOrSeason: string;
  flavorOrTraditionNote: string;
  image: string;
  badgeTag: string;
}

export const CULTURAL_CATALOG: CulturalCatalogItem[] = [
  // ==========================================================================
  // 1. OCCASIONS & FESTIVALS (🌙)
  // ==========================================================================
  {
    id: 'fest-eid-al-fitr',
    category: 'festivals',
    title: 'Eid Al-Fitr & Eid Al-Adha Celebrations',
    arabicTitle: 'احتفالات عيدي الفطر والأضحى المبارك',
    cityName: 'Nizwa, Rustaq, Bahla & Nationwide',
    governorate: 'Ad Dakhiliyah & All Governorates',
    destinationId: 'nizwa',
    summary:
      'The pinnacle of Omani communal joy. Families gather for communal morning Eid prayers, followed by thunderous Razha sword dances in fort courtyards and the ritual lighting of 48-hour subterranean Shuwa pit fires.',
    highlights: [
      'Razha sword duels and poetry contests (Al-Midan) in fort courtyards',
      'Community unearthing of banana-leaf wrapped pit-roasted Shuwa',
      'Traditional Eid morning goat and cattle markets at Nizwa Souq',
      'Hospitality majlis with fresh Khalas dates, Omani Halwa, and cardamom Kahwa',
    ],
    bestTimingOrSeason: 'Islamic Lunar Calendar (Shawwal & Dhul-Hijjah)',
    flavorOrTraditionNote: 'Communal Shuwa feast, Al-Arsia with sweet Torsha sauce, warm saffron halwa.',
    image: GENERATED_IMAGES.danceTradition,
    badgeTag: 'National Celebration',
  },
  {
    id: 'fest-national-day',
    category: 'festivals',
    title: 'Oman National Day (November 18)',
    arabicTitle: 'اليوم الوطني العماني المجيد (١٨ نوفمبر)',
    cityName: 'Muscat, Sohar, Salalah & All Cities',
    governorate: 'Nationwide Celebration',
    destinationId: 'muscat',
    summary:
      'Cities across the Sultanate are bathed in red, white, and green architectural illumination. Spectacular camel and horse pageants, laser light shows along Mutrah Corniche, and folklore performance troupes honor national heritage.',
    highlights: [
      'Royal cavalry and camel marching parades with traditional Omani music',
      'Illumination of Mutrah Corniche, Al Alam Palace, and Sohar Fort',
      'Spectacular drone and laser shows over coastal harbors',
      'Traditional poetry recitals and maritime dhow flotillas',
    ],
    bestTimingOrSeason: 'November 18–20 annually',
    flavorOrTraditionNote: 'Cardamom Kahwa with date platters, saffron halwa, and festive street foods.',
    image: GENERATED_IMAGES.muscatCoast,
    badgeTag: 'Patriotic Heritage',
  },
  {
    id: 'fest-muscat-nights',
    category: 'festivals',
    title: 'Muscat Nights (Muscat Cultural Festival)',
    arabicTitle: 'ليالي مسقط ومهرجان التراث العماني',
    cityName: 'Muscat (Qurum & Naseem Parks)',
    governorate: 'Muscat Governorate',
    destinationId: 'muscat',
    summary:
      'A multi-week national festival showcasing living heritage villages from all 11 Omani governorates, traditional craftsmen, silver filigree carving, maritime boatbuilding, and nightly folklore performances.',
    highlights: [
      'Recreated Bedouin, mountain, and coastal living heritage villages',
      'Master craftsmen hand-carving silver Khanjars and spinning pottery',
      'Live music concerts, theatrical plays, and international light shows',
      'Traditional food pavilions serving fresh Khobz Ragag, Halwa, and Mishkak',
    ],
    bestTimingOrSeason: 'January to February annually',
    flavorOrTraditionNote: 'Fresh Khobz Ragag with cheese & honey, grilled Meshkak skewers, Karak tea.',
    image: GENERATED_IMAGES.khobzRagagMuscat,
    badgeTag: 'Cultural Festival',
  },
  {
    id: 'fest-khareef-salalah',
    category: 'festivals',
    title: 'Salalah Tourism & Khareef Monsoon Festival',
    cityName: 'Salalah & Dhofar Mountains',
    governorate: 'Dhofar Governorate',
    arabicTitle: 'مهرجان خريف ظفار السياحي بصَلالة',
    destinationId: 'salalah',
    summary:
      'Celebrates the southwestern monsoon that transforms southern Oman into a misty emerald wonderland. Outdoor open-air theaters, Dhofari Al-Bar’ah folk dancing, frankincense markets, and mountain flower trails.',
    highlights: [
      'Outdoor cultural concerts in green amphitheaters shrouded in mountain mist',
      'Traditional Dhofari dagger dance (Al-Bar’ah - UNESCO Intangible Heritage)',
      'Hojari frankincense harvesting displays and perfume souqs at Al Hafa',
      'Travertine waterfall tours and boat excursions in Wadi Darbat',
    ],
    bestTimingOrSeason: 'July 15 to August 31 (Peak Khareef season)',
    flavorOrTraditionNote: 'Fresh green coconut water (Mishli), Dhofari Fatira, and camel milk tea.',
    image: GENERATED_IMAGES.coconutCulture,
    badgeTag: 'Monsoon Celebration',
  },
  {
    id: 'fest-rose-harvest',
    category: 'festivals',
    title: 'Damask Rose Harvest Festival',
    arabicTitle: 'موسم قطاف الورد الجبلي في الجبل الأخضر',
    cityName: 'Jebel Akhdar (Saiq Plateau)',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'jebel-akhdar',
    summary:
      'Centuries-old stone agricultural terraces burst into pink Damask blooms 2,000 meters above sea level. Visitors walk the W18b Three Villages trail and watch local distillers extract pure Omani rosewater in clay ovens.',
    highlights: [
      'Walking through terraced pink rose orchards at Al Aqr and Al Ayn',
      'Visiting traditional mudbrick clay ovens (Dahan) burning wood to distill rosewater',
      'Tasting fresh rosewater-infused mountain tea and local sweets',
      'Dramatic canyon viewpoints overlooking terraced amphitheaters',
    ],
    bestTimingOrSeason: 'Late March to early May (Morning bloom harvest)',
    flavorOrTraditionNote: 'Pure distilled rosewater in Omani Kahwa and Jebel Akhdar mountain honey.',
    image: GENERATED_IMAGES.jebelAkhdar,
    badgeTag: 'Botanical Tradition',
  },
  {
    id: 'fest-sinaw-nizwa-market',
    category: 'festivals',
    title: 'Sinaw & Nizwa Friday Camel & Goat Auctions',
    arabicTitle: 'سوق الجمعة التاريخي ومزاد الماشية والإبل',
    cityName: 'Nizwa & Sinaw',
    governorate: 'Ad Dakhiliyah & Ash Sharqiyah North',
    destinationId: 'nizwa',
    summary:
      'One of the Arabian Peninsula’s most thrilling living trade spectacles. Bedouins in desert attire and town elders gather before dawn to auction thoroughbred goats, sheep, and racing camels in an animated circular arena.',
    highlights: [
      'Fast-paced, spirited bidding arena active since the 17th century',
      'Bedouin herders leading livestock dressed in traditional turbans and khanjars',
      'Adjacent silver souq trading antique Bedouin jewelry, coins, and swords',
      'Traditional potters crafting clay water jugs (Jahla) and date jars',
    ],
    bestTimingOrSeason: 'Every Friday morning from 06:30 to 09:30 AM',
    flavorOrTraditionNote: 'Steaming cups of ginger-cardamom tea and early morning date porridge.',
    image: GENERATED_IMAGES.nizwaFort,
    badgeTag: 'Living Commerce',
  },
  {
    id: 'fest-bidiyah-camel-race',
    category: 'festivals',
    title: 'Bidiyah Desert Camel Racing Festival',
    arabicTitle: 'سباقات الهجن ومهرجان رمال الشرقية ببدية',
    cityName: 'Bidiyah (Sharqiyah Sands Gateway)',
    governorate: 'Ash Sharqiyah North',
    destinationId: 'wahiba-sands',
    summary:
      'Thoroughbred Arabian racing camels gallop at thrilling speeds across custom red desert tracks. Owners follow in 4x4 convoys shouting encouragement, accompanied by Bedouin Taghrooda chanted poetry.',
    highlights: [
      'High-speed camel sprints across wide sandy desert tracks',
      'Bedouin camel chant poetry (Al-Taghrooda - UNESCO recognized)',
      'Evening Bedouin coffee majlis with local breeders under starlit dunes',
      'Traditional handicraft weaving exhibitions made from sheep wool and palm fiber',
    ],
    bestTimingOrSeason: 'November to February (Cool winter desert months)',
    flavorOrTraditionNote: 'Bedouin coal-baked bread (Khobz Khorsan) with ghee and sweet black tea.',
    image: GENERATED_IMAGES.wahibaSands,
    badgeTag: 'Desert Sports',
  },

  // ==========================================================================
  // 2. ANCIENT TOMBS & SACRED WONDERS (🪨 - ALL CITIES & REGIONS)
  // ==========================================================================
  {
    id: 'tomb-nabi-ayoub',
    category: 'tombs',
    title: "Prophet Job's Tomb (Nabi Ayoub Sanctuary)",
    arabicTitle: 'ضريح ومقام نبي الله أيوب عليه السلام',
    cityName: 'Jebel Ittin (Near Salalah)',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Perched high in the misty green Qara Mountains overlooking Salalah, this sacred white-domed sanctuary enshrines the ancient 4-meter tomb of Prophet Job. A preserved stone footprint beside the wall marks where healing waters gushed forth.',
    highlights: [
      'Historic 4-meter-long tomb draped in green silk embroidered with Quranic verses',
      'Miraculous stone footprint in the courtyard marking the biblical/Quranic healing spring',
      'Panoramic mountain vista overlooking Salalah plain and the distant Arabian Sea',
      'Peaceful pilgrimage sanctuary visited with reverence by travelers of all faiths',
    ],
    bestTimingOrSeason: 'Year-round; lush green pastures during the Khareef monsoon',
    flavorOrTraditionNote: 'Respectful silence, shoes removed at the entrance, modest attire mandatory.',
    image: GENERATED_IMAGES.prophetJobTomb,
    badgeTag: 'Prophetic Shrine',
  },
  {
    id: 'tomb-nabi-umran',
    category: 'tombs',
    title: "Prophet Umran's 30-Meter Tomb",
    arabicTitle: 'ضريح نبي الله عمران عليه السلام (أطول قبر بالعالم)',
    cityName: 'Downtown Salalah',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Enclosed within a quiet whitewashed building in central Salalah lies a legendary 30-meter-long sarcophagus, revered in local Dhofari tradition as the burial site of Prophet Umran (father of the Virgin Mary in Islamic tradition).',
    highlights: [
      'Remarkable 30-meter-long continuous silk-draped tomb chamber',
      'Tranquil landscaped gardens filled with fragrant jasmine and bougainvillea',
      'Centuries-old local tradition and folklore celebrating ancient patriarchs',
      'Step-free accessible heritage site located right in the heart of Salalah city',
    ],
    bestTimingOrSeason: 'Open daily; early morning or late afternoon visits',
    flavorOrTraditionNote: 'Fragrant frankincense burning inside the quiet prayer hall.',
    image: GENERATED_IMAGES.prophetJobTomb,
    badgeTag: 'Sacred Monument',
  },
  {
    id: 'tomb-nabi-hood',
    category: 'tombs',
    title: "Prophet Hood's Sacred Sanctuary (Qabr Hood)",
    arabicTitle: 'مقام وضريح نبي الله هود عليه السلام بظفار',
    cityName: 'Dhofar Mountain Valleys',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Deep inside the dramatic limestone mountain valleys of southern Dhofar stands the revered tomb of Prophet Hood, who was sent to the ancient civilization of ‘Ad in the Empty Quarter sands and valleys of Dhofar.',
    highlights: [
      'Ancient pilgrimage shrine nestled in a majestic natural mountain amphitheater',
      'Deep historical connections to the legendary lost city of Ubar (Iram of the Pillars)',
      'Ancient dry-stone prayer structures and natural desert canyon serenity',
      'Cultural reverence preserved by southern Arabian bedouin clans for millennia',
    ],
    bestTimingOrSeason: 'Winter season (October to March) for pleasant canyon hiking',
    flavorOrTraditionNote: 'Fresh dates and cardamom coffee offered by welcoming mountain caretakers.',
    image: GENERATED_IMAGES.prophetJobTomb,
    badgeTag: 'Ancient Prophet',
  },
  {
    id: 'tomb-nabi-saleh',
    category: 'tombs',
    title: "Prophet Saleh's Miraculous Camel Sanctuary",
    arabicTitle: 'مقام وضريح ناقة نبي الله صالح عليه السلام',
    cityName: 'Hasik to Mirbat Coastal Highway',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'A solitary white-domed coastal sanctuary guarding ancient stone tomb markers linked in local Omani lore to the prophetic tradition of Prophet Saleh and the legendary sacred she-camel, overlooking crashing Arabian Sea waves.',
    highlights: [
      'Dramatic coastal clifftop setting flanked by dark granite peaks and turquoise surf',
      'Ancient stone markers and whitewashed dome reflecting golden desert sunlight',
      'Quiet spiritual contemplation point along the remote eastern Dhofar road',
      'Nearby Hasik natural sea caves and seasonal travertine waterfalls',
    ],
    bestTimingOrSeason: 'November to April for clear coastal skies and refreshing ocean breeze',
    flavorOrTraditionNote: 'Savoring hot mint tea with views of migrating sea birds and dolphins.',
    image: GENERATED_IMAGES.surAyjahMosque,
    badgeTag: 'Coastal Shrine',
  },
  {
    id: 'tomb-bat-beehive',
    category: 'tombs',
    title: 'Bat, Al-Khutm & Al-Ayn Beehive Tombs (UNESCO)',
    arabicTitle: 'أضرحة ومدافن بات والخطم والعين (٥٠٠٠ عام)',
    cityName: 'Bat & Al-Ayn (Near Ibri)',
    governorate: 'Ad Dhahirah Governorate',
    destinationId: 'ibri-bat',
    summary:
      'Standing intact for 5,000 years since 2500 BCE, these circular dry-stone beehive tombs represent the world’s most complete Bronze Age necropolis, dramatic against the knife-edge limestone mountain backdrop of Jebel Misht.',
    highlights: [
      'UNESCO World Heritage site with zero modern cement or mortar surviving 50 centuries',
      'Iconic visual alignment of circular dry-stone beehive vaults with Jebel Misht peak',
      'Ancient copper smelting trade settlement of the prehistoric Kingdom of Magan',
      'Rare steatite stone pottery and copper artifacts dating back to 3000 BCE',
    ],
    bestTimingOrSeason: 'Early morning sunrise (06:30 AM) for golden shadows across the stone tombs',
    flavorOrTraditionNote: 'Do not climb on the ancient dry-stone masonry; photography at dawn is unforgettable.',
    image: GENERATED_IMAGES.batBeehiveTombs,
    badgeTag: 'UNESCO Bronze Age',
  },
  {
    id: 'tomb-jaylah',
    category: 'tombs',
    title: 'Jaylah High-Altitude Cylindrical Tombs',
    arabicTitle: 'مدافن الجيلة الأسطورية البرونزية في قمم الحجر',
    cityName: 'Shir Plateau (Al Hajar Mountains)',
    governorate: 'Ash Sharqiyah South / Muscat Divide',
    destinationId: 'wadi-shab',
    summary:
      'Perched dramatically on a wind-swept limestone plateau 2,000 meters above sea level, over 90 towering cylindrical stone towers stand like silent sentinels overlooking the deep canyon of Selma and the Gulf of Oman.',
    highlights: [
      'Towering stone cylinder tombs standing up to 8 meters tall since 2500 BCE',
      'Spectacular 360-degree vistas across high-altitude limestone plateaus and deep gorges',
      'Challenging 4WD mountain trail connecting Quriyat across the Hajar mountains',
      'One of Arabia’s least visited and most mystifying archaeological monuments',
    ],
    bestTimingOrSeason: 'Spring and Autumn (March–April & October–November)',
    flavorOrTraditionNote: 'High-clearance 4WD mandatory; pack warm windproof jackets and plenty of water.',
    image: GENERATED_IMAGES.batBeehiveTombs,
    badgeTag: 'Mountain Mystery',
  },
  {
    id: 'tomb-sumhuram',
    category: 'tombs',
    title: 'Ancient Citadel & Tombs of Sumhuram (Khor Rori)',
    arabicTitle: 'مدينة ومقابر خور روري التاريخية (سمهرم - تراث عالمي)',
    cityName: 'Taqah Coastal Lagoon',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Founded in the 3rd century BCE as the principal frankincense port of the Hadramawt kingdom and linked in legend to the Queen of Sheba. Ancient stone inscriptions, defensive gates, and royal burial vaults overlook the lagoon.',
    highlights: [
      'Ancient South Arabian monumental inscriptions carved into heavy limestone masonry',
      'Archaeological excavation museum showcasing bronze censers, coins, and oil lamps',
      'Tidal estuary lagoon (Khor Rori) teeming with flamingos and migrating shorebirds',
      'UNESCO Land of Frankincense World Heritage registered fortress and harbor',
    ],
    bestTimingOrSeason: 'Late afternoon (16:00–18:00) when sunset gilds the ancient stone walls',
    flavorOrTraditionNote: 'Scent of raw frankincense burning in the on-site educational gallery.',
    image: GENERATED_IMAGES.frankincenseTreesDawkah,
    badgeTag: 'UNESCO Citadel',
  },
  {
    id: 'tomb-bibi-maryam',
    category: 'tombs',
    title: 'Bibi Maryam Mausoleum (Ancient City of Qalhat)',
    arabicTitle: 'ضريح بيبي مريم بمدينة قلهات الأثرية (تراث عالمي)',
    cityName: 'Qalhat (Between Tiwi and Sur)',
    governorate: 'Ash Sharqiyah South',
    destinationId: 'sur',
    summary:
      'The sole surviving landmark of the ancient 13th-century city of Qalhat, built by King Baha al-Din Ayaz for his wife Bibi Maryam. Described in wonder by Marco Polo and Ibn Battuta, its domed coral-stone crypt overlooks the turquoise sea.',
    highlights: [
      'UNESCO World Heritage site recognized for maritime Hormuz trade architecture',
      'Intricate floral stucco carving and vaulted subterranean water cisterns',
      'Clifftop vantage point overlooking the Gulf of Oman where treasure ships once docked',
      'Rich historical lore immortalizing the medieval ruling queen Bibi Maryam',
    ],
    bestTimingOrSeason: 'Morning or late afternoon on the highway route between Muscat and Sur',
    flavorOrTraditionNote: 'A gentle sea breeze whispers through the coral-stone arches of the dome.',
    image: GENERATED_IMAGES.surAyjahMosque,
    badgeTag: 'UNESCO Mausoleum',
  },
  {
    id: 'tomb-zukait',
    category: 'tombs',
    title: 'Zukait Hafit-Period Honeycomb Tombs',
    arabicTitle: 'مدافن زكيت البرونزية القديمة في إزكي',
    cityName: 'Izki Oasis',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'nizwa',
    summary:
      'Perched atop a stark rocky knoll overlooking Izki’s ancient date palm groves, these circular dry-stone tombs date to the Hafit period (3100–2700 BCE), marking the dawn of oasis agriculture in Oman.',
    highlights: [
      'Over a dozen circular Hafit-period stone towers clustered atop a natural hill',
      'Panoramic view over Izki’s date palm oases and the foothills of Jebel Akhdar',
      'Easy access just off the main dual carriageway highway to Nizwa',
      'Direct connection to 5,000 years of copper metallurgy and caravan routes',
    ],
    bestTimingOrSeason: 'October to April; magical golden hour silhouette photography',
    flavorOrTraditionNote: 'Freshly harvested Fardh dates and mountain mint tea in neighboring Nizwa.',
    image: GENERATED_IMAGES.batBeehiveTombs,
    badgeTag: 'Hafit Period',
  },

  // ==========================================================================
  // 4. SPIRITUAL PEACE & FAMOUS MOSQUES FROM EVERY CITY (🕌)
  // ==========================================================================
  {
    id: 'mosq-muscat-grand',
    category: 'mosques',
    title: 'Sultan Qaboos Grand Mosque (Muscat)',
    arabicTitle: 'جامع السلطان قابوس الأكبر بمسقط',
    cityName: 'Muscat (Bawshar)',
    governorate: 'Muscat Governorate',
    destinationId: 'muscat',
    summary:
      'The supreme architectural jewel of Oman. Accommodates 20,000 worshippers across 416,000 square meters. Features a 14-meter Italian crystal chandelier, 1.7-billion-knot hand-loomed Persian carpet, and Carrara marble arcades.',
    highlights: [
      'Hand-woven Persian prayer carpet weighing 21 tons, crafted by 600 master artisans over 4 years',
      'Monumental 14-meter Swarovski crystal chandelier with 1,122 bulbs and 24k gold plating',
      'Pristine white marble courtyards reflecting turquoise skies and carved arabesque archways',
      'Welcoming Islamic Information Center offering free dates, kahwa, and cultural dialogue',
    ],
    bestTimingOrSeason: 'Saturday to Thursday: 08:00 AM – 11:00 AM (Non-Muslim visitor hours)',
    flavorOrTraditionNote: 'Modest dress mandatory: full ankle & wrist coverage, headscarf for women.',
    image: GENERATED_IMAGES.attireArchitecture,
    badgeTag: 'National Masterpiece',
  },
  {
    id: 'mosq-muscat-al-ameen',
    category: 'mosques',
    title: 'Mohammed Al Ameen Mosque',
    arabicTitle: 'جامع محمد الأمين بمسقط (القبة الذهبية المضيئة)',
    cityName: 'Muscat (Bawshar Heights)',
    governorate: 'Muscat Governorate',
    destinationId: 'muscat',
    summary:
      'Perched high on a natural plateau 62 meters above the city, its gleaming golden illuminated domes and carved Omani desert-stone facades radiate a majestic nocturnal glow across Muscat’s highway corridors.',
    highlights: [
      'Gleaming golden illuminated domes visible from across the capital city skyline',
      'Over 3,000 square meters of hand-carved floral desert-stone wall friezes',
      'Panoramic nocturnal terrace overlooking Muscat’s mountains and sea',
      'Serene, contemplative prayer halls welcoming daily community worshippers',
    ],
    bestTimingOrSeason: 'Twilight and evening (17:30–21:00) when domes glow warmly',
    flavorOrTraditionNote: 'Observe evening Maghrib or Isha prayer calls echoing across the valley.',
    image: GENERATED_IMAGES.attireArchitecture,
    badgeTag: 'Golden Domes',
  },
  {
    id: 'mosq-sohar-grand',
    category: 'mosques',
    title: 'Sultan Qaboos Mosque Sohar',
    arabicTitle: 'جامع السلطان قابوس بصحار (التحفة الفيروزية)',
    cityName: 'Sohar',
    governorate: 'Al Batinah North',
    destinationId: 'sohar',
    summary:
      'A magnificent homage to Central Asian and Islamic maritime aesthetics, distinguished by its grand turquoise Uzbek-style tiled dome, hand-carved teak doors, and expansive arcaded courtyards in historic Sohar.',
    highlights: [
      'Striking turquoise and gold-leaf dome inspired by historic Samarkand artistry',
      'Four soaring minarets commanding the Al Batinah coastal highway',
      'Spacious marble ablution gardens cooled by fragrant jasmine and palm trees',
      'Rich cultural library housing thousands of classical Omani theological treatises',
    ],
    bestTimingOrSeason: 'Morning visiting hours (08:00–11:00 AM) or sunset twilight',
    flavorOrTraditionNote: 'Savoring hot Karak tea and fresh halwa at the nearby Sohar Corniche.',
    image: GENERATED_IMAGES.soharTurquoiseMosque,
    badgeTag: 'Turquoise Jewel',
  },
  {
    id: 'mosq-nizwa-grand',
    category: 'mosques',
    title: 'Sultan Qaboos Mosque Nizwa',
    arabicTitle: 'جامع السلطان قابوس بنزوى (عاصمة الإسلام)',
    cityName: 'Nizwa',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'nizwa',
    summary:
      'Nestled beside the historic palm oasis and UNESCO-recognized Falaj Daris. Its warm sand-hued domes and elegant geometric arches mirror the architectural dignity of the ancient Imamate capital.',
    highlights: [
      'Sandstone domes harmonizing with 17th-century Nizwa Fort and date palm groves',
      'Intricate timber ceilings crafted from Burmese teak and local palm trunks',
      'Central reflecting pools fed by ancient subterranean aflaj water channels',
      'Welcoming prayer hall accommodating over 10,000 worshippers during Eid',
    ],
    bestTimingOrSeason: 'Friday mornings during the bustling Nizwa souq market',
    flavorOrTraditionNote: 'Pair with early morning visits to the Friday livestock auction and date market.',
    image: GENERATED_IMAGES.nizwaFort,
    badgeTag: 'Historic Oasis',
  },
  {
    id: 'mosq-nizwa-shawadhna',
    category: 'mosques',
    title: 'Masjid Al Shawadhna (Historic 7th-Century Mosque)',
    arabicTitle: 'مسجد الشواذنة الأثري بنزوى (القرن السابع الميلادي)',
    cityName: 'Al Aqr Historic Quarter, Nizwa',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'nizwa',
    summary:
      'Founded in the 7th century CE (7 AH) during the lifetime of the Prophet’s companions, this is one of the oldest Islamic sites in the world. Its breathtaking 1529 CE carved gypsum mihrab is a masterwork of medieval Islamic art.',
    highlights: [
      'One of the oldest continuously prayed-in mosques in human history (founded 7 AH / 628 CE)',
      'Intricately carved gypsum mihrab completed in 1529 CE by master Isa bin Abdullah',
      'Ancient mudbrick alleyway setting inside the fortified village of Al Aqr',
      'Quiet, deeply spiritual sanctuary of Islamic scholarship and contemplation',
    ],
    bestTimingOrSeason: 'Walk through Al Aqr heritage quarter in the cool morning or late afternoon',
    flavorOrTraditionNote: 'Ancient stone walls naturally regulate temperature without air conditioning.',
    image: GENERATED_IMAGES.nizwaFort,
    badgeTag: '7th-Century Relic',
  },
  {
    id: 'mosq-salalah-grand',
    category: 'mosques',
    title: 'Sultan Qaboos Mosque Salalah',
    arabicTitle: 'جامع السلطان قابوس بصَلالة (لؤلؤة الجنوب)',
    cityName: 'Downtown Salalah',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'The spiritual heart of southern Oman, featuring dazzling white marble facades, twin 56-meter minarets, and crystal chandeliers that shimmer in contrast with Salalah’s tropical coconut and frankincense groves.',
    highlights: [
      'Twin 56-meter soaring minarets and polished marble prayer courts',
      'Cool, tranquil interior hall adorned with gold-leaf inscriptions and red Persian rugs',
      'Located within walking distance of central frankincense markets and fruit stalls',
      'Community hub for southern Oman’s spiritual gatherings and Eid celebrations',
    ],
    bestTimingOrSeason: 'Morning visitor hours (Sat–Thu 08:00–11:00 AM)',
    flavorOrTraditionNote: 'Follow your visit with freshly cracked chilled coconut water (Mishli) on Sultan Qaboos St.',
    image: GENERATED_IMAGES.attireArchitecture,
    badgeTag: 'Dhofar Landmark',
  },
  {
    id: 'mosq-khasab',
    category: 'mosques',
    title: 'Sultan Qaboos Mosque Khasab',
    arabicTitle: 'جامع السلطان قابوس بخصب (مضيق هرمز)',
    cityName: 'Khasab',
    governorate: 'Musandam Governorate',
    destinationId: 'musandam',
    summary:
      'Commanding the harbor entrance of Musandam, where 2,000-meter limestone mountains plunge into the turquoise Strait of Hormuz. Its arched colonnades offer a peaceful sanctuary between rugged fjord excursions.',
    highlights: [
      'Dramatic backdrop of towering barren limestone cliffs behind gleaming white domes',
      'Spacious marble courtyards cooled by sea breezes from the Strait of Hormuz',
      'Harmonious blend of traditional Omani fortified architecture and modern craft',
      'Close proximity to Khasab traditional wooden dhow harbor and dolphin fjords',
    ],
    bestTimingOrSeason: 'October to April for refreshing coastal breezes and dhow cruises',
    flavorOrTraditionNote: 'Taste fresh Musandam kingfish and dates after touring the harbor.',
    image: GENERATED_IMAGES.muscatCoast,
    badgeTag: 'Fjord Sanctuary',
  },
  {
    id: 'mosq-sur-ayjah',
    category: 'mosques',
    title: 'Al Ayjah Coastal Mosque & Harbor Minaret',
    arabicTitle: 'مسجد ومنارة العيجة التاريخية في صور',
    cityName: 'Sur (Al Ayjah Peninsula)',
    governorate: 'Ash Sharqiyah South',
    destinationId: 'sur',
    summary:
      'An iconic whitewashed seaside mosque guarding the entrance to Khor Al Batah lagoon in Sur. Its graceful minaret stands adjacent to the historic Al Ayjah lighthouse and active wooden dhow boatbuilding shipyards.',
    highlights: [
      'Charming seaside setting with views of wooden dhows sailing through the inlet',
      'Whitewashed watchtowers and traditional Omani merchant houses nearby',
      'Evening call to prayer echoing across the calm turquoise waters of the lagoon',
      'Connected to Sur town center via the scenic Khor Al Batah suspension bridge',
    ],
    bestTimingOrSeason: 'Late afternoon at sunset (16:30–18:00) when harbor waters turn gold',
    flavorOrTraditionNote: 'Walk to the dhow shipyards to watch craftsmen carving teak boat hulls by hand.',
    image: GENERATED_IMAGES.surAyjahMosque,
    badgeTag: 'Maritime Beacon',
  },
  {
    id: 'mosq-rustaq-castle',
    category: 'mosques',
    title: 'Ancient Fortress Mosque of the Imamate',
    arabicTitle: 'مسجد قلعة الرستاق التاريخي (دولة اليعاربة)',
    cityName: 'Rustaq',
    governorate: 'Al Batinah South',
    destinationId: 'rustaq-nakhal',
    summary:
      'Enclosed within the formidable four-towered keep of Rustaq Fort, this ancient mosque was the spiritual and political seat of Imam Nasir bin Murshid who unified Oman in the 17th century. Fed by natural subterranean thermal aflaj.',
    highlights: [
      'Subterranean natural spring water channels flowing through historic ablution courts',
      'Thick ancient stone and gypsum walls engineered to withstand cannon fire',
      'Tombs of legendary Omani imams buried within the castle grounds',
      'Adjacent to the therapeutic 45°C natural sulphur hot springs of Ain Al Kasfah',
    ],
    bestTimingOrSeason: 'Morning visits followed by a soak in Ain Al Kasfah hot springs',
    flavorOrTraditionNote: 'Taste sweet Omani dates with warm tea in shaded date-palm plantations nearby.',
    image: GENERATED_IMAGES.nizwaFort,
    badgeTag: 'Imamate Stronghold',
  },

  // ==========================================================================
  // 5. FOODS & DRINKS ACROSS EVERY CITY (🍲)
  // ==========================================================================
  {
    id: 'food-sohar-shuwa',
    category: 'food',
    title: 'Authentic 48-Hour Subterranean Shuwa',
    arabicTitle: 'الشواء العماني الأصيل المدفون في حفرة الجمر',
    cityName: 'Sohar & Al Batinah',
    governorate: 'Al Batinah North',
    destinationId: 'sohar',
    summary:
      'Oman’s ultimate ceremonial feast. Whole prime goat or lamb is coated in Al-Tabil marinade (red vinegar, dried limes, cumin, coriander, and date syrup), wrapped in banana leaves, sewn into date-palm sacks (Khisheh), and slow-cooked in subterranean sand pits over acacia coals for 48 hours.',
    highlights: [
      'Cooked 24–48 hours underground until meat falls effortlessly off the bone',
      'Deep, smoky, savory, and sweet flavor infused with banana leaves and date syrup',
      'Served communally over mounds of steaming saffron-infused basmati rice',
      'The centerpiece of every Omani family Eid, National Day, and wedding banquet',
    ],
    bestTimingOrSeason: 'Eid celebrations, weddings, and specialty heritage kitchens year-round',
    flavorOrTraditionNote: 'Eat with your right hand; pair with sweet Torsha sauce and hot Omani Kahwa.',
    image: GENERATED_IMAGES.foodAndDates,
    badgeTag: 'Signature Feast',
  },
  {
    id: 'food-salalah-fatira',
    category: 'food',
    title: 'Salalah Flaky Pan-Fried Fatira',
    arabicTitle: 'فطيرة صلالة الظفارية المورقة بالجبن والعسل',
    cityName: 'Salalah & Dhofar Coast',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'A legendary southern comfort street food. Unleavened dough is spun and stretched paper-thin on a sizzling hot griddle, then folded into multiple crispy golden layers filled with melted Kraft cheese, egg, wild honey, or spiced minced beef.',
    highlights: [
      'Flaky, buttery, crisp exterior with gooey melted cheese and sweet honey inside',
      'Prepared fresh to order right before your eyes by skilled Dhofari bakers',
      'Available across evening food stalls along Al Hafa and Salalah night souqs',
      'The ultimate late-night street snack popular after seaside walks',
    ],
    bestTimingOrSeason: 'Evenings from 17:00 till midnight at Salalah street stalls',
    flavorOrTraditionNote: 'Order the classic "Jebn wa Asal" (cheese and honey) with hot Karak tea.',
    image: GENERATED_IMAGES.salalahFatiraMeshkak,
    badgeTag: 'Dhofar Street Food',
  },
  {
    id: 'food-salalah-camel-meshkak',
    category: 'food',
    title: 'Dhofari Charcoal Camel Meshkak',
    arabicTitle: 'مشكاك لحم الإبل الظفاري بالتمر الهندي',
    cityName: 'Salalah & Ittin Mountains',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Tender bite-sized pieces of fresh camel meat marinated in garlic, dried limes, red vinegar, and tamarind paste, skewered on bamboo sticks and grilled over intense acacia charcoal flames in mountain roadside stalls.',
    highlights: [
      'Lean, tender camel meat seasoned with tangy tamarind and spicy chili marinade',
      'Sizzled to order over glowing charcoal embers in misty Jebel Ittin food pavilions',
      'Served with warm Khobz Omani flatbread and fiery garlic chili dip',
      'A beloved Dhofari tradition enjoyed under cool Khareef mountain breezes',
    ],
    bestTimingOrSeason: 'Late afternoon to evening at Jebel Ittin and Hafa food stalls',
    flavorOrTraditionNote: 'Pair with ice-cold fresh sugarcane juice or hot camel milk tea.',
    image: GENERATED_IMAGES.salalahFatiraMeshkak,
    badgeTag: 'Charcoal Skewers',
  },
  {
    id: 'food-salalah-coconut-mishli',
    category: 'food',
    title: 'Fresh Salalah Mishli Green Coconut Water',
    arabicTitle: 'عصير النارجيل الأخضر البارد (المشلي) مع اللب',
    cityName: 'Salalah Thatched Fruit Stands',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Chilled fresh green coconuts plucked straight from local Salalah groves. Cut open with a swift machete slice to sip pure, electrolyte-rich sweet water, followed by spooning the delicate white coconut jelly inside.',
    highlights: [
      'Pure natural tropical hydration with zero additives, cold from the husk',
      'Sweet, delicate flavor unique to Dhofar’s coastal monsoon microclimate',
      'Vendor splits the shell in half so you can scoop out the soft coconut custard',
      'Sold at traditional palm-thatched stands for roughly 1 OMR',
    ],
    bestTimingOrSeason: 'Morning to evening year-round; essential during summer trips',
    flavorOrTraditionNote: 'Follow with fresh local ladyfinger bananas and ripe mountain papayas.',
    image: GENERATED_IMAGES.coconutCulture,
    badgeTag: 'Natural Hydration',
  },
  {
    id: 'food-salalah-soup',
    category: 'food',
    title: 'Dhofari Spiced Bone-Marrow Meat Soup',
    arabicTitle: 'شوربة ومرق اللحم الظفاري بالأعشاب والبهارات',
    cityName: 'Salalah & Mirbat',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'A restorative, deeply spiced meat broth simmered for hours with beef or camel bone marrow, black peppercorns, cardamom pods, turmeric, dried lime, and wild herbs collected from the Qara mountains.',
    highlights: [
      'Rich, warming bone-marrow broth packed with robust collagen and wild spices',
      'Traditionally served before main feasts or in misty mountain evenings',
      'Garnished with fresh coriander, a squeeze of local lime, and warm flatbread',
      'A beloved staple in Dhofari households during cool Khareef rain showers',
    ],
    bestTimingOrSeason: 'Evening dinner or during rainy monsoon days in Dhofar',
    flavorOrTraditionNote: 'Drink hot straight from the bowl or dip torn pieces of fresh Khobz Ragag.',
    image: GENERATED_IMAGES.dhofariSpicedSoup,
    badgeTag: 'Restorative Broth',
  },
  {
    id: 'food-salalah-camel-karak',
    category: 'food',
    title: 'Fresh Camel Milk Karak Tea',
    arabicTitle: 'شاي كرك طازج بحليب النوق والزعفران',
    cityName: 'Salalah & Desert Foothills',
    governorate: 'Dhofar Governorate',
    destinationId: 'salalah',
    summary:
      'Strong black tea brewed with freshly milked morning camel milk, crushed green cardamom pods, and saffron. Naturally sweet, creamy, and packed with vitamins, served in steaming glasses at sunrise roadside stalls.',
    highlights: [
      'Fresh raw camel milk boiled with strong black tea leaves and whole spices',
      'Naturally lower in fat and higher in iron and vitamin C than cow milk',
      'Served steaming hot in glass cups with a frothy, velvety foam top',
      'The quintessential sunrise pick-me-up for Dhofari bedouin and travelers alike',
    ],
    bestTimingOrSeason: 'Early morning (06:00–08:30 AM) at mountain tea stops',
    flavorOrTraditionNote: 'Pair with warm freshly baked Omani bread or fresh Khalas dates.',
    image: GENERATED_IMAGES.foodAndDates,
    badgeTag: 'Morning Brew',
  },
  {
    id: 'food-sohar-machboos',
    category: 'food',
    title: 'Gulf Kingfish Machboos (Fish Biryani)',
    arabicTitle: 'مكبوس سمك الكنعاد الطازج بالأرز البسمتي المعطر',
    cityName: 'Sohar & Al Batinah Coast',
    governorate: 'Al Batinah North',
    destinationId: 'sohar',
    summary:
      'The crown jewel of coastal Omani lunch tables. Fresh Kingfish steaks from the Gulf of Oman are rubbed in turmeric and cumin, seared, and layered into long-grain basmati rice simmered in a spiced fish and dried lime broth.',
    highlights: [
      'Steaming basmati rice infused with Loomi Sahari (black sun-dried Omani limes)',
      'Thick, succulent Kingfish steaks crisped with coriander and garlic crust',
      'Topped with golden fried onions, toasted slivered almonds, and raisins',
      'Served with Dakkous (spicy tomato garlic salsa) and fresh cucumber salad',
    ],
    bestTimingOrSeason: 'Traditional midday Friday family lunch (13:00–15:00)',
    flavorOrTraditionNote: 'Break the black lime open to release its citrusy, smoky aroma into the rice.',
    image: GENERATED_IMAGES.kingfishMachboosSohar,
    badgeTag: 'Coastal Machboos',
  },
  {
    id: 'food-nizwa-dates-kahwa',
    category: 'food',
    title: 'Khalas Dates & Cardamom Kahwa Majlis',
    arabicTitle: 'تمر خلاص الفاخر وقهوة الكرم والضيافة العمانية',
    cityName: 'Nizwa & Ad Dakhiliyah Oasis',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'nizwa',
    summary:
      'The golden standard of Omani hospitality. Freshly picked Khalas dates (rich, sticky honey flavor) and dark Fardh dates served alongside piping-hot Omani Kahwa, lightly roasted and scented with cardamom, rosewater, and saffron.',
    highlights: [
      'Over 250 date varieties grown in ancient aflaj-irrigated palm oases',
      'Kahwa brewed from green coffee beans scented with ground cardamom and saffron',
      'The Finjan Shake etiquette: gently tilt and shake your cup when satisfied',
      'Offered unconditionally to every guest entering an Omani home, hotel, or shop',
    ],
    bestTimingOrSeason: 'Anytime of day; central to welcoming guests in every Omani majlis',
    flavorOrTraditionNote: 'Eat the date first, then take a sip of hot Kahwa to balance the sweetness.',
    image: GENERATED_IMAGES.foodAndDates,
    badgeTag: 'Royal Hospitality',
  },
  {
    id: 'food-nizwa-madrouba',
    category: 'food',
    title: 'Nizwa Madrouba Savory Chicken Porridge',
    arabicTitle: 'المضروبة العمانية التقليدية بالدجاج والليمون المجفف',
    cityName: 'Nizwa & Bahla',
    governorate: 'Ad Dakhiliyah Governorate',
    destinationId: 'nizwa',
    summary:
      'A comforting, ancient recipe meaning "beaten." Rice, shredded chicken, tomatoes, onions, garlic, and Loomi are slow-cooked for hours in clay pots and vigorously beaten with a wooden paddle into a smooth, savory velvet texture.',
    highlights: [
      'Hearty, rich texture similar to risotto or congee, infused with Omani spices',
      'Drizzled with hot melted clarified ghee (Dihan Qatari) and fried onions',
      'Deeply comforting dinner dish favored during Ramadan and chilly mountain nights',
      'Cooked traditionally in earthen clay pots over low charcoal flames',
    ],
    bestTimingOrSeason: 'Evening dinner or during winter evenings in the Al Hajar foothills',
    flavorOrTraditionNote: 'Enjoy hot with a spoon or scoop with fresh flatbread.',
    image: GENERATED_IMAGES.dhofariSpicedSoup,
    badgeTag: 'Ancient Comfort',
  },
  {
    id: 'food-muscat-khobz-ragag',
    category: 'food',
    title: 'Khobz Ragag with Chips Oman & Kraft Cheese',
    arabicTitle: 'خبز الرقاق المقرمش بجبن كرافت وبطاطس عمان',
    cityName: 'Muscat Waterfront & Street Cafes',
    governorate: 'Muscat Governorate',
    destinationId: 'muscat',
    summary:
      'Oman’s iconic modern-meets-traditional street sensation. Paper-thin crispy crepe-like bread is smeared across a piping-hot convex iron griddle, spread with melted Kraft cream cheese, crushed spicy Chips Oman, and a drizzle of honey.',
    highlights: [
      'Ultra-crisp, featherweight wafer bread cooked in seconds over hot iron plates',
      'Addictive contrast between creamy cheese, spicy chili Chips Oman, and honey',
      'Beloved by all generations across Muscat’s waterfront corniche kiosks',
      'Costs less than 1 OMR and pairs faultlessly with a cup of hot Karak tea',
    ],
    bestTimingOrSeason: 'Morning breakfast or late-night seaside snacking along Mutrah Corniche',
    flavorOrTraditionNote: 'Ask for "Jebn wa Batata wa Asal" for the ultimate sweet-savory crunch.',
    image: GENERATED_IMAGES.khobzRagagMuscat,
    badgeTag: 'Iconic Snack',
  },
  {
    id: 'food-sur-qabooli',
    category: 'food',
    title: 'Sur Yellowfin Tuna Qabooli',
    arabicTitle: 'قبولي سمك التونة الطازج من ميناء صور',
    cityName: 'Sur Maritime Quarter',
    governorate: 'Ash Sharqiyah South',
    destinationId: 'sur',
    summary:
      'Sur’s celebrated maritime rice feast. Yellowfin tuna landed hours earlier at the harbor wharves is seared with dried lime and turmeric, presented over fragrant rice simmered with whole cloves, cinnamon, chickpeas, and golden onions.',
    highlights: [
      'Fresh line-caught Arabian Sea yellowfin tuna with firm, succulent flakes',
      'Rice seasoned with whole spices traded along ancient spice dhow routes to Zanzibar',
      'Garnished with soft spiced chickpeas, sweet golden sultanas, and fried onions',
      'Traditional celebratory meal for Sur shipwrights and maritime families',
    ],
    bestTimingOrSeason: 'Lunchtime after visiting the Sur dhow building shipyards',
    flavorOrTraditionNote: 'Enjoy alongside freshly pickled mango (Achar) and lime wedges.',
    image: GENERATED_IMAGES.kingfishMachboosSohar,
    badgeTag: 'Maritime Qabooli',
  },
  {
    id: 'food-desert-khobz-khorsan',
    category: 'food',
    title: 'Bedouin Ember Bread (Khobz Khorsan)',
    arabicTitle: 'خبز الجمر البدوي الطازج في رمال الشرقية',
    cityName: 'Wahiba Sands (Sharqiyah Sands)',
    governorate: 'Ash Sharqiyah North',
    destinationId: 'wahiba-sands',
    summary:
      'Unleavened wheat flour dough kneaded with water and salt, patted into thick round cakes, and placed directly into glowing red acacia wood coals buried under hot desert sand. Once baked, the loaf is dusted off and served steaming hot.',
    highlights: [
      'Baked directly in natural acacia embers under hot desert sand with zero ovens',
      'Crusty, smoky exterior with a steaming, soft, warm bready center',
      'Torn apart by hand around the campfire and dipped in clarified ghee or wild honey',
      'Accompanied by freshly brewed sweet black tea steeped over campfire embers',
    ],
    bestTimingOrSeason: 'Evening desert dinner under the starry night sky of Wahiba Sands',
    flavorOrTraditionNote: 'Best enjoyed sitting on woven wool rugs beside a crackling desert campfire.',
    image: GENERATED_IMAGES.bedouinEmberBread,
    badgeTag: 'Campfire Heritage',
  },
];

export const MoreAboutOmanSection: React.FC = () => {
  const { navigate, addDestinationToActiveTrip, showToast } = useApp();

  // Active Category Selection
  const [activeCategory, setActiveCategory] = useState<CategoryFilterKey>('festivals');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Horizontal Tab Scroll navigation state
  const tabScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(true);

  const checkScrollState = () => {
    if (tabScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabScrollRef.current;
      setCanScrollLeft(scrollLeft > 12);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 12);
    }
  };

  useEffect(() => {
    checkScrollState();
    const handleResize = () => checkScrollState();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabScrollRef.current) {
      const amount = direction === 'left' ? -300 : 300;
      tabScrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
      setTimeout(checkScrollState, 350);
    }
  };

  const handleSelectCategory = (cat: CategoryFilterKey, e?: React.MouseEvent<HTMLButtonElement>) => {
    setActiveCategory(cat);
    setSearchQuery('');
    if (e?.currentTarget) {
      e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    setTimeout(checkScrollState, 300);
  };

  // Micro-features state
  const [rhythmPlaying, setRhythmPlaying] = useState<boolean>(false);
  const [coffeeCupCount, setCoffeeCupCount] = useState<number>(1);
  const [isShakingFinjan, setIsShakingFinjan] = useState<boolean>(false);

  // Filtered items based on category and search query
  const filteredCatalogItems = useMemo(() => {
    return CULTURAL_CATALOG.filter((item) => {
      const matchesCategory = item.category === activeCategory;
      if (!searchQuery.trim()) return matchesCategory;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        item.title.toLowerCase().includes(q) ||
        item.arabicTitle.toLowerCase().includes(q) ||
        item.cityName.toLowerCase().includes(q) ||
        item.governorate.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.flavorOrTraditionNote.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q));

      // If search query is active, check across category if requested, or filter within
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Overall category counts for badges
  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilterKey, number> = {
      festivals: 0,
      tombs: 0,
      mosques: 0,
      food: 0,
    };
    CULTURAL_CATALOG.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, []);

  // Web Audio Razha drum synthesizer
  const handleToggleDrumRhythm = () => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      const playBeat = (time: number, freq: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(30, time + duration);
        gain.gain.setValueAtTime(0.35, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + duration);
      };

      const now = ctx.currentTime;
      playBeat(now, 160, 0.28);
      playBeat(now + 0.22, 110, 0.35);
      playBeat(now + 0.44, 180, 0.22);
      playBeat(now + 0.66, 95, 0.45);

      setRhythmPlaying(true);
      setTimeout(() => setRhythmPlaying(false), 900);
    } catch {
      // Audio fallback
    }
  };

  // Coffee finjan shake
  const handlePourOrShakeCoffee = () => {
    if (isShakingFinjan) {
      setIsShakingFinjan(false);
      setCoffeeCupCount(1);
      showToast('You accepted a fresh cup of Omani Kahwa with cardamom & dates!', 'info');
    } else if (coffeeCupCount >= 3) {
      setIsShakingFinjan(true);
      showToast('You gently shook your Finjan cup! Host acknowledges you are satisfied.', 'success');
    } else {
      setCoffeeCupCount((prev) => prev + 1);
      showToast(`Poured cup #${coffeeCupCount + 1} of steaming Omani Kahwa!`, 'info');
    }
  };

  return (
    <section
      id="more-about-oman"
      className="relative bg-gradient-to-b from-[#F9F7F2] via-[#F4EFE6] to-[#ECE5D8] border-t border-[#E2DBD0] py-16 sm:py-20 px-4 sm:px-6 lg:px-12 text-[#18222B] overflow-hidden"
    >
      {/* Decorative Traditional Arabesque Pattern Background */}
      <div
        className="absolute top-0 right-0 w-96 h-96 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, #0B2538 10%, transparent 11%)`,
          backgroundSize: '24px 24px',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto space-y-14 relative z-10">
        {/* ===================================================================
            SECTION HEADER
        =================================================================== */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E2DBD0] pb-8">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B8863B]">
              <Sparkles className="w-4 h-4 text-[#B8863B]" />
              <span>Living Culture · Sacred Heritage · Authentic Flavors</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0B2538] leading-tight">
              More About Oman: Living Traditions & Wonders
            </h2>
            <p className="font-serif italic text-lg text-[#0F766E] tracking-wide">
              عُمان الأصالة والتراث العريق — شموخ القلاع وكرم الضيافة
            </p>
            <p className="text-sm text-[#4E5D6C] leading-relaxed">
              Discover authentic celebrations, ancient prophetic tombs, magnificent mosques from every city, and mouthwatering culinary feasts spanning Sohar, Salalah, Muscat, and Nizwa.
            </p>
          </div>

          {/* Quick Stats Banner */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="px-3.5 py-2 rounded-xl bg-white border border-[#E2DBD0] text-[#0B2538] font-medium shadow-xs">
              <span className="text-[#0F766E] font-bold">{CULTURAL_CATALOG.length}</span> Verified Cultural Landmarks
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#0B2538] text-white font-medium shadow-xs">
              11 Official Governorates
            </div>
          </div>
        </div>

        {/* ===================================================================
            THE 4 CURATED CULTURAL HEADINGS / TABS WITH HORIZONTAL SCROLL
        =================================================================== */}
        <div className="space-y-6">
          {/* Top Header & Scroll Controls */}
          <div className="flex items-center justify-between gap-4 border-b border-[#E2DBD0]/60 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0B2538]">
                Explore Cultural Dimensions:
              </span>
              <span className="hidden sm:inline-block text-[11px] text-[#64748B]">
                (Scroll left/right or use arrows to view all 4 categories)
              </span>
            </div>

            {/* Left / Right Scroll Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollTabs('left')}
                disabled={!canScrollLeft}
                aria-label="Scroll categories left"
                className={`p-2 min-w-[44px] min-h-[44px] rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                  canScrollLeft
                    ? 'bg-white border-[#E2DBD0] text-[#0B2538] hover:bg-[#0B2538] hover:text-white shadow-xs'
                    : 'bg-white/40 border-[#E2DBD0]/50 text-[#CBD5E1] cursor-not-allowed opacity-40'
                }`}
                title="Scroll categories left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTabs('right')}
                disabled={!canScrollRight}
                aria-label="Scroll categories right"
                className={`p-2 min-w-[44px] min-h-[44px] rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                  canScrollRight
                    ? 'bg-white border-[#E2DBD0] text-[#0B2538] hover:bg-[#0B2538] hover:text-white shadow-xs'
                    : 'bg-white/40 border-[#E2DBD0]/50 text-[#CBD5E1] cursor-not-allowed opacity-40'
                }`}
                title="Scroll categories right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Full-Width Horizontal Scrollable Tab Bar */}
          <div className="relative">
            {/* Left Edge Gradient Fade */}
            {canScrollLeft && (
              <div
                className="pointer-events-none absolute left-0 top-0 bottom-3 w-10 bg-gradient-to-r from-[#F4EFE6] to-transparent z-10"
                aria-hidden="true"
              />
            )}

            {/* Right Edge Gradient Fade */}
            {canScrollRight && (
              <div
                className="pointer-events-none absolute right-0 top-0 bottom-3 w-10 bg-gradient-to-l from-[#F4EFE6] to-transparent z-10"
                aria-hidden="true"
              />
            )}

            <div
              ref={tabScrollRef}
              onScroll={checkScrollState}
              className="flex items-center gap-3 overflow-x-auto pb-3 pt-1 scroll-smooth focus:outline-none focus:ring-1 focus:ring-[#0B2538]/20 rounded-xl"
              tabIndex={0}
              aria-label="Cultural categories scroll list"
            >
              <button
                type="button"
                onClick={(e) => handleSelectCategory('festivals', e)}
                className={`px-4 py-3 min-h-[44px] rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer shadow-xs ${
                  activeCategory === 'festivals'
                    ? 'bg-[#0B2538] text-white ring-2 ring-[#0B2538]/20 shadow-md'
                    : 'bg-white border border-[#E2DBD0] text-[#4E5D6C] hover:text-[#0B2538] hover:border-[#0B2538]'
                }`}
              >
                <span className="text-base">🌙</span>
                <span>Occasions & Festivals</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    activeCategory === 'festivals' ? 'text-[#E8D5B5]' : 'text-[#4E5D6C]'
                  }`}
                >
                  ({categoryCounts.festivals})
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => handleSelectCategory('tombs', e)}
                className={`px-4 py-3 min-h-[44px] rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer shadow-xs ${
                  activeCategory === 'tombs'
                    ? 'bg-[#0B2538] text-white ring-2 ring-[#0B2538]/20 shadow-md'
                    : 'bg-white border border-[#E2DBD0] text-[#4E5D6C] hover:text-[#0B2538] hover:border-[#0B2538]'
                }`}
              >
                <span className="text-base">🪨</span>
                <span>Ancient Tombs & Sacred Wonders</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    activeCategory === 'tombs' ? 'text-[#E8D5B5]' : 'text-[#4E5D6C]'
                  }`}
                >
                  ({categoryCounts.tombs})
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => handleSelectCategory('mosques', e)}
                className={`px-4 py-3 min-h-[44px] rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer shadow-xs ${
                  activeCategory === 'mosques'
                    ? 'bg-[#0B2538] text-white ring-2 ring-[#0B2538]/20 shadow-md'
                    : 'bg-white border border-[#E2DBD0] text-[#4E5D6C] hover:text-[#0B2538] hover:border-[#0B2538]'
                }`}
              >
                <span className="text-base">🕌</span>
                <span>Famous Mosques Across Cities</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    activeCategory === 'mosques' ? 'text-[#E8D5B5]' : 'text-[#4E5D6C]'
                  }`}
                >
                  ({categoryCounts.mosques})
                </span>
              </button>

              <button
                type="button"
                onClick={(e) => handleSelectCategory('food', e)}
                className={`px-4 py-3 min-h-[44px] rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer shadow-xs ${
                  activeCategory === 'food'
                    ? 'bg-[#0B2538] text-white ring-2 ring-[#0B2538]/20 shadow-md'
                    : 'bg-white border border-[#E2DBD0] text-[#4E5D6C] hover:text-[#0B2538] hover:border-[#0B2538]'
                }`}
              >
                <span className="text-base">🍲</span>
                <span>Foods & Drinks of Every City</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    activeCategory === 'food' ? 'text-[#E8D5B5]' : 'text-[#4E5D6C]'
                  }`}
                >
                  ({categoryCounts.food})
                </span>
              </button>
            </div>
          </div>

          {/* Companion Action & Information Bar */}
          <div className="p-4 rounded-xl bg-white/85 border border-[#E2DBD0] flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-xs">
            <div className="flex flex-wrap items-center gap-2 text-[#0B2538]">
              <span className="font-bold text-sm">
                {activeCategory === 'festivals' && '🌙 Living Celebrations & Heritage Pageants:'}
                {activeCategory === 'tombs' && '🪨 Ancient Prophetic Tombs & 5,000-Year Necropolises (All Regions):'}
                {activeCategory === 'mosques' && '🕌 Sacred Mosques Across Muscat, Sohar, Nizwa, Salalah, Khasab & Sur:'}
                {activeCategory === 'food' && '🍲 Authentic Regional Dishes & Drinks (Sohar Shuwa, Salalah Fatira, Kawa, Camel Meshkak & Soups):'}
              </span>
              <span className="text-[#4E5D6C]">
                Showing {filteredCatalogItems.length} curated traditions
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {/* In-Category Search / Filter */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[#0F766E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Try: Sohar Shuwa, Salalah, Nizwa..."
                  aria-label="Filter within cultural catalog"
                  className="w-full py-2 min-h-[40px] pl-8 pr-12 text-xs rounded-xl bg-white border border-[#E2DBD0] text-[#18222B] placeholder:text-[#687787] focus:outline-none focus:border-[#0B2538]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#4E5D6C] hover:text-[#0B2538] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Micro Interaction Sound Trigger if in Festivals */}
              {activeCategory === 'festivals' && (
                <button
                  type="button"
                  onClick={handleToggleDrumRhythm}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                    rhythmPlaying
                      ? 'bg-[#B8863B] text-white'
                      : 'bg-[#0B2538] text-white hover:bg-[#0F766E]'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{rhythmPlaying ? 'Stop Razha Rhythm' : 'Hear Razha Drums'}</span>
                </button>
              )}

              {/* Micro Interaction Coffee Pourer if in Food */}
              {activeCategory === 'food' && (
                <button
                  type="button"
                  onClick={handlePourOrShakeCoffee}
                  className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#B8863B] text-white text-xs font-semibold hover:bg-[#a1732f] transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>
                    {isShakingFinjan
                      ? 'Finjan Shaken (Satisfied) · Reset'
                      : `Pour Cardamom Kahwa (${coffeeCupCount})`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* ===================================================================
              DYNAMIC LIST OF CARDS FOR THE ACTIVE HEADING
          =================================================================== */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredCatalogItems.map((item, idx) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.2) }}
                  className="bg-white border border-[#E2DBD0] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-[#0B2538]/40 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Visual Media Header with Scrim */}
                    <div className="h-48 overflow-hidden relative">
                      <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                        <ResilientImage
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2538]/90 via-[#0B2538]/25 to-transparent flex flex-col justify-end p-4">
                        <div className="text-[11px] font-semibold text-white/90 tracking-wide">
                          {item.cityName} · {item.badgeTag}
                        </div>
                        <span className="font-serif italic text-xs text-[#E8D5B5] drop-shadow-sm mt-0.5">
                          {item.arabicTitle}
                        </span>
                      </div>
                    </div>

                    {/* Card Content & Highlights */}
                    <div className="p-5 space-y-3.5">
                      <div className="space-y-1">
                        <h4 className="font-display text-xl font-semibold text-[#0B2538] group-hover:text-[#0F766E] transition-colors leading-snug">
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-1.5 text-xs text-[#0F766E] font-medium">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.governorate}</span>
                        </div>
                      </div>

                      <p className="text-xs text-[#4E5D6C] leading-relaxed line-clamp-3">
                        {item.summary}
                      </p>

                      {/* 2-3 Bullet Highlights */}
                      <ul className="space-y-1.5 pt-1">
                        {item.highlights.slice(0, 3).map((highlight, hIdx) => (
                          <li
                            key={hIdx}
                            className="text-[11px] text-[#334155] flex items-start gap-1.5 leading-snug"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#B8863B] shrink-0 mt-0.5" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Flavor or Custom Cultural Note */}
                      <div className="p-2.5 rounded-lg bg-[#F9F7F2] border border-[#E2DBD0] text-[11px] text-[#4E5D6C]">
                        <span className="font-semibold text-[#0B2538]">Local Insight: </span>
                        <span>{item.flavorOrTraditionNote}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA Actions */}
                  <div className="p-4 bg-[#F9F7F2] border-t border-[#E2DBD0] flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-tabular text-[#64748B]">
                      {item.bestTimingOrSeason.split('(')[0]}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addDestinationToActiveTrip(item.destinationId);
                          showToast(`Added ${item.title} to your trip plan!`, 'success');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E2DBD0] text-[#0B2538] text-[11px] font-semibold hover:bg-[#EFECE6] transition-colors cursor-pointer"
                        title="Add destination to your active trip planner"
                      >
                        + Planner
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/destinations/${item.destinationId}`)}
                        className="px-3 py-1.5 rounded-lg bg-[#0B2538] text-white text-[11px] font-semibold hover:bg-[#0F766E] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>

          {filteredCatalogItems.length === 0 && (
            <div className="text-center py-12 bg-white rounded-2xl border border-[#E2DBD0] p-8 space-y-3">
              <p className="text-sm font-semibold text-[#0B2538]">
                No items match &quot;{searchQuery}&quot; in this category.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-lg bg-[#0B2538] text-white text-xs font-semibold cursor-pointer"
              >
                Clear Search Filter
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

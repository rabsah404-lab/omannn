import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Sun,
  Moon,
  Compass,
  Camera,
  Eye,
  Sliders,
  Sparkles,
  MapPin,
  Play,
  Pause,
} from 'lucide-react';
import { GENERATED_IMAGES } from '../data/omanData';

interface VistaSpot {
  id: string;
  name: string;
  arabicName: string;
  region: string;
  image: string;
  description: string;
  proTip: string;
}

const VISTA_SPOTS: VistaSpot[] = [
  {
    id: 'wahiba-dunes',
    name: 'Wahiba Sands (Sharqiyah Dunes)',
    arabicName: 'كثبان رمال وهيبة',
    region: 'Ash Sharqiyah North',
    image: GENERATED_IMAGES.wahibaSands,
    description: 'Towering 100-meter longitudinal red-amber dunes stretching to the southern horizon.',
    proTip: 'Use a 70-200mm telephoto lens to compress the shadow ripples along the dune crests as the sun drops to 5° above the horizon.',
  },
  {
    id: 'wadi-shab',
    name: 'Wadi Shab Emerald Grotto',
    arabicName: 'أودية وادي شاب الفيروزية',
    region: 'Ash Sharqiyah South',
    image: GENERATED_IMAGES.wadiShabHero,
    description: 'Dramatic limestone canyon cliffs descending into calm turquoise freshwater pools.',
    proTip: 'A circular polarizer filter (CPL) is essential to cut water reflection and expose the vibrant submerged limestone shelf.',
  },
  {
    id: 'jebel-akhdar',
    name: 'Jebel Akhdar Terraced Plateau',
    arabicName: 'مدرجات الجبل الأخضر',
    region: 'Ad Dakhiliyah',
    image: GENERATED_IMAGES.jebelAkhdar,
    description: 'High-altitude 2,000m limestone cliffs with stepped fruit orchards and ancient stone hamlets.',
    proTip: 'Morning twilight yields cool mountain mists in the canyon floor; shoot bracketed HDR exposures to capture dynamic rock textures.',
  },
  {
    id: 'nizwa-citadel',
    name: 'Nizwa Heritage Citadel & Fort',
    arabicName: 'قلعة نزوى التاريخية',
    region: 'Ad Dakhiliyah',
    image: GENERATED_IMAGES.nizwaFort,
    description: '17th-century circular cannon defense tower overlooking sprawling date palm oases.',
    proTip: 'Stand on the ramparts during golden hour when the sun glints off the turquoise tile dome of Sultan Qaboos Nizwa Mosque.',
  },
  {
    id: 'muscat-corniche',
    name: 'Mutrah Corniche & Harbor',
    arabicName: 'كورنيش مطرح وميناء السلطان',
    region: 'Muscat Governorate',
    image: GENERATED_IMAGES.muscatCoast,
    description: 'Graceful crescent bay flanked by rugged volcanic hills, white merchant houses, and dhows.',
    proTip: 'Blue hour (18:30) pairs the warm ambient street lamps of the corniche with deep cobalt sea reflections.',
  },
];

type TimeOfDay = 'dawn' | 'midday' | 'golden_hour' | 'blue_hour' | 'night';

interface TimePreset {
  id: TimeOfDay;
  label: string;
  arabicLabel: string;
  timeString: string;
  sunElevation: string;
  azimuth: string;
  cameraSettings: {
    iso: string;
    aperture: string;
    shutter: string;
    filter: string;
  };
  styleFilter: {
    brightness: number;
    contrast: number;
    saturate: number;
    sepia: number;
    hueRotate: number;
  };
  overlayGradient: string;
  lightingMood: string;
}

const TIME_PRESETS: Record<TimeOfDay, TimePreset> = {
  dawn: {
    id: 'dawn',
    label: 'Dawn (Fajr)',
    arabicLabel: 'الفجر',
    timeString: '05:40',
    sunElevation: '3° Rising',
    azimuth: '085° ENE',
    cameraSettings: {
      iso: '200',
      aperture: 'f/5.6',
      shutter: '1/60s',
      filter: 'Soft Graduated ND',
    },
    styleFilter: {
      brightness: 0.88,
      contrast: 1.05,
      saturate: 0.95,
      sepia: 0.15,
      hueRotate: -10,
    },
    overlayGradient: 'linear-gradient(180deg, rgba(147, 112, 219, 0.22) 0%, rgba(255, 182, 193, 0.18) 50%, rgba(0, 0, 0, 0.1) 100%)',
    lightingMood: 'Cool pastel violet skies with gentle pink mountain haze and crisp morning clarity.',
  },
  midday: {
    id: 'midday',
    label: 'Midday (Dhuhr)',
    arabicLabel: 'الظهيرة',
    timeString: '12:30',
    sunElevation: '72° Overhead',
    azimuth: '175° South',
    cameraSettings: {
      iso: '100',
      aperture: 'f/11',
      shutter: '1/500s',
      filter: 'Circular Polarizer (CPL)',
    },
    styleFilter: {
      brightness: 1.15,
      contrast: 1.25,
      saturate: 1.2,
      sepia: 0.05,
      hueRotate: 0,
    },
    overlayGradient: 'linear-gradient(180deg, rgba(135, 206, 250, 0.15) 0%, rgba(255, 255, 240, 0.12) 60%, rgba(0, 0, 0, 0.05) 100%)',
    lightingMood: 'High radiant sun, vivid azure contrasts, brilliant turquoise water clarity, and heat shimmer.',
  },
  golden_hour: {
    id: 'golden_hour',
    label: 'Golden Hour (Asr)',
    arabicLabel: 'الساعة الذهبية',
    timeString: '17:15',
    sunElevation: '12° Low Azimuth',
    azimuth: '255° WSW',
    cameraSettings: {
      iso: '100',
      aperture: 'f/8.0',
      shutter: '1/160s',
      filter: 'Warm Tone Enhancer',
    },
    styleFilter: {
      brightness: 1.02,
      contrast: 1.18,
      saturate: 1.45,
      sepia: 0.45,
      hueRotate: -14,
    },
    overlayGradient: 'linear-gradient(180deg, rgba(234, 88, 12, 0.32) 0%, rgba(245, 158, 11, 0.28) 45%, rgba(180, 83, 9, 0.15) 100%)',
    lightingMood: 'Molten bronze and amber honey glow, elongated dune shadows, and warm desert radiance.',
  },
  blue_hour: {
    id: 'blue_hour',
    label: 'Blue Hour (Maghrib)',
    arabicLabel: 'الغسق الأزرق',
    timeString: '18:35',
    sunElevation: '-4° Below Horizon',
    azimuth: '272° West',
    cameraSettings: {
      iso: '400',
      aperture: 'f/4.0',
      shutter: '1/15s (Tripod)',
      filter: 'Clear Protector',
    },
    styleFilter: {
      brightness: 0.72,
      contrast: 1.2,
      saturate: 1.1,
      sepia: 0.05,
      hueRotate: 20,
    },
    overlayGradient: 'linear-gradient(180deg, rgba(30, 58, 138, 0.45) 0%, rgba(67, 56, 202, 0.35) 60%, rgba(15, 23, 42, 0.4) 100%)',
    lightingMood: 'Electric deep cobalt twilight, mountain silhouettes, and flickering warm lantern lights.',
  },
  night: {
    id: 'night',
    label: 'Stargazing (Isha)',
    arabicLabel: 'سماء النجوم',
    timeString: '22:15',
    sunElevation: '-48° Deep Nadir',
    azimuth: 'Dark Sky Reserve',
    cameraSettings: {
      iso: '3200',
      aperture: 'f/2.8',
      shutter: '20s (Astro)',
      filter: 'Night Sky Light Pollution Cut',
    },
    styleFilter: {
      brightness: 0.45,
      contrast: 1.4,
      saturate: 0.6,
      sepia: 0.1,
      hueRotate: 30,
    },
    overlayGradient: 'linear-gradient(180deg, rgba(10, 15, 30, 0.85) 0%, rgba(15, 23, 42, 0.75) 60%, rgba(120, 53, 15, 0.25) 100%)',
    lightingMood: 'Velvet dark sky sanctuary, celestial Milky Way brilliance, and distant campfire embers.',
  },
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const GoldenHourSimulatorModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [selectedVistaIdx, setSelectedVistaIdx] = useState(0);
  const [selectedTime, setSelectedTime] = useState<TimeOfDay>('golden_hour');
  const [panOffset, setPanOffset] = useState(50); // percentage 0 to 100
  const [isAutoPanning, setIsAutoPanning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const startPanOffset = useRef(50);

  const vista = VISTA_SPOTS[selectedVistaIdx];
  const timePreset = TIME_PRESETS[selectedTime];

  // Auto-pan loop
  useEffect(() => {
    if (!isAutoPanning) return;
    const interval = setInterval(() => {
      setPanOffset((prev) => (prev >= 99 ? 1 : prev + 0.35));
    }, 40);
    return () => clearInterval(interval);
  }, [isAutoPanning]);

  if (!isOpen) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setIsAutoPanning(false);
    dragStartX.current = e.clientX;
    startPanOffset.current = panOffset;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX.current;
    const newOffset = Math.max(0, Math.min(100, startPanOffset.current - deltaX * 0.15));
    setPanOffset(newOffset);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulator-modal-title"
      onMouseUp={handleMouseUp}
    >
      <div className="relative w-full max-w-5xl max-h-[95vh] overflow-y-auto rounded-3xl bg-[#0B1A24] text-white shadow-2xl border border-[#C5A059]/40 flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-20 bg-[#0B1A24]/95 backdrop-blur-md px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-[#C5A059]/20 text-[#E5C378]">
              <Sun className="w-5 h-5" />
            </span>
            <div>
              <h2 id="simulator-modal-title" className="text-base sm:text-lg font-serif font-bold text-white flex items-center gap-2">
                Oman 360° Panorama & Solar Golden Hour Simulator
              </h2>
              <p className="text-xs text-white/60">
                Simulate sun azimuth, shadow geometry, and camera exposures across iconic Omani vistas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            aria-label="Close panorama simulator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 space-y-6 flex-1">
          {/* Vista Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {VISTA_SPOTS.map((spot, idx) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => {
                  setSelectedVistaIdx(idx);
                  setPanOffset(50);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                  selectedVistaIdx === idx
                    ? 'bg-[#C5A059] text-[#0B2538] shadow-lg scale-102'
                    : 'bg-white/10 text-white/80 hover:bg-white/15'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                {spot.name.split(' (')[0]}
              </button>
            ))}
          </div>

          {/* Interactive Panoramic Canvas Viewer */}
          <div className="relative rounded-2xl overflow-hidden border border-[#C5A059]/30 bg-black shadow-2xl group select-none">
            {/* The Image Viewport with Dynamic CSS Filter */}
            <div
              className="relative h-72 sm:h-96 md:h-[420px] w-full overflow-hidden cursor-grab active:cursor-grabbing"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
            >
              <img
                src={vista.image}
                alt={vista.name}
                className="absolute top-0 h-full w-[150%] max-w-none object-cover transition-transform duration-75 ease-out"
                style={{
                  transform: `translateX(-${(panOffset / 100) * 33.33}%) scale(1.08)`,
                  filter: `
                    brightness(${timePreset.styleFilter.brightness})
                    contrast(${timePreset.styleFilter.contrast})
                    saturate(${timePreset.styleFilter.saturate})
                    sepia(${timePreset.styleFilter.sepia})
                    hue-rotate(${timePreset.styleFilter.hueRotate}deg)
                  `,
                }}
                draggable={false}
              />

              {/* Dynamic Atmospheric Light Overlay */}
              <div
                className="absolute inset-0 pointer-events-none transition-all duration-500"
                style={{ background: timePreset.overlayGradient }}
              />

              {/* Night Stars Layer */}
              {selectedTime === 'night' && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-8 left-1/4 w-1.5 h-1.5 rounded-full bg-white/80" />
                  <div className="absolute top-16 left-2/3 w-1 h-1 rounded-full bg-amber-200/80" />
                  <div className="absolute top-12 left-1/2 w-1.5 h-1.5 rounded-full bg-cyan-100/90" />
                  <div className="absolute top-24 left-1/3 w-1 h-1 rounded-full bg-white/75" />
                  <div className="absolute top-6 left-3/4 w-1.5 h-1.5 rounded-full bg-white/70" />
                </div>
              )}

              {/* Top HUD: Location & Time Labels */}
              <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <div className="flex items-center gap-2 bg-[#0B2538]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/15">
                  <MapPin className="w-3.5 h-3.5 text-[#E5C378] shrink-0" />
                  <span className="text-xs font-semibold text-white">{vista.name}</span>
                  <span className="hidden sm:inline text-xs text-[#E5C378] font-serif dir-rtl">
                    {vista.arabicName}
                  </span>
                </div>

                <div className="flex items-center gap-2 bg-[#0B2538]/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-[#C5A059]/40 text-[#E5C378]">
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs font-bold tracking-wider">{timePreset.timeString}</span>
                  <span className="text-[10px] text-white/75">({timePreset.sunElevation})</span>
                </div>
              </div>

              {/* Pan Hint Overlay */}
              <div className="absolute bottom-4 left-4 pointer-events-none bg-black/60 backdrop-blur-sm px-3 py-1 rounded-lg text-[11px] text-white/70 flex items-center gap-1.5">
                <Eye className="w-3 h-3 text-[#E5C378]" /> Drag horizontally or use slider to scan panorama (360°)
              </div>

              {/* Auto-Pan Toggle Button */}
              <button
                type="button"
                onClick={() => setIsAutoPanning(!isAutoPanning)}
                className="absolute bottom-4 right-4 bg-[#0B2538]/85 hover:bg-[#0B2538] text-white px-3 py-1.5 rounded-xl border border-white/20 text-xs font-medium flex items-center gap-1.5 shadow-lg transition-transform active:scale-95"
                aria-label={isAutoPanning ? 'Pause auto-scan' : 'Start auto-scan'}
              >
                {isAutoPanning ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-[#E5C378]" />}
                {isAutoPanning ? 'Pause Scan' : 'Auto Pan'}
              </button>
            </div>

            {/* Horizontal Panoramic Range Bar */}
            <div className="px-4 py-2 bg-[#0B1A24] border-t border-white/10 flex items-center gap-3">
              <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">0° Azimuth</span>
              <input
                type="range"
                min="0"
                max="100"
                value={panOffset}
                onChange={(e) => {
                  setIsAutoPanning(false);
                  setPanOffset(parseFloat(e.target.value));
                }}
                className="flex-1 accent-[#C5A059] h-1.5 bg-white/10 rounded-lg cursor-pointer"
                aria-label="Panorama horizontal angle pan"
              />
              <span className="text-[10px] uppercase font-bold text-white/50 tracking-wider">360° View</span>
            </div>
          </div>

          {/* Time of Day Sun Dial Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#E5C378] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" /> Solar Light & Atmosphere Dial
              </h4>
              <span className="text-xs text-white/60 italic">{timePreset.lightingMood}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {(Object.keys(TIME_PRESETS) as TimeOfDay[]).map((timeKey) => {
                const preset = TIME_PRESETS[timeKey];
                const isSelected = selectedTime === timeKey;

                return (
                  <button
                    key={timeKey}
                    type="button"
                    onClick={() => setSelectedTime(timeKey)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#C5A059] bg-[#C5A059]/20 shadow-md ring-1 ring-[#C5A059]'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">{preset.label}</span>
                      {timeKey === 'night' ? (
                        <Moon className="w-3.5 h-3.5 text-indigo-300" />
                      ) : (
                        <Sun className={`w-3.5 h-3.5 ${timeKey === 'golden_hour' ? 'text-amber-400' : 'text-yellow-300'}`} />
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-[#E5C378]">{preset.timeString}</div>
                    <div className="text-[10px] text-white/50 font-serif dir-rtl">{preset.arabicLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Photography Pro Dashboard */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#122433] to-[#0D1C27] border border-[#C5A059]/30 grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Camera Settings Recommended */}
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#E5C378] flex items-center gap-1.5">
                <Camera className="w-4 h-4" /> Pro Camera Exposure
              </h5>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-white/5">
                  <span className="text-white/50 block text-[10px]">ISO</span>
                  <span className="font-mono font-bold text-white">{timePreset.cameraSettings.iso}</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <span className="text-white/50 block text-[10px]">Aperture</span>
                  <span className="font-mono font-bold text-white">{timePreset.cameraSettings.aperture}</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <span className="text-white/50 block text-[10px]">Shutter Speed</span>
                  <span className="font-mono font-bold text-white">{timePreset.cameraSettings.shutter}</span>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <span className="text-white/50 block text-[10px]">Filter</span>
                  <span className="font-semibold text-[#E5C378] text-[11px]">{timePreset.cameraSettings.filter}</span>
                </div>
              </div>
            </div>

            {/* Solar Azimuth Geometry */}
            <div className="space-y-2 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#E5C378] flex items-center gap-1.5">
                <Compass className="w-4 h-4" /> Solar Azimuth & Elevation
              </h5>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between p-2 rounded-lg bg-white/5">
                  <span className="text-white/60">Sun Elevation:</span>
                  <span className="font-semibold text-white">{timePreset.sunElevation}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-white/5">
                  <span className="text-white/60">Compass Azimuth:</span>
                  <span className="font-semibold text-white">{timePreset.azimuth}</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-white/5">
                  <span className="text-white/60">Shadow Length:</span>
                  <span className="font-semibold text-[#E5C378]">
                    {selectedTime === 'golden_hour' || selectedTime === 'dawn'
                      ? 'Long dramatic ridges (4.2x)'
                      : selectedTime === 'midday'
                      ? 'Minimal overhead (0.3x)'
                      : 'Diffused night ambient'}
                  </span>
                </div>
              </div>
            </div>

            {/* Field Pro Tip */}
            <div className="space-y-2">
              <h5 className="text-xs font-bold uppercase tracking-wider text-[#E5C378] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Expedition Pro Tip
              </h5>
              <p className="text-xs text-white/80 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/10">
                {vista.proTip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

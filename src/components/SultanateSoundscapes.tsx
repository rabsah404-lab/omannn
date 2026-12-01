import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  Wind,
  Waves,
  Droplet,
  CloudRain,
  Coffee,
  Radio,
} from 'lucide-react';
import { soundscapeEngine, SOUNDSCAPE_TRACKS, SoundscapeTrack } from '../utils/soundscapes';

export const SultanateSoundscapes: React.FC = () => {
  const [engineState, setEngineState] = useState(soundscapeEngine.getState());
  const [isExpanded, setIsExpanded] = useState(false);
  const [bars, setBars] = useState<number[]>([0.15, 0.3, 0.45, 0.6, 0.4, 0.25, 0.5, 0.2]);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = soundscapeEngine.subscribe((state) => {
      setEngineState(state);
    });
    return () => unsubscribe();
  }, []);

  // Animate visualizer bars continuously while playing
  useEffect(() => {
    let active = true;

    const tick = () => {
      if (!active) return;
      if (engineState.isPlaying && !engineState.isMuted) {
        setBars(soundscapeEngine.getVisualizerData(12));
      } else {
        setBars((prev) => prev.map((v) => Math.max(0.08, v * 0.85)));
      }
      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [engineState.isPlaying, engineState.isMuted]);

  const currentTrack: SoundscapeTrack =
    SOUNDSCAPE_TRACKS.find((t) => t.id === engineState.trackId) || SOUNDSCAPE_TRACKS[0];

  const renderIcon = (iconName: SoundscapeTrack['iconName'], className = 'w-4 h-4') => {
    switch (iconName) {
      case 'wind':
        return <Wind className={className} />;
      case 'droplet':
        return <Droplet className={className} />;
      case 'waves':
        return <Waves className={className} />;
      case 'cloud-rain':
        return <CloudRain className={className} />;
      case 'coffee':
        return <Coffee className={className} />;
      default:
        return <Radio className={className} />;
    }
  };

  return (
    <aside
      aria-label="Sultanate Soundscapes ambient audio experience"
      className="fixed bottom-4 left-4 z-40 no-print font-sans"
    >
      {/* Expanded player panel */}
      {isExpanded && (
        <div
          role="region"
          aria-label="Soundscape player controls"
          className="mb-3 w-[calc(100vw-2rem)] sm:w-96 rounded-2xl bg-[#0B2538]/95 backdrop-blur-xl border border-[#C5A059]/40 shadow-2xl p-4 text-white animate-in fade-in slide-in-from-bottom-4 duration-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#C5A059]/20 text-[#E5C378]">
                <Radio className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#E5C378]">
                  Sultanate Soundscapes
                </h4>
                <p className="text-[10px] text-white/60">Real-Time Acoustic Atmosphere</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Minimize soundscape player"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Current track hero banner */}
          <div className="mt-3 p-3 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#E5C378] mb-0.5">
                  {currentTrack.location}
                </div>
                <h5 className="text-sm font-semibold text-white truncate">{currentTrack.name}</h5>
                <p className="text-xs font-serif text-[#C5A059] opacity-90 dir-rtl text-right">
                  {currentTrack.arabicName}
                </p>
                <p className="text-[11px] text-white/70 line-clamp-2 mt-1 leading-snug">
                  {currentTrack.description}
                </p>
              </div>

              {/* Big play button */}
              <button
                type="button"
                onClick={() => soundscapeEngine.togglePlay(currentTrack.id)}
                className="shrink-0 w-12 h-12 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] active:scale-95 text-[#0B2538] flex items-center justify-center shadow-lg transition-transform"
                aria-label={engineState.isPlaying ? 'Pause soundscape' : 'Play soundscape'}
              >
                {engineState.isPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>
            </div>

            {/* Visualizer graphic */}
            <div className="mt-3 pt-2 border-t border-white/10 flex items-end justify-between h-9 gap-1 px-1">
              {bars.map((level, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-sm transition-all duration-75"
                  style={{
                    height: `${Math.max(12, level * 100)}%`,
                    backgroundColor: engineState.isPlaying
                      ? idx % 2 === 0
                        ? '#C5A059'
                        : '#E5C378'
                      : 'rgba(255, 255, 255, 0.2)',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Volume and controls */}
          <div className="mt-3 flex items-center gap-3 px-1">
            <button
              type="button"
              onClick={() => soundscapeEngine.toggleMute()}
              className="text-white/70 hover:text-white transition-colors"
              aria-label={engineState.isMuted ? 'Unmute' : 'Mute'}
            >
              {engineState.isMuted || engineState.volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#C5A059]" />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={engineState.isMuted ? 0 : engineState.volume}
              onChange={(e) => {
                if (engineState.isMuted) soundscapeEngine.toggleMute();
                soundscapeEngine.setVolume(parseFloat(e.target.value));
              }}
              className="flex-1 accent-[#C5A059] cursor-pointer h-1.5 bg-white/20 rounded-lg"
              aria-label="Volume slider"
            />
            <span className="text-[10px] tabular-nums text-white/60 w-8 text-right">
              {engineState.isMuted ? '0%' : `${Math.round(engineState.volume * 100)}%`}
            </span>
          </div>

          {/* Track playlist */}
          <div className="mt-3 space-y-1 max-h-44 overflow-y-auto pr-1">
            {SOUNDSCAPE_TRACKS.map((track) => {
              const isSelected = track.id === engineState.trackId;
              const isCurrentlyPlaying = isSelected && engineState.isPlaying;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => soundscapeEngine.play(track.id)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-xs transition-all ${
                    isSelected
                      ? 'bg-[#C5A059]/25 text-white font-medium border border-[#C5A059]/40'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`p-1 rounded-md ${
                        isSelected ? 'bg-[#C5A059] text-[#0B2538]' : 'bg-white/10 text-white/70'
                      }`}
                    >
                      {renderIcon(track.iconName, 'w-3.5 h-3.5')}
                    </span>
                    <div className="truncate">
                      <p className="truncate leading-tight">{track.name}</p>
                      <p className="text-[10px] text-white/50">{track.location}</p>
                    </div>
                  </div>

                  {isCurrentlyPlaying && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#E5C378] pl-2">
                      Playing
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Subtle note */}
          <p className="mt-2 text-[10px] text-center text-white/40 italic">
            Procedural acoustics rendered via Web Audio API • No external bandwidth
          </p>
        </div>
      )}

      {/* Floating Pill / Launcher */}
      <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#0B2538]/90 hover:bg-[#0B2538] backdrop-blur-md border border-[#C5A059]/50 shadow-xl transition-all">
        {/* Play / Pause toggle */}
        <button
          type="button"
          onClick={() => soundscapeEngine.togglePlay()}
          className="w-9 h-9 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#0B2538] flex items-center justify-center transition-transform active:scale-90 shadow"
          title={engineState.isPlaying ? 'Pause soundscape' : 'Play Omani ambient sounds'}
          aria-label={engineState.isPlaying ? 'Pause soundscape' : 'Play Omani ambient sounds'}
        >
          {engineState.isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        {/* Mini equalizer & track info trigger */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-2 py-1 text-left text-white group"
        >
          {/* Equalizer Bars */}
          <div className="flex items-end gap-0.5 h-4 w-4">
            <span
              className={`w-0.5 rounded-sm bg-[#E5C378] transition-all duration-150 ${
                engineState.isPlaying ? 'h-3' : 'h-1 opacity-40'
              }`}
            />
            <span
              className={`w-0.5 rounded-sm bg-[#E5C378] transition-all duration-150 ${
                engineState.isPlaying ? 'h-4' : 'h-1.5 opacity-40'
              }`}
            />
            <span
              className={`w-0.5 rounded-sm bg-[#E5C378] transition-all duration-150 ${
                engineState.isPlaying ? 'h-2.5' : 'h-1 opacity-40'
              }`}
            />
          </div>

          <div className="hidden sm:block">
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#E5C378] leading-tight">
              Soundscapes
            </div>
            <div className="text-xs text-white/90 font-medium truncate max-w-[130px] leading-tight">
              {currentTrack.name.split(' ')[0]} {currentTrack.name.split(' ')[1] || ''}
            </div>
          </div>

          <ChevronUp
            className={`w-3.5 h-3.5 text-white/60 group-hover:text-white transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </aside>
  );
};

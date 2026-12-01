/**
 * Real-time Web Audio API ambient sound synthesis for the Sultanate of Oman.
 * Generates organic, calming procedural audio without requiring external mp3 assets.
 */

export interface SoundscapeTrack {
  id: string;
  name: string;
  arabicName: string;
  location: string;
  description: string;
  iconName: 'wind' | 'waves' | 'droplet' | 'cloud-rain' | 'coffee';
  primaryColor: string;
}

export const SOUNDSCAPE_TRACKS: SoundscapeTrack[] = [
  {
    id: 'desert-wind',
    name: 'Wahiba Desert Wind & Dunes',
    arabicName: 'رياح رمال وهيبة',
    location: 'Sharqiyah Sands',
    description: 'Gentle desert breezes whispering across 100-meter golden dunes under clear skies.',
    iconName: 'wind',
    primaryColor: '#D97706',
  },
  {
    id: 'falaj-water',
    name: 'Ancient Falaj Waterway',
    arabicName: 'خرير فلج دارس',
    location: 'Nizwa & Birkat Al Mouz',
    description: 'Refreshing mountain stream waters trickling through 1,500-year-old stone irrigation channels.',
    iconName: 'droplet',
    primaryColor: '#0284C7',
  },
  {
    id: 'sea-waves',
    name: 'Arabian Sea Coastal Swell',
    arabicName: 'أمواج بحر العرب وصور',
    location: 'Sur & Ras Al Jinz',
    description: 'Rhythmic, gentle waves lapping against the historic dhow shipyard coastline.',
    iconName: 'waves',
    primaryColor: '#0D9488',
  },
  {
    id: 'khareef-mist',
    name: 'Khareef Monsoon Drizzle',
    arabicName: 'رذاذ خريف ظفار',
    location: 'Salalah & Dhofar Mountains',
    description: 'Soft tropical monsoon mist falling across emerald frankincense mountains.',
    iconName: 'cloud-rain',
    primaryColor: '#16A34A',
  },
  {
    id: 'kahwa-majlis',
    name: 'Cardamom Kahwa Majlis',
    arabicName: 'مجلس القهوة والهيل',
    location: 'Misfat Al Abriyeen',
    description: 'Warm acoustic sanctuary of a mudbrick heritage majlis with simmering dallah aromas.',
    iconName: 'coffee',
    primaryColor: '#B45309',
  },
];

class SoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private currentTrackId: string | null = null;
  private isRunning: boolean = false;
  private volume: number = 0.65;
  private isMuted: boolean = false;

  // Active procedural audio nodes
  private activeNodes: { stop: () => void }[] = [];
  private listeners: Set<(state: { isPlaying: boolean; trackId: string | null; volume: number; isMuted: boolean }) => void> = new Set();

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public subscribe(cb: (state: { isPlaying: boolean; trackId: string | null; volume: number; isMuted: boolean }) => void) {
    this.listeners.add(cb);
    cb(this.getState());
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    const s = this.getState();
    this.listeners.forEach((cb) => cb(s));
  }

  public getState() {
    return {
      isPlaying: this.isRunning,
      trackId: this.currentTrackId,
      volume: this.volume,
      isMuted: this.isMuted,
    };
  }

  private stopAllNodes() {
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];
  }

  // Create a looped pink/brown noise buffer for natural ambiences
  private createNoiseBuffer(seconds = 5, type: 'pink' | 'brown' | 'white' = 'pink'): AudioBuffer {
    if (!this.ctx) throw new Error('No context');
    const bufferSize = this.ctx.sampleRate * seconds;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;

      if (type === 'white') {
        data[i] = white * 0.15;
      } else if (type === 'brown') {
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 1.8;
      } else {
        // Pink noise approximation
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
        b6 = white * 0.115926;
      }
    }
    return buffer;
  }

  private playDesertWind() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(6, 'brown');
    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Filter to shape wind
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.Q.setValueAtTime(3.2, this.ctx.currentTime);

    // LFO for slow gusting wind effect
    const lfo = this.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.18, this.ctx.currentTime);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(180, this.ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const trackGain = this.ctx.createGain();
    trackGain.gain.setValueAtTime(0.9, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(trackGain);
    trackGain.connect(this.masterGain);

    source.start();
    lfo.start();

    this.activeNodes.push({
      stop: () => {
        try {
          source.stop();
          lfo.stop();
        } catch {}
      },
    });
  }

  private playFalajWater() {
    if (!this.ctx || !this.masterGain) return;

    // Continuous trickling base stream
    const pinkNoise = this.createNoiseBuffer(5, 'pink');
    const source = this.ctx.createBufferSource();
    source.buffer = pinkNoise;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, this.ctx.currentTime);
    filter.Q.setValueAtTime(4.5, this.ctx.currentTime);

    const lfo = this.ctx.createOscillator();
    lfo.type = 'triangle';
    lfo.frequency.setValueAtTime(1.2, this.ctx.currentTime);

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(400, this.ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const trackGain = this.ctx.createGain();
    trackGain.gain.setValueAtTime(0.65, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(trackGain);
    trackGain.connect(this.masterGain);

    source.start();
    lfo.start();

    // Secondary subtle bubbling oscillator for stone channel drops
    const dropletOsc = this.ctx.createOscillator();
    dropletOsc.type = 'sine';
    dropletOsc.frequency.setValueAtTime(850, this.ctx.currentTime);

    const dropGain = this.ctx.createGain();
    dropGain.gain.setValueAtTime(0.04, this.ctx.currentTime);

    const dropLfo = this.ctx.createOscillator();
    dropLfo.frequency.setValueAtTime(2.4, this.ctx.currentTime);
    const dropLfoGain = this.ctx.createGain();
    dropLfoGain.gain.setValueAtTime(250, this.ctx.currentTime);
    dropLfo.connect(dropLfoGain);
    dropLfoGain.connect(dropletOsc.frequency);

    dropletOsc.connect(dropGain);
    dropGain.connect(this.masterGain);

    dropletOsc.start();
    dropLfo.start();

    this.activeNodes.push({
      stop: () => {
        try {
          source.stop();
          lfo.stop();
          dropletOsc.stop();
          dropLfo.stop();
        } catch {}
      },
    });
  }

  private playSeaWaves() {
    if (!this.ctx || !this.masterGain) return;

    const noiseBuffer = this.createNoiseBuffer(6, 'brown');
    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, this.ctx.currentTime);

    // Wave swell LFO
    const swellLfo = this.ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // 8-second swell cycle

    const swellGain = this.ctx.createGain();
    swellGain.gain.setValueAtTime(0.4, this.ctx.currentTime);

    // Wave filter movement
    const filterLfo = this.ctx.createGain();
    filterLfo.gain.setValueAtTime(350, this.ctx.currentTime);
    swellLfo.connect(filterLfo);
    filterLfo.connect(filter.frequency);

    const trackGain = this.ctx.createGain();
    trackGain.gain.setValueAtTime(0.7, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(trackGain);
    trackGain.connect(this.masterGain);

    source.start();
    swellLfo.start();

    this.activeNodes.push({
      stop: () => {
        try {
          source.stop();
          swellLfo.stop();
        } catch {}
      },
    });
  }

  private playKhareefMist() {
    if (!this.ctx || !this.masterGain) return;

    // Gentle tropical rain & mist
    const pinkNoise = this.createNoiseBuffer(5, 'pink');
    const source = this.ctx.createBufferSource();
    source.buffer = pinkNoise;
    source.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

    const trackGain = this.ctx.createGain();
    trackGain.gain.setValueAtTime(0.4, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(trackGain);
    trackGain.connect(this.masterGain);

    source.start();

    this.activeNodes.push({
      stop: () => {
        try {
          source.stop();
        } catch {}
      },
    });
  }

  private playKahwaMajlis() {
    if (!this.ctx || !this.masterGain) return;

    // Warm earthen resonance with gentle simmering tone
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(110, this.ctx.currentTime); // Warm A2 hum

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(165, this.ctx.currentTime); // E3 fifth

    const noiseBuffer = this.createNoiseBuffer(4, 'pink');
    const simmerSource = this.ctx.createBufferSource();
    simmerSource.buffer = noiseBuffer;
    simmerSource.loop = true;

    const simmerFilter = this.ctx.createBiquadFilter();
    simmerFilter.type = 'bandpass';
    simmerFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
    simmerFilter.Q.setValueAtTime(7.0, this.ctx.currentTime);

    const simmerGain = this.ctx.createGain();
    simmerGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    simmerSource.connect(simmerFilter);
    simmerFilter.connect(simmerGain);

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.06, this.ctx.currentTime);

    osc1.connect(droneGain);
    osc2.connect(droneGain);

    droneGain.connect(this.masterGain);
    simmerGain.connect(this.masterGain);

    osc1.start();
    osc2.start();
    simmerSource.start();

    this.activeNodes.push({
      stop: () => {
        try {
          osc1.stop();
          osc2.stop();
          simmerSource.stop();
        } catch {}
      },
    });
  }

  public play(trackId?: string) {
    this.initContext();
    const targetTrack = trackId || this.currentTrackId || SOUNDSCAPE_TRACKS[0].id;

    if (this.isRunning && this.currentTrackId === targetTrack) {
      return;
    }

    this.stopAllNodes();
    this.currentTrackId = targetTrack;
    this.isRunning = true;

    switch (targetTrack) {
      case 'desert-wind':
        this.playDesertWind();
        break;
      case 'falaj-water':
        this.playFalajWater();
        break;
      case 'sea-waves':
        this.playSeaWaves();
        break;
      case 'khareef-mist':
        this.playKhareefMist();
        break;
      case 'kahwa-majlis':
        this.playKahwaMajlis();
        break;
      default:
        this.playDesertWind();
    }

    this.notify();
  }

  public pause() {
    this.stopAllNodes();
    this.isRunning = false;
    this.notify();
  }

  public togglePlay(trackId?: string) {
    if (this.isRunning) {
      if (trackId && trackId !== this.currentTrackId) {
        this.play(trackId);
      } else {
        this.pause();
      }
    } else {
      this.play(trackId);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
    this.notify();
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
    this.notify();
  }

  /**
   * Returns simulated or real audio visualizer bar levels [0..1]
   */
  public getVisualizerData(barCount = 8): number[] {
    if (!this.isRunning || this.isMuted) {
      return new Array(barCount).fill(0.08);
    }

    if (this.analyser) {
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
      const step = Math.floor(dataArray.length / barCount);
      const res: number[] = [];
      for (let i = 0; i < barCount; i++) {
        const val = dataArray[i * step] / 255;
        // Blend with slight random organic variation so equalizer bars feel alive
        const blended = Math.max(0.12, Math.min(1.0, val * 1.6 + (Math.random() * 0.15 - 0.05)));
        res.push(blended);
      }
      return res;
    }

    // Fallback animated mock levels
    return Array.from({ length: barCount }, (_, i) => {
      const t = Date.now() / 300;
      return 0.2 + 0.6 * Math.abs(Math.sin(t + i * 0.8));
    });
  }
}

export const soundscapeEngine = new SoundscapeEngine();

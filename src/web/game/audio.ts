// Chiptune Audio Manager using Web Audio API
// Generates all sounds procedurally - no external files needed

type SoundType = 
  | 'select'      // Menu select/hover
  | 'confirm'     // Button press
  | 'moneyGain'   // Cash increased
  | 'moneyLoss'   // Cash decreased
  | 'goodEvent'   // Positive event
  | 'badEvent'    // Negative event
  | 'gameOverWin' // Victory
  | 'gameOverLose'// Defeat
  | 'weekEnd';    // Week transition

interface AudioState {
  context: AudioContext | null;
  masterGain: GainNode | null;
  musicGain: GainNode | null;
  sfxGain: GainNode | null;
  isEnabled: boolean;
  isMusicPlaying: boolean;
  musicOscillators: OscillatorNode[];
  musicLFO: OscillatorNode | null;
}

const state: AudioState = {
  context: null,
  masterGain: null,
  musicGain: null,
  sfxGain: null,
  isEnabled: false,
  isMusicPlaying: false,
  musicOscillators: [],
  musicLFO: null
};

// Musical notes in frequencies (Hz)
const NOTES: Record<string, number> = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.26, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77
};

// Initialize audio context (must be called on user interaction)
export const initAudio = (): boolean => {
  if (state.context) return true;
  
  try {
    state.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Create master gain
    state.masterGain = state.context.createGain();
    state.masterGain.gain.value = 0.3;
    state.masterGain.connect(state.context.destination);
    
    // Create music gain
    state.musicGain = state.context.createGain();
    state.musicGain.gain.value = 0.4;
    state.musicGain.connect(state.masterGain);
    
    // Create SFX gain
    state.sfxGain = state.context.createGain();
    state.sfxGain.gain.value = 0.6;
    state.sfxGain.connect(state.masterGain);
    
    // Load preference from localStorage
    const saved = localStorage.getItem('audio-enabled');
    state.isEnabled = saved === 'true';
    
    return true;
  } catch (e) {
    console.warn('Web Audio API not supported');
    return false;
  }
};

// Toggle sound on/off
export const toggleSound = (): boolean => {
  if (!state.context) {
    initAudio();
  }
  
  state.isEnabled = !state.isEnabled;
  localStorage.setItem('audio-enabled', String(state.isEnabled));
  
  if (state.isEnabled) {
    state.context?.resume();
    startMusic();
  } else {
    stopMusic();
  }
  
  return state.isEnabled;
};

// Get current sound state
export const isSoundEnabled = (): boolean => state.isEnabled;

// Play a sound effect
export const playSound = (type: SoundType): void => {
  if (!state.isEnabled || !state.context || !state.sfxGain) return;
  
  // Resume context if suspended
  if (state.context.state === 'suspended') {
    state.context.resume();
  }
  
  switch (type) {
    case 'select':
      playBlip(880, 0.05);
      break;
    case 'confirm':
      playConfirm();
      break;
    case 'moneyGain':
      playMoneyGain();
      break;
    case 'moneyLoss':
      playMoneyLoss();
      break;
    case 'goodEvent':
      playGoodEvent();
      break;
    case 'badEvent':
      playBadEvent();
      break;
    case 'gameOverWin':
      playVictoryFanfare();
      break;
    case 'gameOverLose':
      playDefeatSound();
      break;
    case 'weekEnd':
      playWeekEnd();
      break;
  }
};

// Create an oscillator with envelope
const createOsc = (
  freq: number, 
  type: OscillatorType, 
  startTime: number, 
  duration: number,
  gainNode: GainNode
): OscillatorNode => {
  const ctx = state.context!;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  osc.connect(gainNode);
  osc.start(startTime);
  osc.stop(startTime + duration);
  return osc;
};

// Simple blip sound
const playBlip = (freq: number, duration: number): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const gain = ctx.createGain();
  gain.connect(state.sfxGain!);
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
  
  createOsc(freq, 'square', now, duration, gain);
};

// Two-tone confirm sound
const playConfirm = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const gain = ctx.createGain();
  gain.connect(state.sfxGain!);
  
  // First note
  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
  createOsc(NOTES.E5, 'square', now, 0.08, gain);
  
  // Second note (higher)
  const gain2 = ctx.createGain();
  gain2.connect(state.sfxGain!);
  gain2.gain.setValueAtTime(0.25, now + 0.08);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
  createOsc(NOTES.A5, 'square', now + 0.08, 0.1, gain2);
};

// Cha-ching money sound
const playMoneyGain = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const notes = [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C5 * 2];
  const spacing = 0.06;
  
  notes.forEach((note, i) => {
    const gain = ctx.createGain();
    gain.connect(state.sfxGain!);
    gain.gain.setValueAtTime(0.2, now + i * spacing);
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * spacing + 0.12);
    createOsc(note, 'square', now + i * spacing, 0.12, gain);
  });
};

// Descending money loss sound
const playMoneyLoss = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const gain = ctx.createGain();
  gain.connect(state.sfxGain!);
  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
  
  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 0.3);
};

// Happy ascending jingle
const playGoodEvent = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const notes = [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.C5];
  const spacing = 0.1;
  
  notes.forEach((note, i) => {
    const gain = ctx.createGain();
    gain.connect(state.sfxGain!);
    gain.gain.setValueAtTime(0.2, now + i * spacing);
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * spacing + 0.15);
    createOsc(note, 'triangle', now + i * spacing, 0.15, gain);
  });
};

// Womp womp sad sound
const playBadEvent = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  // First womp
  const gain1 = ctx.createGain();
  gain1.connect(state.sfxGain!);
  gain1.gain.setValueAtTime(0.3, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
  
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(NOTES.G3, now);
  osc1.frequency.exponentialRampToValueAtTime(NOTES.E3, now + 0.25);
  osc1.connect(gain1);
  osc1.start(now);
  osc1.stop(now + 0.25);
  
  // Second womp (lower)
  const gain2 = ctx.createGain();
  gain2.connect(state.sfxGain!);
  gain2.gain.setValueAtTime(0.3, now + 0.3);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.65);
  
  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(NOTES.E3, now + 0.3);
  osc2.frequency.exponentialRampToValueAtTime(NOTES.C3, now + 0.65);
  osc2.connect(gain2);
  osc2.start(now + 0.3);
  osc2.stop(now + 0.65);
};

// Victory fanfare
const playVictoryFanfare = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const melody = [
    { note: NOTES.C4, time: 0, dur: 0.15 },
    { note: NOTES.C4, time: 0.15, dur: 0.15 },
    { note: NOTES.C4, time: 0.3, dur: 0.15 },
    { note: NOTES.C4, time: 0.45, dur: 0.3 },
    { note: NOTES.G3, time: 0.75, dur: 0.15 },
    { note: NOTES.A3, time: 0.9, dur: 0.15 },
    { note: NOTES.C4, time: 1.05, dur: 0.3 },
    { note: NOTES.A3, time: 1.35, dur: 0.1 },
    { note: NOTES.C4, time: 1.45, dur: 0.5 }
  ];
  
  melody.forEach(({ note, time, dur }) => {
    const gain = ctx.createGain();
    gain.connect(state.sfxGain!);
    gain.gain.setValueAtTime(0.25, now + time);
    gain.gain.setValueAtTime(0.25, now + time + dur - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + time + dur);
    createOsc(note, 'square', now + time, dur, gain);
  });
};

// Sad defeat melody
const playDefeatSound = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const melody = [
    { note: NOTES.E4, time: 0, dur: 0.3 },
    { note: NOTES.D4, time: 0.35, dur: 0.3 },
    { note: NOTES.C4, time: 0.7, dur: 0.3 },
    { note: NOTES.B3, time: 1.05, dur: 0.6 }
  ];
  
  melody.forEach(({ note, time, dur }) => {
    const gain = ctx.createGain();
    gain.connect(state.sfxGain!);
    gain.gain.setValueAtTime(0.2, now + time);
    gain.gain.exponentialRampToValueAtTime(0.01, now + time + dur);
    createOsc(note, 'triangle', now + time, dur, gain);
  });
};

// Week end chime
const playWeekEnd = (): void => {
  const ctx = state.context!;
  const now = ctx.currentTime;
  
  const gain = ctx.createGain();
  gain.connect(state.sfxGain!);
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
  
  // Whoosh-like sweep
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.2);
  osc.frequency.exponentialRampToValueAtTime(400, now + 0.4);
  osc.connect(gain);
  osc.start(now);
  osc.stop(now + 0.4);
  
  // Chime
  const gain2 = ctx.createGain();
  gain2.connect(state.sfxGain!);
  gain2.gain.setValueAtTime(0.2, now + 0.2);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
  createOsc(NOTES.C5, 'square', now + 0.2, 0.3, gain2);
};

// --- Background Music ---

// Procedural chiptune melody patterns
const MELODY_PATTERNS = [
  [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.E4, NOTES.C4, NOTES.G3, NOTES.C4, NOTES.E4],
  [NOTES.G4, NOTES.E4, NOTES.C4, NOTES.E4, NOTES.G4, NOTES.A4, NOTES.G4, NOTES.E4],
  [NOTES.C4, NOTES.D4, NOTES.E4, NOTES.G4, NOTES.E4, NOTES.D4, NOTES.C4, NOTES.C4],
  [NOTES.E4, NOTES.G4, NOTES.A4, NOTES.G4, NOTES.E4, NOTES.C4, NOTES.D4, NOTES.E4]
];

const BASS_PATTERNS = [
  [NOTES.C3, NOTES.C3, NOTES.G3, NOTES.G3, NOTES.A3, NOTES.A3, NOTES.G3, NOTES.G3],
  [NOTES.C3, NOTES.E3, NOTES.G3, NOTES.E3, NOTES.C3, NOTES.G3, NOTES.C3, NOTES.E3]
];

let musicInterval: number | null = null;
let currentBeat = 0;
let currentPattern = 0;
let currentBassPattern = 0;

export const startMusic = (): void => {
  if (!state.isEnabled || !state.context || state.isMusicPlaying) return;
  
  if (state.context.state === 'suspended') {
    state.context.resume();
  }
  
  state.isMusicPlaying = true;
  currentBeat = 0;
  currentPattern = 0;
  
  const tempo = 130; // BPM
  const beatDuration = 60 / tempo;
  
  // Schedule notes
  const playBeat = () => {
    if (!state.isMusicPlaying || !state.context || !state.musicGain) return;
    
    const ctx = state.context;
    const now = ctx.currentTime;
    const melody = MELODY_PATTERNS[currentPattern];
    const bass = BASS_PATTERNS[currentBassPattern];
    
    // Melody note
    const melodyGain = ctx.createGain();
    melodyGain.connect(state.musicGain);
    melodyGain.gain.setValueAtTime(0.12, now);
    melodyGain.gain.setValueAtTime(0.12, now + beatDuration * 0.7);
    melodyGain.gain.exponentialRampToValueAtTime(0.01, now + beatDuration * 0.9);
    
    const melodyOsc = ctx.createOscillator();
    melodyOsc.type = 'square';
    melodyOsc.frequency.value = melody[currentBeat % melody.length];
    melodyOsc.connect(melodyGain);
    melodyOsc.start(now);
    melodyOsc.stop(now + beatDuration);
    
    // Bass note (every 2 beats)
    if (currentBeat % 2 === 0) {
      const bassGain = ctx.createGain();
      bassGain.connect(state.musicGain);
      bassGain.gain.setValueAtTime(0.15, now);
      bassGain.gain.exponentialRampToValueAtTime(0.01, now + beatDuration * 1.8);
      
      const bassOsc = ctx.createOscillator();
      bassOsc.type = 'triangle';
      bassOsc.frequency.value = bass[(currentBeat / 2) % bass.length];
      bassOsc.connect(bassGain);
      bassOsc.start(now);
      bassOsc.stop(now + beatDuration * 2);
    }
    
    // Hi-hat like percussion
    if (currentBeat % 2 === 1) {
      const noiseGain = ctx.createGain();
      noiseGain.connect(state.musicGain);
      noiseGain.gain.setValueAtTime(0.03, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      const noiseOsc = ctx.createOscillator();
      noiseOsc.type = 'square';
      noiseOsc.frequency.value = 8000;
      noiseOsc.connect(noiseGain);
      noiseOsc.start(now);
      noiseOsc.stop(now + 0.05);
    }
    
    currentBeat++;
    
    // Change pattern every 16 beats
    if (currentBeat % 16 === 0) {
      currentPattern = (currentPattern + 1) % MELODY_PATTERNS.length;
    }
    if (currentBeat % 32 === 0) {
      currentBassPattern = (currentBassPattern + 1) % BASS_PATTERNS.length;
    }
  };
  
  // Start the loop
  playBeat();
  musicInterval = window.setInterval(playBeat, (60 / tempo) * 1000);
};

export const stopMusic = (): void => {
  state.isMusicPlaying = false;
  
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  
  // Stop all current oscillators
  state.musicOscillators.forEach(osc => {
    try { osc.stop(); } catch {}
  });
  state.musicOscillators = [];
};

// Cleanup on unmount
export const cleanupAudio = (): void => {
  stopMusic();
  if (state.context) {
    state.context.close();
    state.context = null;
  }
};

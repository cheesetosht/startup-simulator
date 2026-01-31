import { useState, useEffect, useCallback } from 'react';
import { 
  initAudio, 
  toggleSound, 
  isSoundEnabled, 
  playSound as playSoundFn,
  startMusic,
  stopMusic,
  cleanupAudio
} from './audio';

type SoundType = 
  | 'select'
  | 'confirm'
  | 'moneyGain'
  | 'moneyLoss'
  | 'goodEvent'
  | 'badEvent'
  | 'gameOverWin'
  | 'gameOverLose'
  | 'weekEnd';

export const useAudio = () => {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize on first user interaction
  const initialize = useCallback(() => {
    if (!initialized) {
      const success = initAudio();
      if (success) {
        setInitialized(true);
        // Restore saved preference
        const saved = localStorage.getItem('audio-enabled');
        if (saved === 'true') {
          setSoundEnabled(true);
          startMusic();
        }
      }
    }
  }, [initialized]);

  // Toggle sound
  const toggle = useCallback(() => {
    initialize();
    const newState = toggleSound();
    setSoundEnabled(newState);
    return newState;
  }, [initialize]);

  // Play sound effect
  const playSound = useCallback((type: SoundType) => {
    initialize();
    playSoundFn(type);
  }, [initialize]);

  // Check sound state on mount
  useEffect(() => {
    const saved = localStorage.getItem('audio-enabled');
    setSoundEnabled(saved === 'true');
    
    return () => {
      // Don't cleanup - we want audio to persist across components
    };
  }, []);

  return {
    soundEnabled,
    initialized,
    initialize,
    toggle,
    playSound,
    startMusic,
    stopMusic
  };
};

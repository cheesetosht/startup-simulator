import { useEffect, useCallback } from 'react';
import { useGameStore } from '../game/store';
import { FounderType } from '../game/types';
import { FOUNDER_BONUSES } from '../game/types';
import { useAudio } from '../game/useAudio';

const FOUNDER_TYPES: { type: FounderType; icon: string; name: string }[] = [
  { type: 'technical', icon: '👨‍💻', name: 'Technical' },
  { type: 'business', icon: '💼', name: 'Business' },
  { type: 'visionary', icon: '🔮', name: 'Visionary' }
];

export const StartScreen = () => {
  const { 
    companyName, 
    founderType, 
    generateNewName, 
    setFounderType, 
    startGame 
  } = useGameStore();
  
  const { playSound, initialize } = useAudio();

  const handleGenerateName = useCallback(() => {
    playSound('select');
    generateNewName();
  }, [generateNewName, playSound]);

  const handleSetFounderType = useCallback((type: FounderType) => {
    playSound('select');
    setFounderType(type);
  }, [setFounderType, playSound]);

  const handleStartGame = useCallback(() => {
    playSound('confirm');
    startGame();
  }, [startGame, playSound]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    initialize(); // Initialize audio on any key press
    
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleStartGame();
    }
    if (e.key === 'ArrowLeft') {
      const currentIndex = FOUNDER_TYPES.findIndex(f => f.type === founderType);
      const newIndex = currentIndex > 0 ? currentIndex - 1 : FOUNDER_TYPES.length - 1;
      handleSetFounderType(FOUNDER_TYPES[newIndex].type);
    }
    if (e.key === 'ArrowRight') {
      const currentIndex = FOUNDER_TYPES.findIndex(f => f.type === founderType);
      const newIndex = currentIndex < FOUNDER_TYPES.length - 1 ? currentIndex + 1 : 0;
      handleSetFounderType(FOUNDER_TYPES[newIndex].type);
    }
    if (e.key === 'r' || e.key === 'R') {
      handleGenerateName();
    }
  }, [founderType, handleSetFounderType, handleStartGame, handleGenerateName, initialize]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="min-h-screen bg-[var(--ds-navy)] flex flex-col items-center justify-center p-4 scanlines">
      {/* Stars background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.2,
              animation: `blink ${2 + Math.random() * 3}s step-end infinite`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-2xl w-full">
        {/* Title */}
        <div className="mb-12 text-center">
          <h1 className="text-[var(--ds-gold)] text-lg sm:text-2xl md:text-3xl sparkle mb-2">
            ★ STARTUP ★
          </h1>
          <h1 className="text-[var(--ds-gold)] text-lg sm:text-2xl md:text-3xl sparkle">
            SIMULATOR
          </h1>
        </div>

        {/* Company Name Generator */}
        <div className="pixel-border bg-[var(--ds-panel)] p-6 mb-8 w-full max-w-md">
          <p className="text-[var(--ds-light-blue)] text-[10px] mb-4 text-center">
            YOUR STARTUP:
          </p>
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={handleGenerateName}
              className="pixel-btn text-[var(--ds-gold)] text-lg hover:text-white transition-colors"
              aria-label="Generate new name"
            >
              ◀
            </button>
            <p className="text-white text-xs sm:text-sm text-center flex-1 break-all">
              {companyName}
            </p>
            <button
              onClick={handleGenerateName}
              className="pixel-btn text-[var(--ds-gold)] text-lg hover:text-white transition-colors"
              aria-label="Generate new name"
            >
              ▶
            </button>
          </div>
          <p className="text-[var(--ds-muted-foreground)] text-[8px] mt-3 text-center">
            [R] to randomize
          </p>
        </div>

        {/* Founder Type Selection */}
        <div className="pixel-border bg-[var(--ds-panel)] p-6 mb-8 w-full max-w-md">
          <p className="text-[var(--ds-light-blue)] text-[10px] mb-4 text-center">
            FOUNDER TYPE:
          </p>
          <div className="flex justify-center gap-2 sm:gap-4 mb-4">
            {FOUNDER_TYPES.map(({ type, icon, name }) => (
              <button
                key={type}
                onClick={() => handleSetFounderType(type)}
                className={`pixel-btn p-3 sm:p-4 transition-colors ${
                  founderType === type
                    ? 'pixel-border-gold bg-[var(--ds-dark-panel)]'
                    : 'bg-[var(--ds-dark-panel)] border-4 border-transparent hover:border-[var(--ds-blue)]'
                }`}
              >
                <span className="text-2xl sm:text-3xl block mb-2">{icon}</span>
                <span className={`text-[8px] sm:text-[10px] block ${
                  founderType === type ? 'text-[var(--ds-gold)]' : 'text-white'
                }`}>
                  {name}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[var(--ds-green)] text-[8px] text-center">
            {FOUNDER_BONUSES[founderType].description}
          </p>
        </div>

        {/* Start Button */}
        <button
          onClick={handleStartGame}
          className="pixel-btn pixel-border-gold bg-[var(--ds-panel)] px-8 py-4 text-[var(--ds-gold)] text-sm sm:text-base hover:bg-[var(--ds-gold)] hover:text-[var(--ds-navy)] transition-colors blink-slow"
        >
          PRESS START
        </button>

        {/* Controls hint */}
        <div className="mt-8 text-center">
          <p className="text-[var(--ds-muted-foreground)] text-[8px]">
            [←][→] SELECT &nbsp;&nbsp; [ENTER] CONFIRM
          </p>
        </div>
      </div>
    </div>
  );
};

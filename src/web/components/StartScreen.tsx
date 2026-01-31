import { useState, useEffect, useCallback } from 'react';
import { useGameStore } from '../game/store';
import { FounderType } from '../game/types';
import { FOUNDER_BONUSES } from '../game/types';
import { useAudio } from '../game/useAudio';

const FOUNDER_TYPES: { type: FounderType; icon: string; name: string }[] = [
  { type: 'technical', icon: '👨‍💻', name: 'Technical' },
  { type: 'business', icon: '💼', name: 'Business' },
  { type: 'visionary', icon: '🔮', name: 'Visionary' }
];

const MAX_IDEA_LENGTH = 500;

export const StartScreen = () => {
  const { 
    startupIdea,
    founderType, 
    setStartupIdea,
    generateRandomIdea,
    setFounderType, 
    startGame 
  } = useGameStore();
  
  const { playSound, initialize } = useAudio();
  const [charCount, setCharCount] = useState(startupIdea.length);
  const [isTextareaFocused, setIsTextareaFocused] = useState(false);
  
  // Show blinking caret when textarea is empty and not focused
  const showBlinkingCaret = startupIdea.length === 0 && !isTextareaFocused;

  const handleIdeaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_IDEA_LENGTH) {
      setStartupIdea(value);
      setCharCount(value.length);
    }
  }, [setStartupIdea]);

  const handleGenerateRandomIdea = useCallback(() => {
    playSound('select');
    generateRandomIdea();
  }, [generateRandomIdea, playSound]);

  // Update char count when random idea is generated
  useEffect(() => {
    setCharCount(startupIdea.length);
  }, [startupIdea]);

  const handleSetFounderType = useCallback((type: FounderType) => {
    playSound('select');
    setFounderType(type);
  }, [setFounderType, playSound]);

  const handleStartGame = useCallback(() => {
    if (startupIdea.trim().length === 0) return;
    playSound('confirm');
    startGame();
  }, [startGame, playSound, startupIdea]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    initialize(); // Initialize audio on any key press
    
    if ((e.key === 'Enter' && e.ctrlKey) || (e.key === 'Enter' && e.metaKey)) {
      e.preventDefault();
      handleStartGame();
    }
    if (e.key === 'ArrowLeft' && document.activeElement?.tagName !== 'TEXTAREA') {
      const currentIndex = FOUNDER_TYPES.findIndex(f => f.type === founderType);
      const newIndex = currentIndex > 0 ? currentIndex - 1 : FOUNDER_TYPES.length - 1;
      handleSetFounderType(FOUNDER_TYPES[newIndex].type);
    }
    if (e.key === 'ArrowRight' && document.activeElement?.tagName !== 'TEXTAREA') {
      const currentIndex = FOUNDER_TYPES.findIndex(f => f.type === founderType);
      const newIndex = currentIndex < FOUNDER_TYPES.length - 1 ? currentIndex + 1 : 0;
      handleSetFounderType(FOUNDER_TYPES[newIndex].type);
    }
    if ((e.key === 'r' || e.key === 'R') && document.activeElement?.tagName !== 'TEXTAREA') {
      handleGenerateRandomIdea();
    }
  }, [founderType, handleSetFounderType, handleStartGame, handleGenerateRandomIdea, initialize]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const isLaunchDisabled = startupIdea.trim().length === 0;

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
        <div className="mb-8 text-center">
          <h1 className="text-[var(--ds-gold)] text-lg sm:text-2xl md:text-3xl sparkle mb-2">
            ★ STARTUP ★
          </h1>
          <h1 className="text-[var(--ds-gold)] text-lg sm:text-2xl md:text-3xl sparkle">
            SIMULATOR
          </h1>
        </div>

        {/* Startup Idea Input */}
        <div className="pixel-border bg-[var(--ds-panel)] p-6 mb-6 w-full max-w-lg">
          <p className="text-[var(--ds-light-blue)] text-[10px] mb-4 text-center">
            WHAT'S YOUR BIG IDEA?
          </p>
          <div className="relative">
            {/* Blinking pixel caret - shown when empty and not focused */}
            {showBlinkingCaret && (
              <span className="textarea-caret">█</span>
            )}
            <textarea
              value={startupIdea}
              onChange={handleIdeaChange}
              onFocus={() => setIsTextareaFocused(true)}
              onBlur={() => setIsTextareaFocused(false)}
              placeholder="Describe your startup idea... e.g., An app that uses AI to match lonely houseplants with compatible owners"
              className={`w-full h-32 sm:h-36 bg-[var(--ds-dark-panel)] text-white text-[8px] sm:text-[10px] p-4 border-4 border-[var(--ds-blue)] resize-none focus:outline-none focus:border-[var(--ds-gold)] transition-colors placeholder:leading-relaxed leading-relaxed ${showBlinkingCaret ? 'textarea-with-caret' : 'placeholder:text-[var(--ds-muted-foreground)]'}`}
              maxLength={MAX_IDEA_LENGTH}
            />
            <div className="absolute bottom-2 right-3 text-[8px] text-[var(--ds-muted-foreground)]">
              {charCount}/{MAX_IDEA_LENGTH}
            </div>
          </div>
          
          {/* Random Idea Button */}
          <div className="flex justify-center mt-4">
            <button
              onClick={handleGenerateRandomIdea}
              className="pixel-btn bg-[var(--ds-dark-panel)] border-4 border-[var(--ds-blue)] px-4 py-2 text-[var(--ds-light-blue)] text-[8px] sm:text-[10px] hover:bg-[var(--ds-blue)] hover:text-[var(--ds-navy)] transition-colors flex items-center gap-2"
            >
              <span className="text-base">🎲</span>
              <span>RANDOM IDEA</span>
            </button>
          </div>
          <p className="text-[var(--ds-muted-foreground)] text-[8px] mt-3 text-center">
            [R] to randomize
          </p>
        </div>

        {/* Founder Type Selection */}
        <div className="pixel-border bg-[var(--ds-panel)] p-6 mb-6 w-full max-w-lg">
          <p className="text-[var(--ds-light-blue)] text-[10px] mb-4 text-center">
            CHOOSE YOUR FOUNDER TYPE:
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

        {/* Launch Button */}
        <button
          onClick={handleStartGame}
          disabled={isLaunchDisabled}
          className={`pixel-btn px-8 py-4 text-sm sm:text-base transition-colors ${
            isLaunchDisabled 
              ? 'pixel-border bg-[var(--ds-dark-panel)] text-[var(--ds-muted-foreground)] cursor-not-allowed opacity-60'
              : 'pixel-border-gold bg-[var(--ds-panel)] text-[var(--ds-gold)] hover:bg-[var(--ds-gold)] hover:text-[var(--ds-navy)] blink-slow'
          }`}
        >
          ▶ LAUNCH STARTUP
        </button>

        {/* Controls hint */}
        <div className="mt-6 text-center">
          <p className="text-[var(--ds-muted-foreground)] text-[8px]">
            [←][→] SELECT FOUNDER &nbsp;&nbsp; [CTRL+ENTER] LAUNCH
          </p>
        </div>
      </div>
    </div>
  );
};

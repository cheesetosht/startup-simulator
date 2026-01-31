import { useEffect, useCallback } from 'react';
import { useGameStore } from '../game/store';
import { useAudio } from '../game/useAudio';

export const EventModal = () => {
  const { currentEvent, dismissEvent } = useGameStore();
  const { playSound } = useAudio();

  // Play sound when event appears
  useEffect(() => {
    if (currentEvent) {
      // Determine if event is positive or negative based on effects
      const effects = currentEvent.effects;
      const isPositive = 
        (effects.cash && effects.cash > 0) ||
        (effects.hype && effects.hype > 0) ||
        (effects.morale && effects.morale > 0) ||
        (effects.users && effects.users > 0) ||
        (effects.features && effects.features > 0);
      
      const isNegative =
        (effects.cash && effects.cash < 0) ||
        (effects.hype && effects.hype < 0) ||
        (effects.morale && effects.morale < 0) ||
        effects.removeEmployee ||
        (effects.bugs && effects.bugs > 0);
      
      // Play appropriate sound
      if (isPositive && !isNegative) {
        playSound('goodEvent');
      } else if (isNegative && !isPositive) {
        playSound('badEvent');
      } else if (isNegative) {
        // Mixed but leaning negative
        playSound('badEvent');
      } else {
        playSound('goodEvent');
      }
    }
  }, [currentEvent, playSound]);

  const handleDismiss = useCallback(() => {
    playSound('confirm');
    dismissEvent();
  }, [dismissEvent, playSound]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault();
      handleDismiss();
    }
  }, [handleDismiss]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!currentEvent) return null;

  const getEffectText = () => {
    const effects = currentEvent.effects;
    const parts: string[] = [];
    
    if (effects.cash) {
      const sign = effects.cash > 0 ? '+' : '';
      const formatted = Math.abs(effects.cash) >= 1000 
        ? `$${(effects.cash / 1000).toFixed(0)}k` 
        : `$${effects.cash}`;
      parts.push(`${sign}${formatted} cash`);
    }
    if (effects.hype) parts.push(`${effects.hype > 0 ? '+' : ''}${effects.hype} hype`);
    if (effects.morale) parts.push(`${effects.morale > 0 ? '+' : ''}${effects.morale} morale`);
    if (effects.users) parts.push(`${effects.users > 0 ? '+' : ''}${effects.users.toLocaleString()} users`);
    if (effects.bugs) parts.push(`${effects.bugs > 0 ? '+' : ''}${effects.bugs} bugs`);
    if (effects.features) parts.push(`${effects.features > 0 ? '+' : ''}${effects.features} features`);
    if (effects.removeEmployee) parts.push('-1 employee');
    
    return parts;
  };

  const effectParts = getEffectText();
  const hasPositive = effectParts.some(p => p.startsWith('+'));
  const hasNegative = effectParts.some(p => p.startsWith('-'));

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 scanlines">
      <div className="pixel-border-gold bg-[var(--ds-panel)] p-6 max-w-md w-full slide-in">
        {/* Event Icon */}
        <div className="text-center mb-4">
          <span className="text-5xl float">{currentEvent.icon}</span>
        </div>

        {/* Event Title */}
        <h2 className="text-[var(--ds-gold)] text-xs sm:text-sm text-center mb-4">
          {currentEvent.title}
        </h2>

        {/* Event Description */}
        <p className="text-white text-[8px] sm:text-[10px] text-center leading-relaxed mb-6">
          {currentEvent.description}
        </p>

        {/* Effects */}
        {effectParts.length > 0 && (
          <div className="bg-[var(--ds-dark-panel)] p-3 mb-6 border-2 border-[var(--ds-blue)]">
            <div className="flex flex-wrap justify-center gap-2">
              {effectParts.map((effect, i) => (
                <span 
                  key={i}
                  className={`text-[10px] px-2 py-1 ${
                    effect.startsWith('+') 
                      ? 'text-[var(--ds-green)] bg-[var(--ds-green)]/10' 
                      : effect.startsWith('-')
                        ? 'text-[var(--ds-red)] bg-[var(--ds-red)]/10'
                        : 'text-white'
                  }`}
                >
                  {effect}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Continue Button */}
        <button
          onClick={handleDismiss}
          className="pixel-btn w-full py-3 bg-[var(--ds-blue)] text-white text-[10px] hover:bg-[var(--ds-gold)] hover:text-[var(--ds-navy)] transition-colors"
        >
          [ENTER] CONTINUE
        </button>
      </div>
    </div>
  );
};

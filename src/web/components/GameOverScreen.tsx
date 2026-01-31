import { useEffect, useCallback } from 'react';
import { useGameStore } from '../game/store';
import { useAudio } from '../game/useAudio';

export const GameOverScreen = () => {
  const { 
    gameOverReason, 
    week, 
    cash, 
    totalRaised, 
    pivots,
    employees,
    users,
    features,
    hype,
    companyName,
    resetGame 
  } = useGameStore();
  
  const { playSound, stopMusic, startMusic } = useAudio();

  // Stop music and play appropriate sound on game over
  useEffect(() => {
    if (gameOverReason) {
      stopMusic();
      const isWin = gameOverReason.type === 'ipo' || gameOverReason.type === 'acquisition';
      // Small delay for dramatic effect
      setTimeout(() => {
        playSound(isWin ? 'gameOverWin' : 'gameOverLose');
      }, 300);
    }
  }, [gameOverReason, playSound, stopMusic]);

  const handleReset = useCallback(() => {
    playSound('confirm');
    // Restart music when going back to start screen
    startMusic();
    resetGame();
  }, [resetGame, playSound, startMusic]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleReset();
    }
  }, [handleReset]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!gameOverReason) return null;

  const isWin = gameOverReason.type === 'ipo' || gameOverReason.type === 'acquisition';

  const formatCash = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(0)}k`;
    return `$${amount}`;
  };

  const getTitle = () => {
    switch (gameOverReason.type) {
      case 'bankruptcy':
        return 'BANKRUPT!';
      case 'burnout':
        return 'BURNOUT!';
      case 'fraud':
        return 'SEC INVESTIGATION!';
      case 'ipo':
        return 'IPO SUCCESS!';
      case 'acquisition':
        return 'ACQUIRED!';
    }
  };

  const getDescription = () => {
    switch (gameOverReason.type) {
      case 'bankruptcy':
        return "You ran out of runway. The office plants outlived your startup.";
      case 'burnout':
        return "Team morale hit zero. Everyone quit to 'find themselves' in Bali.";
      case 'fraud':
        return "Too much hype, not enough product. The SEC would like a word.";
      case 'ipo':
        return `${companyName} went public! The IPO was a massive success.`;
      case 'acquisition':
        return `${gameOverReason.buyer} acquired ${companyName} for ${formatCash(gameOverReason.amount)}!`;
    }
  };

  const getIcon = () => {
    switch (gameOverReason.type) {
      case 'bankruptcy':
        return '💸';
      case 'burnout':
        return '😵';
      case 'fraud':
        return '🚔';
      case 'ipo':
        return '📈';
      case 'acquisition':
        return '🤝';
    }
  };

  return (
    <div className="fixed inset-0 bg-[var(--ds-navy)] flex items-center justify-center p-4 scanlines">
      <div className={`${isWin ? 'pixel-border-gold' : 'pixel-border-red'} bg-[var(--ds-panel)] p-6 sm:p-8 max-w-lg w-full`}>
        {/* Result Icon */}
        <div className="text-center mb-4">
          <span className={`text-6xl ${isWin ? 'float sparkle' : 'shake'}`}>{getIcon()}</span>
        </div>

        {/* Title */}
        <h1 className={`text-xl sm:text-2xl text-center mb-4 ${
          isWin ? 'text-[var(--ds-gold)] sparkle' : 'text-[var(--ds-red)]'
        }`}>
          {isWin ? '★ ' : '✗ '}{getTitle()}{isWin ? ' ★' : ' ✗'}
        </h1>

        {/* Description */}
        <p className="text-white text-[10px] sm:text-xs text-center mb-6 leading-relaxed">
          {getDescription()}
        </p>

        {/* Stats */}
        <div className="bg-[var(--ds-dark-panel)] p-4 mb-6 border-2 border-[var(--ds-blue)]">
          <h3 className="text-[var(--ds-light-blue)] text-[10px] text-center mb-4">FINAL STATS</h3>
          <div className="grid grid-cols-2 gap-3 text-[10px]">
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Weeks Survived:</span>
              <span className="text-white">{week}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Final Cash:</span>
              <span className="text-white">{formatCash(cash)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Total Raised:</span>
              <span className="text-white">{formatCash(totalRaised)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Team Size:</span>
              <span className="text-white">{employees.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Users:</span>
              <span className="text-white">{users.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Features Built:</span>
              <span className="text-white">{features}/10</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Final Hype:</span>
              <span className="text-white">{hype}/100</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--ds-muted-foreground)]">Pivots:</span>
              <span className="text-white">{pivots}</span>
            </div>
          </div>
        </div>

        {/* Valuation (for wins) */}
        {gameOverReason.type === 'ipo' && (
          <div className="text-center mb-6">
            <p className="text-[var(--ds-light-blue)] text-[10px] mb-1">IPO VALUATION</p>
            <p className="text-[var(--ds-gold)] text-lg sparkle">
              {formatCash(gameOverReason.valuation)}
            </p>
          </div>
        )}

        {/* Play Again Button */}
        <button
          onClick={handleReset}
          className={`pixel-btn w-full py-4 text-xs transition-colors ${
            isWin 
              ? 'bg-[var(--ds-gold)] text-[var(--ds-navy)] hover:bg-[var(--ds-green)]'
              : 'bg-[var(--ds-blue)] text-white hover:bg-[var(--ds-gold)] hover:text-[var(--ds-navy)]'
          }`}
        >
          [ENTER] PLAY AGAIN
        </button>

        {/* Satirical quote */}
        <p className="text-[var(--ds-muted-foreground)] text-[8px] text-center mt-4 italic">
          {isWin 
            ? '"The real IPO was the technical debt we accumulated along the way."'
            : '"Fail fast, fail often. You nailed it."'
          }
        </p>
      </div>
    </div>
  );
};

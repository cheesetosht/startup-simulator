import { useEffect, useCallback, useState, useRef } from 'react';
import { useGameStore } from '../game/store';
import { useAudio } from '../game/useAudio';

export const GameScreen = () => {
  const {
    companyName,
    tagline,
    week,
    cash,
    burnRate,
    runway,
    hype,
    morale,
    employees,
    features,
    bugs,
    users,
    currentDecision,
    statChanges,
    usingFallback,
    startupIdea,
    makeChoice,
    endWeek,
    generateStartup
  } = useGameStore();

  const { playSound } = useAudio();
  const [selectedChoice, setSelectedChoice] = useState(0);
  const [showResult, setShowResult] = useState<string | null>(null);
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const prevCash = useRef(cash);

  // Track cash changes for sound effects
  useEffect(() => {
    if (prevCash.current !== cash) {
      if (cash > prevCash.current) {
        playSound('moneyGain');
      } else if (cash < prevCash.current) {
        playSound('moneyLoss');
      }
      prevCash.current = cash;
    }
  }, [cash, playSound]);

  const formatCash = (amount: number) => {
    if (amount >= 1000000) return `${(amount / 1000000).toFixed(1)}M`;
    if (amount >= 1000) return `${(amount / 1000).toFixed(0)}k`;
    return `${amount}`;
  };

  const handleMakeChoice = useCallback((index: number) => {
    if (!currentDecision) return;
    playSound('confirm');
    const resultText = currentDecision.choices[index].resultText;
    setShowResult(resultText);
    makeChoice(index);

    setTimeout(() => {
      setShowResult(null);
    }, 2000);
  }, [currentDecision, makeChoice, playSound]);

  const handleEndWeek = useCallback(() => {
    playSound('weekEnd');
    endWeek();
  }, [endWeek, playSound]);

  const handleSelectChoice = useCallback((index: number) => {
    playSound('select');
    setSelectedChoice(index);
  }, [playSound]);

  const handleRegenerate = useCallback(() => {
    playSound('confirm');
    setShowRegenerateConfirm(false);
    generateStartup(startupIdea, true);
  }, [generateStartup, startupIdea, playSound]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (showResult || showRegenerateConfirm) return;

    if (!currentDecision) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleEndWeek();
      }
      return;
    }

    const choiceCount = currentDecision.choices.length;

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const newIndex = selectedChoice > 0 ? selectedChoice - 1 : choiceCount - 1;
      handleSelectChoice(newIndex);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const newIndex = selectedChoice < choiceCount - 1 ? selectedChoice + 1 : 0;
      handleSelectChoice(newIndex);
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleMakeChoice(selectedChoice);
    }
    if (e.key === '1' && choiceCount >= 1) handleMakeChoice(0);
    if (e.key === '2' && choiceCount >= 2) handleMakeChoice(1);
    if (e.key === '3' && choiceCount >= 3) handleMakeChoice(2);
  }, [currentDecision, selectedChoice, handleMakeChoice, handleEndWeek, showResult, showRegenerateConfirm, handleSelectChoice]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    setSelectedChoice(0);
  }, [currentDecision]);

  return (
    <div className="min-h-screen bg-[var(--ds-navy)] p-2 sm:p-4 scanlines">
      <div className="max-w-4xl mx-auto">
        {/* Regenerate Confirmation Modal */}
        {showRegenerateConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
            <div className="pixel-border bg-[var(--ds-panel)] p-6 max-w-sm text-center">
              <p className="text-[var(--ds-gold)] text-xs mb-4">
                🔄 REGENERATE CONTENT?
              </p>
              <p className="text-white text-[10px] mb-6 leading-relaxed">
                This will restart the game with fresh AI-generated decisions and events.
                Your current progress will be lost.
              </p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setShowRegenerateConfirm(false)}
                  className="pixel-btn px-4 py-2 bg-[var(--ds-dark-panel)] text-white text-[10px] hover:bg-[var(--ds-blue)]"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleRegenerate}
                  className="pixel-btn px-4 py-2 bg-[var(--ds-green)] text-[var(--ds-navy)] text-[10px] hover:bg-[var(--ds-gold)]"
                >
                  REGENERATE
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Fallback Notice */}
        {usingFallback && (
          <div className="mb-2 px-3 py-2 bg-[var(--ds-dark-panel)] border-2 border-[var(--ds-red)] flex flex-wrap justify-between items-center gap-2">
            <p className="text-[var(--ds-red)] text-[8px]">
              ⚠ Using backup content - AI unavailable
            </p>
            <button
              onClick={() => setShowRegenerateConfirm(true)}
              className="text-[var(--ds-light-blue)] text-[8px] hover:text-[var(--ds-gold)] underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Header */}
        <div className="pixel-border bg-[var(--ds-panel)] p-3 mb-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[var(--ds-gold)] text-lg">🚀</span>
              <span className="text-white text-[10px] sm:text-xs">{companyName}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[var(--ds-light-blue)] text-[10px]">WEEK</span>
              <span className="text-[var(--ds-gold)] text-sm font-bold">{week}</span>
            </div>
          </div>
          {tagline && (
            <p className="text-[var(--ds-muted-foreground)] text-[8px] mt-2 text-center italic">
              {tagline}
            </p>
          )}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4">
          {/* Cash */}
          <div className="pixel-border bg-[var(--ds-panel)] p-3">
            <div className="flex items-center gap-1 mb-2">
              <span className="text-[var(--ds-gold)]">$</span>
              <span className="text-[var(--ds-light-blue)] text-[8px]">CASH</span>
            </div>
            <p className={`text-white text-xs sm:text-sm ${statChanges.cash === 'up' ? 'stat-up' : statChanges.cash === 'down' ? 'stat-down' : ''}`}>
              {formatCash(cash)}
            </p>
            <p className="text-[var(--ds-red)] text-[8px] mt-1">
              -{formatCash(burnRate)}/mo
            </p>
          </div>

          {/* Runway */}
          <div className={`pixel-border bg-[var(--ds-panel)] p-3 ${runway < 3 ? 'pixel-border-red' : ''}`}>
            <div className="flex items-center gap-1 mb-2">
              <span>⌛</span>
              <span className="text-[var(--ds-light-blue)] text-[8px]">RUNWAY</span>
            </div>
            <p className={`text-sm ${runway < 3 ? 'text-[var(--ds-red)] blink' : 'text-white'}`}>
              {runway} mo
            </p>
            {runway < 3 && (
              <p className="text-[var(--ds-red)] text-[8px] mt-1">⚠ LOW!</p>
            )}
          </div>

          {/* Hype */}
          <div className="pixel-border bg-[var(--ds-panel)] p-3">
            <div className="flex items-center gap-1 mb-2">
              <span>★</span>
              <span className="text-[var(--ds-light-blue)] text-[8px]">HYPE</span>
            </div>
            <div className="pixel-progress mb-1">
              <div
                className="pixel-progress-bar bg-[var(--ds-gold)]"
                style={{ width: `${hype}%` }}
              />
            </div>
            <p className={`text-white text-[10px] ${statChanges.hype === 'up' ? 'stat-up' : statChanges.hype === 'down' ? 'stat-down' : ''}`}>
              {hype}/100
            </p>
          </div>

          {/* Morale */}
          <div className={`pixel-border bg-[var(--ds-panel)] p-3 ${morale < 20 ? 'pixel-border-red' : ''}`}>
            <div className="flex items-center gap-1 mb-2">
              <span>♥</span>
              <span className="text-[var(--ds-light-blue)] text-[8px]">MORALE</span>
            </div>
            <div className="pixel-progress mb-1">
              <div
                className="pixel-progress-bar"
                style={{
                  width: `${morale}%`,
                  backgroundColor: morale < 30 ? 'var(--ds-red)' : 'var(--ds-green)'
                }}
              />
            </div>
            <p className={`text-white text-[10px] ${statChanges.morale === 'up' ? 'stat-up' : statChanges.morale === 'down' ? 'stat-down' : ''}`}>
              {morale}/100
            </p>
          </div>
        </div>

        {/* Middle Section: Team and Product */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {/* Team Panel */}
          <div className="pixel-border bg-[var(--ds-panel)] p-4">
            <div className="flex items-center gap-2 mb-3">
              <span>👥</span>
              <span className="text-[var(--ds-light-blue)] text-[10px]">TEAM ({employees.length})</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {employees.map(emp => (
                <div
                  key={emp.id}
                  className="bg-[var(--ds-dark-panel)] px-2 py-1 border-2 border-[var(--ds-blue)]"
                  title={`${emp.name} - ${emp.role}`}
                >
                  <span className="text-lg">{emp.icon}</span>
                  <span className="text-[8px] text-white ml-1">{emp.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Product Panel */}
          <div className="pixel-border bg-[var(--ds-panel)] p-4">
            <div className="flex items-center gap-2 mb-3">
              <span>📦</span>
              <span className="text-[var(--ds-light-blue)] text-[10px]">PRODUCT</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[var(--ds-green)] text-[10px]">Features:</span>
                <div className="flex gap-1">
                  {[...Array(10)].map((_, i) => (
                    <span
                      key={i}
                      className={`w-3 h-3 ${i < features ? 'bg-[var(--ds-green)]' : 'bg-[var(--ds-dark-panel)]'}`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--ds-red)] text-[10px]">Bugs:</span>
                <span className="text-[10px]">
                  {[...Array(Math.min(bugs, 15))].map((_, i) => (
                    <span key={i}>🐛</span>
                  ))}
                  {bugs > 15 && <span className="text-[var(--ds-red)]">+{bugs - 15}</span>}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--ds-light-blue)] text-[10px]">Users:</span>
                <span className="text-white text-[10px]">{users.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decision Area */}
        <div className="pixel-border bg-[var(--ds-panel)] p-4 mb-4 min-h-[200px]">
          {showResult ? (
            <div className="slide-in text-center py-8">
              <p className="text-[var(--ds-gold)] text-[10px] sm:text-xs leading-relaxed">
                {showResult}
              </p>
            </div>
          ) : currentDecision ? (
            <>
              <div className="mb-4">
                <h3 className="text-[var(--ds-gold)] text-[10px] sm:text-xs mb-2">
                  {currentDecision.title}
                </h3>
                <p className="text-white text-[8px] sm:text-[10px] leading-relaxed">
                  {currentDecision.description}
                </p>
              </div>
              <div className="space-y-2">
                {currentDecision.choices.map((choice, index) => (
                  <button
                    key={index}
                    onClick={() => handleMakeChoice(index)}
                    onMouseEnter={() => handleSelectChoice(index)}
                    className={`pixel-btn w-full text-left p-3 transition-colors ${selectedChoice === index
                        ? 'bg-[var(--ds-blue)] text-white'
                        : 'bg-[var(--ds-dark-panel)] text-[var(--ds-light-blue)] hover:bg-[var(--ds-blue)] hover:text-white'
                      }`}
                  >
                    <span className="text-[var(--ds-gold)] mr-2">[{index + 1}]</span>
                    <span className="text-[8px] sm:text-[10px]">{choice.text}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-[var(--ds-light-blue)] text-[10px] mb-4">
                No urgent decisions this week.
              </p>
              <p className="text-white text-[8px]">
                Press END WEEK to continue...
              </p>
            </div>
          )}
        </div>

        {/* Bottom Button Bar */}
        <div className="pixel-border bg-[var(--ds-dark-panel)] p-3 flex flex-col justify-center items-center gap-4">
          <div className='flex gap-4 justify-center'>
            <div className="text-[8px] text-[var(--ds-muted-foreground)]">
              <span className="text-[var(--ds-blue)]">[↑↓]</span> SELECT
            </div>
            <div className="text-[8px] text-[var(--ds-muted-foreground)]">
              <span className="text-[var(--ds-green)]">[ENTER]</span> CONFIRM
            </div>
          </div>
          <button
            onClick={handleEndWeek}
            disabled={!!showResult}
            className="pixel-btn px-4 py-2 bg-[var(--ds-green)] text-[var(--ds-navy)] text-[8px] sm:text-[10px] hover:bg-[var(--ds-gold)] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            [START] END WEEK
          </button>
        </div>

      </div>
    </div>
  );
};

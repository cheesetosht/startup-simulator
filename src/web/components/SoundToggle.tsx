import { useAudio } from '../game/useAudio';

export const SoundToggle = () => {
  const { soundEnabled, toggle, playSound } = useAudio();

  const handleClick = () => {
    const newState = toggle();
    if (newState) {
      // Play a little confirm sound when enabling
      setTimeout(() => playSound('confirm'), 100);
    }
  };

  return (
    <button
      onClick={handleClick}
      className="fixed top-4 right-4 z-[1001] pixel-btn bg-[var(--ds-panel)] border-2 border-[var(--ds-blue)] px-3 py-2 text-[8px] sm:text-[10px] hover:bg-[var(--ds-blue)] hover:text-[var(--ds-navy)] transition-colors group"
      aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
    >
      <span className={`inline-block mr-1 ${soundEnabled ? 'text-[var(--ds-green)] animate-pulse' : 'text-[var(--ds-red)]'}`}>
        ♪
      </span>
      <span className="text-white group-hover:text-[var(--ds-navy)]">
        {soundEnabled ? 'ON' : 'OFF'}
      </span>
    </button>
  );
};

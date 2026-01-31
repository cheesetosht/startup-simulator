import { useGameStore } from '../game/store';
import { StartScreen } from '../components/StartScreen';
import { GameScreen } from '../components/GameScreen';
import { EventModal } from '../components/EventModal';
import { GameOverScreen } from '../components/GameOverScreen';
import { SoundToggle } from '../components/SoundToggle';

function Index() {
  const { screen } = useGameStore();

  return (
    <div className="min-h-screen bg-[var(--ds-navy)]">
      <SoundToggle />
      {screen === 'start' && <StartScreen />}
      {screen === 'game' && <GameScreen />}
      {screen === 'event' && (
        <>
          <GameScreen />
          <EventModal />
        </>
      )}
      {screen === 'gameover' && <GameOverScreen />}
    </div>
  );
}

export default Index;

import { useState, useEffect } from 'react';

const LOADING_MESSAGES = [
  "Disrupting the industry...",
  "Synergizing the blockchain...",
  "Pivoting strategy...",
  "Convincing VCs this is the next big thing...",
  "Generating buzzwords...",
  "Calculating burn rate...",
  "Scheduling unnecessary meetings...",
  "Adding AI to everything...",
  "Preparing pitch deck...",
  "Finding product-market fit...",
  "Optimizing for growth hacking...",
  "Making the logo bigger...",
  "Reticulating splines...",
  "Thinking outside the box...",
  "Moving fast and breaking things...",
  "Raising a pre-seed...",
  "Maximizing synergies...",
  "Leveraging core competencies...",
  "Circling back on action items...",
  "Taking this offline..."
];

interface LoadingScreenProps {
  startupIdea: string;
}

export const LoadingScreen = ({ startupIdea }: LoadingScreenProps) => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [dots, setDots] = useState('');

  // Cycle through messages
  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2500);

    return () => clearInterval(messageInterval);
  }, []);

  // Animate dots
  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? '' : prev + '.'));
    }, 400);

    return () => clearInterval(dotsInterval);
  }, []);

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

      <div className="relative z-10 flex flex-col items-center max-w-xl w-full">
        {/* Title */}
        <div className="mb-8 text-center">
          <h2 className="text-[var(--ds-gold)] text-sm sm:text-lg mb-2">
            ★ GENERATING YOUR STARTUP ★
          </h2>
        </div>

        {/* Startup Idea Display */}
        <div className="pixel-border bg-[var(--ds-panel)] p-6 mb-8 w-full">
          <p className="text-[var(--ds-light-blue)] text-[8px] mb-3 text-center uppercase tracking-wider">
            Your Big Idea:
          </p>
          <p className="text-white text-[10px] sm:text-xs leading-relaxed text-center italic">
            "{startupIdea}"
          </p>
        </div>

        {/* Pixel Spinner */}
        <div className="mb-8">
          <div className="pixel-spinner">
            <div className="pixel-spinner-inner" />
          </div>
        </div>

        {/* Loading Message */}
        <div className="pixel-border bg-[var(--ds-dark-panel)] p-4 mb-6">
          <p className="text-[var(--ds-green)] text-[10px] sm:text-xs text-center min-w-[280px]">
            {LOADING_MESSAGES[messageIndex]}{dots}
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex gap-2 mb-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-3 h-3 bg-[var(--ds-blue)]"
              style={{
                animation: `pulse-loading 1.5s ease-in-out infinite`,
                animationDelay: `${i * 0.2}s`,
                opacity: 0.3
              }}
            />
          ))}
        </div>

        {/* Tips */}
        <p className="text-[var(--ds-muted-foreground)] text-[8px] text-center max-w-sm">
          Our AI is crafting unique decisions and events based on your startup idea. 
          This may take a moment...
        </p>
      </div>

      <style>{`
        .pixel-spinner {
          width: 48px;
          height: 48px;
          position: relative;
        }
        
        .pixel-spinner::before,
        .pixel-spinner::after,
        .pixel-spinner-inner::before,
        .pixel-spinner-inner::after {
          content: '';
          position: absolute;
          width: 12px;
          height: 12px;
          background: var(--ds-gold);
          animation: pixel-rotate 1.2s linear infinite;
        }
        
        .pixel-spinner::before { top: 0; left: 0; animation-delay: 0s; }
        .pixel-spinner::after { top: 0; right: 0; animation-delay: 0.15s; }
        .pixel-spinner-inner::before { bottom: 0; right: 0; animation-delay: 0.3s; }
        .pixel-spinner-inner::after { bottom: 0; left: 0; animation-delay: 0.45s; }
        
        .pixel-spinner-inner {
          position: absolute;
          inset: 0;
        }
        
        @keyframes pixel-rotate {
          0%, 100% { 
            opacity: 1;
            transform: scale(1);
          }
          50% { 
            opacity: 0.3;
            transform: scale(0.5);
          }
        }
        
        @keyframes pulse-loading {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

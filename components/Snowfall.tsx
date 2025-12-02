import React, { useEffect, useState } from 'react';

const Snowfall: React.FC = () => {
  const [snowflakes, setSnowflakes] = useState<number[]>([]);

  useEffect(() => {
    // Generate static number of snowflakes to avoid hydration mismatch or excessive re-renders
    const flakes = Array.from({ length: 50 }).map((_, i) => i);
    setSnowflakes(flakes);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {snowflakes.map((i) => (
        <div
          key={i}
          className="absolute bg-white rounded-full opacity-70 animate-fall"
          style={{
            left: `${Math.random() * 100}vw`,
            top: `-${Math.random() * 20}px`,
            width: `${Math.random() * 8 + 2}px`,
            height: `${Math.random() * 8 + 2}px`,
            animationDuration: `${Math.random() * 10 + 5}s`,
            animationDelay: `${Math.random() * 5}s`,
            animationTimingFunction: 'linear',
            animationIterationCount: 'infinite',
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-10vh) translateX(-10px) rotate(0deg); opacity: 0.8; }
          100% { transform: translateY(110vh) translateX(10px) rotate(360deg); opacity: 0.3; }
        }
        .animate-fall {
          animation-name: fall;
        }
      `}</style>
    </div>
  );
};

export default Snowfall;
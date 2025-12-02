import React, { useState, useEffect } from 'react';
import { movieData } from './data/movies';
import { MovieData } from './types';
import DayCard from './components/DayCard';
import Modal from './components/Modal';
import Snowfall from './components/Snowfall';
import { Clapperboard } from 'lucide-react';

const LOCAL_KEY = 'cardStates';

const App: React.FC = () => {
  const [selectedMovie, setSelectedMovie] = useState<MovieData | null>(null);
  // cardStates: { [dia: number]: 'door' | 'poster' }
  const [cardStates, setCardStates] = useState<{ [key: number]: 'door' | 'poster' }>({});

  // Load card states from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_KEY);
    if (stored) {
      setCardStates(JSON.parse(stored));
    }
  }, []);

  // Save card states to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(cardStates));
  }, [cardStates]);

  // Toggle card state (door <-> poster)
  const handleToggle = (movie: MovieData) => {
    setCardStates((prev) => {
      const current = prev[movie.dia] || 'door';
      const next = current === 'door' ? 'poster' : 'door';
      return { ...prev, [movie.dia]: next };
    });
    // If showing poster, open modal
    if ((cardStates[movie.dia] || 'door') === 'door') {
      setSelectedMovie(movie);
    } else {
      setSelectedMovie(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 relative selection:bg-red-500 selection:text-white">
      <Snowfall />

      {/* Header */}
      <header className="relative z-10 pt-16 pb-12 text-center px-4">
        <div className="inline-flex items-center justify-center mb-4 p-3 bg-red-900/30 rounded-full border border-red-500/30 backdrop-blur-sm">
          <Clapperboard className="text-red-500 mr-2" size={24} />
          <span className="text-red-200 uppercase tracking-widest text-sm font-semibold">Calendario de Adviento 2024</span>
        </div>
        <h1 className="font-christmas text-5xl md:text-7xl lg:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-200 drop-shadow-[0_4px_10px_rgba(234,179,8,0.3)] mb-4">
          Peliculas para ver
        </h1>
        <p className="max-w-2xl mx-auto text-slate-400 text-lg font-light leading-relaxed">
          Descubre una película mágica y un delicioso snack para cada día mientras contamos los días para Navidad.
        </p>
      </header>

      {/* Grid Container */}
      <main className="relative z-10 container mx-auto px-4 pb-24">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6 lg:gap-8">
          {movieData.calendario_adviento_peliculas.map((movie) => {
            // Only lock cards for future days
            const today = new Date();
            const currentMonth = today.getMonth(); // 0-indexed, 11 is December
            const currentDay = today.getDate();
            // Only allow click if day <= current day and month is December
            const isLocked = !(currentMonth === 11 && movie.dia <= currentDay);
            return (
              <DayCard
                key={movie.dia}
                movie={movie}
                isLocked={isLocked}
                setSelectedMovie={setSelectedMovie}
              />
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-slate-950 py-8 text-center text-slate-600 text-sm">
        <p>Hecho con amor para disfrutar las fiestas.</p>
        <p className="mt-2 text-xs opacity-50">© 2024 darkbehm</p>
      </footer>

      {/* Modal */}
      <Modal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
      
      {/* Background Gradients for Atmosphere */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-red-900/20 to-transparent pointer-events-none z-0" />
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-green-900/10 rounded-full blur-3xl pointer-events-none z-0" />
    </div>
  );
};

export default App;
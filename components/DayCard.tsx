import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MovieData } from "../types";
import { Check, Circle, Eye, Lock, Unlock } from "lucide-react";

interface DayCardProps {
  movie: MovieData;
  year: number;
  isLocked?: boolean;
  isWatched?: boolean;
  onToggleWatched?: () => void;
  setSelectedMovie?: (movie: MovieData | null) => void;
}

const DayCard: React.FC<DayCardProps> = ({
  movie,
  year,
  isLocked = false,
  isWatched = false,
  onToggleWatched,
  setSelectedMovie,
}) => {
  const storageKey = `cineadviento:${year}:${movie.dia}:${movie.pelicula}`;
  const [showPoster, setShowPoster] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'poster';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, showPoster ? 'poster' : 'door');
    } catch {
      // The calendar remains usable when browser storage is unavailable.
    }
  }, [showPoster, storageKey]);

  const handleHidePoster = () => {
    setShowPoster(false);
    setSelectedMovie?.(null);
  };

  const handleCardClick = () => {
    if (isLocked) return;
    setSelectedMovie?.(movie);
    setShowPoster(true);
  };


  return (
    <motion.div
      layout
      whileHover={!isLocked ? { y: -8, scale: 1.02, zIndex: 10 } : {}}
      whileTap={!isLocked ? { scale: 0.95 } : {}}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
      className={`relative aspect-[3/4] cursor-pointer group perspective-1000 w-full max-w-[300px] mx-auto`}
    >
      <div
        className={`w-full h-full relative preserve-3d transition-transform duration-700 shadow-xl rounded-xl ${isLocked ? "grayscale-[0.5]" : ""
          } border border-slate-200/60`}
      >
        {/* Show poster if toggled, else show door */}
        {!isLocked && showPoster ? (
          <div className="absolute inset-0 w-full h-full rounded-xl overflow-hidden bg-slate-800">
            <button
              type="button"
              aria-label={`Ver detalles de ${movie.pelicula}`}
              className="absolute inset-0 w-full h-full text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-yellow-300"
              onClick={handleCardClick}
            >
              <img
                src={movie.posterUrl}
                alt={movie.pelicula}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <span className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                <span className="text-white font-christmas text-xl md:text-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] line-clamp-2 leading-tight">
                  {movie.pelicula}
                </span>
              </span>
            </button>
            {onToggleWatched && (
              <button
                type="button"
                aria-label={`Vista: ${movie.pelicula}`}
                aria-pressed={isWatched}
                onClick={onToggleWatched}
                className={`absolute left-2 top-2 inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-full border px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-yellow-300 ${isWatched ? 'border-emerald-400/60 bg-emerald-950 text-emerald-100 hover:bg-emerald-900' : 'border-slate-400/60 bg-slate-900 text-slate-100 hover:bg-slate-700'}`}
              >
                {isWatched ? <Check size={14} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
                {isWatched ? 'Vista' : 'Por ver'}
              </button>
            )}
            <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
              <div className="w-8 h-8 rounded-full bg-red-600/80 backdrop-blur-sm flex items-center justify-center border border-red-400/50 shadow-lg">
                <span className=" text-white text-lg pt-1">
                  {movie.dia}
                </span>
              </div>
              <button
                type="button"
                className="w-8 h-8 rounded-full bg-slate-800/80 flex items-center justify-center border border-slate-400/50 shadow-lg mt-1 hover:bg-slate-700 transition-colors"
                onClick={handleHidePoster}
                aria-label="Ocultar película"
                title="Ocultar película"
              >
                <Eye
                  size={20}
                  className="text-slate-400"
                />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isLocked}
            aria-label={isLocked ? `Día ${movie.dia}, cerrado` : `Abrir día ${movie.dia}`}
            className={`absolute inset-0 w-full h-full rounded-xl overflow-hidden border-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-yellow-300
            ${movie.dia % 2 === 0
                ? "bg-red-700 border-red-500"
                : "bg-green-800 border-green-600"
              }
            flex flex-col items-center justify-center text-white shadow-inner
          `}

            onClick={handleCardClick}
          >
            <span className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay" />
            <span className="absolute top-0 bottom-0 w-1/4 bg-yellow-500/20 backdrop-blur-sm border-x border-yellow-400/30" />
            <span className="absolute left-0 right-0 h-1/4 top-1/3 bg-yellow-500/20 backdrop-blur-sm border-y border-yellow-400/30" />
            <span className="relative z-10 flex flex-col items-center">
              <span className="font-christmas text-6xl md:text-7xl font-bold drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] text-yellow-100 group-hover:text-white transition-colors">
                {movie.dia}
              </span>
              <span className="text-xs uppercase tracking-[0.3em] font-medium text-yellow-200 mt-2 opacity-80 group-hover:opacity-100">
                Diciembre
              </span>
            </span>
            <span className="absolute bottom-4 z-10 opacity-70 group-hover:opacity-100 transition-opacity">
              {
                isLocked ? <Lock
                  size={20}
                  className="text-slate-400"
                /> : <Unlock
                  size={20}
                  className="text-slate-400"
                />
              }

            </span>
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default DayCard;

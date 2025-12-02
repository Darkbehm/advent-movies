import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MovieData } from "../types";
import { Gift, Eye, Lock, Unlock } from "lucide-react";

interface DayCardProps {
  movie: MovieData;
  isLocked?: boolean;
  setSelectedMovie?: (movie: MovieData | null) => void;
}

const LOCAL_KEY = "cardStates";

const DayCard: React.FC<DayCardProps> = ({
  movie,
  isLocked = false,
  setSelectedMovie,
}) => {
  const [showPoster, setShowPoster] = useState(() => {
    const stored = localStorage.getItem(LOCAL_KEY);
    console.log("Stored card states:", stored);
    if (stored) {
      const states = JSON.parse(stored);
      console.log(states[movie.dia]);
      return states[movie.dia] === "poster";
    }
    return false;
  });

  // Save state to localStorage
  useEffect(() => {
    const stored = localStorage.getItem(LOCAL_KEY);
    const states = stored ? JSON.parse(stored) : {};
    states[ movie.dia ] = showPoster ? "poster" : "door";
    localStorage.setItem(LOCAL_KEY, JSON.stringify(states));
  }, [ showPoster, movie.dia ]);

  // Toggle poster/door (Eye button)
  const handleTogglePoster = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowPoster((prev) => {
      // If hiding poster, also close modal
      if (!prev && setSelectedMovie) setSelectedMovie(null);
      return !prev;
    });
  };

  // Show modal only if poster is shown
  const handleCardClick = () => {
    if (!showPoster && setSelectedMovie) {
      setSelectedMovie(movie);
      setShowPoster(true);
    };
    if (showPoster && setSelectedMovie) setSelectedMovie(movie);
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
          <div
            className="absolute inset-0 w-full h-full rounded-xl overflow-hidden bg-slate-800"
            onClick={handleCardClick}
          >
            <img
              src={movie.posterUrl}
              alt={movie.pelicula}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
              <span className="text-white font-christmas text-xl md:text-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] line-clamp-2 leading-tight">
                {movie.pelicula}
              </span>
            </div>
            <div className="absolute top-2 right-2 flex flex-col items-end gap-1">
              <div className="w-8 h-8 rounded-full bg-red-600/80 backdrop-blur-sm flex items-center justify-center border border-red-400/50 shadow-lg">
                <span className=" text-white text-lg pt-1">
                  {movie.dia}
                </span>
              </div>
              <button
                type="button"
                className="w-8 h-8 rounded-full bg-slate-800/80 flex items-center justify-center border border-slate-400/50 shadow-lg mt-1 hover:bg-slate-700 transition-colors"
                style={{ outline: "none" }}
                onClick={handleTogglePoster}
                title={showPoster ? "Ocultar película" : "Mostrar película"}
              >
                <Eye
                  size={20}
                  className="text-slate-400"
                />
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`absolute inset-0 w-full h-full rounded-xl overflow-hidden border-2 
            ${movie.dia % 2 === 0
                ? "bg-red-700 border-red-500"
                : "bg-green-800 border-green-600"
              }
            flex flex-col items-center justify-center text-white shadow-inner
          `}

            onClick={!isLocked ? handleCardClick : undefined}
          >
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay"></div>
            <div className="absolute top-0 bottom-0 w-1/4 bg-yellow-500/20 backdrop-blur-sm border-x border-yellow-400/30"></div>
            <div className="absolute left-0 right-0 h-1/4 top-1/3 bg-yellow-500/20 backdrop-blur-sm border-y border-yellow-400/30"></div>
            <div className="relative z-10 flex flex-col items-center">
              <span className="font-christmas text-6xl md:text-7xl font-bold drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] text-yellow-100 group-hover:text-white transition-colors">
                {movie.dia}
              </span>
              <span className="text-xs uppercase tracking-[0.3em] font-medium text-yellow-200 mt-2 opacity-80 group-hover:opacity-100">
                Diciembre
              </span>
            </div>
            <div className="absolute bottom-4 z-10 opacity-70 group-hover:opacity-100 transition-opacity">
              {
                isLocked ? <Lock
                  size={20}
                  className="text-slate-400"
                /> : <Unlock
                  size={20}
                  className="text-slate-400"
                />
              }

            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default DayCard;

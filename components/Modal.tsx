import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MovieData } from '../types';
import { getYoutubeId } from '../utils/youtube';
import { X, Calendar, Check, Circle, Utensils, Play, ExternalLink } from 'lucide-react';

interface ModalProps {
  movie: MovieData | null;
  onClose: () => void;
  onHide?: () => void;
  isWatched: boolean;
  onToggleWatched: (movie: MovieData) => void;
}

const Modal: React.FC<ModalProps> = ({ movie, onClose, onHide, isWatched, onToggleWatched }) => {
  const videoId = movie ? getYoutubeId(movie.trailer) : null;
  // Origin is required to prevent Error 153 on some YouTube embeds
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <AnimatePresence>
      {movie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 50 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="relative w-full max-w-5xl bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-yellow-500/30 flex flex-col lg:flex-row max-h-[90vh]"
          >
            {/* Close Button - Sticky on Mobile */}
            <button
              type="button"
              aria-label="Cerrar detalles"
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-red-600 text-white rounded-full transition-colors backdrop-blur-md border border-white/10"
            >
              <X size={24} />
            </button>
            {/* Hide Button */}
            {onHide && (
              <button
                onClick={onHide}
                className="absolute top-4 right-16 z-10 p-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-full transition-colors backdrop-blur-md border border-yellow-200/30"
                title="Ocultar película"
              >
                Ocultar
              </button>
            )}

            {/* Video Section */}
            <div className="w-full lg:w-2/3 bg-black flex flex-col relative">
              <div className="relative w-full aspect-video flex-grow">
                 {videoId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&origin=${origin}`}
                    title={movie.pelicula}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="relative aspect-video rounded-lg overflow-hidden mb-6 shadow-2xl group">
                {/* Poster Background with Blur */}
                <div className="absolute inset-0 bg-cover bg-center blur-sm opacity-50 scale-110" style={{ backgroundImage: `url(${movie.posterUrl})` }}></div>
                
                {/* Video/Trailer Placeholder or Actual Image */}
                <div className="relative z-10 w-full h-full flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                   <img src={movie.posterUrl} alt={movie.pelicula} className="h-full object-contain shadow-lg" />
                   <a 
                     href={movie.trailer} 
                     target="_blank" 
                     rel="noopener noreferrer"
                     className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                   >
                     <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                       <Play className="text-white ml-1" size={32} />
                     </div>
                   </a>
                </div>
              </div>
                )}
              </div>
              
              {/* Fallback Link bar */}
              <a 
                href={movie.trailer} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full bg-red-900/20 hover:bg-red-900/40 text-red-200 text-xs py-2 px-4 flex items-center justify-center transition-colors border-t border-white/5"
              >
                <span className="mr-2">¿Problemas reproduciendo?</span>
                <span className="flex items-center font-semibold text-white">
                  Ver en YouTube <ExternalLink size={12} className="ml-1" />
                </span>
              </a>
            </div>

            {/* Info Section */}
            <div className="w-full lg:w-1/3 p-6 lg:p-8 flex flex-col overflow-y-auto bg-slate-800/50">
              <div className="mb-4 flex items-center space-x-2">
                 <span className="bg-gradient-to-r from-red-600 to-red-700 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg shadow-red-900/20">
                    Día {movie.dia}
                 </span>
                 <span className="text-yellow-500 flex items-center text-xs font-semibold bg-yellow-500/10 px-2 py-1 rounded-full border border-yellow-500/20">
                    <Calendar size={12} className="mr-1" />
                    Diciembre
                 </span>
              </div>
              
              <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-slate-400 mb-4 leading-tight font-christmas tracking-wide drop-shadow-sm">
                {movie.pelicula}
              </h2>

              <button
                type="button"
                onClick={() => onToggleWatched(movie)}
                className={`mb-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-yellow-300 ${isWatched ? 'border-emerald-400/50 bg-emerald-950 text-emerald-100 hover:bg-emerald-900' : 'border-slate-500 bg-slate-700 text-slate-100 hover:bg-slate-600'}`}
              >
                {isWatched ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                {isWatched ? 'Marcar como no vista' : 'Marcar como vista'}
              </button>

              <div className="prose prose-invert prose-sm mb-6 flex-grow">
                <p className="text-slate-300 leading-relaxed">
                  {movie.descripcion}
                </p>
              </div>

              <div className="mt-auto">
                <div className="bg-slate-700/30 p-4 rounded-xl border border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/40 transition-colors">
                  <div className="flex items-center text-yellow-400 mb-2">
                    <Utensils size={18} className="mr-2" />
                    <span className="font-semibold uppercase text-xs tracking-wider">Snack del Día</span>
                  </div>
                  <p className="text-white font-medium text-lg font-christmas tracking-wide">{movie.snacks}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;

import { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Heart } from 'lucide-react';
import { getMovieDetails } from '../services/tmdb';
import { useFavorites } from '../context/FavoritesContext';
import MovieGrid from './MovieGrid'; // We'll use a simpler version for recommendations, but this is fine

export default function MovieDetailModal({ movieId, onClose }) {
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await getMovieDetails(movieId);
        setDetails(data);
      } catch (err) {
        console.error('Failed to load movie details', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (movieId) {
      fetchDetails();
    }
  }, [movieId]);

  if (!movieId) return null;

  const favorite = details ? isFavorite(details.id) : false;
  
  const toggleFavorite = () => {
    if (favorite) removeFavorite(details.id);
    else addFavorite(details);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
      <div 
        className="absolute inset-0" 
        onClick={onClose}
      />
      
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors backdrop-blur-md"
        >
          <X className="w-6 h-6" />
        </button>

        {isLoading || !details ? (
          <div className="flex-1 min-h-[50vh] flex items-center justify-center">
            <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full" />
          </div>
        ) : (
          <>
            {/* Left side - Poster */}
            <div className="w-full md:w-2/5 shrink-0 relative bg-slate-100 dark:bg-slate-800 md:min-h-full">
              <img 
                src={details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Poster'}
                alt={details.title}
                className="w-full h-auto object-cover rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none max-h-[50vh] md:max-h-none md:absolute md:inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent md:hidden pointer-events-none" />
            </div>

            {/* Right side - Content */}
            <div className="w-full md:w-3/5 p-6 sm:p-10 flex flex-col gap-6">
              
              <div className="flex justify-between items-start gap-4">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                  {details.title}
                </h2>
                <button
                  onClick={toggleFavorite}
                  className="p-3 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
                >
                  <Heart className={`w-6 h-6 ${favorite ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                </button>
              </div>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                {details.vote_average > 0 && (
                  <span className="flex items-center gap-1.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full">
                    <Star className="w-4 h-4 fill-current" />
                    {details.vote_average.toFixed(1)}
                  </span>
                )}
                {details.release_date && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {details.release_date.substring(0, 4)}
                  </span>
                )}
                {details.runtime > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {Math.floor(details.runtime / 60)}h {details.runtime % 60}m
                  </span>
                )}
              </div>

              {/* Genres */}
              {details.genres && details.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {details.genres.map(genre => (
                    <span key={genre.id} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-semibold uppercase tracking-wider">
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Plot */}
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Synopsis</h3>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm md:text-base">
                  {details.overview || "No synopsis available."}
                </p>
              </div>

              {/* Cast */}
              {details.credits?.cast && details.credits.cast.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Top Cast</h3>
                  <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
                    {details.credits.cast.slice(0, 8).map(actor => (
                      <div key={actor.id} className="flex-shrink-0 w-24 snap-start text-center">
                        <img 
                          src={actor.profile_path ? `https://image.tmdb.org/t/p/w185${actor.profile_path}` : 'https://via.placeholder.com/185x278?text=N/A'}
                          alt={actor.name}
                          className="w-20 h-20 mx-auto rounded-full object-cover shadow-sm mb-2"
                        />
                        <p className="text-xs font-medium text-slate-900 dark:text-white truncate">{actor.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">{actor.character}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

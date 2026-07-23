import { useState } from 'react';
import { Star, Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

export default function MovieCard({ movie, onClick }) {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const [imgError, setImgError] = useState(false);
  
  const favorite = isFavorite(movie.id);

  const toggleFavorite = (e) => {
    e.stopPropagation();
    if (favorite) {
      removeFavorite(movie.id);
    } else {
      addFavorite(movie);
    }
  };

  const posterUrl = movie.poster_path 
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/500x750?text=No+Poster';

  return (
    <div 
      onClick={() => onClick(movie)}
      className="group relative flex flex-col bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border border-slate-100 dark:border-slate-800 hover:-translate-y-1"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-200 dark:bg-slate-800">
        {!imgError ? (
          <img 
            src={posterUrl} 
            alt={movie.title}
            onError={() => setImgError(true)}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-slate-400 text-sm text-center p-4">
            No Image Available
          </div>
        )}
        
        {/* Gradient Overlay for better contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        <button
          onClick={toggleFavorite}
          className="absolute top-3 right-3 p-2 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-colors z-10"
        >
          <Heart 
            className={`w-5 h-5 transition-colors ${favorite ? 'fill-rose-500 text-rose-500' : 'text-white'}`} 
          />
        </button>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1 mb-1">
          {movie.title}
        </h3>
        
        <div className="flex items-center justify-between mt-auto pt-3">
          <div className="flex items-center gap-1.5 bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-500 px-2 py-1 rounded-md text-sm font-medium">
            <Star className="w-4 h-4 fill-current" />
            <span>{movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
          </div>
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
}

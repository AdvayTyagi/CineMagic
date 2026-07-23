import { useState } from 'react';
import { useFavorites } from '../context/FavoritesContext';
import MovieGrid from '../components/MovieGrid';
import MovieDetailModal from '../components/MovieDetailModal';
import { Heart } from 'lucide-react';

export default function Favorites() {
  const { favorites } = useFavorites();
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Your Favorites</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Movies you've saved for later.</p>
      </div>
      
      {favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 text-slate-300 dark:text-slate-600" />
          </div>
          <h3 className="text-xl font-medium text-slate-900 dark:text-white mb-2">No favorites yet</h3>
          <p className="text-slate-500 dark:text-slate-400">Save your favorite movies by clicking the heart icon on any movie card.</p>
        </div>
      ) : (
        <MovieGrid 
          movies={favorites} 
          onMovieClick={(movie) => setSelectedMovieId(movie.id)} 
        />
      )}

      {selectedMovieId && (
        <MovieDetailModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)} 
        />
      )}
    </div>
  );
}

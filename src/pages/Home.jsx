import { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import MovieGrid from '../components/MovieGrid';
import LoadingSkeleton from '../components/LoadingSkeleton';
import MovieDetailModal from '../components/MovieDetailModal';
import { getTrendingMovies, searchMoviesByTitle, searchMoviesByActor, discoverMoviesByMood } from '../services/tmdb';
import { analyzeMood } from '../services/llm';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchState, setSearchState] = useState({ query: '', mode: 'title' });
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [moodRationale, setMoodRationale] = useState('');

  useEffect(() => {
    // Load trending movies initially if no search
    if (!searchState.query) {
      loadTrending();
    }
  }, [searchState.query]);

  const loadTrending = async () => {
    setIsLoading(true);
    setError(null);
    setMoodRationale('');
    try {
      const data = await getTrendingMovies();
      setMovies(data.results);
    } catch (err) {
      setError('Failed to load trending movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (query, mode) => {
    setSearchState({ query, mode });
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setMoodRationale('');

    try {
      let data;
      if (mode === 'title') {
        data = await searchMoviesByTitle(query);
      } else if (mode === 'actor') {
        data = await searchMoviesByActor(query);
      } else if (mode === 'mood') {
        try {
          const analysis = await analyzeMood(query);
          if (analysis.rationale) setMoodRationale(analysis.rationale);
          data = await discoverMoviesByMood(analysis.genres || [], analysis.keywords || []);
        } catch (apiError) {
          setError('Mood search is unavailable locally without Vercel CLI or proper proxy setup. Try deploying to Vercel!');
          data = { results: [] };
        }
      }

      if (data && data.results) {
        setMovies(data.results);
      }
    } catch (err) {
      setError('An error occurred while searching. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="text-center space-y-4 py-8 sm:py-12">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Discover Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-purple-500">Favorite Movie</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto pb-6">
          Search by title, actor, or just describe what you are in the mood for.
        </p>
        
        <SearchBar onSearch={handleSearch} isSearching={isLoading && searchState.query !== ''} />
      </div>
      
      <div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {searchState.query ? `Search Results for "${searchState.query}"` : 'Trending Today'}
          </h2>
          {moodRationale && (
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-2 rounded-xl text-sm italic font-medium max-w-xl">
              " {moodRationale} "
            </div>
          )}
        </div>

        {error ? (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg text-center">
            {error}
          </div>
        ) : isLoading ? (
          <LoadingSkeleton count={10} />
        ) : (
          <MovieGrid 
            movies={movies} 
            onMovieClick={(movie) => setSelectedMovieId(movie.id)} 
          />
        )}
      </div>

      {selectedMovieId && (
        <MovieDetailModal 
          movieId={selectedMovieId} 
          onClose={() => setSelectedMovieId(null)} 
        />
      )}
    </div>
  );
}

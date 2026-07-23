import { useState, useEffect } from 'react';
import { TFIDFRecommender } from '../services/recommender';
import MovieCard from '../components/MovieCard';
import MovieGrid from '../components/MovieGrid';

export default function TFIDFDemo() {
  const [dataset, setDataset] = useState([]);
  const [recommender, setRecommender] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch the precomputed static JSON dataset
    const fetchDataset = async () => {
      try {
        const response = await fetch('/dataset.json');
        if (!response.ok) {
          throw new Error('Dataset not found. Please run the generation script.');
        }
        const data = await response.json();
        setDataset(data);
        
        // Initialize the recommender engine
        const engine = new TFIDFRecommender(data);
        setRecommender(engine);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDataset();
  }, []);

  const handleSelectMovie = (e) => {
    const movieId = parseInt(e.target.value);
    const movie = dataset.find(m => m.id === movieId);
    setSelectedMovie(movie);
    
    if (movie && recommender) {
      const recs = recommender.getRecommendations(movie.id, 5);
      setRecommendations(recs);
    } else {
      setRecommendations([]);
    }
  };

  if (isLoading) {
    return <div className="text-center py-20">Loading Offline AI Engine...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl text-red-500 font-bold mb-4">Error loading dataset</h2>
        <p className="text-slate-600 dark:text-slate-400">
          Make sure to run <code>node scripts/generateDataset.js</code> locally to create the static dataset.json file.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="text-center space-y-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Offline AI Recommendations (TF-IDF)
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
          This page demonstrates content-based recommendations running entirely in your browser using pure JavaScript TF-IDF and cosine similarity over a static dataset of {dataset.length} popular movies.
        </p>
        
        <div className="pt-6 max-w-md mx-auto">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Select a reference movie to see offline recommendations:
          </label>
          <select 
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            onChange={handleSelectMovie}
            defaultValue=""
          >
            <option value="" disabled>Choose a movie...</option>
            {dataset.map(m => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
        </div>
      </div>
      
      {selectedMovie && (
        <div className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-6 sm:p-8 mt-8 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">
            Because you selected <span className="text-indigo-600 dark:text-indigo-400">{selectedMovie.title}</span>:
          </h2>
          {recommendations.length > 0 ? (
            <MovieGrid movies={recommendations} onMovieClick={() => {}} />
          ) : (
            <p>No recommendations found in this small dataset.</p>
          )}
        </div>
      )}
    </div>
  );
}

import axios from 'axios';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

const api = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
  }
});

// Helper for error handling
const handleRequest = async (request) => {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    console.error('TMDb API Error:', error);
    throw error;
  }
};

export const getTrendingMovies = () => {
  return handleRequest(api.get('/trending/movie/day'));
};

export const searchMoviesByTitle = (query) => {
  return handleRequest(api.get('/search/movie', {
    params: { query, include_adult: false }
  }));
};

export const searchMoviesByActor = async (actorName) => {
  // First, search for the person
  const personSearch = await handleRequest(api.get('/search/person', {
    params: { query: actorName, include_adult: false }
  }));
  
  if (personSearch.results.length === 0) {
    return { results: [] };
  }
  
  const personId = personSearch.results[0].id;
  
  // Discover movies with this person
  return handleRequest(api.get('/discover/movie', {
    params: { with_cast: personId, sort_by: 'popularity.desc' }
  }));
};

export const getMovieDetails = (movieId) => {
  return handleRequest(api.get(`/movie/${movieId}`, {
    params: { append_to_response: 'credits,similar,recommendations' }
  }));
};

export const discoverMoviesByMood = (genres, keywords) => {
  return handleRequest(api.get('/discover/movie', {
    params: {
      with_genres: genres.join(','),
      with_keywords: keywords.join(','),
      sort_by: 'popularity.desc',
      include_adult: false
    }
  }));
};

// Map genre string to IDs (simplified list for LLM context, usually we fetch this dynamically)
export const getGenresList = () => {
  return handleRequest(api.get('/genre/movie/list'));
};

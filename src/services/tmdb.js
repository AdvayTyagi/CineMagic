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

export const discoverMoviesByMood = async (genres, keywords) => {
  // TMDb's discover endpoint requires numeric keyword IDs, not plain text,
  // so we first resolve each keyword string to an ID via /search/keyword.
  let keywordIds = [];
  if (keywords && keywords.length > 0) {
    const keywordResults = await Promise.all(
      keywords.map((kw) =>
        handleRequest(api.get('/search/keyword', { params: { query: kw } })).catch(() => null)
      )
    );
    keywordIds = keywordResults
      .map((result) => result?.results?.[0]?.id)
      .filter((id) => id !== undefined);
  }

  const params = {
    with_genres: genres.join(','),
    sort_by: 'popularity.desc',
    include_adult: false
  };
  if (keywordIds.length > 0) {
    params.with_keywords = keywordIds.join(',');
  }

  const result = await handleRequest(api.get('/discover/movie', { params }));

  // Fallback: if combining genres + keywords was too narrow, retry with genres only.
  if ((!result.results || result.results.length === 0) && keywordIds.length > 0) {
    return handleRequest(api.get('/discover/movie', {
      params: {
        with_genres: genres.join(','),
        sort_by: 'popularity.desc',
        include_adult: false
      }
    }));
  }

  return result;
};

// Map genre string to IDs (simplified list for LLM context, usually we fetch this dynamically)
export const getGenresList = () => {
  return handleRequest(api.get('/genre/movie/list'));
};

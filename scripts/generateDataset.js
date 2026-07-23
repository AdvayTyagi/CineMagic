import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env') });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Replace with your TMDb API key if you want to regenerate the dataset
const API_KEY = process.env.VITE_TMDB_API_KEY || ''; 

if (!API_KEY) {
  console.error("Please set VITE_TMDB_API_KEY environment variable.");
  process.exit(1);
}

const BASE_URL = 'https://api.themoviedb.org/3';

async function generateDataset() {
  console.log("Fetching genres...");
  const genresRes = await axios.get(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
  const genreMap = {};
  genresRes.data.genres.forEach(g => {
    genreMap[g.id] = g.name;
  });

  console.log("Fetching popular movies...");
  let allMovies = [];
  
  // Fetch top 5 pages (~100 movies)
  for (let page = 1; page <= 5; page++) {
    const res = await axios.get(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`);
    
    for (const movie of res.data.results) {
      // Get detailed keywords for better TF-IDF
      const kwRes = await axios.get(`${BASE_URL}/movie/${movie.id}/keywords?api_key=${API_KEY}`);
      const keywords = kwRes.data.keywords.map(k => k.name).join(' ');
      
      const genreNames = movie.genre_ids.map(id => genreMap[id]).join(' ');
      
      allMovies.push({
        id: movie.id,
        title: movie.title,
        overview: movie.overview || '',
        genres: genreNames,
        keywords: keywords,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
        // The text we will run TF-IDF on:
        combined_text: `${movie.title} ${genreNames} ${keywords} ${movie.overview}`.toLowerCase()
      });
    }
    console.log(`Fetched page ${page}/5...`);
  }

  const outputPath = path.join(__dirname, '..', 'public', 'dataset.json');
  fs.writeFileSync(outputPath, JSON.stringify(allMovies, null, 2));
  console.log(`Successfully wrote ${allMovies.length} movies to public/dataset.json`);
}

generateDataset().catch(console.error);

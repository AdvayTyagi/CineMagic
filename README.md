# Smart Movie Recommendation Tool 🎬

A modern, responsive React application built with Vite and Tailwind CSS. It allows you to discover movies by title, actor, or mood (using Gemini API).

## Features

- **Multi-mode Search:** Find movies by title, cast members, or describe what you're in the mood for using natural language.
- **TMDb Integration:** Fetches trending movies, movie details, and actor credits.
- **Mood Search:** Powered by Gemini AI, via a secure Vercel Serverless Function to analyze your mood and map it to TMDb genres and keywords.
- **Offline AI (TF-IDF):** A bonus feature implementing a pure JavaScript TF-IDF recommendation engine over a static dataset. No backend required!
- **Favorites:** Save movies you love to your favorites list (persisted locally).
- **Search History:** Quickly revisit your past 10 searches.
- **Dark/Light Mode:** A beautiful toggleable UI with Tailwind CSS.
- **Fully Responsive:** Optimized layouts for mobile, tablet, and desktop.

## APIs Used
1. **The Movie Database (TMDb)** - Movie data, search, discovery, posters.
2. **Google Gemini API** - Natural language processing for mood-based searches.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Rename the `.env.example` file to `.env` (or `.env.local`) and add your API keys:
```
VITE_TMDB_API_KEY=your_tmdb_v3_api_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### 3. Generate the Offline Dataset
To power the "Offline AI" TF-IDF recommendations, you need to generate a small static dataset:
```bash
node scripts/generateDataset.js
```
*(Ensure `VITE_TMDB_API_KEY` is set in your `.env` file first!)*

### 4. Run Locally

**Option A: Standard Vite Server (Mood search will mock/fail locally unless proxied)**
```bash
npm run dev
```

**Option B: Vercel CLI (Recommended for full functionality)**
To test the serverless function (`/api/mood-search.js`) locally, you must run it with the Vercel CLI:
```bash
npm install -g vercel
vercel dev
```

### 4. Deploy to Vercel
This project is configured out-of-the-box for Vercel. 
Simply push to GitHub and import into Vercel, ensuring you set `VITE_TMDB_API_KEY` and `VITE_GEMINI_API_KEY` in your Vercel Project Settings environment variables.
# CineMagic
# CineMagic

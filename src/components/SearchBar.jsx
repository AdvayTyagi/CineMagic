import { useState, useEffect } from 'react';
import { Search, History, X } from 'lucide-react';
import useDebounce from '../hooks/useDebounce';

export default function SearchBar({ onSearch, isSearching }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('title'); // title, actor, mood
  const [history, setHistory] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('search_history');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [showHistory, setShowHistory] = useState(false);

  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (debouncedQuery.trim()) {
      onSearch(debouncedQuery, mode);
      addToHistory(debouncedQuery, mode);
    }
  }, [debouncedQuery, mode]);

  useEffect(() => {
    localStorage.setItem('search_history', JSON.stringify(history));
  }, [history]);

  const addToHistory = (q, m) => {
    setHistory(prev => {
      const newItem = { query: q, mode: m, id: Date.now() };
      const filtered = prev.filter(item => item.query.toLowerCase() !== q.toLowerCase());
      return [newItem, ...filtered].slice(0, 10);
    });
  };

  const handleHistoryClick = (item) => {
    setQuery(item.query);
    setMode(item.mode);
    setShowHistory(false);
  };

  const clearHistory = (e) => {
    e.stopPropagation();
    setHistory([]);
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative">
      <div className="flex flex-col sm:flex-row gap-2 mb-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:w-1/4 transition-colors"
        >
          <option value="title">Movie Title</option>
          <option value="actor">Actor / Actress</option>
          <option value="mood">Mood / Vibe</option>
        </select>
        
        <div className="relative flex-grow">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowHistory(true)}
            onBlur={() => setTimeout(() => setShowHistory(false), 200)}
            placeholder={
              mode === 'title' ? "Search for a movie..." :
              mode === 'actor' ? "Search for an actor..." :
              "e.g. A feel-good sci-fi movie..."
            }
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
          />
          <div className="absolute left-4 top-3.5 text-slate-400">
            {isSearching ? (
              <div className="animate-spin h-5 w-5 border-2 border-indigo-500 border-t-transparent rounded-full" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </div>
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {showHistory && history.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden">
          <div className="flex justify-between items-center px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700">
            <span className="text-xs font-semibold text-slate-500 uppercase">Recent Searches</span>
            <button onClick={clearHistory} className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">
              Clear All
            </button>
          </div>
          <ul className="max-h-60 overflow-y-auto">
            {history.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleHistoryClick(item)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-3 transition-colors text-slate-700 dark:text-slate-300"
                >
                  <History className="h-4 w-4 text-slate-400" />
                  <span className="truncate">{item.query}</span>
                  <span className="ml-auto text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-1 rounded">
                    {item.mode}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

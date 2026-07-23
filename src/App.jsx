import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Favorites from './pages/Favorites';
import TFIDFDemo from './pages/TFIDFDemo';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/tfidf-demo" element={<TFIDFDemo />} />
          </Routes>
        </main>
        <footer className="py-6 text-center text-slate-500 dark:text-slate-400 text-sm border-t border-slate-200 dark:border-slate-800">
          <p>© {new Date().getFullYear()} CineMagic. Powered by TMDb.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

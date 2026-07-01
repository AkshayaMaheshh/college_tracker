import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Predict from './pages/Predict';
import Colleges from './pages/Colleges';
import MyList from './pages/MyList';
import StrategyGuide from './pages/StrategyGuide';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col antialiased">
        {/* Navigation bar */}
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-1 w-full flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/colleges" element={<Colleges />} />
            <Route path="/my-list" element={<MyList />} />
            <Route path="/strategy-guide" element={<StrategyGuide />} />
            {/* Catch-all route redirecting to Home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#e2e8f0] bg-white py-6 text-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} QuotaFinder. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

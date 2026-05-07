import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, ListTodo, Edit3 } from 'lucide-react';

import Login from './pages/Login';
import Landing from './pages/Landing';
import NoteView from './pages/NoteView';
import QuizList from './pages/QuizList';
import QuizSession from './pages/QuizSession';
import QuizResults from './pages/QuizResults';

// Bottom Navigation Component
const BottomNav = () => {
  const location = useLocation();
  // Don't show nav on login or active quiz session
  if (location.pathname === '/' || location.pathname.includes('/session') || location.pathname.includes('/results')) return null;

  return (
    <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 50 }}>
      <nav className="pill-nav">
        <Link to="/home" className={`pill-nav-item ${location.pathname.includes('/note') || location.pathname === '/home' ? 'active' : ''}`}>
          <Edit3 size={20} />
        </Link>
        <Link to="/home" className={`pill-nav-item ${location.pathname === '/home2' ? 'active' : ''}`}>
          <Home size={20} />
        </Link>
        <Link to="/quizzes" className={`pill-nav-item ${location.pathname.includes('/quiz') ? 'active' : ''}`}>
          <ListTodo size={20} />
        </Link>
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <div className="app-container">
      <div className="mobile-view">
        <div className="content-area" style={{ paddingBottom: '80px' }}>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/home" element={<Landing />} />
            <Route path="/note/:id" element={<NoteView />} />
            <Route path="/quizzes" element={<QuizList />} />
            <Route path="/quiz/:id/session" element={<QuizSession />} />
            <Route path="/quiz/:id/results" element={<QuizResults />} />
          </Routes>
        </div>
        <BottomNav />
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { User, Code, Cpu, FlaskConical, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function QuizList() {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const quizzes = [
    { id: 1, category: 'PROGRAMMING', title: 'Integrative Tech Basics', questions: 10, time: 15, icon: <Code size={20} color="#2563eb" />, bg: '#dbeafe' },
    { id: 2, category: 'HARDWARE', title: 'Compat Technology', questions: 20, time: 30, icon: <Cpu size={20} color="#9333ea" />, bg: '#f3e8ff' },
    { id: 3, category: 'SCIENCE', title: 'Uralogies and Science', questions: 15, time: 20, icon: <FlaskConical size={20} color="#16a34a" />, bg: '#dcfce7' },
    { id: 4, category: 'GENERAL', title: 'Intro to Academics', questions: 10, time: null, icon: <BookOpen size={20} color="#475569" />, bg: '#f1f5f9', completed: true, score: '95%' }
  ];

  return (
    <div style={{ padding: '24px 20px', height: '100%', overflowY: 'auto' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '1px', flex: 1, textAlign: 'center' }}>QUIZZES</h2>
        <button 
          onClick={() => setSidebarOpen(true)}
          title="Open Profile"
          style={{ position: 'absolute', right: 0, border: '2px solid var(--primary)', padding: '4px', borderRadius: '50%', backgroundColor: 'transparent', cursor: 'pointer' }}
        >
          <User size={20} color="var(--primary)" />
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700' }}>My Quizzes</h3>
        <span style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: '600' }}>Filter</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '24px' }}>
        {quizzes.map(quiz => (
          <div key={quiz.id} className="card" style={{ display: 'flex', alignItems: 'center', padding: '16px', gap: '16px' }}>
            <div style={{ backgroundColor: quiz.bg, padding: '12px', borderRadius: '12px' }}>
              {quiz.icon}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '10px', fontWeight: '700', color: quiz.completed ? '#94a3b8' : 'var(--primary)', letterSpacing: '0.5px' }}>
                {quiz.category}
              </p>
              <h4 style={{ fontSize: '15px', fontWeight: '700', margin: '2px 0 4px 0' }}>{quiz.title}</h4>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {quiz.completed ? 'Completed Yesterday' : `⏱ ${quiz.time} mins`}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>
                {quiz.completed ? <span style={{ color: 'var(--success)' }}>✓ {quiz.score}</span> : `${quiz.questions} Qs`}
              </span>
              <button 
                className="btn-primary" 
                style={{ 
                  padding: '6px 16px', 
                  fontSize: '13px', 
                  width: 'auto', 
                  backgroundColor: quiz.completed ? '#f1f5f9' : 'var(--primary)',
                  color: quiz.completed ? 'var(--text-dark)' : 'white'
                }}
                onClick={() => navigate(quiz.completed ? `/quiz/${quiz.id}/results` : `/quiz/${quiz.id}/session`)}
              >
                {quiz.completed ? 'Review' : 'Start'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { User, BrainCircuit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { supabase } from '../lib/supabase';

export default function QuizList() {
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchQuizzesAndHistory();
  }, []);

  const fetchQuizzesAndHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [quizzesRes, historyRes] = await Promise.all([
      supabase.from('quizzes').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('quiz_history').select('*').eq('user_id', user.id)
    ]);

    if (quizzesRes.data) setQuizzes(quizzesRes.data);
    if (historyRes.data) setHistory(historyRes.data);
  };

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
        <h3 style={{ fontSize: '18px', fontWeight: '700' }}>My AI Quizzes</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '24px' }}>
        {quizzes.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginTop: '20px' }}>No quizzes yet. Create a note to auto-generate one!</p>
        ) : (
          quizzes.map(quiz => {
            const quizHistory = history.filter(h => h.quiz_id === quiz.id);
            const isCompleted = quizHistory.length > 0;
            const bestScore = isCompleted ? Math.max(...quizHistory.map(h => h.score)) : 0;
            const questionCount = quiz.questions?.length || 0;

            return (
              <div key={quiz.id} className="card" style={{ display: 'flex', alignItems: 'center', padding: '16px', gap: '16px' }}>
                <div style={{ backgroundColor: isCompleted ? '#f1f5f9' : '#dbeafe', padding: '12px', borderRadius: '12px' }}>
                  <BrainCircuit size={20} color={isCompleted ? '#94a3b8' : '#2563eb'} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '10px', fontWeight: '700', color: isCompleted ? '#94a3b8' : 'var(--primary)', letterSpacing: '0.5px' }}>
                    AI GENERATED
                  </p>
                  <h4 style={{ fontSize: '15px', fontWeight: '700', margin: '2px 0 4px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '150px' }}>
                    {quiz.title}
                  </h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>
                    {isCompleted ? <span style={{ color: 'var(--success)' }}>✓ {bestScore}/{questionCount}</span> : `${questionCount} Qs`}
                  </span>
                  <button 
                    className="btn-primary" 
                    style={{ 
                      padding: '6px 16px', 
                      fontSize: '13px', 
                      width: 'auto', 
                      backgroundColor: isCompleted ? '#f1f5f9' : 'var(--primary)',
                      color: isCompleted ? 'var(--text-dark)' : 'white'
                    }}
                    onClick={() => navigate(isCompleted ? `/quiz/${quiz.id}/results` : `/quiz/${quiz.id}/session`, { state: { quiz } })}
                  >
                    {isCompleted ? 'Review' : 'Start'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  );
}

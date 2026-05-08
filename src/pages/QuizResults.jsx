import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { RotateCcw, Home as HomeIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function QuizResults() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  
  const [quizHistory, setQuizHistory] = useState(null);
  const [quiz, setQuiz] = useState(location.state?.quiz);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [id]);

  const fetchResults = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return navigate('/');

    // Fetch Quiz History
    const historyRes = await supabase
      .from('quiz_history')
      .select('*')
      .eq('quiz_id', id)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (historyRes.data && historyRes.data.length > 0) {
      setQuizHistory(historyRes.data[0]);
    }

    // Fetch Quiz if not passed in state
    if (!quiz) {
      const quizRes = await supabase.from('quizzes').select('*').eq('id', id).single();
      if (quizRes.data) setQuiz(quizRes.data);
    }
    
    setLoading(false);
  };

  if (loading) return <div style={{ padding: '24px' }}>Loading results...</div>;
  if (!quizHistory || !quiz) return <div style={{ padding: '24px' }}>Results not found.</div>;

  const score = quizHistory.score;
  const total = quizHistory.total_questions;
  const percentage = Math.round((score / total) * 100);
  
  const questions = quiz.questions || [];
  const userAnswers = quizHistory.answers || {};

  return (
    <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc', overflowY: 'auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '14px', fontWeight: '700', letterSpacing: '1px' }}>RESULTS</h2>
      </div>

      {/* Score Circle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', marginBottom: '40px' }}>
        <div style={{
          width: '120px', height: '120px', borderRadius: '50%',
          background: `conic-gradient(#0ea5e9 ${percentage}%, #e2e8f0 0)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative'
        }}>
          <div style={{
            width: '100px', height: '100px', backgroundColor: 'white',
            borderRadius: '50%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center'
          }}>
            <span style={{ fontSize: '24px', fontWeight: '800' }}>{score}<span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/{total}</span></span>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>{percentage}%</span>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>{percentage >= 70 ? 'Great job!' : 'Good try!'}</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            You scored {score} out of<br />{total} correct.
          </p>
        </div>
      </div>

      {/* Question History */}
      <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>Question History</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {questions.map((q, idx) => {
          const userAnswer = userAnswers[idx];
          const isCorrect = userAnswer && userAnswer.toLowerCase() === q.correctAnswer.toLowerCase();
          
          return (
            <div key={idx} className="card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'flex-start', flexDirection: 'column' }}>
              <div style={{ display: 'flex', width: '100%', gap: '16px', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: '700', minWidth: '70px' }}>Question {idx + 1}:</span>
                <p style={{ fontSize: '13px', flex: 1, lineHeight: '1.4' }}>{q.questionText}</p>
                <div style={{
                  backgroundColor: isCorrect ? '#22c55e' : '#ef4444',
                  color: 'white', padding: '4px 8px', borderRadius: '12px',
                  fontSize: '11px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap'
                }}>
                  {isCorrect ? 'Correct ✓' : 'Incorrect ✕'}
                </div>
              </div>
              <div style={{ marginTop: '8px', paddingLeft: '86px', fontSize: '12px', color: 'var(--text-muted)' }}>
                <p><strong>Your Answer:</strong> {userAnswer || 'No answer'}</p>
                {!isCorrect && <p style={{ color: '#ef4444', marginTop: '4px' }}><strong>Correct Answer:</strong> {q.correctAnswer}</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
        <button className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => navigate(`/quiz/${quiz.id}/session`, { state: { quiz } })}>
          <RotateCcw size={16} /> Retry Quiz
        </button>
        <button className="btn-primary" style={{ flex: 1, backgroundColor: '#eff6ff', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => navigate('/home')}>
          <HomeIcon size={16} /> Return Home
        </button>
      </div>

    </div>
  );
}

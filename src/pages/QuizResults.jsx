
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Home as HomeIcon } from 'lucide-react';

export default function QuizResults() {
  const navigate = useNavigate();

  const history = [
    { q: "Who is the greatest basketball player of all time?", correct: true },
    { q: "What is the greatest basketball player 2?", correct: true },
    { q: "What is the capital of France?", correct: true },
    { q: "What is the greatest player of france?", correct: true },
    { q: "What is the greatest country at all time?", correct: false },
  ];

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
          background: 'conic-gradient(#0ea5e9 97%, #e2e8f0 0)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          position: 'relative'
        }}>
          <div style={{
            width: '100px', height: '100px', backgroundColor: 'white',
            borderRadius: '50%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center'
          }}>
            <span style={{ fontSize: '24px', fontWeight: '800' }}>29<span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/30</span></span>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' }}>97%</span>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>Great job!</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
            You scored 29 out of<br />30 correct.
          </p>
        </div>
      </div>

      {/* Question History */}
      <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px' }}>Question History</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {history.map((item, idx) => (
          <div key={idx} className="card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', minWidth: '70px' }}>Question {idx + 1}:</span>
            <p style={{ fontSize: '13px', flex: 1, lineHeight: '1.4' }}>{item.q}</p>
            <div style={{
              backgroundColor: item.correct ? '#22c55e' : '#ef4444',
              color: 'white', padding: '4px 8px', borderRadius: '12px',
              fontSize: '11px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px'
            }}>
              {item.correct ? 'Correct ✓' : 'Incorrect ✕'}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
        <button className="btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => navigate(-1)}>
          <RotateCcw size={16} /> Retry Quiz
        </button>
        <button className="btn-primary" style={{ flex: 1, backgroundColor: '#eff6ff', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }} onClick={() => navigate('/home')}>
          <HomeIcon size={16} /> Return Home
        </button>
      </div>

    </div>
  );
}

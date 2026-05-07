import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';

export default function QuizSession() {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [selected, setSelected] = useState(null);
  
  const options = [
    "Michael Jackson",
    "Michael Jordan",
    "Muhammad Ali",
    "Manny Pacquiao"
  ];

  const handleSubmit = () => {
    navigate(`/quiz/${id}/results`);
  };

  return (
    <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
      
      <h2 style={{ fontSize: '14px', fontWeight: '700', textAlign: 'center', letterSpacing: '1px', marginBottom: '24px', color: '#475569' }}>
        ACTIVE QUIZ SESSION
      </h2>

      {/* Progress */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
          <div key={i} style={{ height: '4px', flex: 1, backgroundColor: i === 1 ? 'var(--primary)' : '#e2e8f0', borderRadius: '2px' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600', color: 'var(--text-dark)', marginBottom: '32px' }}>
        <span>Question 1 of 10</span>
        <span>0% Complete</span>
      </div>

      {/* Question Card */}
      <div className="card" style={{ padding: '32px 20px', textAlign: 'center', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', lineHeight: '1.4' }}>
          Who is the greatest basketball player of all time?
        </h3>
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {options.map((opt, idx) => {
          const isSelected = selected === idx;
          return (
            <div 
              key={idx}
              className="card"
              onClick={() => setSelected(idx)}
              style={{ 
                padding: '16px 20px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                cursor: 'pointer',
                border: isSelected ? '2px solid var(--primary)' : '2px solid transparent',
                backgroundColor: isSelected ? '#eff6ff' : 'white',
                transition: 'all 0.2s'
              }}
            >
              <span style={{ fontSize: '15px', fontWeight: '500', color: isSelected ? 'var(--primary)' : 'var(--text-dark)' }}>
                {opt}
              </span>
              <div style={{ 
                width: '24px', height: '24px', borderRadius: '50%', 
                border: isSelected ? 'none' : '2px solid #cbd5e1',
                backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {isSelected && <Check size={14} color="white" />}
              </div>
            </div>
          )
        })}
      </div>

      <button 
        className="btn-primary" 
        onClick={handleSubmit}
        disabled={selected === null}
        style={{ marginTop: 'auto', padding: '16px' }}
      >
        Next Question
      </button>

    </div>
  );
}

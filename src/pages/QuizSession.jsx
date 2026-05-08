import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function QuizSession() {
  const navigate = useNavigate();
  const location = useLocation();
  const quiz = location.state?.quiz;
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [identAnswer, setIdentAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!quiz) {
      navigate('/quizzes');
    }
  }, [quiz, navigate]);

  if (!quiz) return null;

  const questions = quiz.questions || [];
  const currentQ = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progress = ((currentQuestionIndex) / questions.length) * 100;

  const handleNext = async () => {
    // Save current answer
    const currentAnswer = currentQ.type === 'multiple_choice' ? currentQ.options[selected] : identAnswer;
    const newAnswers = { ...answers, [currentQuestionIndex]: currentAnswer };
    setAnswers(newAnswers);

    if (isLastQuestion) {
      setIsSubmitting(true);
      // Calculate score
      let score = 0;
      questions.forEach((q, idx) => {
        const userAnswer = newAnswers[idx];
        if (userAnswer && userAnswer.toLowerCase() === q.correctAnswer.toLowerCase()) {
          score += 1;
        }
      });

      // Save to Supabase
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase.from('quiz_history').insert([{
          quiz_id: quiz.id,
          user_id: user.id,
          score: score,
          total_questions: questions.length,
          answers: newAnswers
        }]).select();

        setIsSubmitting(false);
        if (!error && data) {
           navigate(`/quiz/${quiz.id}/results`, { state: { quiz, historyId: data[0].id } });
        } else {
           alert("Error saving quiz results.");
        }
      }
    } else {
      // Move to next question
      setCurrentQuestionIndex(prev => prev + 1);
      setSelected(null);
      setIdentAnswer("");
    }
  };

  const isNextDisabled = currentQ?.type === 'multiple_choice' ? selected === null : identAnswer.trim() === '';

  return (
    <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#f8fafc' }}>
      
      <h2 style={{ fontSize: '14px', fontWeight: '700', textAlign: 'center', letterSpacing: '1px', marginBottom: '24px', color: '#475569' }}>
        ACTIVE QUIZ SESSION
      </h2>

      {/* Progress */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
        {questions.map((_, i) => (
          <div key={i} style={{ height: '4px', flex: 1, backgroundColor: i <= currentQuestionIndex ? 'var(--primary)' : '#e2e8f0', borderRadius: '2px' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600', color: 'var(--text-dark)', marginBottom: '32px' }}>
        <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
        <span>{Math.round(progress)}% Complete</span>
      </div>

      {/* Question Card */}
      <div className="card" style={{ padding: '32px 20px', textAlign: 'center', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '600', lineHeight: '1.4' }}>
          {currentQ.questionText}
        </h3>
      </div>

      {/* Options or Input */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
        {currentQ.type === 'multiple_choice' ? (
          currentQ.options.map((opt, idx) => {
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
          })
        ) : (
          <div className="card" style={{ padding: '16px 20px' }}>
             <input 
               type="text" 
               className="input-base" 
               placeholder="Type your answer here..."
               value={identAnswer}
               onChange={(e) => setIdentAnswer(e.target.value)}
             />
          </div>
        )}
      </div>

      <button 
        className="btn-primary" 
        onClick={handleNext}
        disabled={isNextDisabled || isSubmitting}
        style={{ marginTop: 'auto', padding: '16px' }}
      >
        {isSubmitting ? 'Submitting...' : (isLastQuestion ? 'Submit Quiz' : 'Next Question')}
      </button>

    </div>
  );
}

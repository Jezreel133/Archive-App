import React, { useState } from 'react';
import { ArrowLeft, User, Mic, Trash2, Edit3, Save, X, Loader2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { supabase } from '../lib/supabase';
import { generateQuizFromNote } from '../lib/gemini';

export default function NoteView() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Get the note from the router state and keep it in local state to update after edit
  const [currentNote, setCurrentNote] = useState(location.state?.note);
  
  // Edit mode states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(currentNote?.title || '');
  const [editSubject, setEditSubject] = useState(currentNote?.subject || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!currentNote) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <p>Note not found.</p>
        <button onClick={() => navigate('/home')} className="btn-primary" style={{ marginTop: '16px' }}>Go Back</button>
      </div>
    );
  }

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      await supabase.from('notes').delete().eq('id', currentNote.id);
      navigate('/home');
    }
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) return alert("Title is required.");
    if (editSubject.trim().length < 100) return alert("Subject must be at least 100 characters long.");

    setIsSaving(true);
    const { error } = await supabase
      .from('notes')
      .update({ title: editTitle, subject: editSubject })
      .eq('id', currentNote.id);
    
    setIsSaving(false);

    if (error) {
      alert("Error saving note: " + error.message);
    } else {
      setCurrentNote({ ...currentNote, title: editTitle, subject: editSubject });
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(currentNote.title);
    setEditSubject(currentNote.subject);
    setIsEditing(false);
  };

  const handleMakeQuiz = async () => {
    setIsGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const questions = await generateQuizFromNote(currentNote.title, currentNote.subject);
      
      const { data, error } = await supabase.from('quizzes').insert([{
        note_id: currentNote.id,
        user_id: user.id,
        title: `Quiz: ${currentNote.title}`,
        questions: questions
      }]).select();

      if (error) throw error;
      
      // Navigate to the newly created quiz
      navigate(`/quiz/${data[0].id}/session`, { state: { quiz: data[0] } });
    } catch (err) {
      console.error("Failed to generate quiz:", err);
      alert("Error: " + err.message);
    }
    setIsGenerating(false);
  };

  return (
    <div className="note-view-page" style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', position: 'relative', marginBottom: '24px' }}>
        <button onClick={() => navigate(-1)} className="icon-button" style={{ border: '1px solid var(--border-color)', borderRadius: '50%', padding: '8px' }}>
          <ArrowLeft size={18} color="var(--text-dark)" />
        </button>
        <button 
          onClick={() => setSidebarOpen(true)}
          title="Open Profile"
          style={{ position: 'absolute', right: 0, backgroundColor: '#e2e8f0', padding: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer' }}
        >
          <User size={20} color="#475569" />
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '1px', flex: 1, textAlign: 'center' }}>ARCHIVE</h2>
      </div>

      {/* Note Title */}
      {isEditing ? (
        <input 
          className="input-base"
          style={{ marginBottom: '16px', fontSize: '18px', fontWeight: '700' }}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
        />
      ) : (
        <h1 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '16px', lineHeight: '1.3' }}>
          {currentNote.title}
        </h1>
      )}

      {/* Content Card */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '20px', position: 'relative', overflowY: 'auto', marginBottom: '24px' }}>
        {isEditing ? (
          <textarea
            className="input-no-border textarea"
            style={{ padding: 0, fontSize: '15px', flex: 1 }}
            value={editSubject}
            onChange={(e) => setEditSubject(e.target.value)}
          />
        ) : (
          <p style={{ fontSize: '15px', lineHeight: '1.6', color: 'var(--text-dark)', flex: 1, whiteSpace: 'pre-wrap' }}>
            {currentNote.subject}
          </p>
        )}
        
        {!isEditing && (
          <div style={{ alignSelf: 'flex-end', backgroundColor: '#f1f5f9', padding: '10px', borderRadius: '50%', marginTop: '16px' }}>
            <Mic size={20} color="#475569" />
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        {isEditing ? (
          <>
            <button 
              className="btn-primary" 
              style={{ width: 'auto', padding: '12px 24px', borderRadius: '8px', flex: 1, display: 'flex', justifyContent: 'center', gap: '8px' }}
              onClick={handleSaveEdit}
              disabled={isSaving}
            >
              <Save size={20} /> {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
            <button onClick={handleCancelEdit} className="icon-button" style={{ backgroundColor: '#f1f5f9', padding: '12px', borderRadius: '8px' }}>
              <X size={20} color="var(--text-dark)" />
            </button>
          </>
        ) : (
          <>
            <button 
              className="btn-primary" 
              style={{ width: 'auto', padding: '12px 24px', borderRadius: '8px', flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
              onClick={handleMakeQuiz}
              disabled={isGenerating}
            >
              {isGenerating ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : 'Make a Quiz'}
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setIsEditing(true)} className="icon-button" style={{ backgroundColor: '#e0f2fe', padding: '12px', borderRadius: '8px' }}>
                <Edit3 size={20} color="var(--primary)" />
              </button>
              <button onClick={handleDelete} className="icon-button" style={{ backgroundColor: '#fee2e2', padding: '12px', borderRadius: '8px' }}>
                <Trash2 size={20} color="var(--error)" />
              </button>
            </div>
          </>
        )}
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  );
}

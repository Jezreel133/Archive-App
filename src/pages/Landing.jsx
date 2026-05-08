import React, { useState, useEffect } from 'react';
import { User, Mic, Plus, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { supabase } from '../lib/supabase';
import { generateQuizFromNote } from '../lib/gemini';

export default function Landing() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [notes, setNotes] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/');
      return;
    }

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (data) setNotes(data);
  };

  const handleAddNote = async () => {
    if (title.trim() === '') return;
    if (subject.trim().length < 100) {
      alert('Subject must be at least 100 characters long.');
      return;
    }
    
    setIsSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase.from('notes').insert([
      { title, subject, user_id: user.id }
    ]).select();

    if (error) {
      alert("Error saving note: " + error.message);
    } else if (data) {
      const newNote = data[0];
      setNotes([newNote, ...notes]);
      setTitle('');
      setSubject('');
      
      try {
        const questions = await generateQuizFromNote(newNote.title, newNote.subject);
        await supabase.from('quizzes').insert([{
          note_id: newNote.id,
          user_id: user.id,
          title: `Quiz: ${newNote.title}`,
          questions: questions
        }]);
      } catch (err) {
        console.error("Failed to auto-generate quiz:", err);
      }
    }
    setIsSaving(false);
  };

  const charCount = subject.length;

  return (
    <div className="landing-page" style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', marginBottom: '24px' }}>
        <button 
          onClick={() => setSidebarOpen(true)}
          title="Open Profile"
          style={{ position: 'absolute', left: 0, backgroundColor: '#e2e8f0', padding: '8px', borderRadius: '50%', border: 'none', cursor: 'pointer' }}
        >
          <User size={20} color="#475569" />
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '1px' }}>ARCHIVE</h2>
      </div>

      {/* Note Creation Card */}
      <div className="card note-creation-card" style={{ padding: '0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div className="input-group">
          <input 
            type="text" 
            placeholder="Title here" 
            className="input-no-border" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ fontWeight: '500' }}
          />
          <Mic className="input-icon right" size={20} color={title.length > 0 ? "var(--primary)" : "#94a3b8"} />
        </div>
        <div className="divider-line"></div>
        <div className="input-group" style={{ height: '140px', alignItems: 'flex-start' }}>
          <textarea 
            placeholder="Subject here" 
            className="input-no-border textarea" 
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          ></textarea>
          <div style={{ position: 'absolute', bottom: '12px', right: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
             <span style={{ fontSize: '11px', color: charCount >= 100 ? 'var(--success)' : 'var(--text-muted)' }}>
               {charCount}/100
             </span>
             <Mic className="input-icon right-bottom" size={20} color="#94a3b8" style={{ position: 'static' }}/>
          </div>
        </div>
      </div>

      {/* Add Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-20px', position: 'relative', zIndex: 10 }}>
        <button 
          onClick={handleAddNote}
          className="pill-button"
          disabled={!title || subject.length < 100 || isSaving}
        >
          <Plus size={16} /> {isSaving ? 'Saving...' : 'Add notes'}
        </button>
      </div>

      {/* My Notes Section */}
      <div style={{ marginTop: '32px', flex: 1 }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px' }}>My Notes</h3>
        
        <div className="notes-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', paddingBottom: '20px' }}>
          {notes.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginTop: '20px' }}>No notes yet. Create one above!</p>
          ) : (
            notes.map(note => (
              <div 
                key={note.id} 
                className="note-item" 
                onClick={() => navigate(`/note/${note.id}`, { state: { note } })}
                style={{ backgroundColor: 'white', padding: '16px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', cursor: 'pointer' }}
              >
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-dark)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                  {note.title}
                </span>
                <ChevronRight size={18} color="#94a3b8" />
              </div>
            ))
          )}
        </div>
      </div>

      <Sidebar isOpen={isSidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  );
}

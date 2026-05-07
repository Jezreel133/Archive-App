import React, { useEffect, useState } from 'react';
import { LogOut, X, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState('Loading...');

  useEffect(() => {
    if (isOpen) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          setUserEmail(user.email);
        } else {
          setUserEmail('Not logged in');
        }
      });
    }
  }, [isOpen]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onClose();
    navigate('/');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)',
          zIndex: 100, transition: 'opacity 0.3s'
        }}
      />
      
      {/* Sidebar Panel */}
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, width: '260px',
        backgroundColor: 'var(--card-bg)', zIndex: 101, display: 'flex',
        flexDirection: 'column', boxShadow: '-4px 0 15px rgba(0,0,0,0.1)',
        padding: '24px 20px', animation: 'slideIn 0.3s forwards'
      }}>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '32px' }}>
          <button onClick={onClose} className="icon-button" style={{ padding: '8px', backgroundColor: '#f1f5f9', borderRadius: '50%' }}>
            <X size={20} color="var(--text-dark)" />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '40px' }}>
          <div style={{ backgroundColor: '#e2e8f0', padding: '16px', borderRadius: '50%', marginBottom: '16px' }}>
            <User size={40} color="#475569" />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '4px' }}>My Profile</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>{userEmail}</p>
        </div>

        <button 
          onClick={handleLogout}
          className="btn-primary"
          style={{ backgroundColor: '#fee2e2', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: 'auto' }}
        >
          <LogOut size={18} /> Logout
        </button>

        <style>{`
          @keyframes slideIn {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
        `}</style>
      </div>
    </>
  );
}

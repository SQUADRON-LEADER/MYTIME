import React, { useContext, useState } from 'react';
import withAuth from '../utils/withAuth';
import { useNavigate } from 'react-router-dom';
import '../App.css';
import { AuthContext } from '../contexts/AuthContext';
import RoomDrawer from '../components/RoomDrawer';

function HomeComponent() {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { addToUserHistory } = useContext(AuthContext);

  const handleJoinVideoCall = async () => {
    if (meetingCode.trim()) {
      await addToUserHistory(meetingCode);
      navigate(`/${meetingCode}`);
    }
  };

  const handleStartNewMeeting = async () => {
    const newMeetingCode = Math.random().toString(36).substring(2, 10);
    await addToUserHistory(newMeetingCode);
    navigate(`/${newMeetingCode}`);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--ring-black)', color: 'var(--ring-white)' }}>
      {/* Top Console Navigation Bar */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '1.2rem 2.5rem',
          borderBottom: '1px solid var(--ring-border)',
          backgroundColor: '#0c0c0c',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 900, letterSpacing: '2px', textTransform: 'uppercase' }}>
            Tidewell
          </h2>
          <span
            style={{
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.75rem',
              color: 'var(--ring-accent)',
              border: '1px solid var(--ring-accent)',
              padding: '2px 6px',
              borderRadius: '3px',
            }}
          >
            STATION ONLINE
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <button
            onClick={() => navigate('/history')}
            style={{
              background: 'transparent',
              border: '1px solid #333',
              color: 'var(--ring-white)',
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.85rem',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            [ CALL LOGS / HISTORY ]
          </button>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/auth');
            }}
            style={{
              background: 'transparent',
              border: '1px solid var(--ring-accent)',
              color: 'var(--ring-accent)',
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.85rem',
              padding: '0.5rem 1rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            LOGOUT
          </button>
        </div>
      </header>

      {/* Main Dashboard Layout */}
      <main style={{ padding: '4rem 2.5rem', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 900, textTransform: 'uppercase', lineHeight: 1 }}>
            DISPATCH <span style={{ color: 'var(--ring-accent)' }}>CONSOLE</span>
          </h1>
          <p style={{ fontFamily: 'var(--ring-font-mono)', color: '#888', marginTop: '0.5rem' }}>
            Select an operational action to initialize peer-to-peer transmission.
          </p>
        </div>

        {/* Action Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2rem',
            marginBottom: '4rem',
          }}
        >
          {/* Card 1: Start Instant Meeting */}
          <div
            style={{
              backgroundColor: '#111',
              border: '1px solid #222',
              borderRadius: '6px',
              padding: '2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'border-color 0.2s',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--ring-font-mono)',
                  fontSize: '0.8rem',
                  color: 'var(--ring-accent)',
                  marginBottom: '1rem',
                }}
              >
                // INSTANT SIGNAL
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.8rem' }}>NEW ROOM</h3>
              <p style={{ color: '#777', fontFamily: 'var(--ring-font-mono)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                Generate a dynamic encrypted frequency room instantly and share the link.
              </p>
            </div>
            <button
              onClick={handleStartNewMeeting}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: 'var(--ring-accent)',
                color: '#FFF',
                border: 'none',
                fontFamily: 'var(--ring-font)',
                fontSize: '1.1rem',
                fontWeight: 700,
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              INITIALIZE FREQUENCY
            </button>
          </div>

          {/* Card 2: Join Existing Meeting */}
          <div
            style={{
              backgroundColor: '#111',
              border: '1px solid #222',
              borderRadius: '6px',
              padding: '2.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'var(--ring-font-mono)',
                  fontSize: '0.8rem',
                  color: 'var(--ring-white)',
                  marginBottom: '1rem',
                }}
              >
                // FREQUENCY LINK
              </div>
              <h3 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.8rem' }}>JOIN ROOM</h3>
              <p style={{ color: '#777', fontFamily: 'var(--ring-font-mono)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Input a valid frequency room code to connect to an active transmission.
              </p>
              <input
                type="text"
                placeholder="ENTER FREQUENCY CODE"
                value={meetingCode}
                onChange={(e) => setMeetingCode(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.8rem 1rem',
                  backgroundColor: '#080808',
                  border: '1px solid #333',
                  color: '#FFF',
                  fontFamily: 'var(--ring-font-mono)',
                  fontSize: '0.9rem',
                  borderRadius: '4px',
                  marginBottom: '1rem',
                  outline: 'none',
                }}
              />
            </div>
            <button
              onClick={handleJoinVideoCall}
              disabled={!meetingCode.trim()}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: meetingCode.trim() ? 'var(--ring-white)' : '#222',
                color: meetingCode.trim() ? 'var(--ring-black)' : '#555',
                border: 'none',
                fontFamily: 'var(--ring-font)',
                fontSize: '1.1rem',
                fontWeight: 700,
                borderRadius: '4px',
                cursor: meetingCode.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              CONNECT FREQUENCY
            </button>
          </div>
        </div>

        {/* Quick Hardware Test Bar */}
        <div
          style={{
            backgroundColor: '#090909',
            border: '1px solid #1a1a1a',
            padding: '1.5rem 2rem',
            borderRadius: '6px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>HARDWARE SENSOR DIAGNOSTICS</div>
            <div style={{ fontFamily: 'var(--ring-font-mono)', fontSize: '0.8rem', color: '#666' }}>
              Run pre-call WebRTC camera and microphone test
            </div>
          </div>
          <button
            onClick={() => setIsDrawerOpen(true)}
            style={{
              padding: '0.6rem 1.2rem',
              backgroundColor: '#181818',
              border: '1px solid #333',
              color: '#FFF',
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.85rem',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            LAUNCH DIAGNOSTICS
          </button>
        </div>
      </main>

      {/* Diagnostic Drawer */}
      <RoomDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </div>
  );
}

export default withAuth(HomeComponent);

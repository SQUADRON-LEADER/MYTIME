import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function RoomDrawer({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState('');
  const [cardTilt, setCardTilt] = useState({ x: 0, y: 0 });
  const [cameraActive, setCameraActive] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // 3D tilt tracking on mouse move
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({ x: x * 15, y: -y * 15 });
  };

  const handleMouseLeave = () => {
    setCardTilt({ x: 0, y: 0 });
  };

  // WebRTC preview
  const toggleCamera = async () => {
    if (cameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setCameraActive(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: micActive,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
      } catch (err) {
        console.error('Failed to get media devices:', err);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleStartRoom = () => {
    const code = Math.random().toString(36).substring(2, 9);
    navigate(`/${code}`);
  };

  const handleJoin = () => {
    if (meetingCode.trim()) {
      navigate(`/${meetingCode.trim()}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '500px',
          height: '100%',
          backgroundColor: '#111',
          borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '2.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.8)',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: 'var(--ring-font-mono)', fontSize: '0.85rem', color: 'var(--ring-accent)' }}>
            [ ROOM ENTRY CONSOLE ]
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#888',
              fontSize: '1.5rem',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* 3D Tilt Viewfinder / Camera Test */}
        <div
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            perspective: '1000px',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '240px',
              backgroundColor: '#050505',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              position: 'relative',
              overflow: 'hidden',
              transform: `rotateY(${cardTilt.x}deg) rotateX(${cardTilt.y}deg)`,
              transition: 'transform 0.1s ease-out',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: cameraActive ? 'block' : 'none',
              }}
            />

            {!cameraActive && (
              <div
                style={{
                  textAlign: 'center',
                  fontFamily: 'var(--ring-font-mono)',
                  fontSize: '0.8rem',
                  color: '#666',
                }}
              >
                <div>[ SENSOR OFFLINE ]</div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.7rem' }}>
                  TOGGLE SENSOR TEST BELOW
                </div>
              </div>
            )}

            {/* Target reticle markings */}
            <div
              style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                width: '15px',
                height: '15px',
                borderTop: '2px solid rgba(255,255,255,0.4)',
                borderLeft: '2px solid rgba(255,255,255,0.4)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                width: '15px',
                height: '15px',
                borderBottom: '2px solid rgba(255,255,255,0.4)',
                borderRight: '2px solid rgba(255,255,255,0.4)',
              }}
            />
          </div>
        </div>

        {/* Toggle switches */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            onClick={toggleCamera}
            style={{
              flex: 1,
              padding: '0.8rem',
              backgroundColor: cameraActive ? '#222' : '#141414',
              border: `1px solid ${cameraActive ? 'var(--ring-accent)' : '#333'}`,
              color: cameraActive ? 'var(--ring-white)' : '#777',
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.75rem',
              cursor: 'pointer',
              borderRadius: '4px',
            }}
          >
            OPTICAL FEED: {cameraActive ? 'LIVE' : 'MUTED'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={handleStartRoom}
            style={{
              padding: '1.2rem',
              backgroundColor: 'var(--ring-accent)',
              border: 'none',
              color: '#FFF',
              fontFamily: 'var(--ring-font)',
              fontSize: '1.2rem',
              fontWeight: 'bold',
              letterSpacing: '1px',
              cursor: 'pointer',
              borderRadius: '4px',
            }}
          >
            DISPATCH INSTANT CALLOUT
          </button>

          <div
            style={{
              textAlign: 'center',
              fontFamily: 'var(--ring-font-mono)',
              fontSize: '0.8rem',
              color: '#555',
            }}
          >
            — OR LINK INTO FREQUENCY —
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="ENTER ROOM CODE"
              value={meetingCode}
              onChange={(e) => setMeetingCode(e.target.value)}
              style={{
                flex: 1,
                padding: '0.8rem 1rem',
                backgroundColor: '#080808',
                border: '1px solid #333',
                color: '#FFF',
                fontFamily: 'var(--ring-font-mono)',
                fontSize: '0.9rem',
                borderRadius: '4px',
                outline: 'none',
              }}
            />
            <button
              onClick={handleJoin}
              disabled={!meetingCode.trim()}
              style={{
                padding: '0.8rem 1.5rem',
                backgroundColor: '#222',
                border: '1px solid #444',
                color: '#FFF',
                fontFamily: 'var(--ring-font-mono)',
                fontSize: '0.85rem',
                cursor: meetingCode.trim() ? 'pointer' : 'not-allowed',
                borderRadius: '4px',
              }}
            >
              CONNECT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

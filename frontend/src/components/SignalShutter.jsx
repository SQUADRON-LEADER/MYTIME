import React from 'react';

/**
 * 9-blade camera iris / privacy shutter component.
 * Rotates blades smoothly to close/open the aperture based on `isOpen`.
 */
export default function SignalShutter({ isOpen = true, size = 300, onToggle }) {
  const bladeCount = 9;
  const radius = size * 0.45;
  const center = size / 2;

  // Render 9 blades rotated around the center.
  // When closed, the rotation angle/offset shifts to overlap them in the center.
  const blades = Array.from({ length: bladeCount }).map((_, index) => {
    const angle = (index * 360) / bladeCount;
    // Rotation dynamic: open vs closed
    const bladeRotation = isOpen ? 0 : 28;
    const transformOrigin = `${center}px ${center}px`;

    return (
      <path
        key={index}
        d={`M ${center} ${center - radius}
            A ${radius} ${radius} 0 0 1 ${center + radius * 0.75} ${center - radius * 0.2}
            Q ${center + radius * 0.2} ${center + radius * 0.2} ${center} ${center}
            Z`}
        fill="#181818"
        stroke="#282828"
        strokeWidth="1.5"
        style={{
          transformOrigin,
          transform: `rotate(${angle + bladeRotation}deg)`,
          transition: 'transform 0.6s cubic-bezier(0.87, 0, 0.13, 1)',
        }}
      />
    );
  });

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        margin: '0 auto',
        cursor: 'pointer'
      }}
      onClick={onToggle}
      title={isOpen ? "Click to engage Privacy Shutter" : "Click to open Shutter"}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{
          borderRadius: '50%',
          boxShadow: '0 0 30px rgba(0,0,0,0.8), inset 0 0 15px rgba(0,0,0,0.9)',
          background: '#0e0e0e',
          border: '4px solid #222222'
        }}
      >
        <defs>
          <radialGradient id="lensReflect" cx="30%" cy="30%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.02)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.6)" />
          </radialGradient>
        </defs>

        {/* Inner lens representation */}
        <circle cx={center} cy={center} r={radius} fill="#050505" />

        {/* Shutter Blades */}
        {blades}

        {/* Lens Glass Reflection Overlay */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="url(#lensReflect)"
          pointerEvents="none"
        />

        {/* Outer Ring Aperture markings */}
        <circle
          cx={center}
          cy={center}
          r={radius + 4}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeDasharray="2, 6"
          strokeWidth="2"
        />
      </svg>

      <div style={{
        position: 'absolute',
        bottom: '-30px',
        left: 0,
        width: '100%',
        textAlign: 'center',
        fontFamily: 'var(--ring-font-mono)',
        fontSize: '0.75rem',
        letterSpacing: '2px',
        color: isOpen ? '#808080' : 'var(--ring-accent)',
        textTransform: 'uppercase'
      }}>
        {isOpen ? "[ APERTURE: OPEN / TRANSMITTING ]" : "[ SIGNAL BLOCKED / PRIVACY ON ]"}
      </div>
    </div>
  );
}

import React, { useRef, useEffect } from 'react';

// Pre-defined set of iconic camera descriptions / SVG visual badges
const CAMERAS = [
  { name: "Leica M3", year: "1954", tag: "35MM RANGEFINDER" },
  { name: "Hasselblad 500C", year: "1957", tag: "MEDIUM FORMAT" },
  { name: "Nikon F", year: "1959", tag: "SYSTEM SLR" },
  { name: "Canon AE-1", year: "1976", tag: "MICROPROCESSOR SLR" },
  { name: "Olympus OM-1", year: "1972", tag: "COMPACT SLR" },
  { name: "Pentax K1000", year: "1976", tag: "STUDENT CLASSIC" },
  { name: "Rolleiflex 2.8F", year: "1960", tag: "TWIN LENS REFLEX" },
  { name: "Polaroid SX-70", year: "1972", tag: "FOLDING SLR" },
  { name: "Contax T2", year: "1990", tag: "TITANIUM POINT & SHOOT" },
  { name: "Minolta CLE", year: "1980", tag: "ELECTRONIC RANGEFINDER" },
  { name: "Mamiya 7 II", year: "1999", tag: "6x7 RANGEFINDER" },
  { name: "Fujifilm GA645", year: "1995", tag: "MEDIUM FORMAT AF" },
];

export default function CallDialCanvas({ onSelectCamera }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let angle = 0;
    const speed = 0.003; // Smooth rotation speed

    const resize = () => {
      const size = Math.min(window.innerWidth * 0.9, 700);
      canvas.width = size;
      canvas.height = size;
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const radius = canvas.width * 0.36;

      // Draw outer vintage dial track
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 35, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 40;
      ctx.stroke();

      // Draw dashed mechanical notches
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + 50, 0, Math.PI * 2);
      ctx.setLineDash([2, 8]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw inner concentric track
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius - 45, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Render rotating cameras / optical nodes
      const count = CAMERAS.length;
      for (let i = 0; i < count; i++) {
        const itemAngle = angle + (i * (Math.PI * 2)) / count;
        const x = centerX + Math.cos(itemAngle) * radius;
        const y = centerY + Math.sin(itemAngle) * radius;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(itemAngle + Math.PI / 2);

        // Camera Base Mount (Technical Box)
        ctx.fillStyle = '#161616';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-30, -18, 60, 36, 4);
        ctx.fill();
        ctx.stroke();

        // Lens Circle
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#0a0a0a';
        ctx.fill();
        ctx.strokeStyle = 'var(--ring-accent, #FF3B00)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Mechanical aperture point
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#FF3B00';
        ctx.fill();

        // Label details
        ctx.font = '8px "Space Mono", monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(CAMERAS[i].name.toUpperCase(), 0, 30);

        ctx.restore();
      }

      // Center crosshair / mechanical targeting reticle
      ctx.strokeStyle = 'rgba(255, 59, 0, 0.4)';
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(centerX - 15, centerY);
      ctx.lineTo(centerX + 15, centerY);
      ctx.moveTo(centerX, centerY - 15);
      ctx.lineTo(centerX, centerY + 15);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.stroke();

      angle += speed;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{
          maxWidth: '100%',
          display: 'block',
          filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.8))'
        }}
      />
      <div style={{
        position: 'absolute',
        textAlign: 'center',
        pointerEvents: 'none',
        fontFamily: 'var(--ring-font-mono)',
        fontSize: '0.8rem',
        color: '#666'
      }}>
        <div style={{ color: 'var(--ring-accent)', fontWeight: 'bold' }}>SYSTEM DIAL</div>
        <div>CALIBRATED 360°</div>
      </div>
    </div>
  );
}

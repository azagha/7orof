import React, { useEffect, useRef } from 'react';

interface HomeProps {
  onStart: () => void;
  onResume?: () => void;
  onAdmin?: () => void;
}

const Home: React.FC<HomeProps> = ({ onStart, onResume, onAdmin }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let t = 0;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Proper pointy-top hex tiling math:
    // For hex with circumradius R:
    //   horizontal spacing = R * sqrt(3)
    //   vertical spacing   = R * 1.5
    const R = 28; // circumradius — controls hex size
    const hGap = R * Math.sqrt(3); // ~48.5px
    const vGap = R * 1.5;          // 42px

    function hexPath(cx: number, cy: number) {
      ctx!.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + R * Math.cos(angle);
        const y = cy + R * Math.sin(angle);
        i === 0 ? ctx!.moveTo(x, y) : ctx!.lineTo(x, y);
      }
      ctx!.closePath();
    }

    // Fixed per-hex type & phase — never re-randomised mid-animation
    const hexTypes: Map<string, { type: number; phase: number }> = new Map();
    function getHexData(row: number, col: number) {
      const key = `${row},${col}`;
      if (!hexTypes.has(key)) {
        const r = Math.random();
        // 80% neutral, 10% orange, 10% green
        const type = r < 0.80 ? 0 : r < 0.90 ? 1 : 2;
        hexTypes.set(key, { type, phase: Math.random() * Math.PI * 2 });
      }
      return hexTypes.get(key)!;
    }

    function draw() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);

      const cols = Math.ceil(canvas!.width  / hGap) + 4;
      const rows = Math.ceil(canvas!.height / vGap) + 4;

      for (let row = -3; row < rows; row++) {
        for (let col = -3; col < cols; col++) {
          // Offset every other row by half hGap for proper hex tiling
          const cx = col * hGap + (row % 2 === 0 ? 0 : hGap / 2);
          const cy = row * vGap;

          const { type, phase } = getHexData(row, col);

          // Slow independent pulse per hex
          const wave = Math.sin(phase + t * 1.2) * 0.5 + 0.5; // 0..1

          if (type === 1) {
            // Orange — barely visible, just a warm tint
            const oa = 0.008 + wave * 0.035;
            hexPath(cx, cy);
            ctx!.fillStyle   = `rgba(249,115,22,${oa})`;
            ctx!.fill();
            ctx!.strokeStyle = `rgba(249,115,22,${oa * 2.5})`;
            ctx!.lineWidth   = 0.7;
            ctx!.stroke();
          } else if (type === 2) {
            // Green — barely visible, just a cool tint
            const ga = 0.008 + wave * 0.035;
            hexPath(cx, cy);
            ctx!.fillStyle   = `rgba(34,197,94,${ga})`;
            ctx!.fill();
            ctx!.strokeStyle = `rgba(34,197,94,${ga * 2.5})`;
            ctx!.lineWidth   = 0.7;
            ctx!.stroke();
          } else {
            // Neutral — very faint white outline only
            const alpha = 0.02 + wave * 0.06;
            hexPath(cx, cy);
            ctx!.fillStyle   = `rgba(255,255,255,${alpha * 0.3})`;
            ctx!.fill();
            ctx!.strokeStyle = `rgba(255,255,255,${alpha})`;
            ctx!.lineWidth   = 0.7;
            ctx!.stroke();
          }
        }
      }

      t += 0.016;
      animFrame = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      dir="rtl"
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#060a0f',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Cairo', sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;700;900&display=swap');

        .home-glow-top {
          position: absolute;
          top: -20%; left: 50%;
          transform: translateX(-50%);
          width: 80vw; height: 60vh;
          background: radial-gradient(ellipse at center, rgba(249,115,22,0.18) 0%, transparent 70%);
          pointer-events: none;
        }
        .home-glow-bottom {
          position: absolute;
          bottom: -20%; left: 50%;
          transform: translateX(-50%);
          width: 60vw; height: 50vh;
          background: radial-gradient(ellipse at center, rgba(249,115,22,0.10) 0%, transparent 70%);
          pointer-events: none;
        }

        .home-title {
          font-family: 'Cairo', sans-serif;
          font-weight: 900;
          font-size: clamp(120px, 22vw, 220px);
          line-height: 1;
          letter-spacing: -0.02em;
          color: #ffffff;
          position: relative;
          opacity: 0;
          transform: translateY(30px);
          animation: titleIn 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
          text-shadow:
            0 0 80px rgba(249,115,22,0.3),
            0 0 160px rgba(249,115,22,0.12),
            0 6px 40px rgba(0,0,0,0.7);
        }

        .home-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 18px 60px;
          border: none;
          border-radius: 100px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          color: #fff;
          font-family: 'Cairo', sans-serif;
          font-weight: 900;
          font-size: clamp(22px, 2.5vw, 28px);
          cursor: pointer;
          outline: none;
          opacity: 0;
          transform: translateY(20px) scale(0.95);
          animation: btnIn 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.7s forwards;
          box-shadow: 0 8px 32px rgba(249,115,22,0.4), inset 0 1px 0 rgba(255,255,255,0.2);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .home-btn::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 100px;
          background: linear-gradient(135deg, rgba(255,255,255,0.25), transparent 55%);
          pointer-events: none;
        }
        .home-btn:hover {
          transform: translateY(-3px) scale(1.03);
          box-shadow: 0 0 0 8px rgba(249,115,22,0.12), 0 20px 50px rgba(249,115,22,0.5), inset 0 1px 0 rgba(255,255,255,0.2);
        }
        .home-btn:active { transform: translateY(0) scale(0.98); }

        .btn-hex {
          width: 26px; height: 26px;
          background: rgba(255,255,255,0.22);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          display: inline-block;
          flex-shrink: 0;
          animation: hexSpin 6s linear infinite;
        }

        .deco-hexes {
          position: absolute;
          top: 0; bottom: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
          justify-content: center;
          opacity: 0;
          animation: fadeIn 1s ease 0.9s forwards;
        }
        .deco-hexes.left  { left:  clamp(24px, 4vw, 60px); }
        .deco-hexes.right { right: clamp(24px, 4vw, 60px); }
        .deco-hex {
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          flex-shrink: 0;
        }

        @keyframes titleIn {
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes btnIn {
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes hexSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          to { opacity: 1; }
        }
        @keyframes hexPulse {
          0%, 100% { opacity: 0.2;  transform: scale(1); }
          50%      { opacity: 0.45; transform: scale(1.07); }
        }
      `}</style>

      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />

      <div className="home-glow-top"    style={{ zIndex: 1 }} />
      <div className="home-glow-bottom" style={{ zIndex: 1 }} />

      {/* Decorative side hex columns */}
      {[
        { side: 'left', hexes: [
          { size: 16, color: 'rgba(249,115,22,0.5)',   delay: '0s'    },
          { size: 26, color: 'rgba(255,255,255,0.09)', delay: '0.5s'  },
          { size: 13, color: 'rgba(249,115,22,0.3)',   delay: '1.0s'  },
          { size: 20, color: 'rgba(255,255,255,0.06)', delay: '0.25s' },
          { size: 15, color: 'rgba(249,115,22,0.2)',   delay: '1.2s'  },
        ]},
        { side: 'right', hexes: [
          { size: 13, color: 'rgba(34,197,94,0.4)',    delay: '0.7s'  },
          { size: 22, color: 'rgba(255,255,255,0.07)', delay: '0.1s'  },
          { size: 17, color: 'rgba(34,197,94,0.5)',    delay: '1.2s'  },
          { size: 19, color: 'rgba(255,255,255,0.1)',  delay: '0.4s'  },
          { size: 11, color: 'rgba(34,197,94,0.28)',   delay: '0.8s'  },
        ]},
      ].map(({ side, hexes }) => (
        <div key={side} className={`deco-hexes ${side}`} style={{ zIndex: 2 }}>
          {hexes.map((h, i) => (
            <div
              key={i}
              className="deco-hex"
              style={{
                width: h.size,
                height: h.size * 1.15,
                background: h.color,
                animation: `hexPulse ${3 + i * 0.5}s ease-in-out ${h.delay} infinite`,
              }}
            />
          ))}
        </div>
      ))}

      {/* Main content */}
      <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h1 className="home-title">حروف</h1>

        <div style={{
          width: 120, height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(249,115,22,0.55), transparent)',
          margin: '28px auto 36px',
          opacity: 0,
          animation: 'fadeIn 0.8s ease 0.55s forwards',
        }} />

        <button className="home-btn" onClick={onStart}>
          <span className="btn-hex" />
          انشاء لعبة
        </button>

        {onResume && (
          <button
            onClick={onResume}
            style={{
              marginTop: 16,
              padding: '12px 36px',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: 100,
              color: 'rgba(255,255,255,0.75)',
              fontFamily: "'Cairo', sans-serif",
              fontSize: 16, fontWeight: 700,
              cursor: 'pointer',
              opacity: 0,
              animation: 'btnIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.9s forwards',
            }}
          >
            ⏸ متابعة المباراة السابقة
          </button>
        )}

        {onAdmin && (
          <button
            onClick={onAdmin}
            style={{
              marginTop: 8,
              padding: '10px 28px',
              background: 'transparent',
              border: 'none',
              color: 'rgba(255,255,255,0.2)',
              fontFamily: "'Cairo', sans-serif",
              fontSize: 12, fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '0.1em',
              opacity: 0,
              animation: 'btnIn 0.7s ease 1.1s forwards',
            }}
          >
            ⚙️ لوحة الإدارة
          </button>
        )}
      </div>
    </div>
  );
};

export default Home;
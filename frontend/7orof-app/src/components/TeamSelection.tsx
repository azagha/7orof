import { useState } from 'react';

interface TeamSelectionProps {
  onSelect: (count: number, teamNames: [string, string]) => void;
  onBack: () => void;
}

export default function TeamSelection({ onSelect, onBack }: TeamSelectionProps) {
  const [name1, setName1] = useState('الفريق البرتقالي');
  const [name2, setName2] = useState('الفريق الأخضر');
  const [ready, setReady] = useState(false);

  const handleConfirm = () => {
    setReady(true);
    setTimeout(() => {
      onSelect(2, [name1.trim() || 'الفريق البرتقالي', name2.trim() || 'الفريق الأخضر']);
    }, 200);
  };

  return (
    <div dir="rtl" style={{
      position: 'relative', width: '100vw', minHeight: '100vh',
      background: '#04060b', fontFamily: "'Cairo', sans-serif",
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '80px 24px', boxSizing: 'border-box',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .ts-wrap { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }

        .team-card {
          border-radius: 22px;
          padding: 28px 24px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .team-card:focus-within { transform: translateY(-4px); }

        .team-label {
          display: flex; align-items: center; gap: 10px;
          font-size: 14px; font-weight: 900; letter-spacing: 0.04em;
        }
        .team-dot {
          width: 10px; height: 10px; border-radius: 50%;
          flex-shrink: 0;
        }

        .name-input {
          width: 100%;
          box-sizing: border-box;
          padding: 16px 20px;
          border-radius: 14px;
          border: 2px solid rgba(255,255,255,0.09);
          background: rgba(255,255,255,0.04);
          color: #fff;
          font-size: 18px;
          font-weight: 700;
          font-family: 'Cairo', sans-serif;
          outline: none;
          text-align: center;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
          caret-color: #fff;
        }
        .name-input::placeholder { color: rgba(255,255,255,0.2); }

        .name-input.orange:focus {
          border-color: rgba(255,140,0,0.55);
          background: rgba(255,140,0,0.06);
          box-shadow: 0 0 0 4px rgba(255,140,0,0.08);
        }
        .name-input.green:focus {
          border-color: rgba(0,230,118,0.55);
          background: rgba(0,230,118,0.06);
          box-shadow: 0 0 0 4px rgba(0,230,118,0.08);
        }

        .confirm-btn {
          width: 100%;
          padding: 20px;
          border: none;
          border-radius: 18px;
          background: linear-gradient(135deg, #ff8c00, #e63900);
          color: #fff;
          font-size: 20px;
          font-weight: 900;
          cursor: pointer;
          font-family: 'Cairo', sans-serif;
          box-shadow: 0 8px 32px rgba(255,140,0,0.35);
          transition: transform 0.2s cubic-bezier(0.16,1,0.3,1), box-shadow 0.2s;
          position: relative;
          overflow: hidden;
        }
        .confirm-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent 55%);
          pointer-events: none;
        }
        .confirm-btn:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 16px 48px rgba(255,140,0,0.5);
        }
        .confirm-btn:active { transform: scale(0.97); }

        .back-btn {
          position: fixed; top: 24px; right: 24px; z-index: 50;
          width: 48px; height: 48px; border-radius: 14px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          color: #fff; font-size: 20px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, transform 0.15s;
        }
        .back-btn:hover { background: rgba(255,255,255,0.14); transform: scale(1.08); }

        .vs-divider {
          display: flex; align-items: center; gap: 16px;
          color: rgba(255,255,255,0.15);
          font-size: 12px; font-weight: 900; letter-spacing: 0.2em;
        }
        .vs-line {
          flex: 1; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
        }
      `}</style>

      <button className="back-btn" onClick={onBack}>→</button>

      <div className="ts-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, width: '100%', maxWidth: 460 }}>

        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(28px, 4.5vw, 46px)', fontWeight: 900, margin: '0 0 8px' }}>
            أسماء الفرق
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, margin: 0 }}>
            سمّ فريقك أو اتركه كما هو
          </p>
        </div>

        {/* Team cards */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>

          {/* Orange team */}
          <div className="team-card" style={{
            background: 'linear-gradient(135deg, rgba(255,140,0,0.1), rgba(255,140,0,0.04))',
            border: '1.5px solid rgba(255,140,0,0.25)',
            boxShadow: '0 4px 24px rgba(255,140,0,0.1)',
          }}>
            <div className="team-label" style={{ color: '#ffb366' }}>
              <div className="team-dot" style={{ background: '#ff8c00', boxShadow: '0 0 8px rgba(255,140,0,0.7)' }} />
              🔥 الفريق الأول
            </div>
            <input
              className="name-input orange"
              value={name1}
              onChange={e => setName1(e.target.value)}
              maxLength={20}
              placeholder="الفريق البرتقالي"
            />
          </div>

          {/* VS divider */}
          <div className="vs-divider">
            <div className="vs-line" />
            <span>VS</span>
            <div className="vs-line" />
          </div>

          {/* Green team */}
          <div className="team-card" style={{
            background: 'linear-gradient(135deg, rgba(0,230,118,0.1), rgba(0,230,118,0.04))',
            border: '1.5px solid rgba(0,230,118,0.25)',
            boxShadow: '0 4px 24px rgba(0,230,118,0.1)',
          }}>
            <div className="team-label" style={{ color: '#66ffaa' }}>
              <div className="team-dot" style={{ background: '#00e676', boxShadow: '0 0 8px rgba(0,230,118,0.7)' }} />
              🌿 الفريق الثاني
            </div>
            <input
              className="name-input green"
              value={name2}
              onChange={e => setName2(e.target.value)}
              maxLength={20}
              placeholder="الفريق الأخضر"
            />
          </div>
        </div>

        {/* Confirm */}
        <button className="confirm-btn" onClick={handleConfirm} disabled={ready}>
          {ready ? '⏳' : 'ابدأ المباراة ←'}
        </button>

      </div>
    </div>
  );
}
import { useState } from 'react';

interface ModeSelectionProps {
  teamCount: number;
  onSelect: (mode: 'race' | 'territory') => void;
  onBack: () => void;
}

const MODES = [
  {
    id: 'race' as const,
    title: 'السباق',
    subtitle: 'مسار متصل من طرف للطرف',
    emoji: '🏃',
    color: '#ff8c00',
    gradient: 'linear-gradient(135deg,#ff8c00,#e63900)',
    bg: 'linear-gradient(135deg,rgba(255,140,0,0.12),rgba(230,57,0,0.06))',
    border: 'rgba(255,140,0,0.3)',
    glow: 'rgba(255,140,0,0.25)',
    desc: 'كوّن مساراً متصلاً من أعلى اللوحة لأسفلها 🔥\nالفريق الأخضر يحاول الوصول من اليمين لليسار 🌿\nأول من يكمل المسار يفوز فوراً!',
  },
  {
    id: 'territory' as const,
    title: 'السيطرة',
    subtitle: 'أكبر سلسلة متصلة تفوز',
    emoji: '🛡️',
    color: '#00e676',
    gradient: 'linear-gradient(135deg,#00e676,#00897b)',
    bg: 'linear-gradient(135deg,rgba(0,230,118,0.12),rgba(0,137,123,0.06))',
    border: 'rgba(0,230,118,0.3)',
    glow: 'rgba(0,230,118,0.25)',
    desc: 'لا يوجد اتجاه محدد — امتلك الخلايا\nعندما تمتلئ اللوحة، من يملك أطول سلسلة متصلة يفوز\nاستراتيجية بحتة!',
  },
];

export default function ModeSelection({ teamCount, onSelect, onBack }: ModeSelectionProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleSelect = (id: 'race' | 'territory') => {
    if (id === 'race' && teamCount === 4) return;
    setSelectedId(id);
    setTimeout(() => onSelect(id), 260);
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
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .mode-wrap { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }

        .mode-card {
          flex: 1;
          border-radius: 24px;
          padding: 40px 28px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          border: 1.5px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          transition: transform 0.28s cubic-bezier(0.16,1,0.3,1),
                      box-shadow 0.28s ease,
                      border-color 0.28s ease,
                      background 0.28s ease;
          position: relative;
          overflow: hidden;
          outline: none;
          font-family: 'Cairo', sans-serif;
          text-align: center;
        }
        .mode-card:hover:not(:disabled) { transform: translateY(-10px) scale(1.02); }
        .mode-card:disabled { opacity: 0.3; cursor: not-allowed; }
        .mode-card.selected { transform: scale(0.94); opacity: 0.7; }

        .mode-emoji {
          font-size: 56px;
          transition: transform 0.3s cubic-bezier(0.16,1,0.3,1);
          line-height: 1;
        }
        .mode-card:hover:not(:disabled) .mode-emoji { transform: scale(1.2) translateY(-6px); }

        .info-btn {
          position: absolute;
          top: 14px; left: 14px;
          width: 30px; height: 30px;
          border-radius: 50%;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.15);
          color: rgba(255,255,255,0.5);
          font-size: 13px;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, color 0.2s;
          font-style: italic;
          font-family: serif;
        }
        .info-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }

        .desc-box {
          position: absolute;
          bottom: calc(100% + 12px);
          left: 0; right: 0;
          background: #0a0f1c;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          padding: 16px 20px;
          font-size: 13px;
          line-height: 1.8;
          color: rgba(255,255,255,0.7);
          white-space: pre-line;
          z-index: 100;
          box-shadow: 0 16px 40px rgba(0,0,0,0.6);
          pointer-events: none;
          text-align: right;
        }

        .locked-badge {
          position: absolute;
          top: -14px; right: -14px;
          background: #1f2937;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 6px 14px;
          font-size: 12px;
          font-weight: 900;
          color: #9ca3af;
        }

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
      `}</style>

      <button className="back-btn" onClick={onBack}>→</button>

      <div className="mode-wrap" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48, width: '100%', maxWidth: 760 }}>

        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(28px,5vw,48px)', fontWeight: 900, margin: '0 0 10px' }}>
            اختر طور اللعب
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, margin: 0 }}>
            كل طور له استراتيجية مختلفة — اختر بحكمة
          </p>
        </div>

        <div style={{ display: 'flex', gap: 20, width: '100%' }}>
          {MODES.map(mode => {
            const isLocked   = mode.id === 'race' && teamCount === 4;
            const isHovered  = hoveredId === mode.id && !isLocked;
            const isSelected = selectedId === mode.id;
            const isExpanded = expandedId === mode.id;

            return (
              <div key={mode.id} style={{ flex: 1, position: 'relative' }}>
                {/* Info tooltip */}
                {isExpanded && (
                  <div className="desc-box">{mode.desc}</div>
                )}

                <button
                  className={`mode-card ${isSelected ? 'selected' : ''}`}
                  style={{
                    width: '100%',
                    background: isHovered ? mode.bg : 'rgba(255,255,255,0.03)',
                    borderColor: isHovered ? mode.border : 'rgba(255,255,255,0.08)',
                    boxShadow: isHovered
                      ? `0 28px 60px ${mode.glow}, 0 0 0 1px ${mode.border}, inset 0 1px 0 rgba(255,255,255,0.06)`
                      : '0 4px 16px rgba(0,0,0,0.4)',
                  }}
                  disabled={isLocked}
                  onMouseEnter={() => setHoveredId(mode.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleSelect(mode.id)}
                >
                  {/* Info button — stops propagation */}
                  <button className="info-btn"
                    onClick={e => { e.stopPropagation(); setExpandedId(expandedId === mode.id ? null : mode.id); }}
                    onMouseEnter={e => e.stopPropagation()}
                  >
                    i
                  </button>

                  {isLocked && (
                    <div className="locked-badge">🚫 4 فرق</div>
                  )}

                  <div className="mode-emoji"
                    style={{ filter: isHovered ? `drop-shadow(0 0 20px ${mode.color}88)` : 'none' }}>
                    {mode.emoji}
                  </div>

                  <div style={{ color: isHovered ? mode.color : '#fff', fontWeight: 900, fontSize: 26, transition: 'color 0.25s' }}>
                    {mode.title}
                  </div>

                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: 700, lineHeight: 1.5 }}>
                    {mode.subtitle}
                  </div>

                  {/* Bottom gradient bar */}
                  <div style={{
                    position: 'absolute', bottom: 0, left: 0, right: 0,
                    height: 3, borderRadius: '0 0 24px 24px',
                    background: mode.gradient,
                    opacity: isHovered ? 1 : 0,
                    transition: 'opacity 0.3s',
                  }} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';

const ALL_CATEGORIES = [
  { id: 'football',  title: 'كرة القدم',     emoji: '⚽', color: '#22c55e',  gradient: 'linear-gradient(135deg,#052e16,#14532d)' },
  { id: 'quran',     title: 'القرآن الكريم', emoji: '📖', color: '#f59e0b',  gradient: 'linear-gradient(135deg,#1c1002,#292104)' },
  { id: 'general',   title: 'معلومات عامة',  emoji: '🌍', color: '#3b82f6',  gradient: 'linear-gradient(135deg,#0c1a35,#102040)' },
  { id: 'history',   title: 'تاريخ',          emoji: '🏛️', color: '#a78bfa',  gradient: 'linear-gradient(135deg,#1a0d2e,#231040)' },
  { id: 'movies',    title: 'أفلام',           emoji: '🎬', color: '#f43f5e',  gradient: 'linear-gradient(135deg,#2d0a12,#3d0f18)' },
  { id: 'science',   title: 'علوم',            emoji: '🔬', color: '#06b6d4',  gradient: 'linear-gradient(135deg,#051a20,#082530)' },
  { id: 'geography', title: 'جغرافيا',        emoji: '🗺️', color: '#10b981',  gradient: 'linear-gradient(135deg,#052018,#071a12)' },
  { id: 'sports',    title: 'رياضة',           emoji: '🏆', color: '#f97316',  gradient: 'linear-gradient(135deg,#1f0d02,#2a1203)' },
];

interface CategoriesProps {
  onSelect: (category: string) => void;
  onBack: () => void;
}

export default function Categories({ onSelect, onBack }: CategoriesProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setTimeout(() => onSelect(id), 260);
  };

  return (
    <div dir="rtl" style={{
      position: 'relative', width: '100vw', minHeight: '100vh',
      background: '#04060b', fontFamily: "'Cairo', sans-serif",
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '72px 24px 48px', boxSizing: 'border-box', overflowY: 'auto',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');

        @keyframes catFadeUp {
          from { opacity: 0; transform: translateY(24px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
        .cat-card {
          animation: catFadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both;
          position: relative;
          border-radius: 22px;
          padding: 36px 20px 28px;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          border: 1.5px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          transition: transform 0.25s cubic-bezier(0.16,1,0.3,1),
                      box-shadow 0.25s ease,
                      border-color 0.25s ease,
                      background 0.25s ease;
          outline: none;
          font-family: 'Cairo', sans-serif;
          overflow: hidden;
          -webkit-tap-highlight-color: transparent;
        }
        .cat-card::before {
          content: '';
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.3s ease;
          border-radius: 22px;
        }
        .cat-card:hover::before,
        .cat-card.hovered::before { opacity: 1; }
        .cat-card:hover, .cat-card.hovered {
          transform: translateY(-8px) scale(1.03);
        }
        .cat-card.selected {
          transform: scale(0.95);
          opacity: 0.7;
        }
        .cat-emoji {
          font-size: 48px;
          transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), filter 0.3s;
          display: block;
          line-height: 1;
        }
        .cat-card:hover .cat-emoji { transform: scale(1.18) translateY(-4px); }
        .cat-label {
          font-size: 17px;
          font-weight: 900;
          color: rgba(255,255,255,0.85);
          transition: color 0.2s;
        }
        .cat-card:hover .cat-label { color: #fff; }
        .cat-shine {
          position: absolute;
          top: 0; left: -60%;
          width: 40%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
          transform: skewX(-20deg);
          transition: left 0.5s ease;
          pointer-events: none;
        }
        .cat-card:hover .cat-shine { left: 120%; }
        .back-btn {
          position: fixed; top: 24px; right: 24px; z-index: 50;
          width: 48px; height: 48px; border-radius: 14px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          color: #fff; font-size: 20px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, transform 0.15s;
          font-family: 'Cairo', sans-serif;
        }
        .back-btn:hover { background: rgba(255,255,255,0.14); transform: scale(1.08); }
      `}</style>

      <button className="back-btn" onClick={onBack}>→</button>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48, animation: 'catFadeUp 0.5s ease both' }}>
        <h2 style={{ color: '#fff', fontSize: 'clamp(28px, 4.5vw, 48px)', fontWeight: 900, margin: '0 0 10px' }}>
          اختر الفئة
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, margin: 0 }}>
          اختر موضوع الأسئلة للمباراة
        </p>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
        gap: 16,
        width: '100%',
        maxWidth: 860,
      }}>
        {ALL_CATEGORIES.map((cat, i) => {
          const isHovered  = hoveredId === cat.id;
          const isSelected = selectedId === cat.id;
          return (
            <button
              key={cat.id}
              className={`cat-card ${isHovered ? 'hovered' : ''} ${isSelected ? 'selected' : ''}`}
              style={{
                animationDelay: `${i * 0.055}s`,
                background: isHovered ? cat.gradient : 'rgba(255,255,255,0.03)',
                borderColor: isHovered ? `${cat.color}55` : 'rgba(255,255,255,0.07)',
                boxShadow: isHovered
                  ? `0 24px 48px ${cat.color}25, 0 0 0 1px ${cat.color}30, inset 0 1px 0 rgba(255,255,255,0.07)`
                  : '0 2px 12px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => handleSelect(cat.id)}
            >
              {/* Shine sweep */}
              <div className="cat-shine" />

              {/* Glow blob behind emoji */}
              {isHovered && (
                <div style={{
                  position: 'absolute', top: -20, left: '50%',
                  transform: 'translateX(-50%)',
                  width: 80, height: 80, borderRadius: '50%',
                  background: `radial-gradient(circle, ${cat.color}44, transparent 70%)`,
                  pointerEvents: 'none',
                }} />
              )}

              <span className="cat-emoji"
                style={{ filter: isHovered ? `drop-shadow(0 0 14px ${cat.color}99)` : 'none' }}>
                {cat.emoji}
              </span>

              <span className="cat-label"
                style={{ color: isHovered ? cat.color : 'rgba(255,255,255,0.8)' }}>
                {cat.title}
              </span>

              {/* Bottom accent bar */}
              <div style={{
                position: 'absolute', bottom: 0, left: '20%', right: '20%',
                height: 2, borderRadius: 2,
                background: `linear-gradient(90deg, transparent, ${cat.color}, transparent)`,
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.3s',
              }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
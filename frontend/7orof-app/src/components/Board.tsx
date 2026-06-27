import { useState, useEffect, useRef, useCallback } from 'react';
import { SoundManager } from '../SoundManager';
import { GameStateManager } from '../GameStateManager';

interface BoardProps {
  category: string;
  teams: number;
  mode: 'race' | 'territory';
  teamNames: [string, string];
  onBack: () => void;
  onReset: () => void;
}

const ALL_LETTERS     = ["أ","ب","ت","ث","ج","ح","خ","د","ذ","ر","ز","س","ش","ص","ض","ط","ظ","ع","غ","ف","ق","ك","ل","م","ن","ھ","و","ي"];
const FOOTBALL_LETTERS = ["أ","ب","ت","ث","ج","ح","خ","د","ر","ز","س","ش","ص","ط","ع","غ","ف","ق","ك","ل","م","ن","ھ","و","ي"];

type Team = 'orange' | 'green';

const TIMER_SECONDS    = 30;
const HEX_WIDTH        = 105;
const HEX_HEIGHT       = 122;
const VERTICAL_OVERLAP = HEX_HEIGHT * 0.25;

const CATEGORY_LABEL: Record<string, string> = {
  quran: 'القرآن الكريم', football: 'كرة القدم', general: 'معلومات عامة',
  history: 'تاريخ', movies: 'أفلام', science: 'علوم', geography: 'جغرافيا', sports: 'رياضة',
};

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getLetters(category: string): string[] {
  const src = category === 'football' ? FOOTBALL_LETTERS : ALL_LETTERS;
  return shuffleArray(src).slice(0, 25);
}

function getNeighbors(idx: number): number[] {
  const row = Math.floor(idx / 5), col = idx % 5;
  const isEvenRow = row % 2 === 0;
  const dirs = isEvenRow
    ? [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]]
    : [[-1, -1], [-1, 0], [0, -1], [0, 1], [-1, 1], [1, 0]];
  return dirs
    .map(([dr, dc]) => [row + dr, col + dc])
    .filter(([r, c]) => r >= 0 && r < 5 && c >= 0 && c < 5)
    .map(([r, c]) => r * 5 + c);
}

function getLargestCluster(cells: (Team | null)[], team: Team): number {
  let max = 0;
  const visited = new Set<number>();
  for (let i = 0; i < 25; i++) {
    if (cells[i] === team && !visited.has(i)) {
      let size = 0;
      const stack = [i];
      visited.add(i);
      while (stack.length) {
        const cur = stack.pop()!;
        size++;
        for (const nb of getNeighbors(cur)) {
          if (cells[nb] === team && !visited.has(nb)) { visited.add(nb); stack.push(nb); }
        }
      }
      if (size > max) max = size;
    }
  }
  return max;
}

function checkWinner(cells: (Team | null)[], mode: 'race' | 'territory'): Team | 'tie' | null {
  if (mode === 'race') {
    for (const team of ['orange', 'green'] as Team[]) {
      const starts  = team === 'orange' ? [0, 1, 2, 3, 4]       : [0, 5, 10, 15, 20];
      const targets = new Set(team === 'orange' ? [20, 21, 22, 23, 24] : [4, 9, 14, 19, 24]);
      const visited = new Set<number>();
      const queue = starts.filter(i => cells[i] === team);
      queue.forEach(i => visited.add(i));
      while (queue.length) {
        const cur = queue.shift()!;
        if (targets.has(cur)) return team;
        for (const nb of getNeighbors(cur)) {
          if (!visited.has(nb) && cells[nb] === team) { visited.add(nb); queue.push(nb); }
        }
      }
    }
    return null;
  } else {
    if (!cells.every(c => c !== null)) return null;
    const oc = getLargestCluster(cells, 'orange');
    const gc = getLargestCluster(cells, 'green');
    return oc > gc ? 'orange' : gc > oc ? 'green' : 'tie';
  }
}

export default function Board({ category, mode, teamNames, onBack, onReset }: BoardProps) {
  const [alphabet]      = useState<string[]>(() => getLetters(category));
  const [cells, setCells] = useState<(Team | null)[]>(Array(25).fill(null));
  const [currentTeam, setCurrentTeam]     = useState<Team>('orange');
  const [pendingIndex, setPendingIndex]   = useState<number | null>(null);
  const [winner, setWinner]               = useState<Team | 'tie' | null>(null);

  const [currentQuestion, setCurrentQuestion] = useState<{ questionText: string; answer: string } | null>(null);
  const [loading, setLoading]   = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [presenterMode, setPresenterMode] = useState(false);
  const [claimFlash, setClaimFlash]       = useState<{ idx: number; team: Team } | null>(null);

  // Refs to prevent stale closures in timer callbacks
  const cellsRef        = useRef(cells);
  const pendingIndexRef = useRef(pendingIndex);
  const currentTeamRef  = useRef(currentTeam);
  useEffect(() => { cellsRef.current = cells; },        [cells]);
  useEffect(() => { pendingIndexRef.current = pendingIndex; }, [pendingIndex]);
  useEffect(() => { currentTeamRef.current = currentTeam; }, [currentTeam]);

  // Auto-save
  useEffect(() => {
    if (winner) return;
    GameStateManager.save({ category, teams: 2, mode, teamNames, cells: cells.map(c => c), alphabet, timestamp: Date.now() });
  }, [cells]);

  // ── Timer ────────────────────────────────────────────────────────────────
  const stopTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    setTimeLeft(null);
  }, []);

  const handleTimeUp = useCallback(() => {
    stopTimer();
    const other: Team = currentTeamRef.current === 'orange' ? 'green' : 'orange';
    const pidx = pendingIndexRef.current;
    SoundManager.countdownEnd();
    SoundManager.wrong();
    if (pidx !== null) applyClaimHex(other, pidx, cellsRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopTimer]);

  const startTimer = useCallback(() => {
    stopTimer();
    setTimeLeft(TIMER_SECONDS);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) return 0;
        if (prev <= 11) SoundManager.timerUrgent();
        else SoundManager.timerTick();
        return prev - 1;
      });
    }, 1000);
  }, [stopTimer]);

  useEffect(() => { if (timeLeft === 0) handleTimeUp(); }, [timeLeft, handleTimeUp]);
  useEffect(() => () => stopTimer(), [stopTimer]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'f' || e.key === 'F') && currentQuestion) setPresenterMode(p => !p);
      if (e.key === 'Escape') { setPresenterMode(false); if (pendingIndex !== null) doCancelPending(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingIndex, currentQuestion]);

  // ── Flash helper ─────────────────────────────────────────────────────────
  const flashHex = useCallback((idx: number, team: Team) => {
    setClaimFlash({ idx, team });
    setTimeout(() => setClaimFlash(null), 600);
  }, []);

  // ── Core claim ───────────────────────────────────────────────────────────
  const applyClaimHex = useCallback((team: Team, idx: number, latestCells: (Team | null)[]) => {
    const newCells = [...latestCells];
    newCells[idx] = team;
    setCells(newCells);
    stopTimer();
    setPendingIndex(null);
    setCurrentQuestion(null);
    setShowAnswer(false);
    flashHex(idx, team);
    SoundManager.claim();
    setCurrentTeam(prev => prev === 'orange' ? 'green' : 'orange');
    const w = checkWinner(newCells, mode);
    if (w) setTimeout(() => { setWinner(w); SoundManager.win(); }, 300);
  }, [flashHex, stopTimer, mode]);

  const handleClaimForTeam = (team: Team) => {
    if (pendingIndex === null) return;
    applyClaimHex(team, pendingIndex, cells);
  };

  const doCancelPending = useCallback(() => {
    stopTimer();
    setPendingIndex(null);
    setCurrentQuestion(null);
    setShowAnswer(false);
  }, [stopTimer]);

  // ── Fetch question ────────────────────────────────────────────────────────
  const fetchQuestion = async (letter: string) => {
    setLoading(true);
    setShowAnswer(false);
    try {
      const res = await fetch(
        `http://${window.location.hostname}:8080/api/questions/random?category=${encodeURIComponent(category)}&letter=${encodeURIComponent(letter)}`
      );
      if (res.ok) {
        setCurrentQuestion(await res.json());
        startTimer();
      } else {
        setCurrentQuestion({ questionText: 'لا يوجد سؤال متاح لهذا الحرف في هذه الفئة', answer: 'N/A' });
      }
    } catch {
      setCurrentQuestion({ questionText: 'تعذّر الاتصال بالسيرفر — تأكد أن الباكند يعمل', answer: 'خطأ' });
    } finally {
      setLoading(false);
    }
  };

  // ── Hex click ─────────────────────────────────────────────────────────────
  const handleHexClick = (idx: number) => {
    if (winner) return;
    if (cells[idx] !== null) return;       // already claimed
    if (pendingIndex !== null) return;     // question already open
    setPendingIndex(idx);
    setCurrentQuestion(null);
    setShowAnswer(false);
    stopTimer();
  };

  // ── Reset ─────────────────────────────────────────────────────────────────
  const handleReset = () => {
    stopTimer();
    setCells(Array(25).fill(null));
    setPendingIndex(null);
    setWinner(null);
    setCurrentQuestion(null);
    setShowAnswer(false);
    setCurrentTeam('orange');
    GameStateManager.clear();
    onReset();
  };

  // ── Derived ───────────────────────────────────────────────────────────────
  const pendingLetter = pendingIndex !== null ? alphabet[pendingIndex] : '';
  const orangeScore = mode === 'territory'
    ? getLargestCluster(cells, 'orange')
    : cells.filter(c => c === 'orange').length;
  const greenScore  = mode === 'territory'
    ? getLargestCluster(cells, 'green')
    : cells.filter(c => c === 'green').length;
  const timerPct   = timeLeft !== null ? (timeLeft / TIMER_SECONDS) * 100 : 100;
  const timerColor = timeLeft !== null && timeLeft <= 10 ? '#ff4444' : timeLeft !== null && timeLeft <= 20 ? '#ffaa00' : '#00e676';
  const rows = [alphabet.slice(0, 5), alphabet.slice(5, 10), alphabet.slice(10, 15), alphabet.slice(15, 20), alphabet.slice(20, 25)];

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="relative flex flex-col items-center w-full min-h-screen overflow-y-auto overflow-x-hidden"
      style={{ background: '#04060b', fontFamily: "'Cairo', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');

        .hex-cell { transition: filter 0.25s ease, transform 0.15s ease; filter: drop-shadow(0 0 10px rgba(0,0,0,0.9)); }
        .hex-cell:hover { transform: translateY(-4px); }
        .hex-btn {
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          transition: all 0.25s ease; border: none; outline: none; cursor: pointer;
          position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
          transform: scale(1.02);
        }
        .hex-text {
          font-family: 'Cairo', sans-serif; font-weight: 900; font-size: 42px; color: #fff;
          text-shadow: 0 4px 8px rgba(0,0,0,0.9); line-height: 1;
          display: flex; align-items: center; justify-content: center; padding-bottom: 4px;
        }
        .hex-btn.unclaimed {
          background: linear-gradient(160deg, #161e30, #0a0f1a);
          box-shadow: inset 0 0 0 2px rgba(255,255,255,0.08), inset 0 10px 20px -5px rgba(255,255,255,0.05), inset 0 -10px 20px -5px rgba(0,0,0,0.6);
        }
        .hex-btn.unclaimed:hover { background: linear-gradient(160deg, #202b45, #0e1524); filter: brightness(1.3); }
        .hex-btn.orange {
          background: linear-gradient(135deg, #ff8c00, #e63900);
          box-shadow: 0 0 40px rgba(255,140,0,0.6), inset 0 0 0 3px rgba(255,255,255,0.5), inset 0 15px 25px -5px rgba(255,255,255,0.4);
        }
        .hex-btn.orange .hex-text { text-shadow: 0 0 15px rgba(255,255,255,0.9), 0 0 30px rgba(255,140,0,1); }
        .hex-btn.green {
          background: linear-gradient(135deg, #00e676, #00897b);
          box-shadow: 0 0 40px rgba(0,230,118,0.6), inset 0 0 0 3px rgba(255,255,255,0.5), inset 0 15px 25px -5px rgba(255,255,255,0.4);
        }
        .hex-btn.green .hex-text { text-shadow: 0 0 15px rgba(255,255,255,0.9), 0 0 30px rgba(0,230,118,1); }

        .claim-btn-orange { background: linear-gradient(135deg,#ff8c00,#e63900); transition: transform 0.15s; box-shadow: 0 0 40px rgba(255,140,0,0.4); }
        .claim-btn-orange:hover { transform: scale(1.06); box-shadow: 0 0 60px rgba(255,140,0,0.6); }
        .claim-btn-green  { background: linear-gradient(135deg,#00e676,#00897b); transition: transform 0.15s; box-shadow: 0 0 40px rgba(0,230,118,0.4); }
        .claim-btn-green:hover  { transform: scale(1.06); box-shadow: 0 0 60px rgba(0,230,118,0.6); }

        .scoreboard-glass { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); backdrop-filter: blur(24px); }
        .team-banner-orange { background: linear-gradient(135deg,rgba(255,140,0,0.12),rgba(255,140,0,0.04)); border: 1px solid rgba(255,140,0,0.3); }
        .team-banner-green  { background: linear-gradient(135deg,rgba(0,230,118,0.12),rgba(0,230,118,0.04)); border: 1px solid rgba(0,230,118,0.3); }

        @keyframes popIn { 0%{transform:scale(0.7);opacity:0} 70%{transform:scale(1.06);opacity:1} 100%{transform:scale(1)} }
        .pop-in { animation: popIn 0.35s cubic-bezier(.4,0,.2,1) both; }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .fade-slide-up { animation: fadeSlideUp 0.3s ease both; }
        @keyframes hexClaimFlash { 0%{opacity:0;transform:scale(0.5)} 40%{opacity:0.8;transform:scale(1.4)} 100%{opacity:0;transform:scale(2.5)} }
        .hex-flash { animation: hexClaimFlash 0.6s ease both; position: absolute; inset: -20px; border-radius: 50%; pointer-events: none; z-index: 10; }
        @keyframes timerUrgent { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .timer-urgent { animation: timerUrgent 0.5s ease-in-out infinite; }

        .edge-top    { filter: drop-shadow(0px -5px 3px #ff9900); }
        .edge-bottom { filter: drop-shadow(0px  5px 3px #ff9900); }
        .edge-left   { filter: drop-shadow(-5px 0px 3px #00e676); }
        .edge-right  { filter: drop-shadow( 5px 0px 3px #00e676); }
        .edge-top.edge-left   { filter: drop-shadow(0px -5px 3px #ff9900) drop-shadow(-5px 0px 3px #00e676); }
        .edge-top.edge-right  { filter: drop-shadow(0px -5px 3px #ff9900) drop-shadow( 5px 0px 3px #00e676); }
        .edge-bottom.edge-left  { filter: drop-shadow(0px 5px 3px #ff9900) drop-shadow(-5px 0px 3px #00e676); }
        .edge-bottom.edge-right { filter: drop-shadow(0px 5px 3px #ff9900) drop-shadow( 5px 0px 3px #00e676); }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>

      {/* Race-mode edge walls */}
      {mode === 'race' && (<>
        <div className="fixed top-0 left-0 right-0 z-10 pointer-events-none" style={{ height: 6, background: 'linear-gradient(90deg,transparent 5%,#ff8c00 20%,#ff8c00 80%,transparent 95%)', boxShadow: '0 0 30px 6px rgba(255,140,0,0.5)' }} />
        <div className="fixed bottom-0 left-0 right-0 z-10 pointer-events-none" style={{ height: 6, background: 'linear-gradient(90deg,transparent 5%,#ff8c00 20%,#ff8c00 80%,transparent 95%)', boxShadow: '0 -6px 30px 6px rgba(255,140,0,0.5)' }} />
        <div className="fixed left-0 top-0 bottom-0 z-10 pointer-events-none" style={{ width: 6, background: 'linear-gradient(180deg,transparent 5%,#00e676 20%,#00e676 80%,transparent 95%)', boxShadow: '6px 0 30px 6px rgba(0,230,118,0.5)' }} />
        <div className="fixed right-0 top-0 bottom-0 z-10 pointer-events-none" style={{ width: 6, background: 'linear-gradient(180deg,transparent 5%,#00e676 20%,#00e676 80%,transparent 95%)', boxShadow: '-6px 0 30px 6px rgba(0,230,118,0.5)' }} />
      </>)}

      {/* Back button */}
      <button onClick={() => { doCancelPending(); onBack(); }}
        style={{
          position: 'fixed', top: 20, left: 20, zIndex: 300,
          width: 44, height: 44, borderRadius: 14,
          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
          color: '#fff', fontSize: 20, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>←</button>

      {/* Presenter mode button — only visible when question is open */}
      {currentQuestion && pendingIndex !== null && (
        <button onClick={() => setPresenterMode(p => !p)} title="وضع العرض (F)"
          style={{
            position: 'fixed', top: 20, right: 20, zIndex: 300,
            width: 44, height: 44, borderRadius: 14,
            background: presenterMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.07)',
            border: `1px solid ${presenterMode ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.12)'}`,
            color: '#fff', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>📺</button>
      )}

      {/* Main board area */}
      <div className="relative z-10 flex flex-col items-center justify-center flex-grow py-8"
        style={{ transform: `translateX(${HEX_WIDTH / 2}px)` }}>

        {/* Scoreboard */}
        <div style={{ width: '100%', maxWidth: 520, marginBottom: 16, padding: '0 16px' }}>
          <div className="scoreboard-glass" style={{ borderRadius: 16, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff8c00', boxShadow: '0 0 10px rgba(255,140,0,0.8)', display: 'inline-block' }} />
              <span style={{ color: '#ff8c00', fontWeight: 900, fontSize: 28 }}>{orangeScore}</span>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: 16 }}>{CATEGORY_LABEL[category] || category}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>{mode === 'territory' ? 'أكبر سلسلة' : 'عدد الخلايا'}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#00e676', fontWeight: 900, fontSize: 28 }}>{greenScore}</span>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#00e676', boxShadow: '0 0 10px rgba(0,230,118,0.8)', display: 'inline-block' }} />
            </div>
          </div>
        </div>

        {/* Timer bar */}
        {timeLeft !== null && (
          <div style={{ width: '100%', maxWidth: 520, padding: '0 16px', marginBottom: 12 }}>
            <div style={{ height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 3, width: `${timerPct}%`, background: timerColor, transition: 'width 1s linear, background 0.5s', boxShadow: `0 0 10px ${timerColor}88` }} />
            </div>
            <div className={timeLeft <= 10 ? 'timer-urgent' : ''} style={{ textAlign: 'center', color: timerColor, fontWeight: 900, fontSize: 13, marginTop: 4 }}>
              {timeLeft}s
            </div>
          </div>
        )}

        {/* Turn indicator */}
        <div style={{ width: '100%', maxWidth: 520, padding: '0 16px', marginBottom: 16, textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
          دور: <span style={{ color: currentTeam === 'orange' ? '#ff8c00' : '#00e676', fontWeight: 900 }}>
            {currentTeam === 'orange' ? teamNames[0] : teamNames[1]}
          </span>
        </div>

        {/* Team banners */}
        <div style={{ width: '100%', maxWidth: 520, padding: '0 16px', marginBottom: 24, display: 'flex', gap: 12 }}>
          {/* Orange */}
          <div className="team-banner-orange" style={{ flex: 1, borderRadius: 16, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>🔥</span>
            <div>
              <div style={{ color: '#ffb366', fontWeight: 900, fontSize: 13 }}>{teamNames[0]}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{mode === 'race' ? '↑ أعلى ↓ أسفل' : 'أطول سلسلة'}</div>
            </div>
          </div>

          {/* Reset */}
          <button onClick={handleReset} style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.35)', background: 'transparent', cursor: 'pointer', alignSelf: 'center', borderRadius: 12, padding: '8px 10px', fontSize: 9, fontWeight: 900, letterSpacing: '0.08em', fontFamily: "'Cairo', sans-serif" }}>
            RESET
          </button>

          {/* Green */}
          <div className="team-banner-green" style={{ flex: 1, borderRadius: 16, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end', flexDirection: 'row-reverse' }}>
            <span style={{ fontSize: 20 }}>🌿</span>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#66ffa6', fontWeight: 900, fontSize: 13 }}>{teamNames[1]}</div>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{mode === 'race' ? '← يسار → يمين' : 'أطول سلسلة'}</div>
            </div>
          </div>
        </div>

        {/* Hex Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} style={{
              display: 'flex',
              marginTop: rowIndex === 0 ? 0 : -VERTICAL_OVERLAP,
              marginLeft: rowIndex % 2 === 0 ? -HEX_WIDTH : 0,
            }}>
              {row.map((letter, colIndex) => {
                const idx   = rowIndex * 5 + colIndex;
                const state = cells[idx];
                const stateClass = state === 'orange' ? 'orange' : state === 'green' ? 'green' : 'unclaimed';
                const isTop    = rowIndex === 0;
                const isBottom = rowIndex === rows.length - 1;
                const isRight  = colIndex === 0;
                const isLeft   = colIndex === row.length - 1;
                let edgeClass = '';
                if (isTop)    edgeClass += ' edge-top';
                if (isBottom) edgeClass += ' edge-bottom';
                if (isLeft)   edgeClass += ' edge-left';
                if (isRight)  edgeClass += ' edge-right';

                return (
                  <div key={idx} className={`hex-cell relative${edgeClass}`} style={{ width: HEX_WIDTH, height: HEX_HEIGHT }}>
                    {claimFlash?.idx === idx && (
                      <div className="hex-flash" style={{ background: claimFlash.team === 'orange' ? 'rgba(255,140,0,0.6)' : 'rgba(0,230,118,0.6)' }} />
                    )}
                    <button className={`hex-btn ${stateClass}`} onClick={() => handleHexClick(idx)}>
                      <span className="hex-text">{letter}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* ── Question overlay ─────────────────────────────────────────────────── */}
      {pendingIndex !== null && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '40px 24px 0', overflowY: 'auto',
          background: 'rgba(4,6,12,0.97)', backdropFilter: 'blur(28px)',
        }}>
          {/* Big letter */}
          <h2 className="pop-in" style={{
            fontSize: 'clamp(90px,16vw,140px)', fontFamily: "'Cairo', sans-serif", fontWeight: 900,
            lineHeight: 1, margin: '0 0 8px',
            background: 'linear-gradient(160deg,#fff 30%,rgba(255,255,255,0.4))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 50px rgba(255,255,255,0.2))',
          }}>
            {pendingLetter}
          </h2>

          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, fontWeight: 700, marginBottom: 32, letterSpacing: '0.1em' }}>
            {currentTeam === 'orange' ? `🔥 ${teamNames[0]}` : `🌿 ${teamNames[1]}`}
          </p>

          {/* Question */}
          <div className="fade-slide-up" style={{ textAlign: 'center', width: '100%', maxWidth: 800, flex: 1 }}>
            {!currentQuestion ? (
              <button
                onClick={() => fetchQuestion(pendingLetter)}
                disabled={loading}
                style={{
                  padding: '20px 56px', borderRadius: 18,
                  background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff', fontSize: 22, fontWeight: 900, cursor: 'pointer',
                  fontFamily: "'Cairo', sans-serif", transition: 'all 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}>
                {loading ? '⏳ جاري التحميل...' : 'إظهار السؤال ←'}
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
                <p style={{ color: '#fff', fontWeight: 900, lineHeight: 1.5, fontSize: 'clamp(20px,3.5vw,36px)', direction: 'rtl', margin: 0 }}>
                  {currentQuestion.questionText}
                </p>

                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  {!showAnswer ? (
                    <button
                      onClick={() => { setShowAnswer(true); stopTimer(); SoundManager.correct(); }}
                      style={{
                        padding: '12px 28px', borderRadius: 14,
                        border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.55)',
                        background: 'transparent', fontSize: 14, fontWeight: 700,
                        cursor: 'pointer', fontFamily: "'Cairo', sans-serif", transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.55)')}>
                      كشف الإجابة
                    </button>
                  ) : (
                    <p style={{ fontSize: 36, fontWeight: 900, color: '#4ade80', margin: 0, filter: 'drop-shadow(0 0 15px rgba(74,222,128,0.5))' }}>
                      {currentQuestion.answer}
                    </p>
                  )}
                  <button
                    onClick={() => fetchQuestion(pendingLetter)}
                    style={{
                      padding: '8px 16px', borderRadius: 12,
                      border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.3)',
                      background: 'transparent', fontSize: 11, fontWeight: 900,
                      cursor: 'pointer', fontFamily: "'Cairo', sans-serif", transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.7)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}>
                    تغيير السؤال ↻
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Claim buttons */}
          <div style={{ width: '100%', maxWidth: 520, paddingBottom: 48, paddingTop: 32, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="fade-slide-up" style={{ display: 'flex', gap: 20, width: '100%' }}>
              <button className="claim-btn-orange"
                style={{ flex: 1, color: '#fff', fontWeight: 900, borderRadius: 18, padding: '24px 0', fontSize: 18, border: 'none', cursor: 'pointer', fontFamily: "'Cairo', sans-serif" }}
                onClick={() => handleClaimForTeam('orange')}>
                🔥 {teamNames[0]}
              </button>
              <button className="claim-btn-green"
                style={{ flex: 1, color: '#fff', fontWeight: 900, borderRadius: 18, padding: '24px 0', fontSize: 18, border: 'none', cursor: 'pointer', fontFamily: "'Cairo', sans-serif" }}
                onClick={() => handleClaimForTeam('green')}>
                🌿 {teamNames[1]}
              </button>
            </div>
            <button onClick={doCancelPending}
              style={{ marginTop: 24, background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.25)', fontSize: 13, fontWeight: 700, fontFamily: "'Cairo', sans-serif", textDecoration: 'underline', textUnderlineOffset: 4 }}>
              تراجع
            </button>
          </div>
        </div>
      )}

      {/* ── Presenter Mode ────────────────────────────────────────────────────── */}
      {presenterMode && currentQuestion && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 150,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '0 48px', background: 'rgba(2,4,8,0.98)', backdropFilter: 'blur(32px)', cursor: 'pointer',
        }} onClick={() => setPresenterMode(false)}>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12, fontWeight: 700, letterSpacing: '0.15em', marginBottom: 32, textTransform: 'uppercase' }}>
            السؤال — {CATEGORY_LABEL[category] || category}
          </p>
          <p style={{ color: '#fff', fontWeight: 900, textAlign: 'center', direction: 'rtl', lineHeight: 1.5, maxWidth: 900, fontSize: 'clamp(28px,4.5vw,60px)', margin: 0 }}>
            {currentQuestion.questionText}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 14, marginTop: 48 }}>
            انقر في أي مكان للإغلاق • F للتبديل
          </p>
        </div>
      )}

      {/* ── Win overlay ───────────────────────────────────────────────────────── */}
      {winner && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20,
          background: 'rgba(4,6,12,0.97)', backdropFilter: 'blur(32px)',
        }}>
          <div className="pop-in" style={{ fontSize: 72 }}>
            {winner === 'tie' ? '🤝' : '🏆'}
          </div>
          <h1 className="pop-in" style={{
            fontFamily: "'Cairo', sans-serif", fontWeight: 900, fontSize: 'clamp(32px,6vw,56px)', textAlign: 'center', margin: 0,
            color: winner === 'tie' ? '#fff' : winner === 'orange' ? '#ff8c00' : '#00e676',
          }}>
            {winner === 'tie' ? 'تعادل!' : winner === 'orange' ? `فاز ${teamNames[0]}! 🔥` : `فاز ${teamNames[1]}! 🌿`}
          </h1>
          <div style={{ display: 'flex', gap: 16, fontSize: 20, fontWeight: 700, color: 'rgba(255,255,255,0.5)' }}>
            <span style={{ color: '#ff8c00' }}>{teamNames[0]}: {orangeScore}</span>
            <span>—</span>
            <span style={{ color: '#00e676' }}>{teamNames[1]}: {greenScore}</span>
          </div>
          <button onClick={handleReset}
            style={{
              marginTop: 12, padding: '16px 40px', borderRadius: 18, fontSize: 16, fontWeight: 900,
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
              color: '#fff', cursor: 'pointer', fontFamily: "'Cairo', sans-serif", transition: 'all 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.14)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}>
            العب مجدداً
          </button>
        </div>
      )}
    </div>
  );
}
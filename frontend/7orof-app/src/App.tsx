import { useState } from 'react';
import Home from './components/Home';
import Categories from './components/Categories';
import TeamSelection from './components/TeamSelection';
import ModeSelection from './components/ModeSelection';
import HostLobby from './components/HostLobby';
import Board from './components/Board';
import HostController from './components/HostController';
import AdminPanel from './components/AdminPanel';
import { GameStateManager } from './GameStateManager';

export type ScreenState = 'home' | 'categories' | 'teams' | 'mode' | 'qr' | 'board';

// ── Hash-based special route components (rendered outside main App to avoid hook ordering issues) ──
function HostRoute() {
  const hash = window.location.hash;
  const urlParams = new URLSearchParams(hash.split('?')[1] || '');
  const category = urlParams.get('category') || 'quran';
  return <HostController category={category} />;
}

function App() {
  // All hooks must be called unconditionally — check hash AFTER hooks
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [teamCount, setTeamCount] = useState<number>(2);
  const [teamNames, setTeamNames] = useState<[string, string]>(['الفريق البرتقالي', 'الفريق الأخضر']);
  const [gameMode, setGameMode] = useState<'race' | 'territory'>('race');

  // Hash-based routing (evaluated after all hooks)
  const hash = window.location.hash;
  if (hash.includes('/host')) return <HostRoute />;
  if (hash.includes('/admin')) return <AdminPanel />;

  const handleResumeGame = () => {
    const saved = GameStateManager.load();
    if (!saved) return;
    setSelectedCategory(saved.category);
    setTeamCount(saved.teams);
    setTeamNames(saved.teamNames);
    setGameMode(saved.mode);
    setCurrentScreen('board');
  };

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#04060b', fontFamily: "'Cairo', sans-serif" }}>
      {currentScreen === 'home' && (
        <Home
          onStart={() => setCurrentScreen('categories')}
          onResume={GameStateManager.hasSave() ? handleResumeGame : undefined}
          onAdmin={() => { window.location.hash = '/admin'; window.location.reload(); }}
        />
      )}

      {currentScreen === 'categories' && (
        <Categories
          onBack={() => setCurrentScreen('home')}
          onSelect={(cat) => { setSelectedCategory(cat); setCurrentScreen('teams'); }}
        />
      )}

      {currentScreen === 'teams' && (
        <TeamSelection
          onBack={() => setCurrentScreen('categories')}
          onSelect={(num, names) => { setTeamCount(num); setTeamNames(names); setCurrentScreen('mode'); }}
        />
      )}

      {currentScreen === 'mode' && (
        <ModeSelection
          teamCount={teamCount}
          onBack={() => setCurrentScreen('teams')}
          onSelect={(mode) => { setGameMode(mode); setCurrentScreen('qr'); }}
        />
      )}

      {currentScreen === 'qr' && (
        <HostLobby
          category={selectedCategory || ''}
          onBack={() => setCurrentScreen('mode')}
          onStart={() => setCurrentScreen('board')}
        />
      )}

      {currentScreen === 'board' && (
        <Board
          category={selectedCategory || ''}
          teams={teamCount}
          mode={gameMode}
          teamNames={teamNames}
          onBack={() => setCurrentScreen('qr')}
          onReset={() => setCurrentScreen('home')}
        />
      )}
    </main>
  );
}

export default App;
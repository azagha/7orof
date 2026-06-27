// GameStateManager.ts — localStorage save/resume for حروف game

export interface SavedGameState {
  category: string;
  teams: number;
  mode: 'race' | 'territory';
  teamNames: [string, string];
  cells: (string | null)[];
  alphabet: string[];
  timestamp: number;
}

const SAVE_KEY = 'horof_saved_game';

export const GameStateManager = {
  save(state: SavedGameState) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, timestamp: Date.now() }));
    } catch (e) {
      // Storage might be full — silently ignore
    }
  },

  load(): SavedGameState | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedGameState;
      // Expire saves older than 24 hours
      if (Date.now() - parsed.timestamp > 86_400_000) {
        localStorage.removeItem(SAVE_KEY);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  },

  clear() {
    localStorage.removeItem(SAVE_KEY);
  },

  hasSave(): boolean {
    return !!this.load();
  },
};

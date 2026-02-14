import type { GameState, PlayerStats } from '@/types';

const GAME_STATE_KEY = 'albumdle-game-state';
const PLAYER_STATS_KEY = 'albumdle-player-stats';

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
}

export function loadGameState(): GameState | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem(GAME_STATE_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data) as GameState;
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GAME_STATE_KEY);
}

export function getDefaultStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: Array(10).fill(0),
    lastPlayedDate: '',
  };
}

export function savePlayerStats(stats: PlayerStats): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PLAYER_STATS_KEY, JSON.stringify(stats));
}

export function loadPlayerStats(): PlayerStats {
  if (typeof window === 'undefined') return getDefaultStats();
  const data = localStorage.getItem(PLAYER_STATS_KEY);
  if (!data) return getDefaultStats();
  try {
    return JSON.parse(data) as PlayerStats;
  } catch {
    return getDefaultStats();
  }
}

export function updateStatsAfterGame(
  stats: PlayerStats,
  won: boolean,
  guessCount: number,
  puzzleDate: string
): PlayerStats {
  const isConsecutiveDay = isNextDay(stats.lastPlayedDate, puzzleDate);

  const newStats: PlayerStats = {
    gamesPlayed: stats.gamesPlayed + 1,
    gamesWon: stats.gamesWon + (won ? 1 : 0),
    currentStreak: won ? (isConsecutiveDay ? stats.currentStreak + 1 : 1) : 0,
    maxStreak: 0,
    guessDistribution: [...stats.guessDistribution],
    lastPlayedDate: puzzleDate,
  };

  newStats.maxStreak = Math.max(stats.maxStreak, newStats.currentStreak);

  if (won && guessCount >= 1 && guessCount <= 10) {
    newStats.guessDistribution[guessCount - 1]++;
  }

  return newStats;
}

function isNextDay(prevDate: string, currentDate: string): boolean {
  if (!prevDate) return false;

  const prev = new Date(prevDate);
  const curr = new Date(currentDate);

  const prevDay = Date.UTC(prev.getFullYear(), prev.getMonth(), prev.getDate());
  const currDay = Date.UTC(curr.getFullYear(), curr.getMonth(), curr.getDate());

  const diffDays = (currDay - prevDay) / (1000 * 60 * 60 * 24);

  return diffDays === 1;
}

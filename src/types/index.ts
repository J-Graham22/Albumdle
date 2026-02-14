export interface Album {
  id: string;
  title: string;
  artist: string;
  releaseYear: number;
  genres: string[];
  durationSeconds: number;
  trackCount: number;
  coverUrl?: string;
}

export type ComparisonResult =
  | 'correct'
  | 'higher'
  | 'lower'
  | 'before'
  | 'after'
  | 'partial'
  | 'wrong';

export interface AttributeFeedback {
  value: string | number | string[];
  result: ComparisonResult;
}

export interface GuessFeedback {
  title: AttributeFeedback;
  artist: AttributeFeedback;
  releaseYear: AttributeFeedback;
  genres: AttributeFeedback;
  duration: AttributeFeedback;
  trackCount: AttributeFeedback;
}

export interface Guess {
  albumId: string;
  album: Pick<Album, 'id' | 'title' | 'artist' | 'coverUrl'>;
  timestamp: string;
  feedback: GuessFeedback;
}

export type GameStatus = 'playing' | 'won' | 'lost';

export interface GameState {
  puzzleDate: string;
  puzzleNumber: number;
  targetAlbumId: string;
  guesses: Guess[];
  status: GameStatus;
  completedAt?: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: number[];
  lastPlayedDate: string;
}

export interface DailyPuzzle {
  puzzleNumber: number;
  puzzleDate: string;
  albumId: string;
}

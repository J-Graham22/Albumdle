import type { Album, AttributeFeedback, GuessFeedback, ComparisonResult } from '@/types';

export function compareAlbums(guess: Album, target: Album): GuessFeedback {
  return {
    title: compareAlphabetically(guess.title, target.title),
    artist: compareAlphabetically(guess.artist, target.artist),
    releaseYear: compareNumeric(guess.releaseYear, target.releaseYear),
    genres: compareGenres(guess.genres, target.genres),
    duration: compareDuration(guess.durationSeconds, target.durationSeconds),
    trackCount: compareNumeric(guess.trackCount, target.trackCount),
  };
}

function compareAlphabetically(guess: string, target: string): AttributeFeedback {
  const normalizedGuess = guess.toLowerCase();
  const normalizedTarget = target.toLowerCase();

  if (normalizedGuess === normalizedTarget) {
    return { value: guess, result: 'correct' };
  }

  return {
    value: guess,
    result: normalizedGuess < normalizedTarget ? 'before' : 'after',
  };
}

function compareNumeric(guess: number, target: number): AttributeFeedback {
  if (guess === target) {
    return { value: guess, result: 'correct' };
  }

  return {
    value: guess,
    result: guess < target ? 'lower' : 'higher',
  };
}

function compareGenres(guessGenres: string[], targetGenres: string[]): AttributeFeedback {
  const guessSet = new Set(guessGenres.map((g) => g.toLowerCase()));
  const targetSet = new Set(targetGenres.map((g) => g.toLowerCase()));

  const intersection = [...guessSet].filter((g) => targetSet.has(g));

  if (intersection.length === targetSet.size && guessSet.size === targetSet.size) {
    return { value: guessGenres, result: 'correct' };
  }

  if (intersection.length > 0) {
    return { value: guessGenres, result: 'partial' };
  }

  return { value: guessGenres, result: 'wrong' };
}

function compareDuration(guess: number, target: number): AttributeFeedback {
  const THRESHOLD = 60; // 1 minute tolerance for "correct"
  const diff = Math.abs(guess - target);

  if (diff <= THRESHOLD) {
    return { value: guess, result: 'correct' };
  }

  return {
    value: guess,
    result: guess < target ? 'lower' : 'higher',
  };
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

export function isGameWon(feedback: GuessFeedback): boolean {
  return (
    feedback.title.result === 'correct' &&
    feedback.artist.result === 'correct' &&
    feedback.releaseYear.result === 'correct' &&
    feedback.genres.result === 'correct' &&
    feedback.duration.result === 'correct' &&
    feedback.trackCount.result === 'correct'
  );
}

export const MAX_GUESSES = 10;

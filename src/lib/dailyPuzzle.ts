import type { Album, DailyPuzzle } from '@/types';

const EPOCH_DATE = new Date('2026-01-01T00:00:00Z');

export function getPuzzleNumber(date: Date = new Date()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const utcDate = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const utcEpoch = Date.UTC(
    EPOCH_DATE.getFullYear(),
    EPOCH_DATE.getMonth(),
    EPOCH_DATE.getDate()
  );
  const daysSinceEpoch = Math.floor((utcDate - utcEpoch) / msPerDay);
  return daysSinceEpoch + 1;
}

export function getDailyAlbumId(albums: Album[], puzzleNumber: number): string {
  // Use a seeded pseudo-random selection to ensure variety
  const seed = puzzleNumber * 2654435761; // Knuth's multiplicative hash
  const index = Math.abs(seed) % albums.length;
  return albums[index].id;
}

export function getTodayPuzzle(albums: Album[]): DailyPuzzle {
  const today = new Date();
  const puzzleNumber = getPuzzleNumber(today);
  const puzzleDate = today.toISOString().split('T')[0];
  const albumId = getDailyAlbumId(albums, puzzleNumber);

  return { puzzleNumber, puzzleDate, albumId };
}

export function getTimeUntilNextPuzzle(): { hours: number; minutes: number; seconds: number } {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  tomorrow.setUTCHours(0, 0, 0, 0);

  const diff = tomorrow.getTime() - now.getTime();

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { hours, minutes, seconds };
}

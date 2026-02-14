import { GameBoard } from '@/components/game/GameBoard';
import albums from '@/data/albums.json';
import type { Album } from '@/types';

export default function Home() {
  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <GameBoard albums={albums as Album[]} />
    </main>
  );
}

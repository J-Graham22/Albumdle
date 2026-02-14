'use client';

import { Button } from '@/components/ui/button';

interface GameHeaderProps {
  puzzleNumber: number;
  onHelpClick: () => void;
  onStatsClick: () => void;
}

export function GameHeader({ puzzleNumber, onHelpClick, onStatsClick }: GameHeaderProps) {
  return (
    <header className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold">Albumdle</h1>
        <p className="text-sm text-muted-foreground">Puzzle #{puzzleNumber}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onHelpClick}>
          ?
        </Button>
        <Button variant="outline" size="sm" onClick={onStatsClick}>
          Stats
        </Button>
      </div>
    </header>
  );
}

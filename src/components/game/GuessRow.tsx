'use client';

import type { Guess } from '@/types';
import { AttributeCell } from './AttributeCell';
import { Card } from '@/components/ui/card';

interface GuessRowProps {
  guess: Guess;
  index: number;
}

export function GuessRow({ guess, index }: GuessRowProps) {
  return (
    <Card className="p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-4 mb-3">
        <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>
        <div className="flex-1">
          <p className="font-semibold truncate">{guess.album.title}</p>
          <p className="text-sm text-muted-foreground truncate">{guess.album.artist}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        <AttributeCell label="Title" feedback={guess.feedback.title} type="text" />
        <AttributeCell label="Artist" feedback={guess.feedback.artist} type="text" />
        <AttributeCell label="Year" feedback={guess.feedback.releaseYear} type="number" />
        <AttributeCell label="Genre" feedback={guess.feedback.genres} type="array" />
        <AttributeCell label="Length" feedback={guess.feedback.duration} type="duration" />
        <AttributeCell label="Tracks" feedback={guess.feedback.trackCount} type="number" />
      </div>
    </Card>
  );
}

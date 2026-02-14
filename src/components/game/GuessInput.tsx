'use client';

import { useState } from 'react';
import type { Album } from '@/types';
import { useAlbumSearch } from '@/hooks/useAlbumSearch';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

interface GuessInputProps {
  albums: Album[];
  guessedIds: string[];
  onGuess: (albumId: string) => void;
  disabled: boolean;
}

export function GuessInput({ albums, guessedIds, onGuess, disabled }: GuessInputProps) {
  const [open, setOpen] = useState(false);
  const { query, setQuery, results, clearQuery } = useAlbumSearch({
    albums,
    guessedIds,
  });

  const handleSelect = (albumId: string) => {
    onGuess(albumId);
    clearQuery();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          {query || 'Search for an album...'}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="Type album or artist name..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>
              {query.length < 2 ? 'Type at least 2 characters...' : 'No albums found.'}
            </CommandEmpty>
            {results.length > 0 && (
              <CommandGroup>
                {results.map((album) => (
                  <CommandItem
                    key={album.id}
                    value={album.id}
                    onSelect={() => handleSelect(album.id)}
                    className="cursor-pointer"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium">{album.title}</span>
                      <span className="text-sm text-muted-foreground">
                        {album.artist} ({album.releaseYear})
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

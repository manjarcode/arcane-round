'use client';

import { Character } from '@/types/character';
import { formatInitiative } from '@/utils/dice';

interface InitiativeCardProps {
  character: Character;
  onRoll: (id: string) => void;
}

export default function InitiativeCard({ character, onRoll }: InitiativeCardProps) {
  const rolled = character.initiative !== null;

  return (
    <div
      className={`flex items-center gap-4 px-4 py-3 border rounded-lg transition-all ${
        rolled
          ? 'bg-void-700 border-elder-700'
          : 'bg-void-800 border-void-600'
      }`}
    >
      {/* Name */}
      <p className="font-cthulhu text-elder-200 flex-1 truncate">{character.name}</p>

      {/* DEX */}
      <div className="text-center shrink-0">
        <p className="text-xs text-elder-500 uppercase tracking-widest">DEX</p>
        <p className="font-mono text-elder-300 text-lg">{character.dexterity}</p>
      </div>

      {/* Initiative result */}
      <div className="text-center shrink-0 w-20">
        {rolled ? (
          <>
            <p className="text-xs text-elder-500 uppercase tracking-widest">Iniciativa</p>
            <p className="font-mono text-elder-200 text-lg font-bold">
              {formatInitiative(character.initiative)}
            </p>
            <p className="text-xs text-elder-500">(tirada {character.initiativeRoll})</p>
          </>
        ) : (
          <p className="text-xs text-elder-600 italic">Sin tirar</p>
        )}
      </div>

      {/* Roll button */}
      <button
        onClick={() => onRoll(character.id)}
        disabled={rolled}
        className={`shrink-0 px-3 py-1.5 rounded text-sm font-cthulhu tracking-wider transition-all ${
          rolled
            ? 'bg-void-700 text-elder-600 cursor-default border border-void-600'
            : 'btn-primary'
        }`}
      >
        {rolled ? '✓ Tirado' : 'Tirar d100'}
      </button>
    </div>
  );
}

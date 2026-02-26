'use client';

import { StoredCharacter, isFirearm } from '@/types/character';

interface RosterCardProps {
  character: StoredCharacter;
  onRemove: (id: string) => void;
  onEdit?: (character: StoredCharacter) => void;
}

export default function RosterCard({ character, onRemove, onEdit }: RosterCardProps) {
  const weapon = character.weapon;
  const firearm = weapon && isFirearm(weapon) ? weapon : null;
  const availableBullets = firearm?.availableBullets ?? 0;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 bg-void-700 border border-void-600 rounded-lg group cursor-pointer hover:border-elder-600 transition-colors"
      onClick={() => onEdit?.(character)}
    >
      {/* Name + stats */}
      <div className="flex-1 min-w-0">
        <p className="font-cthulhu text-elder-200 text-sm truncate">{character.name}</p>
        <p className="text-xs text-elder-500 font-mono mt-0.5">
          DEX {character.dexterity} &nbsp;·&nbsp; HP {character.hitPoints}/{character.maxHitPoints}
          &nbsp;·&nbsp; {weapon?.name || '—'}{firearm ? ` (${availableBullets}/${firearm.totalBullets})` : ''}
        </p>
      </div>

      {/* Remove button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove(character.id);
        }}
        className="text-elder-600 hover:text-blood-400 transition-colors opacity-0 group-hover:opacity-100"
        title="Eliminar de la formación"
      >
        ✕
      </button>
    </div>
  );
}

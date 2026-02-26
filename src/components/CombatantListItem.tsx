'use client';

import { useState, useRef, useEffect } from 'react';
import { TurnSlot, isFirearm } from '@/types/character';
import { RevolverIcon } from './icons/RevolverIcon';
import { ThunderIcon } from './icons/ThunderIcon';
import HPAdjustModal from './HPAdjustModal';

interface CombatantListItemProps {
  slot: TurnSlot;
  isActive: boolean;
  index: number;
  onUpdateHP: (id: string, delta: number) => void;
  onJumpToSlot: () => void;
}

export default function CombatantListItem({
  slot,
  isActive,
  index,
  onUpdateHP,
  onJumpToSlot,
}: CombatantListItemProps) {
  const { character, isOpportunityTurn, effectiveInitiative } = slot;
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'damage' | 'heal' | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const isDead = character.hitPoints === 0;
  const firearm = character.weapon && isFirearm(character.weapon) ? character.weapon : null;

  const hpPercent = character.maxHitPoints > 0
    ? (character.hitPoints / character.maxHitPoints) * 100
    : 0;

  const hpColor =
    isDead
      ? 'text-blood-500'
      : hpPercent > 100
      ? 'text-arcane-400' // Shield
      : hpPercent <= 30
      ? 'text-blood-400'
      : 'text-mold-400';

  const openDamageModal = () => {
    setMenuOpen(false);
    setModalMode('damage');
  };

  const openHealModal = () => {
    setMenuOpen(false);
    setModalMode('heal');
  };

  const handleHPChange = (delta: number) => {
    onUpdateHP(character.id, delta);
  };

  return (
    <div
      onDoubleClick={onJumpToSlot}
      className={`flex items-center gap-3 text-base py-3 px-4 rounded transition-colors relative cursor-pointer ${
        isActive
          ? 'bg-elder-900/30 border border-elder-800/50'
          : 'hover:bg-void-700/50'
      }`}
      title="Doble clic para saltar a este turno"
    >
      {/* Position number */}
      <span className="font-mono w-6 text-right text-elder-600 shrink-0 text-sm">
        {index + 1}.
      </span>

      {/* Opportunity indicator */}
      {isOpportunityTurn && (
        <span 
          className="text-arcane-400 text-base shrink-0" 
          title="Ventana de Oportunidad (+50)"
        >
          <ThunderIcon size="1.1em" />
        </span>
      )}

      {/* Name */}
      <span
        className={`flex-1 min-w-0 font-cthulhu truncate ${
          isActive ? 'text-elder-100' : 'text-elder-400'
        } ${isDead ? 'line-through opacity-50' : ''} ${isOpportunityTurn && !isActive ? 'text-arcane-400/70' : ''}`}
      >
        {character.name}
      </span>

      {/* Stats group - aligned right */}
      <div className="flex items-center gap-3 shrink-0 ml-auto">
        {/* Bullets (if firearm) */}
        {firearm && (
          <span className="font-mono text-sm text-elder-500 flex items-center gap-1" title="Balas">
            <RevolverIcon size="1.1em" /> {firearm.availableBullets}/{firearm.totalBullets}
          </span>
        )}

        {/* HP */}
        <span className={`font-mono text-sm ${hpColor}`}>
          {character.hitPoints}/{character.maxHitPoints}
        </span>

        {/* Effective Initiative */}
        <span className="font-mono text-sm text-elder-500">
          {effectiveInitiative.toFixed(2)}
        </span>
      </div>

      {/* Burger menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-1.5 rounded hover:bg-void-600 transition-colors text-elder-500 hover:text-elder-300"
          title="Acciones rápidas"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
            />
          </svg>
        </button>

        {/* Dropdown menu */}
        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 z-20 bg-void-800 border border-void-600 rounded-lg shadow-xl min-w-[140px] py-1">
            <button
              onClick={openDamageModal}
              className="w-full px-3 py-2 text-left text-sm text-blood-400 hover:bg-blood-900/50 transition-colors flex items-center gap-2"
            >
              <span>💔</span>
              <span>Daño</span>
            </button>

            <button
              onClick={openHealModal}
              className="w-full px-3 py-2 text-left text-sm text-mold-400 hover:bg-mold-900/50 transition-colors flex items-center gap-2"
            >
              <span>💚</span>
              <span>Curar</span>
            </button>
          </div>
        )}
      </div>

      {/* HP Adjust Modal */}
      {modalMode && (
        <HPAdjustModal
          isOpen={!!modalMode}
          onClose={() => setModalMode(null)}
          characterName={character.name}
          currentHP={character.hitPoints}
          maxHP={character.maxHitPoints}
          mode={modalMode}
          onConfirm={handleHPChange}
        />
      )}
    </div>
  );
}

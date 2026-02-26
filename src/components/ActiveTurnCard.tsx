'use client';

import { useState } from 'react';
import { Character, isFirearm, isMelee, ActiveSpell } from '@/types/character';
import { RevolverIcon } from './icons/RevolverIcon';
import { ThunderIcon } from './icons/ThunderIcon';
import { SwordIcon } from './icons/SwordIcon';
import { SkipIcon } from './icons/SkipIcon';
import CastSpellModal from './CastSpellModal';

interface ActiveTurnCardProps {
  character: Character;
  isOpportunityTurn: boolean;
  hasFiredThisRound: boolean;
  hasActedThisRound: boolean;
  onPass: (id: string) => void;
  onShoot: (id: string, bullets: number) => void;
  onReload: (id: string) => void;
  onReloadBullets: (count: number) => void;
  onReloadAndShoot: () => void;
  onSetBullets: (bullets: number) => void;
  onCastSpell: (id: string, spellName: string, duration: number | null) => void;
  onUpdateSpell: (characterId: string, spellId: string, name: string, remainingRounds: number | null) => void;
  onRemoveSpell: (characterId: string, spellId: string) => void;
  onResetTurnState: () => void;
  wasSlotJumped: boolean;
  onClearJumpFlag: () => void;
}

export default function ActiveTurnCard({
  character,
  isOpportunityTurn,
  hasFiredThisRound,
  hasActedThisRound,
  onPass,
  onShoot,
  onReload,
  onReloadBullets,
  onReloadAndShoot,
  onSetBullets,
  onCastSpell,
  onUpdateSpell,
  onRemoveSpell,
  onResetTurnState,
  wasSlotJumped,
  onClearJumpFlag,
}: ActiveTurnCardProps) {
  const [selectedShots, setSelectedShots] = useState(1);
  const [isSpellModalOpen, setIsSpellModalOpen] = useState(false);
  const [isEditingBullets, setIsEditingBullets] = useState(false);
  const [editBulletsValue, setEditBulletsValue] = useState('');
  const [editingSpellId, setEditingSpellId] = useState<string | null>(null);
  const [editSpellName, setEditSpellName] = useState('');
  const [editSpellDuration, setEditSpellDuration] = useState('');

  const weapon = character.weapon;
  const firearm = weapon && isFirearm(weapon) ? weapon : null;
  const melee = weapon && isMelee(weapon) ? weapon : null;
  const availableBullets = firearm?.availableBullets ?? 0;
  const isOutOfAmmo = firearm?.isEmpty ?? true;
  const hasAmmo = firearm?.hasAmmo ?? false;
  const shotsPerTurn = firearm?.shotsPerTurn ?? 1;
  // Max shots is limited by both weapon capability and available bullets
  const maxShots = Math.min(shotsPerTurn, availableBullets);

  const hpPercent = character.maxHitPoints > 0
    ? (character.hitPoints / character.maxHitPoints) * 100
    : 0;

  // Cap display at 100% for the bar width
  const hpBarWidth = Math.min(100, hpPercent);

  const hpColor =
    hpPercent > 100
      ? 'bg-arcane-400' // Shield (over max HP)
      : hpPercent > 60
      ? 'bg-mold-500'
      : hpPercent > 30
      ? 'bg-arcane-500'
      : 'bg-blood-500';

  const isDead = character.hitPoints === 0;

  // Separate active and expired spells
  const activeSpells = character.activeSpells?.filter((s) => !s.expired) ?? [];
  const expiredSpells = character.activeSpells?.filter((s) => s.expired) ?? [];

  const handleCastSpell = (spellName: string, duration: number | null) => {
    onCastSpell(character.id, spellName, duration);
  };

  const startEditingSpell = (spell: ActiveSpell) => {
    setEditingSpellId(spell.id);
    setEditSpellName(spell.name);
    setEditSpellDuration(spell.remainingRounds === null ? '' : String(spell.remainingRounds));
  };

  const saveSpellEdit = () => {
    if (editingSpellId) {
      const duration = editSpellDuration === '' ? null : parseInt(editSpellDuration, 10);
      onUpdateSpell(character.id, editingSpellId, editSpellName, isNaN(duration as number) ? null : duration);
      setEditingSpellId(null);
    }
  };

  const cancelSpellEdit = () => {
    setEditingSpellId(null);
  };

  const handleUndo = () => {
    onResetTurnState();
    onClearJumpFlag();
  };

  const formatSpellDuration = (spell: ActiveSpell): string => {
    if (spell.expired) return 'Terminado';
    if (spell.remainingRounds === null) return 'Permanente';
    return `${spell.remainingRounds} ronda${spell.remainingRounds !== 1 ? 's' : ''}`;
  };

  return (
    <div className={`panel space-y-4 ring-1 }`}>
      <div className="flex items-center justify-between">
        <p className="panel-title mb-0">Actúa Ahora</p>
        {wasSlotJumped && (
          <button
            onClick={handleUndo}
            className="rounded px-3 py-1 text-xs font-cthulhu tracking-wider border transition-colors text-arcane-400 border-arcane-700/50 bg-arcane-900/20 hover:bg-arcane-800/30 flex items-center gap-1"
          >
            ↩ Deshacer
          </button>
        )}
      </div>
      
      {/* Opportunity turn mini banner */}
      {isOpportunityTurn && (
        <div className="flex items-center gap-2 bg-arcane-900/30 border border-arcane-700/50 rounded px-3 py-1.5 text-sm">
          <ThunderIcon size="1.2em" className="text-arcane-400 shrink-0" />
          <span className="text-arcane-400">Dispara o pierde la ventaja de iniciativa</span>
        </div>
      )}

      {/* Character name */}
      <h2 className="font-cthulhu text-elder-100 text-xl">
        {character.name}
      </h2>

      {/* HP bar */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-elder-500 uppercase tracking-widest">
            {hpPercent > 100 ? 'Puntos de Vida + Escudo' : 'Puntos de Vida'}
          </span>
          <span className="font-mono text-sm text-elder-300">
            {character.hitPoints} / {character.maxHitPoints}
          </span>
        </div>
        <div className="h-2 bg-void-900 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${hpColor}`}
            style={{ width: `${hpBarWidth}%` }}
          />
        </div>
      </div>

      {/* Weapon info */}
      <div className="flex items-center gap-2 text-sm py-2 px-3 bg-void-700/50 rounded-lg">
        <span className="text-elder-500 text-lg">{melee ? <SwordIcon size="1.2em" /> : <RevolverIcon size="1.2em" />}</span>
        <span className="text-elder-300 font-body flex-1">{weapon?.name || 'Desarmado'}</span>
        {firearm && (
          <span className="font-mono text-sm">
            <span className={isOutOfAmmo ? 'text-blood-400' : 'text-elder-200'}>
              {availableBullets}
            </span>
            <span className="text-elder-500"> / {firearm.totalBullets}</span>
          </span>
        )}
      </div>

      {/* Active Spells */}
      {(activeSpells.length > 0 || expiredSpells.length > 0) && (
        <div className="space-y-2">
          <p className="text-xs text-elder-500 uppercase tracking-widest font-cthulhu">
            Hechizos Activos
          </p>
          <div className="space-y-1">
            {/* Active spells */}
            {activeSpells.map((spell) => (
              <div
                key={spell.id}
                className="flex items-center justify-between bg-arcane-900/30 border border-arcane-700/50 rounded px-3 py-1.5 text-sm cursor-pointer group"
                onDoubleClick={() => startEditingSpell(spell)}
                title="Doble clic para editar"
              >
                {editingSpellId === spell.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-arcane-400">✨</span>
                    <input
                      type="text"
                      value={editSpellName}
                      onChange={(e) => setEditSpellName(e.target.value)}
                      className="flex-1 bg-void-800 border border-arcane-500 rounded px-2 py-0.5 text-arcane-300 text-sm min-w-0"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveSpellEdit();
                        else if (e.key === 'Escape') cancelSpellEdit();
                      }}
                    />
                    <input
                      type="number"
                      value={editSpellDuration}
                      onChange={(e) => setEditSpellDuration(e.target.value)}
                      placeholder="∞"
                      className="w-12 bg-void-800 border border-arcane-500 rounded px-2 py-0.5 text-arcane-400 text-sm text-center"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveSpellEdit();
                        else if (e.key === 'Escape') cancelSpellEdit();
                      }}
                    />
                    <button
                      onClick={saveSpellEdit}
                      className="text-mold-400 hover:text-mold-300 transition-colors text-xs"
                      title="Guardar"
                    >
                      ✓
                    </button>
                    <button
                      onClick={cancelSpellEdit}
                      className="text-elder-500 hover:text-elder-400 transition-colors text-xs"
                      title="Cancelar"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-arcane-400">✨</span>
                      <span className="text-arcane-300">{spell.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-arcane-500 font-mono">
                        {formatSpellDuration(spell)}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSpell(character.id, spell.id);
                        }}
                        className="text-elder-600 hover:text-blood-400 transition-colors text-xs"
                        title="Eliminar hechizo"
                      >
                        ✕
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {/* Expired spells */}
            {expiredSpells.map((spell) => (
              <div
                key={spell.id}
                className="flex items-center justify-between bg-void-700/30 border border-elder-700/30 rounded px-3 py-1.5 text-sm opacity-70"
              >
                <div className="flex items-center gap-2">
                  <span className="text-elder-600">💨</span>
                  <span className="text-elder-500 line-through">{spell.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-elder-600 font-mono">Terminado</span>
                  <button
                    onClick={() => onRemoveSpell(character.id, spell.id)}
                    className="text-elder-600 hover:text-blood-400 transition-colors text-xs"
                    title="Eliminar"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bullet dots */}
      {firearm && hasAmmo && (
        <div
          className="flex flex-wrap gap-1.5 justify-center cursor-pointer group"
          onDoubleClick={() => {
            setEditBulletsValue(String(availableBullets));
            setIsEditingBullets(true);
          }}
          title="Doble clic para editar balas"
        >
          {isEditingBullets ? (
            <input
              type="number"
              min={0}
              max={firearm.totalBullets}
              value={editBulletsValue}
              onChange={(e) => setEditBulletsValue(e.target.value)}
              onBlur={() => {
                const val = parseInt(editBulletsValue, 10);
                if (!isNaN(val)) {
                  onSetBullets(Math.max(0, Math.min(firearm.totalBullets, val)));
                }
                setIsEditingBullets(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = parseInt(editBulletsValue, 10);
                  if (!isNaN(val)) {
                    onSetBullets(Math.max(0, Math.min(firearm.totalBullets, val)));
                  }
                  setIsEditingBullets(false);
                } else if (e.key === 'Escape') {
                  setIsEditingBullets(false);
                }
              }}
              autoFocus
              className="w-16 bg-void-800 border border-elder-500 rounded px-2 py-1 text-center text-elder-200 text-sm"
            />
          ) : (
            Array.from({ length: firearm.totalBullets }).map((_, i) => (
              <span
                key={i}
                className={`w-3 h-3 rounded-full border transition-all ${
                  i < availableBullets
                    ? 'bg-elder-400 border-elder-500'
                    : 'bg-void-900 border-elder-600'
                }`}
              />
            ))
          )}
        </div>
      )}

      {/* Dead state */}
      {isDead && (
        <div className="text-center py-4">
          <span className="text-blood-400 font-cthulhu text-lg">☠️ MUERTO</span>
          <p className="text-xs text-elder-500 mt-1">Este combatiente no puede actuar</p>
          <button
            onClick={() => onPass(character.id)}
            className="btn-secondary w-full mt-4 flex items-center justify-center gap-1"
          >
            <SkipIcon size="1em" /> Siguiente Turno
          </button>
        </div>
      )}

      {/* Actions (only if alive) */}
      {!isDead && (
        <div className="space-y-3 pt-2 border-t border-void-600">
          <p className="text-xs text-elder-500 uppercase tracking-widest font-cthulhu">
            Acciones
          </p>

          {/* Already acted this round banner */}
          {hasActedThisRound && !isOpportunityTurn && (
            <div className="bg-void-700/50 border border-elder-700/50 rounded-lg px-3 py-2 text-sm text-center">
              <p className="text-elder-400 font-cthulhu">Ya has actuado este asalto</p>
              <p className="text-elder-500 text-xs">Solo puedes actuar una vez por turno</p>
            </div>
          )}

          {/* Shoot action (only for firearms with ammo) */}
          {firearm && !isOutOfAmmo && !hasFiredThisRound && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-elder-500 uppercase tracking-widest">Disparos:</span>
                <div className="flex gap-1">
                  {Array.from({ length: maxShots }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSelectedShots(n)}
                      className={`w-8 h-8 rounded border font-mono text-sm transition-colors ${
                        selectedShots === n
                          ? 'bg-elder-700 border-elder-500 text-elder-100'
                          : 'bg-elder-900/30 border-elder-700 text-elder-400 hover:border-elder-500'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {selectedShots > 1 && (
                  <span className="text-xs text-arcane-500 italic">penalización</span>
                )}
              </div>
              <button
                onClick={() => onShoot(character.id, selectedShots)}
                className="w-full rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors text-elder-300 border-elder-700 bg-elder-900/30 hover:bg-elder-800/50 flex items-center justify-center gap-1"
              >
                <RevolverIcon size="1em" /> Disparar {selectedShots > 1 ? `(${selectedShots}x)` : ''}
              </button>
            </div>
          )}

          {/* Reload options when out of ammo (not available in opportunity turn) */}
          {firearm && isOutOfAmmo && hasAmmo && !isOpportunityTurn && (
            <div className="space-y-2">
              <p className="text-xs text-elder-500 uppercase tracking-widest font-cthulhu">
                Sin munición
              </p>
              <button
                onClick={() => onReloadBullets(2)}
                className="w-full rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors text-elder-300 border-elder-700 bg-elder-900/30 hover:bg-elder-800/50 flex items-center justify-center gap-1"
              >
                ↺ Recargar 2 balas
              </button>
              <button
                onClick={onReloadAndShoot}
                className="w-full rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors text-arcane-300 border-arcane-700 bg-arcane-900/30 hover:bg-arcane-800/50 flex items-center justify-center gap-1"
              >
                <RevolverIcon size="1em" /> Recargar 1 y disparar <span className="text-xs text-arcane-500 italic ml-1">(penalización)</span>
              </button>
            </div>
          )}

          {/* Melee attack placeholder */}
          {melee && (
            <button
              onClick={() => onPass(character.id)}
              className="w-full rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors text-elder-300 border-elder-700 bg-elder-900/30 hover:bg-elder-800/50"
            >
                            <SwordIcon size="1em" className="inline" /> Atacar cuerpo a cuerpo
            </button>
          )}

          {/* Cast Spell action (not available during opportunity turn or if already fired) */}
          {!isOpportunityTurn && !hasFiredThisRound && (
            <button
              onClick={() => setIsSpellModalOpen(true)}
              className="w-full rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors text-arcane-300 border-arcane-700 bg-arcane-900/30 hover:bg-arcane-800/50 flex items-center justify-center gap-1"
            >
              ✨ Lanzar Hechizo
            </button>
          )}

          {/* Pass action */}
          <button
            onClick={() => onPass(character.id)}
            className="w-full btn-secondary flex items-center justify-center gap-1"
          >
            <SkipIcon size="1em" /> Pasar Turno
          </button>
        </div>
      )}

      {/* Cast Spell Modal */}
      <CastSpellModal
        isOpen={isSpellModalOpen}
        onClose={() => setIsSpellModalOpen(false)}
        onCast={handleCastSpell}
      />
    </div>
  );
}

'use client';

import { useState } from 'react';
import { Character, isFirearm, isMelee } from '@/types/character';
import { formatInitiative } from '@/utils/dice';
import { RevolverIcon } from './icons/RevolverIcon';
import { ThunderIcon } from './icons/ThunderIcon';
import { SwordIcon } from './icons/SwordIcon';

interface CombatantCardProps {
  character: Character;
  isActive: boolean;
  onPass: (id: string) => void;
  onShoot: (id: string, bullets: number) => void;
  onReload: (id: string) => void;
  onUpdateHP: (id: string, delta: number) => void;
}

export default function CombatantCard({
  character,
  isActive,
  onPass,
  onShoot,
  onReload,
  onUpdateHP,
}: CombatantCardProps) {
  const [bulletInput, setBulletInput] = useState(1);
  const [hpDelta, setHpDelta] = useState(1);

  // Firearm-specific computed values
  const weapon = character.weapon;
  const firearm = weapon && isFirearm(weapon) ? weapon : null;
  const availableBullets = firearm?.availableBullets ?? 0;
  const isOutOfAmmo = firearm?.isEmpty ?? true;
  const hasAmmo = firearm?.hasAmmo ?? false;
  
  const hpPercent = character.maxHitPoints > 0
    ? (character.hitPoints / character.maxHitPoints) * 100
    : 0;

  const hpColor =
    hpPercent > 60
      ? 'bg-mold-500'
      : hpPercent > 30
      ? 'bg-arcane-500'
      : 'bg-blood-500';

  const isDead = character.hitPoints === 0;

  return (
    <div
      className={`rounded-xl border transition-all duration-300 overflow-hidden ${
        isDead
          ? 'border-void-600 opacity-60'
          : isActive
          ? 'border-elder-400 shadow-elder bg-void-700'
          : 'border-void-600 bg-void-800'
      }`}
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <div
        className={`px-4 py-2 flex items-center gap-3 ${
          isActive ? 'bg-void-600' : 'bg-void-700'
        }`}
      >
        {/* Active indicator */}
        {isActive && (
          <span className="text-elder-300 animate-pulse-slow text-lg" title="Turno activo">
            ▶
          </span>
        )}

        {/* Name */}
        <h3
          className={`font-cthulhu flex-1 truncate ${
            isActive ? 'text-elder-100 text-base' : 'text-elder-300 text-sm'
          } ${isDead ? 'line-through text-elder-600' : ''}`}
        >
          {character.name}
        </h3>

        {/* Initiative */}
        <span className="font-mono text-xs text-elder-500 flex items-center gap-1">
          <ThunderIcon size="1em" /> {formatInitiative(character.initiative)}
        </span>

        {isDead && (
          <span className="text-blood-400 text-xs font-cthulhu">MUERTO</span>
        )}
      </div>

      {/* ── Body ───────────────────────────────────────────────── */}
      <div className="px-4 py-3 space-y-3">
        {/* HP bar */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-elder-500 uppercase tracking-widest">Puntos de Vida</span>
            <span className="font-mono text-sm text-elder-300">
              {character.hitPoints} / {character.maxHitPoints}
            </span>
          </div>
          <div className="h-2 bg-void-900 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${hpColor}`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        {/* Weapon + ammo */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-elder-500">{weapon && isMelee(weapon) ? <SwordIcon size="1.1em" /> : <RevolverIcon size="1.1em" />}</span>
          <span className="text-elder-400 font-body">{weapon?.name || 'Desarmado'}</span>
          {firearm && (
            <span className="ml-auto font-mono text-xs">
              <span className={isOutOfAmmo ? 'text-blood-400' : 'text-elder-300'}>
                {availableBullets}
              </span>
              <span className="text-elder-600"> / {firearm.totalBullets}</span>
            </span>
          )}
        </div>

        {/* Bullet dots */}
        {firearm && hasAmmo && (
          <div className="flex flex-wrap gap-1">
            {Array.from({ length: firearm.totalBullets }).map((_, i) => (
              <span
                key={i}
                className={`w-2.5 h-2.5 rounded-full border ${
                  i < availableBullets
                    ? 'bg-elder-400 border-elder-500'
                    : 'bg-void-900 border-void-600'
                }`}
              />
            ))}
          </div>
        )}

        {/* ── HP adjustment ─── */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-elder-500 uppercase tracking-widest shrink-0">PV</span>
          <input
            type="number"
            min={1}
            value={hpDelta}
            onChange={(e) => setHpDelta(Math.max(1, Number(e.target.value)))}
            className="form-input-sm w-16"
          />
          <button
            onClick={() => onUpdateHP(character.id, hpDelta)}
            className="btn-xs text-mold-400 border-mold-700 hover:bg-mold-900"
            title="Curar"
          >
            + Curar
          </button>
          <button
            onClick={() => onUpdateHP(character.id, -hpDelta)}
            className="btn-xs text-blood-400 border-blood-700 hover:bg-blood-900"
            title="Dañar"
          >
            − Dañar
          </button>
        </div>

        {/* ── Actions (only on active turn) ─── */}
        {isActive && !isDead && (
          <div className="pt-2 border-t border-void-600 space-y-2">
            <p className="text-xs text-elder-500 uppercase tracking-widest font-cthulhu">
              Acciones
            </p>
            <div className="flex flex-wrap gap-2">
              {/* Pass */}
              <button
                onClick={() => onPass(character.id)}
                className="btn-secondary flex-1 min-w-[80px]"
              >
                Pasar
              </button>

              {/* Shoot */}
              <div className="flex flex-1 min-w-[150px] gap-1">
                <input
                  type="number"
                  min={1}
                  max={Math.max(availableBullets, 1)}
                  value={bulletInput}
                  onChange={(e) => setBulletInput(Math.max(1, Number(e.target.value)))}
                  disabled={isOutOfAmmo}
                  className="form-input-sm w-16"
                  title="Número de balas a disparar"
                />
                <button
                  onClick={() => onShoot(character.id, bulletInput)}
                  disabled={isOutOfAmmo}
                  className={`flex-1 rounded px-3 py-1.5 text-sm font-cthulhu tracking-wider border transition-colors ${
                    isOutOfAmmo
                      ? 'text-elder-700 border-void-600 cursor-not-allowed'
                      : 'text-blood-300 border-blood-700 bg-blood-900 hover:bg-blood-700 hover:text-blood-100'
                  }`}
                >
                  <RevolverIcon size="1em" className="inline mr-1" /> Disparar
                </button>
              </div>
            </div>

            {/* Reload (always visible when active) */}
            {isOutOfAmmo && hasAmmo && (
              <button
                onClick={() => onReload(character.id)}
                className="w-full btn-secondary text-elder-300"
              >
                ↺ Recargar
              </button>
            )}
          </div>
        )}

        {/* Reload out of turn */}
        {!isActive && isOutOfAmmo && hasAmmo && (
          <button
            onClick={() => onReload(character.id)}
            className="w-full btn-xs text-elder-500 border-void-600 hover:bg-void-700"
          >
            ↺ Recargar (fuera de turno)
          </button>
        )}
      </div>
    </div>
  );
}

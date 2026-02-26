'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCombatContext } from '@/context/CombatContext';
import ActiveTurnCard from '@/components/ActiveTurnCard';
import CombatantListItem from '@/components/CombatantListItem';

export default function CombatPage() {
  const router = useRouter();
  const {
    phase,
    turnSlots,
    currentTurnIndex,
    currentSlot,
    round,
    resetCombat,
    pass,
    shoot,
    reload,
    reloadBullets,
    reloadAndShoot,
    setBullets,
    updateHP,
    hasFiredThisRound,
    hasActedThisRound,
    castSpell,
    updateSpell,
    removeSpell,
    jumpToSlot,
    resetTurnState,
    wasSlotJumped,
    clearJumpFlag,
  } = useCombatContext();

  // If accessed directly without setup, redirect to setup
  useEffect(() => {
    if (phase === 'setup') {
      router.replace('/');
    }
  }, [phase, router]);

  const handleEndCombat = () => {
    resetCombat();
    router.push('/');
  };

  if (phase === 'setup') return null; // redirecting

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="border-b border-void-700/60 bg-void-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
          {/* Back link */}
          <button
            onClick={handleEndCombat}
            className="text-elder-500 hover:text-elder-300 transition-colors text-sm font-cthulhu tracking-wider"
            title="Terminar combate y volver a configuración"
          >
            ← Configuración
          </button>

          <div className="h-5 w-px bg-void-600" />

          <div>
            <h1 className="font-cthulhu text-elder-300 text-lg tracking-[0.2em] animate-flicker">
              ARCANE ROUND
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-4">
            {/* Round counter */}
            <div className="text-right border-l border-void-600 pl-4">
              <p className="text-xs text-elder-500 uppercase tracking-widest">Asalto</p>
              <p className="font-cthulhu text-elder-200 text-2xl leading-none">{round}</p>
            </div>

            <button
              onClick={handleEndCombat}
              className="btn-danger text-xs shrink-0"
            >
              ✕ Terminar Combate
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Initiative Sidebar ── Fixed left */}
        <aside className="w-[600px] shrink-0 border-r border-void-700 bg-void-900/50 p-4 overflow-y-auto">
          <p className="panel-title">
            Orden de Iniciativa — Asalto {round}
          </p>
          <div className="space-y-1 mt-3">
            {turnSlots.map((slot, i) => (
              <CombatantListItem
                key={slot.slotId}
                slot={slot}
                isActive={i === currentTurnIndex}
                index={i}
                onUpdateHP={updateHP}
                onJumpToSlot={() => jumpToSlot(i)}
              />
            ))}
          </div>
        </aside>

        {/* Main Content ── Active Turn */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-3xl mx-auto">
            {currentSlot && (
              <ActiveTurnCard
                character={currentSlot.character}
                isOpportunityTurn={currentSlot.isOpportunityTurn}
                hasFiredThisRound={hasFiredThisRound(currentSlot.character.id)}
                hasActedThisRound={hasActedThisRound(currentSlot.character.id)}
                onPass={pass}
                onShoot={shoot}
                onReload={reload}
                onReloadBullets={(count) => reloadBullets(currentSlot.character.id, count)}
                onReloadAndShoot={() => reloadAndShoot(currentSlot.character.id)}
                onSetBullets={(bullets) => setBullets(currentSlot.character.id, bullets)}
                onCastSpell={castSpell}
                onUpdateSpell={updateSpell}
                onRemoveSpell={removeSpell}
                onResetTurnState={() => resetTurnState(currentSlot.character.id)}
                wasSlotJumped={wasSlotJumped}
                onClearJumpFlag={clearJumpFlag}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

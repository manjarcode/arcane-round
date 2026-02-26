import { useCallback } from 'react';
import { useRoster } from './useRoster';
import { useCombatEngine } from './useCombatEngine';

/**
 * Orchestrator hook that composes useRoster and useCombatEngine.
 * Maintains the same public API for backwards compatibility.
 */
export function useCombat() {
  // ─── Compose sub-hooks ────────────────────────────────────────────────────────
  const rosterAPI = useRoster();
  const engineAPI = useCombatEngine();

  // ─── Wrap startCombat to inject roster ────────────────────────────────────────
  const startCombat = useCallback(() => {
    engineAPI.startCombat(rosterAPI.roster);
  }, [engineAPI, rosterAPI.roster]);

  return {
    // Roster
    roster: rosterAPI.roster,
    loadFromJSON: rosterAPI.loadFromJSON,
    addCharacter: rosterAPI.addCharacter,
    updateCharacter: rosterAPI.updateCharacter,
    removeCharacter: rosterAPI.removeCharacter,
    clearRoster: rosterAPI.clearRoster,

    // Combat state
    combatants: engineAPI.combatants,
    turnSlots: engineAPI.turnSlots,
    currentTurnIndex: engineAPI.currentTurnIndex,
    currentSlot: engineAPI.currentSlot,
    round: engineAPI.round,
    phase: engineAPI.phase,

    // Phase transitions
    startCombat,
    resetCombat: engineAPI.resetCombat,

    // Actions
    pass: engineAPI.pass,
    shoot: engineAPI.shoot,
    reload: engineAPI.reload,
    reloadBullets: engineAPI.reloadBullets,
    reloadAndShoot: engineAPI.reloadAndShoot,
    setBullets: engineAPI.setBullets,
    updateHP: engineAPI.updateHP,
    hasFiredThisRound: engineAPI.hasFiredThisRound,
    hasActedThisRound: engineAPI.hasActedThisRound,
    castSpell: engineAPI.castSpell,
    updateSpell: engineAPI.updateSpell,
    removeSpell: engineAPI.removeSpell,
    jumpToSlot: engineAPI.jumpToSlot,
    resetTurnState: engineAPI.resetTurnState,
    wasSlotJumped: engineAPI.wasSlotJumped,
    clearJumpFlag: engineAPI.clearJumpFlag,
  };
}

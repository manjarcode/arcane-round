import { useState, useCallback, useMemo } from 'react';
import {
  Character,
  StoredCharacter,
  Phase,
  TurnSlot,
  isFirearm,
  generateTurnSlots,
  ActiveSpell,
  Firearm,
} from '@/types/character';
import { rollD100, calculateInitiative } from '@/utils/dice';

export interface CombatEngineAPI {
  /** Lista de combatientes activos */
  combatants: Character[];
  /** Lista de slots de turno (incluye turnos de oportunidad) */
  turnSlots: TurnSlot[];
  /** Índice del slot actual */
  currentTurnIndex: number;
  /** Slot actual */
  currentSlot: TurnSlot | null;
  /** Ronda actual de combate */
  round: number;
  /** Fase actual del combate */
  phase: Phase;

  // Phase transitions
  /** Calcula iniciativas, ordena e inicia el combate directamente */
  startCombat: (roster: StoredCharacter[]) => void;
  /** Resetea todo al estado inicial (setup) */
  resetCombat: () => void;

  // Combat actions
  /** Pasa el turno del combatiente */
  pass: (id: string) => void;
  /** Dispara un número de balas */
  shoot: (id: string, bulletCount: number) => void;
  /** Recarga el arma del combatiente */
  reload: (id: string) => void;
  /** Recarga un número específico de balas */
  reloadBullets: (id: string, count: number) => void;
  /** Recarga una bala y dispara (acción combinada con penalización) */
  reloadAndShoot: (id: string) => void;
  /** Establece directamente las balas disponibles de un arma */
  setBullets: (id: string, bullets: number) => void;
  /** Actualiza los PV del combatiente (delta positivo = curar, negativo = daño) */
  updateHP: (id: string, delta: number) => void;
  /** Indica si un personaje ya ha disparado esta ronda */
  hasFiredThisRound: (id: string) => boolean;
  /** Indica si un personaje ya ha realizado su acción de asalto (disparo o hechizo) */
  hasActedThisRound: (id: string) => boolean;
  /** Lanza un hechizo sobre un personaje */
  castSpell: (id: string, spellName: string, duration: number | null) => void;
  /** Actualiza un hechizo existente (nombre y/o duración) */
  updateSpell: (characterId: string, spellId: string, name: string, remainingRounds: number | null) => void;
  /** Elimina un hechizo de un personaje */
  removeSpell: (characterId: string, spellId: string) => void;
  /** Salta a un slot específico */
  jumpToSlot: (slotIndex: number) => void;
  /** Resetea el estado de turno de un personaje (quita flags de actuado/disparado) */
  resetTurnState: (id: string) => void;
  /** Indica si el slot actual fue resultado de un salto manual (doble clic) */
  wasSlotJumped: boolean;
  /** Limpia el flag de salto manual */
  clearJumpFlag: () => void;
}

export function useCombatEngine(): CombatEngineAPI {
  // ─── Combat state ─────────────────────────────────────────────────────────────
  const [combatants, setCombatants] = useState<Character[]>([]);
  const [turnSlots, setTurnSlots] = useState<TurnSlot[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('setup');
  const [firedThisRound, setFiredThisRound] = useState<Set<string>>(new Set());
  const [actedThisRound, setActedThisRound] = useState<Set<string>>(new Set());
  const [wasSlotJumped, setWasSlotJumped] = useState(false);

  // Current slot derived from state
  const currentSlot = phase === 'combat' && turnSlots.length > 0 
    ? turnSlots[currentTurnIndex] ?? null 
    : null;

  /** Check if a character has already fired this round */
  const hasFiredThisRound = useCallback(
    (id: string) => firedThisRound.has(id),
    [firedThisRound]
  );

  /** Check if a character has already used their full-round action */
  const hasActedThisRound = useCallback(
    (id: string) => actedThisRound.has(id),
    [actedThisRound]
  );

  // ─── Turn management ──────────────────────────────────────────────────────────

  /** Decrement spell durations for all combatants at end of round */
  const decrementSpellDurations = useCallback((endingRound: number) => {
    setCombatants((prev) =>
      prev.map((c) => ({
        ...c,
        activeSpells: c.activeSpells.map((spell) => {
          // Permanent spells (null duration) don't decrement
          if (spell.remainingRounds === null) return spell;
          // Already expired, keep as is
          if (spell.expired) return spell;
          // Don't decrement if the spell was cast this round
          if (spell.castInRound === endingRound) return spell;
          // Decrement and mark as expired if it reaches 0
          const newRemaining = Math.max(0, spell.remainingRounds - 1);
          return {
            ...spell,
            remainingRounds: newRemaining,
            expired: newRemaining === 0,
          };
        }),
      }))
    );
    // Also update turn slots
    setTurnSlots((prev) =>
      prev.map((slot) => ({
        ...slot,
        character: {
          ...slot.character,
          activeSpells: slot.character.activeSpells.map((spell) => {
            if (spell.remainingRounds === null) return spell;
            if (spell.expired) return spell;
            if (spell.castInRound === endingRound) return spell;
            const newRemaining = Math.max(0, spell.remainingRounds - 1);
            return {
              ...spell,
              remainingRounds: newRemaining,
              expired: newRemaining === 0,
            };
          }),
        },
      }))
    );
  }, []);

  /** Advance to the next slot, wrapping to next round if needed */
  const nextTurn = useCallback(() => {
    const next = currentTurnIndex + 1;
    if (next >= turnSlots.length) {
      // Decrement spell durations at end of round (before incrementing)
      decrementSpellDurations(round);
      setCurrentTurnIndex(0);
      setRound((r) => r + 1);
      // Reset tracking for new round
      setFiredThisRound(new Set());
      setActedThisRound(new Set());
    } else {
      setCurrentTurnIndex(next);
    }
  }, [currentTurnIndex, turnSlots.length, decrementSpellDurations, round]);

  // ─── Start Combat ─────────────────────────────────────────────────────────────

  /** Calculate initiative for all, sort, and start combat directly */
  const startCombat = useCallback(
    (roster: StoredCharacter[]) => {
      if (roster.length === 0) return;

      // Build combatants with calculated initiative
      const withInitiative: Character[] = roster.map((c) => {
        const roll = rollD100();
        const initiative = calculateInitiative(c.dexterity, roll);
        return { ...c, initiative, initiativeRoll: roll, activeSpells: [] };
      });

      // Sort by initiative (highest first)
      const sorted = [...withInitiative].sort((a, b) => (b.initiative ?? 0) - (a.initiative ?? 0));
      setCombatants(sorted);

      // Generate turn slots (includes opportunity turns for firearm users)
      const slots = generateTurnSlots(sorted);
      setTurnSlots(slots);

      setCurrentTurnIndex(0);
      setRound(1);
      setFiredThisRound(new Set());
      setActedThisRound(new Set());
      setPhase('combat');
    },
    []
  );

  // ─── Combat Actions ───────────────────────────────────────────────────────────

  /** Helper to update a character and sync with turn slots */
  const updateCharacter = useCallback(
    (id: string, updater: (c: Character) => Character) => {
      setCombatants((prev) => prev.map((c) => (c.id === id ? updater(c) : c)));
      setTurnSlots((prev) =>
        prev.map((slot) =>
          slot.character.id === id
            ? { ...slot, character: updater(slot.character) }
            : slot
        )
      );
    },
    []
  );

  /** Pass (do nothing) on the current turn */
  const pass = useCallback(
    (id: string) => {
      const character = combatants.find((c) => c.id === id);
      if (!character) return;
      nextTurn();
    },
    [combatants, nextTurn]
  );

  /** Shoot a number of bullets; blocks if already fired this round or no ammo */
  const shoot = useCallback(
    (id: string, bulletCount: number) => {
      // Block if already fired this round
      if (firedThisRound.has(id)) return;

      updateCharacter(id, (c) => {
        if (!c.weapon || !isFirearm(c.weapon)) return c;
        const fired = Math.min(bulletCount, c.weapon.availableBullets);
        const newWeapon = c.weapon.shoot(fired);
        return { ...c, weapon: newWeapon };
      });

      // Mark as fired and acted this round
      setFiredThisRound((prev) => new Set(prev).add(id));
      setActedThisRound((prev) => new Set(prev).add(id));
      nextTurn();
    },
    [updateCharacter, nextTurn, firedThisRound]
  );

  /** Reload a character (reset spent bullets) */
  const reload = useCallback(
    (id: string) => {
      updateCharacter(id, (c) => {
        if (!c.weapon || !isFirearm(c.weapon)) return c;
        return { ...c, weapon: c.weapon.reload() };
      });
    },
    [updateCharacter]
  );

  /** Reload a specific number of bullets (full-round action) */
  const reloadBullets = useCallback(
    (id: string, count: number) => {
      updateCharacter(id, (c) => {
        if (!c.weapon || !isFirearm(c.weapon)) return c;
        const current = c.weapon.availableBullets;
        const total = c.weapon.totalBullets;
        const newBullets = Math.min(total, current + count);
        const newSpent = total - newBullets;
        return {
          ...c,
          weapon: new Firearm({
            name: c.weapon.name,
            totalBullets: total,
            spentBullets: newSpent,
            shotsPerTurn: c.weapon.shotsPerTurn,
          }),
        };
      });
      // Mark as acted and end turn
      setActedThisRound((prev) => new Set(prev).add(id));
      nextTurn();
    },
    [updateCharacter, nextTurn]
  );

  /** Reload one bullet and shoot (combined action with penalty) */
  const reloadAndShoot = useCallback(
    (id: string) => {
      updateCharacter(id, (c) => {
        if (!c.weapon || !isFirearm(c.weapon)) return c;
        // Reload 1 bullet, then spend 1 (net effect: spentBullets stays same or decreases by 0)
        // Actually: reload 1, shoot 1 = net 0 change in available bullets
        // Current: 0 available, after reload 1: 1 available, after shoot: 0 available
        // So spentBullets remains at totalBullets
        const total = c.weapon.totalBullets;
        return {
          ...c,
          weapon: new Firearm({
            name: c.weapon.name,
            totalBullets: total,
            spentBullets: total, // 0 bullets available after reload+shoot
            shotsPerTurn: c.weapon.shotsPerTurn,
          }),
        };
      });
      // Mark as fired and acted
      setFiredThisRound((prev) => new Set(prev).add(id));
      setActedThisRound((prev) => new Set(prev).add(id));
      nextTurn();
    },
    [updateCharacter, nextTurn]
  );

  /** Set bullets directly (for undo/corrections) */
  const setBullets = useCallback(
    (id: string, bullets: number) => {
      updateCharacter(id, (c) => {
        if (!c.weapon || !isFirearm(c.weapon)) return c;
        const total = c.weapon.totalBullets;
        const newSpent = Math.max(0, Math.min(total, total - bullets));
        return {
          ...c,
          weapon: new Firearm({
            name: c.weapon.name,
            totalBullets: total,
            spentBullets: newSpent,
            shotsPerTurn: c.weapon.shotsPerTurn,
          }),
        };
      });
    },
    [updateCharacter]
  );

  /** Apply damage (subtract HP) or heal (add HP) to a character - allows HP above max for shields */
  const updateHP = useCallback(
    (id: string, delta: number) => {
      updateCharacter(id, (c) => {
        const newHP = Math.max(0, c.hitPoints + delta);
        return { ...c, hitPoints: newHP };
      });
    },
    [updateCharacter]
  );

  /** Cast a spell on a character */
  const castSpell = useCallback(
    (id: string, spellName: string, duration: number | null) => {
      const newSpell: ActiveSpell = {
        id: `spell-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: spellName,
        remainingRounds: duration,
        originalDuration: duration,
        // Duration 0 = instant effect, immediately expired
        expired: duration === 0,
        castInRound: round,
      };
      updateCharacter(id, (c) => ({
        ...c,
        activeSpells: [...c.activeSpells, newSpell],
      }));
      // Mark as acted this round
      setActedThisRound((prev) => new Set(prev).add(id));
    },
    [updateCharacter, round]
  );

  /** Update an existing spell (name and/or duration) */
  const updateSpell = useCallback(
    (characterId: string, spellId: string, name: string, remainingRounds: number | null) => {
      updateCharacter(characterId, (c) => ({
        ...c,
        activeSpells: c.activeSpells.map((s) =>
          s.id === spellId
            ? {
                ...s,
                name,
                remainingRounds,
                expired: remainingRounds === 0,
              }
            : s
        ),
      }));
    },
    [updateCharacter]
  );

  /** Remove a spell from a character */
  const removeSpell = useCallback(
    (characterId: string, spellId: string) => {
      updateCharacter(characterId, (c) => ({
        ...c,
        activeSpells: c.activeSpells.filter((s) => s.id !== spellId),
      }));
    },
    [updateCharacter]
  );

  /** Jump to a specific slot index */
  const jumpToSlot = useCallback(
    (slotIndex: number) => {
      if (slotIndex >= 0 && slotIndex < turnSlots.length) {
        setCurrentTurnIndex(slotIndex);
        setWasSlotJumped(true);
      }
    },
    [turnSlots.length]
  );

  /** Clear the jump flag */
  const clearJumpFlag = useCallback(() => {
    setWasSlotJumped(false);
  }, []);

  /** Reset the turn state for a character (clear acted/fired flags) */
  const resetTurnState = useCallback(
    (id: string) => {
      setFiredThisRound((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setActedThisRound((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
    []
  );

  /** Reset everything back to setup phase */
  const resetCombat = useCallback(() => {
    setCombatants([]);
    setTurnSlots([]);
    setCurrentTurnIndex(0);
    setRound(1);
    setPhase('setup');
    setFiredThisRound(new Set());
    setActedThisRound(new Set());
    setWasSlotJumped(false);
  }, []);

  return {
    combatants,
    turnSlots,
    currentTurnIndex,
    currentSlot,
    round,
    phase,

    startCombat,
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
  };
}

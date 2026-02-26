import { useState, useCallback, useMemo } from 'react';
import {
  NewCharacter,
  StoredCharacter,
  StoredCharacterJSON,
  createWeaponFromData,
} from '@/types/character';
import { generateId } from '@/utils/dice';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'arcane-round-characters';

export interface RosterAPI {
  /** Todos los personajes para el combate */
  roster: StoredCharacter[];
  /** Carga personajes desde datos JSON parseados */
  loadFromJSON: (data: NewCharacter[]) => void;
  /** Añade un personaje manualmente */
  addCharacter: (data: NewCharacter) => void;
  /** Actualiza un personaje existente */
  updateCharacter: (id: string, data: NewCharacter) => void;
  /** Elimina un personaje */
  removeCharacter: (id: string) => void;
  /** Limpia todos los personajes */
  clearRoster: () => void;
}

export function useRoster(): RosterAPI {
  // Store raw JSON data, hydrate on access
  const [storedRaw, setStoredRaw] = useLocalStorage<StoredCharacterJSON[]>(
    STORAGE_KEY,
    []
  );

  // Hydrate from raw JSON data (converts WeaponData to Weapon instances)
  const roster = useMemo<StoredCharacter[]>(
    () =>
      storedRaw.map((c) => ({
        ...c,
        weapon: createWeaponFromData(c.weapon),
      })),
    [storedRaw]
  );

  // Wrapper to set characters (converts to JSON-safe format)
  const setStored = useCallback(
    (updater: StoredCharacter[] | ((prev: StoredCharacter[]) => StoredCharacter[])) => {
      setStoredRaw((prevRaw) => {
        const prevHydrated = prevRaw.map((c) => ({
          ...c,
          weapon: createWeaponFromData(c.weapon),
        }));
        const next = typeof updater === 'function' ? updater(prevHydrated) : updater;
        // Convert back to JSON-safe format
        return next.map((c) => ({
          ...c,
          weapon: c.weapon?.toData() ?? null,
        }));
      });
    },
    [setStoredRaw]
  );

  /** Load characters from a parsed JSON file */
  const loadFromJSON = useCallback((data: NewCharacter[]) => {
    const stored: StoredCharacter[] = data.map((c) => ({
      ...c,
      id: generateId(),
    }));
    setStored((prev) => [...prev, ...stored]);
  }, [setStored]);

  /** Add a new character */
  const addCharacter = useCallback(
    (data: NewCharacter) => {
      const character: StoredCharacter = {
        ...data,
        id: generateId(),
      };
      setStored((prev) => [...prev, character]);
    },
    [setStored]
  );

  /** Update an existing character */
  const updateCharacter = useCallback(
    (id: string, data: NewCharacter) => {
      setStored((prev) =>
        prev.map((c) => (c.id === id ? { ...data, id } : c))
      );
    },
    [setStored]
  );

  /** Remove a character */
  const removeCharacter = useCallback(
    (id: string) => {
      setStored((prev) => prev.filter((c) => c.id !== id));
    },
    [setStored]
  );

  /** Clear all characters */
  const clearRoster = useCallback(() => {
    setStored([]);
  }, [setStored]);

  return {
    roster,
    loadFromJSON,
    addCharacter,
    updateCharacter,
    removeCharacter,
    clearRoster,
  };
}

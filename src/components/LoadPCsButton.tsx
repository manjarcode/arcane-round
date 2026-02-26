'use client';

import { useRef, useState } from 'react';
import { NewCharacter, Firearm, Melee } from '@/types/character';
import { OpenIcon } from './icons/OpenIcon';

interface LoadPCsButtonProps {
  onLoad: (characters: NewCharacter[]) => void;
}

export default function LoadPCsButton({ onLoad }: LoadPCsButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (!Array.isArray(parsed)) throw new Error('El JSON debe ser un array de personajes.');

        const characters: NewCharacter[] = parsed.map((raw: Record<string, unknown>, i: number) => {
          if (typeof raw.name !== 'string') throw new Error(`Personaje ${i + 1}: falta el campo "name".`);
          if (typeof raw.dexterity !== 'number') throw new Error(`Personaje ${i + 1}: falta el campo "dexterity".`);
          const hp = typeof raw.hitPoints === 'number' ? raw.hitPoints : 10;
          const weaponRaw = raw.weapon as Record<string, unknown> | undefined;
          
          // Create weapon based on type
          let weapon = null;
          if (weaponRaw && typeof weaponRaw.name === 'string') {
            if (weaponRaw.type === 'Melee') {
              weapon = new Melee({ name: weaponRaw.name });
            } else {
              // Default to Firearm
              weapon = new Firearm({
                name: weaponRaw.name,
                totalBullets: typeof weaponRaw.totalBullets === 'number' ? weaponRaw.totalBullets : 0,
                spentBullets: 0,
                shotsPerTurn: typeof weaponRaw.shotsPerTurn === 'number' ? weaponRaw.shotsPerTurn : 1,
              });
            }
          }
          
          return {
            name: raw.name,
            dexterity: raw.dexterity,
            weapon,
            hitPoints: hp,
            maxHitPoints: hp,
          };
        });

        onLoad(characters);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Fichero JSON inválido.');
      }
    };
    reader.readAsText(file);

    // Reset input so the same file can be loaded again
    e.target.value = '';
  };

  return (
    <>
      <button
        onClick={() => inputRef.current?.click()}
        className="btn-secondary flex items-center gap-2 px-4"
        title="Cargar desde JSON"
      >
        <OpenIcon size="1.1em" />
        <span>Cargar</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".json"
        onChange={handleFile}
        className="hidden"
      />

      {error && (
        <div className="fixed bottom-4 right-4 text-xs text-blood-300 bg-blood-900 border border-blood-700 px-3 py-2 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </>
  );
}

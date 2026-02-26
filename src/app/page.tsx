'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCombatContext } from '@/context/CombatContext';
import { StoredCharacter } from '@/types/character';
import AddCharacterForm from '@/components/AddCharacterForm';
import LoadPCsButton from '@/components/LoadPCsButton';
import RosterCard from '@/components/RosterCard';
import { SaveIcon } from '@/components/icons/SaveIcon';

export default function SetupPage() {
  const router = useRouter();
  const [editingCharacter, setEditingCharacter] = useState<StoredCharacter | null>(null);
  const {
    roster,
    loadFromJSON,
    addCharacter,
    updateCharacter,
    removeCharacter,
    clearRoster,
    startCombat,
  } = useCombatContext();

  const handleStartCombat = () => {
    startCombat();
    router.push('/combat');
  };

  const handleSaveRoster = () => {
    // Convert roster to JSON-safe format for export
    const exportData = roster.map(c => ({
      name: c.name,
      dexterity: c.dexterity,
      hitPoints: c.hitPoints,
      weapon: c.weapon?.toData() ?? null,
    }));
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'personajes.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="border-b border-void-700/60 bg-void-900/80 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto px-6 py-5">
          <h1 className="font-cthulhu text-elder-300 text-2xl tracking-[0.25em] animate-flicker">
            ARCANE ROUND
          </h1>
          <p className="text-xs text-elder-600 tracking-widest uppercase mt-0.5">
            La Llamada de Cthulhu 7ª · Gestor de Combate
          </p>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────────── */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-6 flex flex-col gap-4">

        {/* Action buttons */}
        <div className="flex gap-2">
          <AddCharacterForm
            onAdd={addCharacter}
            onUpdate={updateCharacter}
            editingCharacter={editingCharacter}
            onCloseEdit={() => setEditingCharacter(null)}
          />
          <LoadPCsButton onLoad={loadFromJSON} />
          {roster.length > 0 && (
            <>
              <button
                onClick={handleSaveRoster}
                className="btn-secondary flex items-center gap-2 px-4"
                title="Guardar como JSON"
              >
                <SaveIcon size="1.1em" />
                <span>Guardar</span>
              </button>
              <button
                onClick={clearRoster}
                className="btn-danger text-xs px-3"
                title="Limpiar formación"
              >
                ✕
              </button>
            </>
          )}
        </div>

        {/* Roster list */}
        <div className="flex-1 panel">
          <div className="flex items-center justify-between mb-3">
            <h2 className="panel-title mb-0">Formación</h2>
            <span className="text-xs font-mono text-elder-500 bg-void-900 px-2 py-0.5 rounded border border-void-600">
              {roster.length}
            </span>
          </div>

          {roster.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-3xl opacity-10">☽</p>
              <p className="text-xs text-elder-600 italic mt-2">
                Añade personajes para empezar…
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {roster.map((c) => (
                <RosterCard
                  key={c.id}
                  character={c}
                  onRemove={removeCharacter}
                  onEdit={setEditingCharacter}
                />
              ))}
            </div>
          )}
        </div>

        {/* Start button */}
        {roster.length > 0 && (
          <button
            onClick={handleStartCombat}
            className="btn-primary py-3 text-base"
          >
            ⚔ INICIAR COMBATE
          </button>
        )}
      </main>
    </div>
  );
}

'use client';

import { useState } from 'react';
import Modal from './Modal';

interface CastSpellModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCast: (spellName: string, duration: number | null) => void;
}

export default function CastSpellModal({ isOpen, onClose, onCast }: CastSpellModalProps) {
  const [spellName, setSpellName] = useState('');
  const [duration, setDuration] = useState<string>('1');
  const [isPermanent, setIsPermanent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spellName.trim()) return;

    const durationValue = isPermanent ? null : parseInt(duration, 10) || 0;
    onCast(spellName.trim(), durationValue);

    // Reset form
    setSpellName('');
    setDuration('1');
    setIsPermanent(false);
    onClose();
  };

  const handleClose = () => {
    setSpellName('');
    setDuration('1');
    setIsPermanent(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Lanzar Hechizo">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Spell Name */}
        <div>
          <label htmlFor="spellName" className="block text-xs text-elder-500 uppercase tracking-widest mb-1">
            Nombre del Hechizo
          </label>
          <input
            type="text"
            id="spellName"
            value={spellName}
            onChange={(e) => setSpellName(e.target.value)}
            placeholder="Ej: Escudo Arcano"
            className="w-full bg-void-900 border border-elder-700 rounded px-3 py-2 text-elder-200 placeholder-elder-600 focus:border-arcane-500 focus:outline-none focus:ring-1 focus:ring-arcane-500"
            autoFocus
          />
        </div>

        {/* Duration */}
        <div>
          <label htmlFor="duration" className="block text-xs text-elder-500 uppercase tracking-widest mb-1">
            Duración (rondas)
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              id="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              min="0"
              disabled={isPermanent}
              className={`flex-1 bg-void-900 border border-elder-700 rounded px-3 py-2 text-elder-200 focus:border-arcane-500 focus:outline-none focus:ring-1 focus:ring-arcane-500 ${
                isPermanent ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            />
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPermanent}
                onChange={(e) => setIsPermanent(e.target.checked)}
                className="w-4 h-4 bg-void-900 border-elder-700 rounded text-arcane-500 focus:ring-arcane-500 focus:ring-offset-void-800"
              />
              <span className="text-sm text-elder-400">Permanente</span>
            </label>
          </div>
          <p className="text-xs text-elder-600 mt-1">
            {isPermanent
              ? 'El hechizo durará indefinidamente'
              : duration === '0'
              ? 'Efecto instantáneo (terminará inmediatamente)'
              : `El hechizo durará ${duration} ronda${parseInt(duration) !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 btn-secondary"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!spellName.trim()}
            className={`flex-1 rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors ${
              spellName.trim()
                ? 'bg-arcane-600 border-arcane-500 text-white hover:bg-arcane-500'
                : 'bg-void-700 border-void-600 text-elder-500 cursor-not-allowed'
            }`}
          >
            ✨ Lanzar
          </button>
        </div>
      </form>
    </Modal>
  );
}

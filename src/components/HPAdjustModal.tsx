'use client';

import { useState, useEffect, useRef } from 'react';
import Modal from './Modal';

interface HPAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  characterName: string;
  currentHP: number;
  maxHP: number;
  mode: 'damage' | 'heal';
  onConfirm: (amount: number) => void;
}

export default function HPAdjustModal({
  isOpen,
  onClose,
  characterName,
  currentHP,
  maxHP,
  mode,
  onConfirm,
}: HPAdjustModalProps) {
  const [amount, setAmount] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setAmount(1);
      setTimeout(() => inputRef.current?.select(), 50);
    }
  }, [isOpen]);

  const handleConfirm = () => {
    if (amount > 0) {
      onConfirm(mode === 'damage' ? -amount : amount);
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleConfirm();
    }
  };

  const isDamage = mode === 'damage';
  const title = isDamage ? 'Recibir Daño' : 'Curar';
  const previewHP = isDamage 
    ? Math.max(0, currentHP - amount)
    : currentHP + amount;

  const hpPercent = maxHP > 0 ? (currentHP / maxHP) * 100 : 0;
  const hasShield = hpPercent > 100;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        {/* Character info */}
        <div className="text-center">
          <h3 className="font-cthulhu text-elder-100 text-xl mb-2">
            {characterName}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className={`font-mono text-2xl ${hasShield ? 'text-arcane-400' : 'text-elder-200'}`}>
              {currentHP}
            </span>
            <span className="text-elder-500">/</span>
            <span className="font-mono text-lg text-elder-500">
              {maxHP}
            </span>
            {hasShield && (
              <span className="text-xs text-arcane-400 ml-1">(escudo)</span>
            )}
          </div>
        </div>

        {/* Amount input */}
        <div className="space-y-2">
          <label className="block text-xs text-elder-500 uppercase tracking-widest text-center">
            {isDamage ? 'Puntos de daño' : 'Puntos a curar'}
          </label>
          <input
            ref={inputRef}
            type="number"
            min={1}
            value={amount}
            onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))}
            onKeyDown={handleKeyDown}
            className="form-input w-full text-center text-2xl font-mono py-3"
          />
        </div>

        {/* Preview */}
        <div className="text-center py-2 bg-void-700/50 rounded-lg">
          <span className="text-xs text-elder-500 uppercase tracking-widest">
            Resultado
          </span>
          <div className="flex items-center justify-center gap-2 mt-1">
            <span className={`font-mono text-xl ${hasShield ? 'text-arcane-400' : 'text-elder-400'}`}>
              {currentHP}
            </span>
            <span className={isDamage ? 'text-blood-400' : 'text-mold-400'}>
              →
            </span>
            <span className={`font-mono text-xl ${
              previewHP === 0 
                ? 'text-blood-500' 
                : previewHP > maxHP 
                  ? 'text-arcane-400' 
                  : isDamage 
                    ? 'text-blood-400' 
                    : 'text-mold-400'
            }`}>
              {previewHP}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 btn-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className={`flex-1 rounded px-4 py-2 text-sm font-cthulhu tracking-wider border transition-colors ${
              isDamage
                ? 'text-blood-300 border-blood-700 bg-blood-900/30 hover:bg-blood-800/50'
                : 'text-mold-300 border-mold-700 bg-mold-900/30 hover:bg-mold-800/50'
            }`}
          >
            {isDamage ? '💔 Aplicar daño' : '💚 Curar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

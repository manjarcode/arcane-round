'use client';

import { useState, useEffect } from 'react';
import { NewCharacter, StoredCharacter, WEAPON_PRESETS, createWeaponFromPreset, isFirearm } from '@/types/character';
import Modal from './Modal';
import { AddIcon } from './icons/AddIcon';

interface AddCharacterFormProps {
  onAdd: (character: NewCharacter) => void;
  onUpdate?: (id: string, character: NewCharacter) => void;
  editingCharacter?: StoredCharacter | null;
  onCloseEdit?: () => void;
}

const defaultForm = {
  name: '',
  dexterity: 50,
  weaponPreset: '', // empty = unarmed
  hitPoints: 10,
};

/** Find preset ID by weapon name (best effort match) */
function findPresetByWeaponName(name: string | undefined): string {
  if (!name) return '';
  const preset = WEAPON_PRESETS.find(p => p.data.name === name);
  return preset?.id ?? '';
}

export default function AddCharacterForm({ onAdd, onUpdate, editingCharacter, onCloseEdit }: AddCharacterFormProps) {
  const [form, setForm] = useState(defaultForm);
  const [open, setOpen] = useState(false);

  const isEditing = !!editingCharacter;

  // When editingCharacter changes, populate the form
  useEffect(() => {
    if (editingCharacter) {
      setForm({
        name: editingCharacter.name,
        dexterity: editingCharacter.dexterity,
        hitPoints: editingCharacter.hitPoints,
        weaponPreset: findPresetByWeaponName(editingCharacter.weapon?.name),
      });
      setOpen(true);
    }
  }, [editingCharacter]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleClose = () => {
    setOpen(false);
    setForm(defaultForm);
    onCloseEdit?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    
    const weapon = form.weaponPreset ? createWeaponFromPreset(form.weaponPreset) : null;
    
    const characterData: NewCharacter = {
      name: form.name,
      dexterity: form.dexterity,
      hitPoints: form.hitPoints,
      maxHitPoints: form.hitPoints,
      weapon,
    };

    if (isEditing && editingCharacter && onUpdate) {
      onUpdate(editingCharacter.id, characterData);
    } else {
      onAdd(characterData);
    }
    
    handleClose();
  };

  // Group presets by type for better UX
  const firearms = WEAPON_PRESETS.filter(p => p.data.type === 'Firearm');
  const melee = WEAPON_PRESETS.filter(p => p.data.type === 'Melee');

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-primary flex items-center gap-2 px-4"
      >
        <AddIcon size="1.2em" />
        <span>Añadir</span>
      </button>

      <Modal isOpen={open} onClose={handleClose} title={isEditing ? 'Editar Personaje' : 'Añadir Personaje'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="form-label">Nombre</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Híbrido de las Profundidades…"
                className="form-input"
                autoFocus
              />
            </div>
            <div>
              <label className="form-label">Destreza (DES)</label>
              <input
                name="dexterity"
                type="number"
                min={1}
                max={99}
                value={form.dexterity}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Puntos de Vida (PV)</label>
              <input
                name="hitPoints"
                type="number"
                min={0}
                value={form.hitPoints}
                onChange={handleChange}
                className="form-input"
              />
            </div>
            <div className="col-span-2">
              <label className="form-label">Arma</label>
              <select
                name="weaponPreset"
                value={form.weaponPreset}
                onChange={handleChange}
                className="form-input"
              >
                <option value="">Sin arma</option>
                <optgroup label="🔫 Armas de Fuego">
                  {firearms.map(p => {
                    const data = p.data as { totalBullets: number; shotsPerTurn: number };
                    return (
                      <option key={p.id} value={p.id}>
                        {p.label} ({data.totalBullets} balas, {data.shotsPerTurn}x/turno)
                      </option>
                    );
                  })}
                </optgroup>
                <optgroup label="🗡️ Cuerpo a Cuerpo">
                  {melee.map(p => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary flex-1"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary flex-1">
              {isEditing ? 'Guardar' : 'Añadir'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

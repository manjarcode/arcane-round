/** Weapon category discriminator */
export type WeaponType = 'Firearm' | 'Melee';

// ─────────────────────────────────────────────────────────────────────────────
// Weapon Interfaces
// ─────────────────────────────────────────────────────────────────────────────

/** Base interface for all weapons */
export interface WeaponBase {
  /** Weapon name (e.g., ".38 Revolver", "Cuchillo") */
  readonly name: string;
  /** Weapon category discriminator */
  readonly type: WeaponType;
  /** Convert to plain object for serialization */
  toData(): WeaponData;
}

/** Interface for weapons with ammunition */
export interface Ammunition {
  /** Full magazine / total ammo capacity */
  readonly totalBullets: number;
  /** Bullets fired so far (0 = full) */
  readonly spentBullets: number;
  /** Bullets remaining in the magazine */
  readonly availableBullets: number;
  /** True if no bullets remaining */
  readonly isEmpty: boolean;
  /** True if weapon has ammo capacity */
  readonly hasAmmo: boolean;
  /** Return a new weapon with bullets fired (immutable) */
  shoot(count?: number): Firearm;
  /** Return a new weapon fully reloaded (immutable) */
  reload(): Firearm;
}

// ─────────────────────────────────────────────────────────────────────────────
// Weapon Data (for serialization)
// ─────────────────────────────────────────────────────────────────────────────

/** Firearm data for serialization */
export interface FirearmData {
  type: 'Firearm';
  name: string;
  totalBullets: number;
  spentBullets: number;
  /** Maximum shots allowed per turn (with penalty for multiple shots) */
  shotsPerTurn: number;
}

/** Melee weapon data for serialization */
export interface MeleeData {
  type: 'Melee';
  name: string;
}

/** Union type for weapon serialization */
export type WeaponData = FirearmData | MeleeData;

// ─────────────────────────────────────────────────────────────────────────────
// Weapon Classes
// ─────────────────────────────────────────────────────────────────────────────

/** Firearm weapon with ammunition management */
export class Firearm implements WeaponBase, Ammunition {
  readonly type = 'Firearm' as const;
  readonly name: string;
  readonly totalBullets: number;
  readonly spentBullets: number;
  /** Maximum shots allowed per turn (with penalty for multiple shots) */
  readonly shotsPerTurn: number;

  constructor(data: Omit<FirearmData, 'type'>) {
    this.name = data.name;
    this.totalBullets = data.totalBullets;
    this.spentBullets = data.spentBullets;
    this.shotsPerTurn = data.shotsPerTurn;
  }

  get availableBullets(): number {
    return this.totalBullets - this.spentBullets;
  }

  get isEmpty(): boolean {
    return this.availableBullets === 0;
  }

  get hasAmmo(): boolean {
    return this.totalBullets > 0;
  }

  shoot(count: number = 1): Firearm {
    const fired = Math.min(count, this.availableBullets);
    return new Firearm({
      name: this.name,
      totalBullets: this.totalBullets,
      spentBullets: this.spentBullets + fired,
      shotsPerTurn: this.shotsPerTurn,
    });
  }

  reload(): Firearm {
    return new Firearm({
      name: this.name,
      totalBullets: this.totalBullets,
      spentBullets: 0,
      shotsPerTurn: this.shotsPerTurn,
    });
  }

  toData(): FirearmData {
    return {
      type: 'Firearm',
      name: this.name,
      totalBullets: this.totalBullets,
      spentBullets: this.spentBullets,
      shotsPerTurn: this.shotsPerTurn,
    };
  }

  toJSON(): FirearmData {
    return this.toData();
  }
}

/** Melee weapon (no ammunition) */
export class Melee implements WeaponBase {
  readonly type = 'Melee' as const;
  readonly name: string;

  constructor(data: Omit<MeleeData, 'type'>) {
    this.name = data.name;
  }

  toData(): MeleeData {
    return {
      type: 'Melee',
      name: this.name,
    };
  }

  toJSON(): MeleeData {
    return this.toData();
  }
}

/** Union type for weapon instances */
export type Weapon = Firearm | Melee;

// ─────────────────────────────────────────────────────────────────────────────
// Weapon Factory
// ─────────────────────────────────────────────────────────────────────────────

/** Create a Weapon instance from raw data (JSON parsing) */
export function createWeapon(data: WeaponData): Weapon {
  if (data.type === 'Firearm') {
    return new Firearm(data);
  }
  return new Melee(data);
}

/** Create a Weapon instance from raw data, or null */
export function createWeaponFromData(data: WeaponData | null): Weapon | null {
  return data ? createWeapon(data) : null;
}

/** Type guard: check if weapon is a Firearm */
export function isFirearm(weapon: Weapon): weapon is Firearm {
  return weapon.type === 'Firearm';
}

/** Type guard: check if weapon is Melee */
export function isMelee(weapon: Weapon): weapon is Melee {
  return weapon.type === 'Melee';
}

// ─────────────────────────────────────────────────────────────────────────────
// Predefined Weapons
// ─────────────────────────────────────────────────────────────────────────────

export interface WeaponPreset {
  id: string;
  label: string;
  data: WeaponData;
}

/** Predefined weapons available for selection */
export const WEAPON_PRESETS: WeaponPreset[] = [
  // Firearms (shotsPerTurn: max shots per turn with penalty)
  { id: 'revolver-38', label: 'Revólver .38', data: { type: 'Firearm', name: 'Revólver .38', totalBullets: 6, spentBullets: 0, shotsPerTurn: 3 } },
  { id: 'revolver-45', label: 'Revólver .45', data: { type: 'Firearm', name: 'Revólver .45', totalBullets: 6, spentBullets: 0, shotsPerTurn: 3 } },  
  { id: 'escopeta', label: 'Escopeta', data: { type: 'Firearm', name: 'Escopeta', totalBullets: 2, spentBullets: 0, shotsPerTurn: 1 } },
  { id: 'fusil-cerrojo', label: 'Fusil Cerrojo .30-06', data: { type: 'Firearm', name: 'Fusil Cerrojo .30-06', totalBullets: 6, spentBullets: 0, shotsPerTurn: 1 } },
  // Melee
  { id: 'cuchillo', label: 'Cuchillo pequeño', data: { type: 'Melee', name: 'Cuchillo pequeño' } },
  { id: 'machete', label: 'Machete', data: { type: 'Melee', name: 'Machete' } },
  { id: 'palo', label: 'Palo', data: { type: 'Melee', name: 'Palo' } },
  { id: 'punos', label: 'Puños', data: { type: 'Melee', name: 'Puños' } },
];

/** Create weapon instance from preset id */
export function createWeaponFromPreset(presetId: string): Weapon | null {
  const preset = WEAPON_PRESETS.find(p => p.id === presetId);
  return preset ? createWeapon(preset.data) : null;
}

export interface Character {
  /** Unique identifier */
  id: string;
  /** Character display name */
  name: string;
  /** DEX stat (1–99 in CoC 7e) */
  dexterity: number;
  /** Combined initiative value: dexterity.diceRoll (e.g., 40.29) — null until rolled */
  initiative: number | null;
  /** The d100 result used for tie-breaking — null until rolled */
  initiativeRoll: number | null;
  /** Character's weapon (null if unarmed) */
  weapon: Weapon | null;
  /** Current hit points */
  hitPoints: number;
  /** Maximum hit points (stored for reference) */
  maxHitPoints: number;
  /** Active spells on this character */
  activeSpells: ActiveSpell[];
}

/** Shape used when adding a new character (no id, no initiative, no spells yet) */
export type NewCharacter = Omit<Character, 'id' | 'initiative' | 'initiativeRoll' | 'activeSpells'>;

/** Stored shape in localStorage — no runtime initiative or active spells */
export type StoredCharacter = Omit<Character, 'initiative' | 'initiativeRoll' | 'activeSpells'>;

/** Application phase */
export type Phase = 'setup' | 'combat';

// ─────────────────────────────────────────────────────────────────────────────
// Spells
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Represents an active spell on a character.
 * Duration is tracked in rounds; null = permanent (infinite).
 */
export interface ActiveSpell {
  /** Unique identifier for this spell instance */
  id: string;
  /** Display name of the spell */
  name: string;
  /** Remaining rounds (null = permanent, 0 = just ended) */
  remainingRounds: number | null;
  /** Original duration for reference (null = permanent) */
  originalDuration: number | null;
  /** True if the spell has expired (remainingRounds === 0) */
  expired: boolean;
  /** The round in which the spell was cast (to skip first decrement) */
  castInRound: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Turn Slot (for initiative order with opportunity windows)
// ─────────────────────────────────────────────────────────────────────────────

/** Bonus applied to initiative for firearm opportunity turns */
export const FIREARM_OPPORTUNITY_BONUS = 50;

/**
 * Represents a turn slot in the initiative order.
 * Characters with firearms get two slots: opportunity (+50) and normal.
 */
export interface TurnSlot {
  /** The character taking this turn */
  character: Character;
  /** Initiative with bonuses applied (used for ordering) */
  effectiveInitiative: number;
  /** True if this is a firearm opportunity turn (+50 bonus) */
  isOpportunityTurn: boolean;
  /** Unique ID for this slot (character.id + suffix) */
  slotId: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Hydration helpers (convert plain JSON data to class instances)
// ─────────────────────────────────────────────────────────────────────────────

/** Raw character data as stored in JSON/localStorage (weapon is plain object) */
export interface CharacterJSON extends Omit<Character, 'weapon'> {
  weapon: WeaponData | null;
}

/** Raw stored character data (no initiative fields) */
export interface StoredCharacterJSON extends Omit<StoredCharacter, 'weapon'> {
  weapon: WeaponData | null;
}

/** Hydrate a Character from JSON (convert weapon data to Weapon instance) */
export function hydrateCharacter(data: CharacterJSON): Character {
  return {
    ...data,
    weapon: createWeaponFromData(data.weapon),
  };
}

/** Hydrate a StoredCharacter from JSON */
export function hydrateStoredCharacter(data: StoredCharacterJSON): StoredCharacter {
  return {
    ...data,
    weapon: createWeaponFromData(data.weapon),
  };
}

/** Hydrate an array of Characters from JSON */
export function hydrateCharacters(data: CharacterJSON[]): Character[] {
  return data.map(hydrateCharacter);
}

/** Hydrate an array of StoredCharacters from JSON */
export function hydrateStoredCharacters(data: StoredCharacterJSON[]): StoredCharacter[] {
  return data.map(hydrateStoredCharacter);
}

// ─────────────────────────────────────────────────────────────────────────────
// Turn Slot generation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generate turn slots from characters.
 * Characters with firearms get two slots: opportunity (+50) and normal.
 * Slots are sorted by effectiveInitiative descending.
 */
export function generateTurnSlots(characters: Character[]): TurnSlot[] {
  const slots: TurnSlot[] = [];

  for (const character of characters) {
    const baseInitiative = character.initiative ?? 0;
    const hasFirearm = character.weapon && isFirearm(character.weapon);

    // Opportunity slot for firearm users
    if (hasFirearm) {
      slots.push({
        character,
        effectiveInitiative: baseInitiative + FIREARM_OPPORTUNITY_BONUS,
        isOpportunityTurn: true,
        slotId: `${character.id}-opportunity`,
      });
    }

    // Normal slot for everyone
    slots.push({
      character,
      effectiveInitiative: baseInitiative,
      isOpportunityTurn: false,
      slotId: `${character.id}-normal`,
    });
  }

  // Sort by effectiveInitiative descending
  return slots.sort((a, b) => b.effectiveInitiative - a.effectiveInitiative);
}

'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useCombat } from '@/hooks/useCombat';

type CombatContextValue = ReturnType<typeof useCombat>;

const CombatContext = createContext<CombatContextValue | null>(null);

export function CombatProvider({ children }: { children: ReactNode }) {
  const combat = useCombat();
  return (
    <CombatContext.Provider value={combat}>{children}</CombatContext.Provider>
  );
}

export function useCombatContext(): CombatContextValue {
  const ctx = useContext(CombatContext);
  if (!ctx) throw new Error('useCombatContext must be used inside <CombatProvider>');
  return ctx;
}

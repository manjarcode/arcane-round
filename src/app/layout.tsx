import type { Metadata } from 'next';
import { CombatProvider } from '@/context/CombatContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Arcane Round — Gestor de Combate de La Llamada de Cthulhu',
  description: 'Gestor de turnos de combate para La Llamada de Cthulhu 7ª Edición',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CombatProvider>{children}</CombatProvider>
      </body>
    </html>
  );
}

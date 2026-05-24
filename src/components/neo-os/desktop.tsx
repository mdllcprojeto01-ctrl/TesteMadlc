
"use client";

import React from 'react';
import { MenuBar } from './menu-bar';
import { Dock } from './dock';
import { Window } from './window';
import { Spotlight } from './spotlight';
import { ControlCenter } from './control-center';
import { AIAssistant } from './ai-assistant';
import { useNeoOS } from '@/hooks/use-neo-os';
import { CalibrationApp } from './apps/calibration-app';
import { TravelExpensesApp } from './apps/travel-expenses-app';
import { CalculatorApp } from './apps/calculator-app';
import { NotesApp } from './apps/notes-app';

export function Desktop() {
  const { windows } = useNeoOS();

  return (
    <div className="relative h-full w-full bg-[#F1F4F9] overflow-hidden">
      {/* Camada de Fundo */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#007AFF]/10 via-[#F1F4F9] to-[#00868F]/10 opacity-50" />
      
      {/* Menu Superior - Z-Index 1000 */}
      <MenuBar />
      
      {/* Container de Janelas - Z-Index 100 */}
      <main className="absolute inset-0 z-[100] pt-8 pb-24 overflow-hidden pointer-events-none">
        {windows.map(window => (
          <Window key={window.id} window={window}>
            {window.type === 'notes' && <NotesApp windowId={window.id} />}
            {window.type === 'calibration' && <CalibrationApp windowId={window.id} />}
            {window.type === 'travel_expenses' && <TravelExpensesApp windowId={window.id} />}
            {window.type === 'calculator' && <CalculatorApp windowId={window.id} />}
          </Window>
        ))}
      </main>

      {/* Dock Inferior - Z-Index 500: Sempre visível e clicável */}
      <Dock />

      {/* Camadas de Sistema - Z-Index 2000+ */}
      <Spotlight />
      <ControlCenter />
      <AIAssistant />
    </div>
  );
}

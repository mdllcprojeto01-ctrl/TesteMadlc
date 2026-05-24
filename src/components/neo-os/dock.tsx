
"use client";

import React from 'react';
import { useNeoOS, WindowType } from '@/hooks/use-neo-os';
import { FileText, Calculator, FileSpreadsheet, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DockItemProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  isActive?: boolean;
}

function DockItem({ icon: Icon, label, onClick, isActive }: DockItemProps) {
  return (
    <div className="group relative flex flex-col items-center">
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        }}
        className={cn(
          "w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 transform group-hover:-translate-y-2 group-hover:scale-125 shadow-lg border border-white/20",
          isActive ? "bg-primary text-white scale-110" : "bg-white/80 backdrop-blur-md text-slate-700 hover:bg-white"
        )}
      >
        <Icon className="w-6 h-6" />
      </button>
      <span className="absolute -top-10 px-2 py-1 bg-black/80 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
        {label}
      </span>
      {isActive && <div className="absolute -bottom-2 w-1 h-1 bg-primary rounded-full shadow-[0_0_8px_rgba(0,122,255,0.8)]" />}
    </div>
  );
}

export function Dock() {
  const { openWindow, windows } = useNeoOS();
  const isAppOpen = (type: WindowType) => windows.some(w => w.type === type);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[500] pointer-events-none">
      <div className="glass px-5 py-3 rounded-[2.5rem] flex items-center space-x-4 border border-white/40 shadow-2xl pointer-events-auto">
        <DockItem 
          icon={FileText} 
          label="Notas" 
          onClick={() => openWindow('notes', 'Minhas Notas')} 
          isActive={isAppOpen('notes')} 
        />
        <DockItem 
          icon={FileSpreadsheet} 
          label="Calibração" 
          onClick={() => openWindow('calibration', 'Ficha de Calibração')} 
          isActive={isAppOpen('calibration')} 
        />
        <DockItem 
          icon={Receipt} 
          label="Despesas" 
          onClick={() => openWindow('travel_expenses', 'Despesas')} 
          isActive={isAppOpen('travel_expenses')} 
        />
        <DockItem 
          icon={Calculator} 
          label="Calculadora" 
          onClick={() => openWindow('calculator', 'Calculadora')} 
          isActive={isAppOpen('calculator')} 
        />
      </div>
    </div>
  );
}

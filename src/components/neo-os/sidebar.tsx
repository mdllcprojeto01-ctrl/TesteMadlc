
"use client";

import React from 'react';
import { useNeoOS } from '@/hooks/use-neo-os';
import { 
  FileText, 
  FileSpreadsheet, 
  Receipt, 
  Calculator, 
  ChevronLeft, 
  ChevronRight,
  User,
  Settings,
  HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const { isSidebarOpen, toggleSidebar, openWindow, windows } = useNeoOS();

  const menuItems = [
    { type: 'notes' as const, title: 'Notas', icon: FileText, color: 'text-blue-500' },
    { type: 'calibration' as const, title: 'Calibração', icon: FileSpreadsheet, color: 'text-green-500' },
    { type: 'travel_expenses' as const, title: 'Despesas', icon: Receipt, color: 'text-orange-500' },
    { type: 'calculator' as const, title: 'Calculadora', icon: Calculator, color: 'text-purple-500' },
  ];

  return (
    <>
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[1100] md:hidden" 
          onClick={() => toggleSidebar(false)}
        />
      )}

      {/* Actual Sidebar */}
      <div 
        className={cn(
          "fixed top-8 bottom-0 left-0 glass z-[1200] border-r border-white/40 neo-shadow flex flex-col transition-all duration-300 ease-in-out",
          isSidebarOpen ? "w-64" : "w-14"
        )}
      >
        <div className="p-3 flex items-center justify-between border-b border-black/5">
          {isSidebarOpen && <span className="font-bold text-sm tracking-tight text-slate-400 uppercase ml-2">Ferramentas</span>}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => toggleSidebar()}
            className="h-8 w-8 hover:bg-black/5 mx-auto"
          >
            {isSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </Button>
        </div>

        <div className="flex-1 py-4 flex flex-col space-y-2 overflow-y-auto px-2">
          {menuItems.map((item) => (
            <button
              key={item.type}
              onClick={() => openWindow(item.type, item.title)}
              className={cn(
                "flex items-center gap-3 p-2 rounded-xl transition-all group hover:bg-black/5",
                !isSidebarOpen && "justify-center"
              )}
            >
              <div className={cn("p-2 rounded-lg bg-white/50 shadow-sm transition-transform group-hover:scale-110", item.color)}>
                <item.icon className="w-5 h-5" />
              </div>
              {isSidebarOpen && (
                <div className="flex flex-col items-start overflow-hidden">
                  <span className="text-sm font-semibold truncate w-full">{item.title}</span>
                  <span className="text-[10px] text-slate-400">Abrir App</span>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-black/5 space-y-3">
          <button className={cn("flex items-center gap-3 w-full p-1 rounded-lg hover:bg-black/5 transition-colors", !isSidebarOpen && "justify-center")}>
            <User className="w-5 h-5 text-slate-400" />
            {isSidebarOpen && <span className="text-xs font-medium">Meu Perfil</span>}
          </button>
          <button className={cn("flex items-center gap-3 w-full p-1 rounded-lg hover:bg-black/5 transition-colors", !isSidebarOpen && "justify-center")}>
            <Settings className="w-5 h-5 text-slate-400" />
            {isSidebarOpen && <span className="text-xs font-medium">Ajustes</span>}
          </button>
          <button className={cn("flex items-center gap-3 w-full p-1 rounded-lg hover:bg-black/5 transition-colors", !isSidebarOpen && "justify-center")}>
            <HelpCircle className="w-5 h-5 text-slate-400" />
            {isSidebarOpen && <span className="text-xs font-medium">Ajuda</span>}
          </button>
        </div>
      </div>
    </>
  );
}

"use client";

import React from 'react';
import { Wifi, Bluetooth, Moon, Volume2, Sun, Battery, RotateCcw } from 'lucide-react';
import { useNeoOS } from '@/hooks/use-neo-os';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export function ControlCenter() {
  const { isControlCenterOpen, toggleControlCenter } = useNeoOS();

  if (!isControlCenterOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-[997]" 
        onClick={() => toggleControlCenter(false)} 
      />
      <div className="fixed top-10 right-4 w-80 glass p-4 rounded-2xl z-[998] neo-shadow border border-white/50 animate-in fade-in slide-in-from-top-2 duration-200">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white/40 p-3 rounded-xl flex flex-col space-y-2 border border-black/5">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary rounded-full text-white">
                <Wifi className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold">Wi-Fi</span>
                <span className="text-[10px] opacity-60">Conectado</span>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-slate-300 rounded-full text-white">
                <Bluetooth className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold">Bluetooth</span>
                <span className="text-[10px] opacity-60">Ativado</span>
              </div>
            </div>
          </div>
          <div className="bg-white/40 p-3 rounded-xl grid grid-cols-2 gap-2 border border-black/5">
            <button className="flex flex-col items-center justify-center space-y-1 hover:bg-black/5 rounded-lg p-1 transition-colors">
              <Moon className="w-4 h-4 text-primary" />
              <span className="text-[10px]">Foco</span>
            </button>
            <button className="flex flex-col items-center justify-center space-y-1 hover:bg-black/5 rounded-lg p-1 transition-colors">
              <RotateCcw className="w-4 h-4" />
              <span className="text-[10px]">AirDrop</span>
            </button>
          </div>
        </div>

        <div className="space-y-4 bg-white/40 p-4 rounded-xl border border-black/5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Brilho</span>
              <Sun className="w-3 h-3 opacity-50" />
            </div>
            <Slider defaultValue={[75]} max={100} step={1} className="w-full" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Som</span>
              <Volume2 className="w-3 h-3 opacity-50" />
            </div>
            <Slider defaultValue={[45]} max={100} step={1} className="w-full" />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between px-2">
          <div className="flex items-center space-x-2">
            <Battery className="w-4 h-4 text-green-500" />
            <span className="text-xs font-bold">85%</span>
          </div>
          <span className="text-[10px] opacity-50">NeoOS Tablet v1.0</span>
        </div>
      </div>
    </>
  );
}

"use client";

import React, { useState, useRef, useEffect } from 'react';
import { X, Minus, Maximize2 } from 'lucide-react';
import { useNeoOS, NeoWindow as NeoWindowType } from '@/hooks/use-neo-os';
import { cn } from '@/lib/utils';

interface WindowProps {
  window: NeoWindowType;
  children: React.ReactNode;
}

export function Window({ window, children }: WindowProps) {
  const { closeWindow, minimizeWindow, focusWindow, updateWindowPosition } = useNeoOS();
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    focusWindow(window.id);
    if ((e.target as HTMLElement).closest('.window-controls')) return;
    
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - window.x,
      y: e.clientY - window.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      // Keep within bounds roughly
      const boundedX = Math.max(-window.width + 100, Math.min(window.innerWidth - 100, newX));
      const boundedY = Math.max(32, Math.min(window.innerHeight - 100, newY));
      
      updateWindowPosition(window.id, boundedX, boundedY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, window.id, updateWindowPosition]);

  if (window.isMinimized) return null;

  return (
    <div
      ref={windowRef}
      style={{
        left: `${window.x}px`,
        top: `${window.y}px`,
        width: `${window.width}px`,
        height: `${window.height}px`,
        zIndex: window.zIndex
      }}
      className={cn(
        "absolute flex flex-col glass rounded-xl overflow-hidden neo-shadow border border-white/50 transition-shadow duration-300 pointer-events-auto",
        isDragging ? "shadow-2xl cursor-grabbing" : "shadow-lg"
      )}
      onClick={() => focusWindow(window.id)}
    >
      <div 
        onMouseDown={handleMouseDown}
        className="window-drag-handle h-10 flex items-center justify-between px-4 bg-white/50 border-b border-black/5"
      >
        <div className="flex items-center space-x-2 window-controls">
          <button 
            onClick={() => closeWindow(window.id)}
            className="w-3 h-3 rounded-full bg-[#FF5F56] hover:brightness-90 transition-all flex items-center justify-center group"
          >
            <X className="w-2 h-2 text-black/40 opacity-0 group-hover:opacity-100" />
          </button>
          <button 
            onClick={() => minimizeWindow(window.id)}
            className="w-3 h-3 rounded-full bg-[#FFBD2E] hover:brightness-90 transition-all flex items-center justify-center group"
          >
            <Minus className="w-2 h-2 text-black/40 opacity-0 group-hover:opacity-100" />
          </button>
          <button className="w-3 h-3 rounded-full bg-[#27C93F] hover:brightness-90 transition-all flex items-center justify-center group">
            <Maximize2 className="w-2 h-2 text-black/40 opacity-0 group-hover:opacity-100" />
          </button>
        </div>
        <div className="text-[13px] font-semibold text-slate-700 select-none">
          {window.title}
        </div>
        <div className="w-16" /> {/* Spacer */}
      </div>

      <div className="flex-1 overflow-hidden p-0 bg-white/40 flex flex-col">
        {children}
      </div>
    </div>
  );
}

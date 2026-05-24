
"use client";

import React, { createContext, useContext, useState, useCallback } from 'react';

export type WindowType = 'notes' | 'tasks' | 'settings' | 'browser' | 'calculator' | 'chat' | 'calibration' | 'travel_expenses';

export interface NeoWindow {
  id: string;
  title: string;
  type: WindowType;
  isOpen: boolean;
  isMinimized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface NeoOSContextType {
  windows: NeoWindow[];
  activeWindowId: string | null;
  isSpotlightOpen: boolean;
  isControlCenterOpen: boolean;
  isAIChatOpen: boolean;
  openWindow: (type: WindowType, title: string) => void;
  closeWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindowPosition: (id: string, x: number, y: number) => void;
  toggleSpotlight: (open?: boolean) => void;
  toggleControlCenter: (open?: boolean) => void;
  toggleAIChat: (open?: boolean) => void;
}

const NeoOSContext = createContext<NeoOSContextType | undefined>(undefined);

export function NeoOSProvider({ children }: { children: React.ReactNode }) {
  const [windows, setWindows] = useState<NeoWindow[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [isSpotlightOpen, setIsSpotlightOpen] = useState(false);
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  const openWindow = useCallback((type: WindowType, title: string) => {
    setWindows(prev => {
      const existing = prev.find(w => w.type === type);
      if (existing) {
        setActiveWindowId(existing.id);
        const maxZ = Math.max(...prev.map(p => p.zIndex), 100);
        return prev.map(w => w.id === existing.id ? { ...w, isMinimized: false, zIndex: maxZ + 1 } : w);
      }

      const id = Math.random().toString(36).substring(7);
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const width = isMobile ? window.innerWidth * 0.95 : 950;
      const height = isMobile ? window.innerHeight * 0.85 : 750;
      const maxZ = Math.max(...prev.map(p => p.zIndex), 100);

      const newWindow: NeoWindow = {
        id,
        title,
        type,
        isOpen: true,
        isMinimized: false,
        zIndex: maxZ + 1,
        x: isMobile ? 10 : 40 + (prev.length * 30),
        y: isMobile ? 40 : 60 + (prev.length * 30),
        width,
        height
      };
      setActiveWindowId(id);
      return [...prev, newWindow];
    });
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
    setActiveWindowId(null);
  }, []);

  const focusWindow = useCallback((id: string) => {
    setActiveWindowId(id);
    setWindows(prev => {
      const maxZ = Math.max(...prev.map(w => w.zIndex), 100);
      return prev.map(w => w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w);
    });
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
    setActiveWindowId(null);
  }, []);

  const updateWindowPosition = useCallback((id: string, x: number, y: number) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, x, y } : w));
  }, []);

  const toggleSpotlight = useCallback((open?: boolean) => setIsSpotlightOpen(prev => open !== undefined ? open : !prev), []);
  const toggleControlCenter = useCallback((open?: boolean) => setIsControlCenterOpen(prev => open !== undefined ? open : !prev), []);
  const toggleAIChat = useCallback((open?: boolean) => setIsAIChatOpen(prev => open !== undefined ? open : !prev), []);

  return (
    <NeoOSContext.Provider value={{
      windows, activeWindowId, isSpotlightOpen, isControlCenterOpen, isAIChatOpen,
      openWindow, closeWindow, minimizeWindow, focusWindow, updateWindowPosition,
      toggleSpotlight, toggleControlCenter, toggleAIChat
    }}>
      {children}
    </NeoOSContext.Provider>
  );
}

export function useNeoOS() {
  const context = useContext(NeoOSContext);
  if (context === undefined) throw new Error('useNeoOS must be used within NeoOSProvider');
  return context;
}

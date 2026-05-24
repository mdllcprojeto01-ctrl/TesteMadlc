import { create } from 'zustand';

export type WindowType = 'notes' | 'tasks' | 'settings' | 'browser' | 'calculator' | 'chat';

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

interface NeoOSState {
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
  toggleSpotlight: () => void;
  toggleControlCenter: (open?: boolean) => void;
  toggleAIChat: () => void;
}

export const useNeoOS = create<NeoOSState>((set, get) => ({
  windows: [],
  activeWindowId: null,
  isSpotlightOpen: false,
  isControlCenterOpen: false,
  isAIChatOpen: false,

  openWindow: (type, title) => {
    const { windows } = get();
    const existing = windows.find(w => w.type === type);
    
    if (existing) {
      set({ activeWindowId: existing.id });
      get().focusWindow(existing.id);
      return;
    }

    const id = Math.random().toString(36).substring(7);
    const zIndex = windows.length + 10;
    const newWindow: NeoWindow = {
      id,
      title,
      type,
      isOpen: true,
      isMinimized: false,
      zIndex,
      x: 100 + (windows.length * 20),
      y: 100 + (windows.length * 20),
      width: 500,
      height: 400
    };

    set({ 
      windows: [...windows, newWindow],
      activeWindowId: id
    });
  },

  closeWindow: (id) => set(state => ({
    windows: state.windows.filter(w => w.id !== id),
    activeWindowId: state.activeWindowId === id ? null : state.activeWindowId
  })),

  minimizeWindow: (id) => set(state => ({
    windows: state.windows.map(w => w.id === id ? { ...w, isMinimized: true } : w)
  })),

  focusWindow: (id) => {
    const { windows } = get();
    const maxZ = Math.max(...windows.map(w => w.zIndex), 10);
    set(state => ({
      windows: state.windows.map(w => w.id === id ? { ...w, zIndex: maxZ + 1, isMinimized: false } : w),
      activeWindowId: id
    }));
  },

  updateWindowPosition: (id, x, y) => set(state => ({
    windows: state.windows.map(w => w.id === id ? { ...w, x, y } : w)
  })),

  toggleSpotlight: () => set(state => ({ isSpotlightOpen: !state.isSpotlightOpen })),
  toggleControlCenter: (open) => set(state => ({ isControlCenterOpen: open !== undefined ? open : !state.isControlCenterOpen })),
  toggleAIChat: () => set(state => ({ isAIChatOpen: !state.isAIChatOpen })),
}));

// Basic state hook simplified for small project, assuming zustand is available. 
// If not installed, we would use native React context.
// Checking package.json... zustand is NOT installed. Switching to a simple observer pattern/context.

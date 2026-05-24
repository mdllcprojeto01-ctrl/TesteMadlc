
"use client";

import React, { useState, useEffect } from 'react';
import { Wifi, Battery } from 'lucide-react';

export function MenuBar() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-8 flex items-center justify-between px-4 glass-dark z-[999] text-white text-xs font-medium">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1 font-bold">
          <span className="text-sm"></span>
          <span className="ml-1 uppercase tracking-tighter">NeoOS Professional</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 opacity-90">
          <Wifi className="w-4 h-4" />
          <Battery className="w-4 h-4" />
          <span className="ml-1 hidden sm:inline">{formatDate(time)}</span>
          <span className="font-semibold">{formatTime(time)}</span>
        </div>
      </div>
    </div>
  );
}

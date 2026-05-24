"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Search, Calculator, Globe, Command, Sparkles, ArrowRight } from 'lucide-react';
import { useNeoOS } from '@/hooks/use-neo-os';
import { intelligentUnitConversion } from '@/ai/flows/spotlight-unit-converter';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function Spotlight() {
  const { isSpotlightOpen, toggleSpotlight } = useNeoOS();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSpotlightOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResult(null);
    }
  }, [isSpotlightOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleSpotlight();
      }
      if (e.key === 'Escape' && isSpotlightOpen) {
        toggleSpotlight(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleSpotlight, isSpotlightOpen]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await intelligentUnitConversion(query);
      setResult(response.result);
    } catch (error) {
      setResult("Desculpe, não consegui processar essa conversão.");
    } finally {
      setLoading(false);
    }
  };

  if (!isSpotlightOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[2000] flex items-start justify-center pt-[15vh] bg-black/10 backdrop-blur-sm"
      onClick={() => toggleSpotlight(false)}
    >
      <div 
        className="w-[600px] glass rounded-2xl overflow-hidden shadow-2xl border border-white/40 animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <form onSubmit={handleSearch} className="flex items-center p-4 space-x-3 border-b border-black/5">
          <Search className="w-6 h-6 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or ask AI (e.g., '5 miles to km')"
            className="flex-1 bg-transparent border-none outline-none text-xl font-light placeholder:text-slate-300"
          />
          {query && (
            <button 
              type="submit" 
              className="p-1 hover:bg-black/5 rounded-full transition-colors"
              disabled={loading}
            >
              <ArrowRight className={cn("w-5 h-5 text-primary", loading && "animate-pulse")} />
            </button>
          )}
        </form>

        <div className="p-4 max-h-[400px] overflow-auto">
          {result ? (
            <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 flex items-start space-x-3">
              <Sparkles className="w-5 h-5 text-primary mt-1" />
              <div className="flex flex-col space-y-1">
                <span className="text-xs font-bold text-primary uppercase tracking-wider">Spotlight Intelligence</span>
                <p className="text-slate-700 leading-relaxed">{result}</p>
              </div>
            </div>
          ) : query ? (
            <div className="space-y-1">
              <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-black/5 cursor-pointer">
                <Globe className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700">Search Google for "{query}"</span>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-black/5 cursor-pointer">
                <Calculator className="w-5 h-5 text-slate-400" />
                <span className="text-slate-700">Calculate expression</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 space-y-2 opacity-30">
              <Command className="w-12 h-12" />
              <p className="text-sm font-medium">Type something to search...</p>
            </div>
          )}
        </div>
        
        <div className="bg-black/5 px-4 py-2 flex items-center justify-between text-[10px] text-slate-400 font-medium">
          <div className="flex items-center space-x-4">
            <span>ESC to close</span>
            <span>ENTER to search</span>
          </div>
          <span>Powered by Neo Intelligence</span>
        </div>
      </div>
    </div>
  );
}
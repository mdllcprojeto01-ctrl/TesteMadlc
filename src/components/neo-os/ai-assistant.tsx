"use client";

import React, { useState } from 'react';
import { Sparkles, Send, X, CheckCircle2, ListTodo, BrainCircuit } from 'lucide-react';
import { useNeoOS } from '@/hooks/use-neo-os';
import { aiTaskParser, AITaskParserOutput } from '@/ai/flows/ai-task-parser';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

export function AIAssistant() {
  const { isAIChatOpen, toggleAIChat } = useNeoOS();
  const [notes, setNotes] = useState('');
  const [tasks, setTasks] = useState<AITaskParserOutput['tasks']>([]);
  const [loading, setLoading] = useState(false);

  const handleParse = async () => {
    if (!notes.trim()) return;
    setLoading(true);
    try {
      const response = await aiTaskParser({ notes });
      setTasks(response.tasks);
      setNotes('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAIChatOpen) return null;

  return (
    <div className="fixed top-8 right-0 bottom-0 w-[400px] glass z-[1500] border-l border-white/40 neo-shadow flex flex-col animate-in slide-in-from-right duration-300">
      <div className="p-4 border-b border-black/5 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-primary rounded-xl text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold">Neo Assistant</span>
        </div>
        <button onClick={() => toggleAIChat(false)} className="p-1 hover:bg-black/5 rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        {tasks.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold flex items-center space-x-2">
                <ListTodo className="w-4 h-4 text-primary" />
                <span>Organized Tasks</span>
              </h3>
              <button 
                onClick={() => setTasks([])}
                className="text-[10px] text-primary hover:underline"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-3">
              {tasks.map((t, idx) => (
                <div key={idx} className="bg-white/60 p-3 rounded-xl border border-black/5 space-y-2 group hover:border-primary/30 transition-colors">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium leading-tight">{t.task}</p>
                    <CheckCircle2 className="w-4 h-4 text-slate-300 group-hover:text-green-500 transition-colors cursor-pointer" />
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] px-2 py-0.5 bg-primary/10 text-primary rounded-full font-bold">
                      {t.category}
                    </span>
                    {t.deadline && (
                      <span className="text-[10px] text-slate-400">
                        Due: {t.deadline}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
            <BrainCircuit className="w-16 h-16 text-primary" />
            <div className="space-y-1">
              <p className="text-lg font-bold">Smart Task Parser</p>
              <p className="text-sm">Envie suas notas bagunçadas e eu as transformarei em tarefas estruturadas.</p>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-black/5 bg-white/30 space-y-3">
        <Textarea
          placeholder="Ex: Reunião amanhã às 10h sobre NeoOS. Comprar leite hoje a noite. Estudar React amanhã."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="bg-white/80 border-none min-h-[100px] resize-none focus-visible:ring-1"
        />
        <Button 
          onClick={handleParse} 
          disabled={loading || !notes.trim()}
          className="w-full bg-primary hover:bg-primary/90 text-white font-bold"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Analyzing...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4" />
              <span>Organize with AI</span>
            </div>
          )}
        </Button>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from 'react';
import { Plus, Trash2, Edit2, FileText, X, Save, Search, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from '@/hooks/use-toast';
import { useNeoOS } from '@/hooks/use-neo-os';
import { cn } from '@/lib/utils';

interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

interface NotesAppProps {
  windowId: string;
}

export function NotesApp({ windowId }: NotesAppProps) {
  const { closeWindow } = useNeoOS();
  const [notes, setNotes] = useState<Note[]>([]);
  const [view, setView] = useState<'list' | 'editor'>('list');
  const [currentNote, setCurrentNote] = useState<Partial<Note>>({});

  const handleSave = () => {
    if (!currentNote.title?.trim() && !currentNote.content?.trim()) {
      toast({ variant: 'destructive', title: 'Erro', description: 'A nota não pode estar vazia.' });
      return;
    }

    const now = new Date().toLocaleString('pt-BR');
    if (currentNote.id) {
      setNotes(notes.map(n => n.id === currentNote.id ? { ...n, ...currentNote, updatedAt: now } as Note : n));
      toast({ title: 'Nota Atualizada' });
    } else {
      const newNote: Note = {
        id: Math.random().toString(36).substring(7),
        title: currentNote.title || 'Nota sem título',
        content: currentNote.content || '',
        updatedAt: now
      };
      setNotes([newNote, ...notes]);
      toast({ title: 'Nota Salva' });
    }
    setView('list');
    setCurrentNote({});
  };

  const handleEdit = (note: Note) => {
    setCurrentNote(note);
    setView('editor');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.filter(n => n.id !== id));
    toast({ title: 'Nota Excluída' });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm shrink-0 z-20">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h1 className="font-bold text-sm md:text-base">
            {view === 'list' ? 'Minhas Notas' : currentNote.id ? 'Editar Nota' : 'Nova Nota'}
          </h1>
        </div>
        <div className="flex gap-2">
          {view === 'editor' && (
            <Button size="sm" onClick={handleSave} className="bg-green-600 hover:bg-green-700 text-white">
              <Save className="w-4 h-4 mr-1" /> Salvar
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => {
            if (view === 'editor') setView('list');
            else closeWindow(windowId);
          }} className="text-destructive border-destructive/20 hover:bg-destructive/10">
            <X className="w-4 h-4 mr-1" /> {view === 'list' ? 'Sair' : 'Cancelar'}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-8 max-w-4xl mx-auto h-full min-h-[500px]">
          {view === 'list' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Recentes</h2>
                <Button onClick={() => { setCurrentNote({}); setView('editor'); }} className="bg-primary hover:bg-primary/90 rounded-full">
                  <Plus className="w-4 h-4 mr-2" /> Nova Nota
                </Button>
              </div>

              {notes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300 border-2 border-dashed rounded-3xl bg-white/50">
                  <FileText className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-bold">Nenhuma nota criada.</p>
                  <p className="text-sm">Seu histórico aparecerá aqui.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {notes.map(note => (
                    <div 
                      key={note.id} 
                      onClick={() => handleEdit(note)}
                      className="group bg-white p-5 rounded-2xl shadow-sm border border-black/5 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer relative"
                    >
                      <h3 className="font-bold text-slate-800 mb-2 truncate pr-8">{note.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">{note.content}</p>
                      <div className="flex items-center justify-between mt-auto pt-3 border-t border-black/5">
                        <span className="text-[10px] text-slate-400 font-medium uppercase">{note.updatedAt}</span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-destructive hover:bg-destructive/10"
                            onClick={(e) => handleDelete(note.id, e)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="h-full bg-white rounded-3xl shadow-sm border p-6 space-y-4">
              <input 
                type="text" 
                placeholder="Título da nota..." 
                className="w-full text-2xl font-black outline-none border-none placeholder:text-slate-200"
                value={currentNote.title || ''}
                onChange={(e) => setCurrentNote({...currentNote, title: e.target.value})}
              />
              <textarea 
                placeholder="Comece a escrever sua ideia..."
                className="w-full flex-1 min-h-[400px] text-lg outline-none border-none resize-none placeholder:text-slate-200 leading-relaxed text-slate-600"
                value={currentNote.content || ''}
                onChange={(e) => setCurrentNote({...currentNote, content: e.target.value})}
              />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

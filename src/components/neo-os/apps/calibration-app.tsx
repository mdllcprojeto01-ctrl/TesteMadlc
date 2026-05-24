
"use client";

import React, { useState } from 'react';
import { 
  Plus, Search, Trash2, Edit2, Check, X, Camera, Calendar, 
  Scale, FileText, Download, User, ClipboardList, Tag, ChevronRight, Save,
  List
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { useNeoOS } from '@/hooks/use-neo-os';

type CalibrationRow = {
  id: string;
  tableName: string;
  minDiv: string;
  unit: string;
  capInit: string;
  capEnd: string;
  point: string;
  reading: string;
  observation: string;
  isEditing?: boolean;
};

interface CalibrationAppProps {
  windowId?: string;
}

export function CalibrationApp({ windowId }: CalibrationAppProps) {
  const { closeWindow } = useNeoOS();
  const [view, setView] = useState<'client-list' | 'client-detail' | 'form' | 'ata'>('client-list');
  const [clients, setClients] = useState<any[]>([]);
  const [newClient, setNewClient] = useState({ os: '', code: '', name: '' });
  const [activeClient, setActiveClient] = useState<any>(null);
  const [editingSheetId, setEditingSheetId] = useState<string | null>(null);
  const [calibrationData, setCalibrationData] = useState<any>({
    date: new Date().toISOString().split('T')[0],
    frequency: '',
    instrumentCode: '',
    sector: '',
    instrumentName: '',
    brand: '',
    model: '',
    serialNumber: '',
    temp: '',
    humidity: '',
    rows: [] as CalibrationRow[]
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'client' | 'sheet' | 'row', id: string } | null>(null);

  const handleCreateClient = () => {
    if (!newClient.os || !newClient.code || !newClient.name) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Preencha todos os campos.' });
      return;
    }
    const client = { ...newClient, id: Date.now().toString(), sheets: [] };
    setClients(prev => [...prev, client]);
    setNewClient({ os: '', code: '', name: '' });
    setActiveClient(client);
    setView('client-detail');
  };

  const saveSheet = () => {
    if (editingSheetId) {
      setClients(prev => prev.map(c => {
        if (c.id === activeClient.id) {
          const updatedSheets = c.sheets.map((s: any) => s.id === editingSheetId ? { ...calibrationData, id: editingSheetId } : s);
          const updated = { ...c, sheets: updatedSheets };
          setActiveClient(updated);
          return updated;
        }
        return c;
      }));
    } else {
      const sheet = { ...calibrationData, id: Date.now().toString() };
      setClients(prev => prev.map(c => {
        if (c.id === activeClient.id) {
          const updated = { ...c, sheets: [...c.sheets, sheet] };
          setActiveClient(updated);
          return updated;
        }
        return c;
      }));
    }
    setView('client-detail');
    resetFormData();
  };

  const resetFormData = () => {
    setCalibrationData({
      date: new Date().toISOString().split('T')[0],
      frequency: '',
      instrumentCode: '',
      sector: '',
      instrumentName: '',
      brand: '',
      model: '',
      serialNumber: '',
      temp: '',
      humidity: '',
      rows: []
    });
    setEditingSheetId(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'client') {
      setClients(prev => prev.filter(c => c.id !== deleteTarget.id));
      if (activeClient?.id === deleteTarget.id) {
        setActiveClient(null);
        setView('client-list');
      }
    } else if (deleteTarget.type === 'sheet') {
      setClients(prev => prev.map(c => {
        if (c.id === activeClient.id) {
          const updated = { ...c, sheets: c.sheets.filter((s: any) => s.id !== deleteTarget.id) };
          setActiveClient(updated);
          return updated;
        }
        return c;
      }));
    } else if (deleteTarget.type === 'row') {
      setCalibrationData((prev: any) => ({ ...prev, rows: prev.rows.filter((r: any) => r.id !== deleteTarget.id) }));
    }
    setIsDeleteDialogOpen(false);
    setDeleteTarget(null);
  };

  const addRow = () => {
    const newRow: CalibrationRow = {
      id: Date.now().toString(),
      tableName: '',
      minDiv: '',
      unit: '',
      capInit: '',
      capEnd: '',
      point: '',
      reading: '',
      observation: ''
    };
    setCalibrationData((prev: any) => ({ ...prev, rows: [...prev.rows, newRow] }));
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-900 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-50 shrink-0">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h1 className="font-bold text-sm">
            {view === 'client-list' ? 'Clientes' : view === 'client-detail' ? activeClient?.name : 'Ficha'}
          </h1>
        </div>
        <div className="flex gap-2">
          {view === 'form' && <Button size="sm" onClick={saveSheet} className="bg-green-600">Salvar</Button>}
          <Button size="sm" variant="outline" onClick={() => (view === 'client-list' ? closeWindow(windowId!) : setView('client-list'))}>Sair</Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4 pb-20">
          {view === 'client-list' && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border space-y-4">
                <h2 className="font-bold">Novo Atendimento</h2>
                <div className="grid grid-cols-1 gap-3">
                  <Input placeholder="Nº O.S" value={newClient.os} onChange={e => setNewClient({...newClient, os: e.target.value})} />
                  <Input placeholder="Cód. Cliente" value={newClient.code} onChange={e => setNewClient({...newClient, code: e.target.value})} />
                  <Input placeholder="Nome Cliente" value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
                  <Button onClick={handleCreateClient} className="w-full">Iniciar</Button>
                </div>
              </div>
              {clients.map(c => (
                <div key={c.id} className="bg-white p-4 rounded-xl border flex justify-between items-center cursor-pointer" onClick={() => { setActiveClient(c); setView('client-detail'); }}>
                  <span>{c.name}</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              ))}
            </div>
          )}
          {view === 'client-detail' && activeClient && (
            <div className="max-w-4xl mx-auto space-y-4">
              <Button onClick={() => setView('form')} className="w-full">Nova Ficha</Button>
              {activeClient.sheets.map((s: any) => (
                <div key={s.id} className="bg-white p-4 rounded-xl border flex justify-between items-center">
                  <div>
                    <p className="font-bold">{s.instrumentName || 'Instrumento'}</p>
                    <p className="text-xs text-slate-400">{s.date}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="icon" variant="ghost" onClick={() => { setCalibrationData(s); setEditingSheetId(s.id); setView('form'); }}><Edit2 className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => { setDeleteTarget({ type: 'sheet', id: s.id }); setIsDeleteDialogOpen(true); }}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {view === 'form' && (
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="Instrumento" value={calibrationData.instrumentName} onChange={e => setCalibrationData({...calibrationData, instrumentName: e.target.value})} />
                <Input placeholder="Série" value={calibrationData.serialNumber} onChange={e => setCalibrationData({...calibrationData, serialNumber: e.target.value})} />
                <Input type="date" value={calibrationData.date} onChange={e => setCalibrationData({...calibrationData, date: e.target.value})} />
              </div>
              <div className="bg-white border rounded-xl overflow-hidden">
                <div className="p-3 border-b flex justify-between">
                  <span className="font-bold">Pontos</span>
                  <Button size="sm" onClick={addRow}>+ Linha</Button>
                </div>
                <Table className="min-w-[800px]">
                  <TableHeader><TableRow><TableHead>Tabela</TableHead><TableHead>Ponto</TableHead><TableHead>Leitura</TableHead><TableHead>Ação</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {calibrationData.rows.map((r: any) => (
                      <TableRow key={r.id}>
                        <TableCell><Input className="h-8" value={r.tableName} onChange={e => updateRow(r.id, 'tableName', e.target.value)} /></TableCell>
                        <TableCell><Input className="h-8" value={r.point} onChange={e => updateRow(r.id, 'point', e.target.value)} /></TableCell>
                        <TableCell><Input className="h-8" value={r.reading} onChange={e => updateRow(r.id, 'reading', e.target.value)} /></TableCell>
                        <TableCell><Button variant="ghost" size="icon" className="text-destructive" onClick={() => { setDeleteTarget({ type: 'row', id: r.id }); setIsDeleteDialogOpen(true); }}><Trash2 className="w-4 h-4" /></Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent><DialogHeader><DialogTitle>Deletar?</DialogTitle></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Não</Button><Button variant="destructive" onClick={confirmDelete}>Sim</Button></DialogFooter></DialogContent>
      </Dialog>
    </div>
  );
  
  function updateRow(id: string, field: string, val: string) {
    setCalibrationData((prev: any) => ({ ...prev, rows: prev.rows.map((r: any) => r.id === id ? { ...r, [field]: val } : r) }));
  }
}

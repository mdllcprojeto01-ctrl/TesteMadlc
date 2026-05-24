
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, Trash2, Edit2, X, Receipt, MapPin, Save, List, Printer, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from '@/hooks/use-toast';
import { useNeoOS } from '@/hooks/use-neo-os';

type ExpenseRow = {
  id: string;
  exitDate: string;
  exitCity: string;
  arrivalDate: string;
  arrivalCity: string;
  category: string;
  observation: string;
  value: string; // Refeição/Extra
  dailyRate: string; // Diária
  kmDriven: string;
};

export function TravelExpensesApp({ windowId }: { windowId?: string }) {
  const { closeWindow } = useNeoOS();
  const [view, setView] = useState<'history' | 'form'>('history');
  const [routes, setRoutes] = useState<any[]>([]);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  
  const [activeRoute, setActiveRoute] = useState<any>({
    employee: '',
    date: new Date().toISOString().split('T')[0],
    kmValue: '0.00',
    rows: [] as ExpenseRow[]
  });

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'route' | 'row', id: string } | null>(null);

  // Cálculo do subtotal de uma linha (KM * ValorKM + Refeição + Diária)
  const calculateRowTotal = (row: ExpenseRow, kmValueStr: string) => {
    const kmPrice = parseFloat(kmValueStr) || 0;
    const distance = parseFloat(row.kmDriven) || 0;
    const food = parseFloat(row.value) || 0;
    const daily = parseFloat(row.dailyRate) || 0;
    
    return ((distance * kmPrice) + food + daily).toFixed(2);
  };

  // Cálculo do total geral de todas as linhas da rota atual
  const grandTotal = useMemo(() => {
    return activeRoute.rows.reduce((acc: number, row: ExpenseRow) => {
      return acc + parseFloat(calculateRowTotal(row, activeRoute.kmValue));
    }, 0).toFixed(2);
  }, [activeRoute.rows, activeRoute.kmValue]);

  const addRow = () => {
    const newRow: ExpenseRow = {
      id: Math.random().toString(36).substring(7),
      exitDate: activeRoute.date,
      exitCity: '',
      arrivalDate: activeRoute.date,
      arrivalCity: '',
      category: 'almoco',
      value: '0.00',
      dailyRate: '0.00',
      kmDriven: '0',
      observation: '',
    };
    setActiveRoute((prev: any) => ({ ...prev, rows: [...prev.rows, newRow] }));
  };

  const updateRow = (id: string, field: keyof ExpenseRow, value: string) => {
    setActiveRoute((prev: any) => ({
      ...prev,
      rows: prev.rows.map((row: ExpenseRow) => 
        row.id === id ? { ...row, [field]: value } : row
      )
    }));
  };

  const saveRoute = () => {
    if (!activeRoute.employee.trim()) {
      toast({ variant: 'destructive', title: 'Erro', description: 'Informe o nome do funcionário.' });
      return;
    }

    const routeToSave = { 
      ...activeRoute, 
      id: editingRouteId || Math.random().toString(36).substring(7),
      total: grandTotal 
    };

    if (editingRouteId) {
      setRoutes(prev => prev.map(r => r.id === editingRouteId ? routeToSave : r));
      toast({ title: 'Roteiro Atualizado' });
    } else {
      setRoutes(prev => [routeToSave, ...prev]);
      toast({ title: 'Roteiro Salvo' });
    }
    
    setView('history');
    setEditingRouteId(null);
    resetForm();
  };

  const resetForm = () => {
    setActiveRoute({
      employee: '',
      date: new Date().toISOString().split('T')[0],
      kmValue: '0.00',
      rows: []
    });
  };

  const handleDeleteClick = (type: 'route' | 'row', id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDeleteTarget({ type, id });
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    if (deleteTarget.type === 'route') {
      setRoutes(prev => prev.filter(r => r.id !== deleteTarget.id));
      toast({ title: 'Viagem excluída' });
    } else if (deleteTarget.type === 'row') {
      setActiveRoute((prev: any) => ({
        ...prev,
        rows: prev.rows.filter((r: any) => r.id !== deleteTarget.id)
      }));
    }

    setIsDeleteDialogOpen(false);
    setDeleteTarget(null);
  };

  const handleEdit = (route: any) => {
    setActiveRoute(route);
    setEditingRouteId(route.id);
    setView('form');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 text-slate-900 overflow-hidden">
      {/* Header fixo do App */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm z-50 shrink-0">
        <div className="flex items-center gap-2">
          <Receipt className="w-5 h-5 text-primary" />
          <h1 className="font-bold text-sm">
            {view === 'history' ? 'Histórico de Viagens' : 'Lançamento de Roteiro'}
          </h1>
        </div>
        <div className="flex gap-2">
          {view === 'form' && (
            <Button size="sm" onClick={saveRoute} className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 mr-2" /> Salvar
            </Button>
          )}
          <Button 
            size="sm" 
            variant="outline" 
            onClick={() => {
              if (view === 'history') closeWindow(windowId!);
              else {
                setView('history');
                resetForm();
              }
            }}
          >
            {view === 'history' ? 'Sair' : 'Voltar'}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {view === 'history' ? (
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4 max-w-4xl mx-auto pb-24">
              <Button onClick={() => { setEditingRouteId(null); setView('form'); }} className="w-full h-14 text-lg font-bold shadow-md">
                <Plus className="w-5 h-5 mr-2" /> Nova Viagem / Roteiro
              </Button>
              
              {routes.length === 0 ? (
                <div className="py-20 text-center opacity-30 flex flex-col items-center">
                  <Receipt className="w-20 h-20 mb-4" />
                  <p className="font-bold text-xl tracking-tight">Sem histórico de viagens</p>
                  <p className="text-sm">Clique no botão acima para começar.</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {routes.map(r => (
                    <div 
                      key={r.id} 
                      onClick={() => handleEdit(r)}
                      className="bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-center group cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl">
                          <MapPin className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-black text-slate-800 text-lg">{r.employee}</p>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{r.date} • {r.rows.length} Lançamentos</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 uppercase font-black">Total Acumulado</p>
                          <p className="font-black text-2xl text-primary">R$ {r.total}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="text-destructive hover:bg-destructive/10 rounded-full"
                            onClick={(e) => handleDeleteClick('route', r.id, e)}
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                          <ChevronRight className="w-6 h-6 text-slate-300 group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Cabeçalho de Dados da Rota */}
            <div className="p-5 bg-white border-b space-y-4 shrink-0 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Nome do Funcionário</Label>
                  <Input value={activeRoute.employee} onChange={e => setActiveRoute({...activeRoute, employee: e.target.value})} placeholder="Ex: João da Silva" className="bg-slate-50 border-none focus-visible:ring-primary" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Data do Roteiro</Label>
                  <Input type="date" value={activeRoute.date} onChange={e => setActiveRoute({...activeRoute, date: e.target.value})} className="bg-slate-50 border-none" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Valor do KM Reembolsado (R$)</Label>
                  <Input type="number" step="0.01" value={activeRoute.kmValue} onChange={e => setActiveRoute({...activeRoute, kmValue: e.target.value})} className="bg-slate-50 border-none font-bold text-primary" />
                </div>
              </div>
            </div>
            
            {/* Tabela de Lançamentos de Despesa */}
            <div className="flex-1 overflow-auto bg-slate-100/30 p-4">
              <div className="min-w-[1200px] bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden mb-24">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead className="w-[200px] font-bold">Saída / Destino</TableHead>
                      <TableHead className="w-[200px] font-bold">Categoria / Obs</TableHead>
                      <TableHead className="text-center w-[120px] font-bold">Refeição (R$)</TableHead>
                      <TableHead className="text-center w-[120px] font-bold">Diária (R$)</TableHead>
                      <TableHead className="text-center w-[120px] font-bold">KM Percorrido</TableHead>
                      <TableHead className="text-right w-[180px] font-bold">Subtotal</TableHead>
                      <TableHead className="text-center w-[80px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeRoute.rows.map((r: ExpenseRow) => (
                      <TableRow key={r.id} className="hover:bg-slate-50/50 transition-colors">
                        <TableCell className="space-y-2 py-4">
                          <Input className="h-9 text-xs font-medium" type="date" value={r.exitDate} onChange={e => updateRow(r.id, 'exitDate', e.target.value)} />
                          <div className="flex gap-2">
                            <Input className="h-8 text-[10px]" placeholder="Origem" value={r.exitCity} onChange={e => updateRow(r.id, 'exitCity', e.target.value)} />
                            <Input className="h-8 text-[10px]" placeholder="Destino" value={r.arrivalCity} onChange={e => updateRow(r.id, 'arrivalCity', e.target.value)} />
                          </div>
                        </TableCell>
                        <TableCell className="space-y-2 py-4">
                          <Select value={r.category} onValueChange={v => updateRow(r.id, 'category', v)}>
                            <SelectTrigger className="h-9 text-xs bg-slate-50 border-none"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="almoco">Almoço</SelectItem>
                              <SelectItem value="janta">Jantar</SelectItem>
                              <SelectItem value="lanche">Lanche</SelectItem>
                              <SelectItem value="hospedagem">Hospedagem</SelectItem>
                              <SelectItem value="pedagio">Pedágio</SelectItem>
                              <SelectItem value="outros">Outros</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input className="h-8 text-[10px]" placeholder="Observação adicional" value={r.observation} onChange={e => updateRow(r.id, 'observation', e.target.value)} />
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <Input className="h-10 text-center font-semibold" type="number" value={r.value} onChange={e => updateRow(r.id, 'value', e.target.value)} />
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <Input className="h-10 text-center font-semibold" type="number" value={r.dailyRate} onChange={e => updateRow(r.id, 'dailyRate', e.target.value)} />
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <Input className="h-10 text-center font-black text-primary border-primary/20" type="number" value={r.kmDriven} onChange={e => updateRow(r.id, 'kmDriven', e.target.value)} />
                        </TableCell>
                        <TableCell className="text-right py-4 pr-6 font-black text-slate-800 text-lg">
                          R$ {calculateRowTotal(r, activeRoute.kmValue)}
                        </TableCell>
                        <TableCell className="text-center py-4">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive hover:bg-destructive/10 rounded-full" 
                            onClick={() => handleDeleteClick('row', r.id)}
                          >
                            <Trash2 className="w-5 h-5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {activeRoute.rows.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-20 text-slate-300 italic">
                          Nenhum lançamento registrado. Clique em "Adicionar Linha" para começar.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            {/* Footer de Resumo e Totais */}
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center shrink-0 shadow-2xl z-50">
              <div className="flex items-center gap-10">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Lançamentos</span>
                  <span className="text-2xl font-black">{activeRoute.rows.length}</span>
                </div>
                <div className="w-px h-12 bg-white/10" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-primary tracking-widest">Total Geral da Rota</span>
                  <span className="text-4xl font-black text-white">R$ {grandTotal}</span>
                </div>
              </div>
              <div className="flex gap-4">
                <Button onClick={addRow} variant="secondary" className="h-12 px-8 font-black rounded-2xl shadow-lg hover:scale-105 transition-transform">
                  <Plus className="w-5 h-5 mr-2" /> Adicionar Linha
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Diálogo de Confirmação de Exclusão */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-xs rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-center text-xl font-black">Excluir?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-center text-slate-500 py-4 font-medium">
            Você está prestes a remover este item permanentemente. Deseja continuar?
          </p>
          <DialogFooter className="flex-row gap-3">
            <Button variant="outline" className="flex-1 rounded-2xl" onClick={() => setIsDeleteDialogOpen(false)}>Não</Button>
            <Button variant="destructive" className="flex-1 rounded-2xl shadow-lg shadow-destructive/20" onClick={confirmDelete}>Sim, Excluir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

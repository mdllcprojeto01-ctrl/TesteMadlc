
"use client";

import React, { useState } from 'react';
import { X, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNeoOS } from '@/hooks/use-neo-os';

interface CalculatorAppProps {
  windowId: string;
}

export function CalculatorApp({ windowId }: CalculatorAppProps) {
  const { closeWindow } = useNeoOS();
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDot = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  };

  const toggleSign = () => {
    setDisplay((parseFloat(display) * -1).toString());
  };

  const inputPercent = () => {
    setDisplay((parseFloat(display) / 100).toString());
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operator) {
      const currentValue = prevValue || 0;
      let newValue = currentValue;

      switch (operator) {
        case '+': newValue = currentValue + inputValue; break;
        case '-': newValue = currentValue - inputValue; break;
        case '×': newValue = currentValue * inputValue; break;
        case '÷': newValue = currentValue / inputValue; break;
      }

      setPrevValue(newValue);
      setDisplay(newValue.toString());
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  const handleEqual = () => {
    const inputValue = parseFloat(display);
    if (operator && prevValue !== null) {
      let newValue = prevValue;
      switch (operator) {
        case '+': newValue = prevValue + inputValue; break;
        case '-': newValue = prevValue - inputValue; break;
        case '×': newValue = prevValue * inputValue; break;
        case '÷': newValue = prevValue / inputValue; break;
      }
      setDisplay(newValue.toString());
      setPrevValue(null);
      setOperator(null);
      setWaitingForOperand(true);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-orange-500" />
          <span className="text-xs font-bold">Calculadora</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => closeWindow(windowId)}
          className="h-7 text-xs hover:bg-white/10"
        >
          <X className="w-3 h-3 mr-1" /> Sair
        </Button>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="p-6 text-right text-5xl font-light tracking-tight bg-slate-900 border-b border-white/5 overflow-hidden text-ellipsis">
          {display}
        </div>
        
        <div className="flex-1 grid grid-cols-4 gap-px bg-white/5">
          {[
            { label: 'AC', action: clear, type: 'special' },
            { label: '+/-', action: toggleSign, type: 'special' },
            { label: '%', action: inputPercent, type: 'special' },
            { label: '÷', action: () => performOperation('÷'), type: 'operator' },
            { label: '7', action: () => inputDigit('7'), type: 'digit' },
            { label: '8', action: () => inputDigit('8'), type: 'digit' },
            { label: '9', action: () => inputDigit('9'), type: 'digit' },
            { label: '×', action: () => performOperation('×'), type: 'operator' },
            { label: '4', action: () => inputDigit('4'), type: 'digit' },
            { label: '5', action: () => inputDigit('5'), type: 'digit' },
            { label: '6', action: () => inputDigit('6'), type: 'digit' },
            { label: '-', action: () => performOperation('-'), type: 'operator' },
            { label: '1', action: () => inputDigit('1'), type: 'digit' },
            { label: '2', action: () => inputDigit('2'), type: 'digit' },
            { label: '3', action: () => inputDigit('3'), type: 'digit' },
            { label: '+', action: () => performOperation('+'), type: 'operator' },
            { label: '0', action: () => inputDigit('0'), type: 'digit', double: true },
            { label: '.', action: inputDot, type: 'digit' },
            { label: '=', action: handleEqual, type: 'operator' },
          ].map((btn, i) => (
            <button 
              key={i} 
              onClick={btn.action}
              className={`
                p-4 text-xl flex items-center justify-center transition-all active:brightness-125
                ${btn.type === 'operator' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                ${btn.type === 'digit' ? 'bg-slate-700 hover:bg-slate-600' : ''}
                ${btn.type === 'special' ? 'bg-slate-800 hover:bg-slate-750 text-slate-300' : ''}
                ${btn.double ? 'col-span-2' : ''}
              `}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

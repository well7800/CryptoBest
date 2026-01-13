
import React from 'react';
import { Terminal, Clock, AlertCircle, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { LogEntry } from '../types.ts';

interface TransactionLogsProps {
  logs: LogEntry[];
}

export const TransactionLogs: React.FC<TransactionLogsProps> = ({ logs }) => {
  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="bg-[#121214] border border-zinc-800 rounded-3xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
          <div className="flex items-center gap-3">
            <div className="bg-zinc-800 p-2 rounded-lg">
              <Terminal size={20} className="text-zinc-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Operações do Sistema e Logs de Eventos</h3>
              <p className="text-xs text-zinc-500">Trilha de auditoria em tempo real de todas as atividades</p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-zinc-800">
          {logs.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <Clock size={48} className="mx-auto text-zinc-800" />
              <p className="text-zinc-600 italic">Modo de espera. Nenhum evento registrado ainda.</p>
            </div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="p-4 hover:bg-zinc-800/20 transition-colors flex items-start gap-4">
                <div className="mt-1">
                  {log.type === 'success' && <CheckCircle2 size={16} className="text-emerald-500" />}
                  {log.type === 'info' && <Info size={16} className="text-blue-500" />}
                  {log.type === 'warning' && <AlertCircle size={16} className="text-amber-500" />}
                  {log.type === 'error' && <AlertCircle size={16} className="text-rose-500" />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${
                      log.type === 'success' ? 'text-emerald-500/80' : 
                      log.type === 'info' ? 'text-blue-500/80' : 
                      log.type === 'warning' ? 'text-amber-500/80' : 'text-rose-500/80'
                    }`}>
                      {log.type === 'success' ? 'Sucesso' : log.type === 'info' ? 'Info' : log.type === 'warning' ? 'Aviso' : 'Erro'}
                    </span>
                    <span className="text-[10px] text-zinc-600 mono">
                      {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-300 mono leading-relaxed">{log.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

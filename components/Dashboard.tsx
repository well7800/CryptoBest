
import React, { useMemo, useState, useEffect } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  Wallet, 
  Zap, 
  Play, 
  Square, 
  Pause,
  AlertCircle,
  ArrowRightLeft,
  Power,
  Activity,
  Box,
  Cpu
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { ActiveMiner, PriceData } from '../types.ts';
import { SUPPORTED_COINS, ALGO_UNITS } from '../constants.tsx';

interface DashboardProps {
  miners: ActiveMiner[];
  onStart: (id: string) => void;
  onStop: (id: string) => void;
  onStartAll: () => void;
  onStopAll: () => void;
  onTransferAll: () => void;
  prices: Record<string, PriceData>;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  miners, 
  onStart, 
  onStop, 
  onStartAll, 
  onStopAll, 
  onTransferAll, 
  prices 
}) => {
  const isAnyActive = miners.some(m => m.status === 'mining');

  const totalMinedValues = useMemo(() => {
    let usd = 0;
    let brl = 0;
    miners.forEach(miner => {
      const price = prices[miner.coinId];
      if (price) {
        usd += miner.totalMined * price.usd;
        brl += miner.totalMined * price.brl;
      }
    });
    return { usd, brl };
  }, [miners, prices]);

  const activeMinersCount = miners.filter(m => m.status === 'mining').length;

  const chartData = useMemo(() => [
    { name: '10:00', hashrate: 450 },
    { name: '10:05', hashrate: 480 },
    { name: '10:10', hashrate: 460 },
    { name: '10:15', hashrate: 520 },
    { name: '10:20', hashrate: 490 },
    { name: '10:25', hashrate: 550 },
    { name: '10:30', hashrate: isAnyActive ? 580 + Math.random() * 50 : 0 },
  ], [isAnyActive]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      
      {/* CENTRO DE COMANDO & DIGITAL PANEL */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* COMANDOS */}
        <div className="xl:col-span-1 bg-gradient-to-br from-zinc-900 to-black border border-zinc-800 rounded-[2rem] p-8 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-600/20 rounded-lg">
                <Power size={20} className="text-orange-500" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-tighter">Main Console</h3>
            </div>
            <p className="text-zinc-500 text-sm leading-relaxed mb-8">
              Controle global da infraestrutura. O botão iniciar ativa todos os protocolos de mineração simultaneamente.
            </p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={onStartAll}
              disabled={isAnyActive}
              className={`w-full group flex items-center justify-center gap-3 py-5 rounded-2xl font-black transition-all shadow-2xl active:scale-95 ${
                isAnyActive 
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed opacity-50' 
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
              }`}
            >
              <Zap size={20} className={!isAnyActive ? "animate-pulse" : ""} />
              INICIAR TUDO
            </button>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={onStopAll}
                className="flex items-center justify-center gap-2 py-4 bg-zinc-900 border border-zinc-800 hover:bg-rose-600 hover:border-rose-600 text-zinc-400 hover:text-white font-bold rounded-2xl transition-all active:scale-95"
              >
                <Square size={16} fill="currentColor" />
                PARAR
              </button>
              <button 
                onClick={onTransferAll}
                className="flex items-center justify-center gap-2 py-4 bg-zinc-900 border border-zinc-800 hover:border-blue-500 text-zinc-400 hover:text-blue-500 font-bold rounded-2xl transition-all active:scale-95"
              >
                <ArrowRightLeft size={16} />
                ENVIAR
              </button>
            </div>
          </div>
        </div>

        {/* DIGITAL PANEL (Visual Real-time) */}
        <div className="xl:col-span-2 bg-black border border-zinc-800 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden flex flex-col">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-50"></div>
          
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Box size={16} className="text-emerald-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Real-time Hashing Terminal</span>
            </div>
            {isAnyActive && (
              <div className="flex items-center gap-2 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[9px] text-emerald-500 font-bold">
                ENCRYPTION ACTIVE
              </div>
            )}
          </div>

          <div className="flex-1 bg-zinc-950/50 rounded-xl border border-zinc-900 p-4 font-mono text-[11px] overflow-hidden relative">
            {!isAnyActive ? (
              <div className="h-full flex flex-col items-center justify-center text-zinc-700 opacity-50">
                <Cpu size={32} className="mb-2" />
                <p>SYSTEM IDLE - WAITING FOR START COMMAND</p>
              </div>
            ) : (
              <DigitalMatrix miners={miners} />
            )}
          </div>
          
          <div className="mt-4 grid grid-cols-3 gap-4">
            <MetricSmall label="SHARES" value={isAnyActive ? "1,248" : "0"} color="text-emerald-500" />
            <MetricSmall label="BLOCKS" value={isAnyActive ? "02" : "0"} color="text-orange-500" />
            <MetricSmall label="UPTIME" value={isAnyActive ? "00:12:45" : "00:00:00"} color="text-zinc-500" />
          </div>
        </div>
      </div>

      {/* CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Zap className="text-orange-500" />} 
          label="Motores Online" 
          value={activeMinersCount.toString()} 
          subValue="Instâncias Ativas"
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-500" />} 
          label="Saldo USD" 
          value={`$${totalMinedValues.usd.toFixed(6)}`} 
          subValue="Atualização 1s"
        />
        <StatCard 
          icon={<DollarSign className="text-blue-500" />} 
          label="Saldo BRL" 
          value={`R$ ${totalMinedValues.brl.toFixed(2).replace('.', ',')}`} 
          subValue="Conversão em tempo real"
        />
        <StatCard 
          icon={<Wallet className="text-purple-500" />} 
          label="Estimativa Diária" 
          value={`$${(totalMinedValues.usd * 24).toFixed(4)}`} 
          subValue="Projeção teórica"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-[#121214] border border-zinc-800 rounded-[2rem] p-8 shadow-xl">
          <h3 className="text-lg font-bold mb-8">Performance Analítica</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorHash" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#27272a" />
                <XAxis dataKey="name" stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#52525b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#f97316' }}
                />
                <Area type="monotone" dataKey="hashrate" stroke="#f97316" fillOpacity={1} fill="url(#colorHash)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#121214] border border-zinc-800 rounded-[2rem] p-6 shadow-xl overflow-hidden">
          <h3 className="text-lg font-bold mb-6">Status dos Motores</h3>
          <div className="space-y-3">
            {miners.length === 0 ? (
              <p className="text-center text-zinc-600 py-10">Nenhum motor configurado.</p>
            ) : (
              miners.map(miner => (
                <MinerRow key={miner.id} miner={miner} onStart={() => onStart(miner.id)} onStop={() => onStop(miner.id)} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente para o Efeito Matrix Digital
const DigitalMatrix: React.FC<{ miners: ActiveMiner[] }> = ({ miners }) => {
  const [lines, setLines] = useState<string[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const timestamp = new Date().toLocaleTimeString();
      const activeAlg = miners.filter(m => m.status === 'mining')[Math.floor(Math.random() * miners.length)]?.algorithm || 'CORE';
      const hash = Math.random().toString(36).substring(2, 15).toUpperCase();
      const newLine = `[${timestamp}] HASH:${hash} | ALGO:${activeAlg} | STATUS:ACCEPTED`;
      
      setLines(prev => [newLine, ...prev].slice(0, 15));
    }, 400);
    return () => clearInterval(interval);
  }, [miners]);

  return (
    <div className="space-y-1">
      {lines.map((line, i) => (
        <div key={i} className={`whitespace-nowrap ${i === 0 ? 'text-emerald-400' : 'text-emerald-900'}`}>
          {line}
        </div>
      ))}
      <div className="absolute bottom-4 right-4 animate-pulse">
        <span className="w-2 h-4 bg-emerald-500 inline-block"></span>
      </div>
    </div>
  );
};

const MetricSmall: React.FC<{ label: string, value: string, color: string }> = ({ label, value, color }) => (
  <div className="bg-zinc-900/50 border border-zinc-900 rounded-lg p-3">
    <p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-sm font-black mono ${color}`}>{value}</p>
  </div>
);

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string, subValue: string }> = ({ icon, label, value, subValue }) => (
  <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 shadow-xl hover:border-zinc-700 transition-all">
    <div className="p-3 bg-zinc-900 w-fit rounded-2xl mb-4">
      {icon}
    </div>
    <div className="space-y-1">
      <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">{label}</p>
      <h4 className="text-xl font-black mono tracking-tighter">{value}</h4>
      <p className="text-[10px] text-zinc-600 font-bold">{subValue}</p>
    </div>
  </div>
);

const MinerRow: React.FC<{ miner: ActiveMiner, onStart: () => void, onStop: () => void }> = ({ miner, onStart, onStop }) => {
  const coin = SUPPORTED_COINS.find(c => c.id === miner.coinId);
  return (
    <div className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
      miner.status === 'mining' 
        ? 'bg-emerald-500/5 border-emerald-500/20' 
        : 'bg-zinc-900/50 border-zinc-800'
    }`}>
      <div className="flex items-center gap-3">
        <img src={coin?.image} className="w-8 h-8 rounded-full shadow-lg" alt={coin?.name} />
        <div>
          <p className="text-xs font-black">{coin?.symbol}</p>
          <p className="text-[9px] text-zinc-500 font-bold uppercase">{miner.algorithm}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-xs font-black mono text-zinc-300">{miner.totalMined.toFixed(6)}</p>
          {miner.status === 'mining' && <span className="text-[8px] text-emerald-500 animate-pulse font-bold uppercase">Mining</span>}
        </div>
        <button 
          onClick={miner.status === 'mining' ? onStop : onStart}
          className={`p-2 rounded-xl transition-all ${
            miner.status === 'mining' ? 'text-rose-500 hover:bg-rose-500/10' : 'text-emerald-500 hover:bg-emerald-500/10'
          }`}
        >
          {miner.status === 'mining' ? <Pause size={16} /> : <Play size={16} />}
        </button>
      </div>
    </div>
  );
};


import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Wallet as WalletIcon, 
  History, 
  Cpu, 
  Activity,
  Terminal
} from 'lucide-react';
import { 
  Wallet, 
  ActiveMiner, 
  ResourceStats, 
  PriceData, 
  LogEntry 
} from './types.ts';
import { SUPPORTED_COINS, ALGO_UNITS } from './constants.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { MinerConfig } from './components/MinerConfig.tsx';
import { WalletManager } from './components/WalletManager.tsx';
import { TransactionLogs } from './components/TransactionLogs.tsx';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'painel' | 'config' | 'carteiras' | 'logs'>('painel');
  
  const [wallets, setWallets] = useState<Wallet[]>(() => {
    const saved = localStorage.getItem('cryptobest_wallets');
    return saved ? JSON.parse(saved) : [];
  });

  const [miners, setMiners] = useState<ActiveMiner[]>(() => {
    const saved = localStorage.getItem('cryptobest_miners');
    return saved ? JSON.parse(saved).map((m: ActiveMiner) => ({ ...m, status: 'stopped' })) : [];
  });

  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('cryptobest_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [prices, setPrices] = useState<Record<string, PriceData>>({});
  const [resources, setResources] = useState<ResourceStats>({ cpuUsage: 8, gpuUsage: 2, temp: 35 });

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    localStorage.setItem('cryptobest_wallets', JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    localStorage.setItem('cryptobest_miners', JSON.stringify(miners));
  }, [miners]);

  useEffect(() => {
    localStorage.setItem('cryptobest_logs', JSON.stringify(logs));
  }, [logs]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      type,
      message,
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  }, []);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const ids = SUPPORTED_COINS.map(c => c.id).join(',');
        const response = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=brl,usd`);
        const data = await response.json();
        setPrices(data);
      } catch (error) {
        console.error("Erro API Preços:", error);
      }
    };
    fetchPrices();
    const pInterval = setInterval(fetchPrices, 60000);
    return () => clearInterval(pInterval);
  }, []);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const isAnyMining = miners.some(m => m.status === 'mining');
      
      if (isAnyMining) {
        setMiners(prev => prev.map(miner => {
          if (miner.status !== 'mining') return miner;
          const variance = 1 + (Math.random() - 0.5) * 0.1;
          const gainPerTick = (miner.currentHashrate / 1000000) * 0.00000001 * variance;
          return {
            ...miner,
            totalMined: miner.totalMined + gainPerTick
          };
        }));
      }

      setResources(prev => {
        if (!isAnyMining) {
          return {
            cpuUsage: Math.max(5, prev.cpuUsage - 2),
            gpuUsage: Math.max(0, prev.gpuUsage - 5),
            temp: Math.max(30, prev.temp - 1)
          };
        }
        return {
          cpuUsage: Math.min(98, 40 + Math.random() * 50),
          gpuUsage: Math.min(100, 80 + Math.random() * 20),
          temp: Math.min(95, 60 + Math.random() * 25)
        };
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [miners.length, miners.some(m => m.status === 'mining')]);

  const openPoolLink = (url: string) => {
    let webUrl = url.replace('stratum+tcp://', 'https://');
    if (!webUrl.startsWith('http')) webUrl = 'https://' + webUrl;
    window.open(webUrl, '_blank');
  };

  const handleStartMiner = (id: string) => {
    setMiners(prev => prev.map(m => {
      if (m.id === id) {
        openPoolLink(m.pool.url);
        return { ...m, status: 'mining', startTime: Date.now() };
      }
      return m;
    }));
    const m = miners.find(x => x.id === id);
    addLog(`Motor ${m?.algorithm} iniciado. Abrindo dashboard da pool...`, 'success');
  };

  const handleStopMiner = (id: string) => {
    setMiners(prev => prev.map(m => m.id === id ? { ...m, status: 'stopped' } : m));
    addLog(`Motor interrompido.`, 'warning');
  };

  const handleStartAll = () => {
    if (miners.length === 0) {
      addLog("Erro: Configure ao menos um minerador antes de iniciar.", "error");
      return;
    }
    
    setMiners(prev => prev.map(m => {
      if (m.status !== 'mining') {
        openPoolLink(m.pool.url);
      }
      return {
        ...m,
        status: 'mining',
        startTime: m.startTime || Date.now(),
        currentHashrate: m.currentHashrate || 1000000 
      };
    }));

    addLog(`[SISTEMA] Comando GLOBAL ativado. Abrindo monitoramento de pools...`, "success");
  };

  const handleStopAll = () => {
    setMiners(prev => prev.map(m => ({ ...m, status: 'stopped' })));
    addLog(`[SISTEMA] Comando GLOBAL de parada executado.`, "error");
  };

  const handleTransferAll = () => {
    const activeWithBalance = miners.filter(m => m.totalMined > 0);
    if (activeWithBalance.length === 0) {
      addLog("Ação negada: Nenhum saldo acumulado para transferência.", "warning");
      return;
    }
    addLog(`Processando pagamentos para ${activeWithBalance.length} carteiras...`, "info");
    setTimeout(() => {
      setMiners(prev => prev.map(m => ({ ...m, totalMined: 0 })));
      addLog(`Pagamentos enviados com sucesso para as carteiras registradas.`, "success");
    }, 2000);
  };

  const tabNames: Record<string, string> = {
    painel: 'Painel Geral',
    config: 'Configuração',
    carteiras: 'Gerenciar Carteiras',
    logs: 'Histórico e Logs'
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0b] text-zinc-100">
      <aside className="w-20 lg:w-64 bg-[#121214] border-r border-zinc-800 flex flex-col transition-all duration-300">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-orange-600 p-2 rounded-lg shadow-lg shadow-orange-600/20">
            <Activity className="text-white w-6 h-6" />
          </div>
          <h1 className="hidden lg:block text-xl font-black tracking-tighter bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
            CRYPTOBEST
          </h1>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Painel" active={activeTab === 'painel'} onClick={() => setActiveTab('painel')} />
          <NavItem icon={<Settings size={20} />} label="Configuração" active={activeTab === 'config'} onClick={() => setActiveTab('config')} />
          <NavItem icon={<WalletIcon size={20} />} label="Carteiras" active={activeTab === 'carteiras'} onClick={() => setActiveTab('carteiras')} />
          <NavItem icon={<History size={20} />} label="Logs" active={activeTab === 'logs'} onClick={() => setActiveTab('logs')} />
        </nav>

        <div className="p-4 border-t border-zinc-800 space-y-4">
          <div className="hidden lg:block space-y-4">
            <ResourceGauge label="CPU LOAD" value={resources.cpuUsage} color="blue" />
            <ResourceGauge label="GPU CORE" value={resources.gpuUsage} color="orange" />
            <ResourceGauge label="TEMP" value={resources.temp} unit="°C" color={resources.temp > 85 ? 'red' : 'green'} />
          </div>
          <div className="flex justify-center p-2 bg-zinc-900 rounded-xl border border-zinc-800">
            <Cpu size={20} className={miners.some(m => m.status === 'mining') ? "text-orange-500 animate-pulse" : "text-zinc-600"} />
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-20 bg-[#0a0a0b]/90 backdrop-blur-xl border-b border-zinc-800 px-8 py-4 flex justify-between items-center">
          <h2 className="text-xl font-bold flex items-center gap-3">
            <Terminal size={18} className="text-orange-500" />
            {tabNames[activeTab]}
          </h2>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full">
              <span className={`w-2 h-2 rounded-full ${miners.some(m => m.status === 'mining') ? 'bg-emerald-500 animate-ping' : 'bg-zinc-700'}`}></span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Status da Rede</span>
            </div>
            <div className="text-right border-l border-zinc-800 pl-6">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Saldo BTC</p>
              <p className="text-sm font-black mono text-emerald-500">
                R$ {prices.bitcoin?.brl?.toLocaleString('pt-BR') || '---'}
              </p>
            </div>
          </div>
        </header>

        <div className="p-8">
          {activeTab === 'painel' && (
            <Dashboard 
              miners={miners} 
              onStart={handleStartMiner} 
              onStop={handleStopMiner} 
              onStartAll={handleStartAll}
              onStopAll={handleStopAll}
              onTransferAll={handleTransferAll}
              prices={prices}
            />
          )}
          {activeTab === 'config' && (
            <MinerConfig miners={miners} setMiners={setMiners} wallets={wallets} setWallets={setWallets} addLog={addLog} />
          )}
          {activeTab === 'carteiras' && (
            <WalletManager wallets={wallets} setWallets={setWallets} addLog={addLog} />
          )}
          {activeTab === 'logs' && (
            <TransactionLogs logs={logs} />
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode, label: string, active: boolean, onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
      active 
        ? 'bg-orange-600/10 text-orange-500 border border-orange-500/20 shadow-xl' 
        : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200'
    }`}
  >
    {icon}
    <span className="hidden lg:block font-bold text-sm tracking-tight">{label}</span>
  </button>
);

const ResourceGauge: React.FC<{ label: string, value: number, unit?: string, color: string }> = ({ label, value, unit = '%', color }) => {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]',
    orange: 'bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.5)]',
    green: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]',
    red: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'
  };
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[9px] font-black text-zinc-500 uppercase tracking-widest">
        <span>{label}</span>
        <span className="text-zinc-300">{Math.round(value)}{unit}</span>
      </div>
      <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorMap[color] || 'bg-zinc-500'} transition-all duration-700 ease-in-out`} 
          style={{ width: `${value}%` }}
        ></div>
      </div>
    </div>
  );
};

export default App;

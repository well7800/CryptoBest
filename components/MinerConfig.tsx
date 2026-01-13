
import React, { useState } from 'react';
import { Plus, Trash2, Cpu, Globe, Key, Database, Zap, Clipboard, Copy } from 'lucide-react';
import { ActiveMiner, Wallet } from '../types.ts';
import { SUPPORTED_COINS } from '../constants.tsx';

interface MinerConfigProps {
  miners: ActiveMiner[];
  setMiners: React.Dispatch<React.SetStateAction<ActiveMiner[]>>;
  wallets: Wallet[];
  setWallets: React.Dispatch<React.SetStateAction<Wallet[]>>;
  addLog: (message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const MinerConfig: React.FC<MinerConfigProps> = ({ miners, setMiners, wallets, setWallets, addLog }) => {
  const [selectedCoin, setSelectedCoin] = useState(SUPPORTED_COINS[0].id);
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id || '');
  const [manualWalletAddress, setManualWalletAddress] = useState('');
  const [isManualMode, setIsManualMode] = useState(false);
  
  const [poolUrl, setPoolUrl] = useState('stratum+tcp://br.ss.nicehash.com:3333');
  const [poolPort, setPoolPort] = useState(3333);
  const [workerName, setWorkerName] = useState('trabalhador1');

  const handleAddMiner = () => {
    let finalWalletId = selectedWalletId;

    if (isManualMode) {
      if (!manualWalletAddress || manualWalletAddress.length < 26) {
        addLog("Endereço manual inválido ou muito curto.", "error");
        return;
      }
      
      const newWallet: Wallet = {
        id: Math.random().toString(36).substr(2, 9),
        coinId: selectedCoin,
        address: manualWalletAddress,
        label: `Auto-Gerada (${manualWalletAddress.slice(0,6)})`
      };
      setWallets(prev => [...prev, newWallet]);
      finalWalletId = newWallet.id;
    }

    if (!finalWalletId && !isManualMode) {
      addLog("Selecione uma carteira ou insira uma manualmente.", "error");
      return;
    }

    const coin = SUPPORTED_COINS.find(c => c.id === selectedCoin)!;
    
    const newMiner: ActiveMiner = {
      id: Math.random().toString(36).substr(2, 9),
      coinId: coin.id,
      algorithm: coin.algorithm,
      walletId: finalWalletId,
      pool: {
        url: poolUrl,
        port: poolPort,
        user: workerName
      },
      status: 'stopped',
      currentHashrate: 1000000,
      totalMined: 0
    };

    setMiners(prev => [...prev, newMiner]);
    addLog(`Novo motor implantado. Pool: ${poolUrl}`, "success");
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setManualWalletAddress(text);
      setIsManualMode(true);
      addLog("Endereço colado com sucesso.", "info");
    } catch (err) {
      addLog("Erro ao acessar área de transferência.", "error");
    }
  };

  const handleCopy = () => {
    const wallet = wallets.find(w => w.id === selectedWalletId);
    if (wallet) {
      navigator.clipboard.writeText(wallet.address);
      addLog("Endereço copiado para área de transferência.", "info");
    }
  };

  const removeMiner = (id: string) => {
    setMiners(prev => prev.filter(m => m.id !== id));
    addLog("Perfil removido.", "info");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-8 shadow-xl">
        <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
          <Plus className="text-orange-500" />
          Criar Perfil de Mineração Universal
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Database size={14} /> Criptomoeda
              </label>
              <select 
                value={selectedCoin}
                onChange={(e) => setSelectedCoin(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-bold"
              >
                {SUPPORTED_COINS.map(coin => (
                  <option key={coin.id} value={coin.id}>{coin.name} ({coin.algorithm})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                <span className="flex items-center gap-2"><Key size={14} /> Carteira de Destino</span>
                <button 
                  onClick={() => setIsManualMode(!isManualMode)}
                  className="text-[10px] bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded text-zinc-400"
                >
                  {isManualMode ? "Selecionar" : "Manual"}
                </button>
              </label>
              <div className="flex gap-2">
                {isManualMode ? (
                  <input 
                    type="text"
                    value={manualWalletAddress}
                    onChange={(e) => setManualWalletAddress(e.target.value)}
                    placeholder="Cole seu endereço..."
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-mono text-sm"
                  />
                ) : (
                  <select 
                    value={selectedWalletId}
                    onChange={(e) => setSelectedWalletId(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-medium"
                  >
                    <option value="">Selecione uma carteira</option>
                    {wallets.filter(w => w.coinId === selectedCoin).map(wallet => (
                      <option key={wallet.id} value={wallet.id}>{wallet.label}</option>
                    ))}
                  </select>
                )}
                <button 
                  onClick={isManualMode ? handlePaste : handleCopy}
                  className="p-3 bg-zinc-800 border border-zinc-700 hover:bg-orange-500/20 hover:text-orange-500 rounded-xl transition-all"
                  title={isManualMode ? "Colar Endereço" : "Copiar Selecionado"}
                >
                  {isManualMode ? <Clipboard size={20} /> : <Copy size={20} />}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Globe size={14} /> URL da Pool (Stratum)
              </label>
              <input 
                type="text" 
                value={poolUrl}
                onChange={(e) => setPoolUrl(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all font-mono text-sm text-emerald-500"
                placeholder="stratum+tcp://pool.exemplo.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest text-[9px]">Porta</label>
                <input 
                  type="number" 
                  value={poolPort}
                  onChange={(e) => setPoolPort(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest text-[9px]">Worker</label>
                <input 
                  type="text" 
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={handleAddMiner}
          className="mt-8 w-full bg-orange-600 hover:bg-orange-500 text-white font-black py-5 rounded-2xl shadow-2xl transition-all flex items-center justify-center gap-3"
        >
          <Zap size={22} className="fill-current" /> IMPLANTAR MOTOR DE MINERAÇÃO
        </button>
      </div>

      <div className="space-y-4">
        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Instâncias Ativas ({miners.length})</h4>
        {miners.map(miner => {
          const coin = SUPPORTED_COINS.find(c => c.id === miner.coinId);
          return (
            <div key={miner.id} className="bg-[#121214] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between hover:border-zinc-700 transition-all">
              <div className="flex items-center gap-4">
                <img src={coin?.image} className="w-8 h-8 rounded-full" alt={coin?.name} />
                <div>
                  <h5 className="font-bold text-sm">{coin?.name}</h5>
                  <p className="text-[10px] text-zinc-500 uppercase font-black">{miner.algorithm} | {miner.pool.url}</p>
                </div>
              </div>
              <button onClick={() => removeMiner(miner.id)} className="text-zinc-600 hover:text-rose-500 p-2"><Trash2 size={16} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

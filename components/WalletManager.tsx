
import React, { useState } from 'react';
import { Plus, Wallet as WalletIcon, Trash2, ShieldCheck, Copy, ExternalLink } from 'lucide-react';
import { Wallet } from '../types.ts';
import { SUPPORTED_COINS } from '../constants.tsx';

interface WalletManagerProps {
  wallets: Wallet[];
  setWallets: React.Dispatch<React.SetStateAction<Wallet[]>>;
  addLog: (message: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

export const WalletManager: React.FC<WalletManagerProps> = ({ wallets, setWallets, addLog }) => {
  const [newLabel, setNewLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [selectedCoin, setSelectedCoin] = useState(SUPPORTED_COINS[0].id);

  const handleAddWallet = () => {
    if (!newLabel || !newAddress) {
      addLog("Rótulo e endereço da carteira são obrigatórios.", "warning");
      return;
    }

    if (newAddress.length < 26) {
      addLog("O endereço parece ser inválido. Por favor, verifique e tente novamente.", "error");
      return;
    }

    const newWallet: Wallet = {
      id: Math.random().toString(36).substr(2, 9),
      coinId: selectedCoin,
      address: newAddress,
      label: newLabel
    };

    setWallets(prev => [...prev, newWallet]);
    setNewLabel('');
    setNewAddress('');
    addLog(`Carteira "${newLabel}" adicionada para ${SUPPORTED_COINS.find(c => c.id === selectedCoin)?.name}`, "success");
  };

  const removeWallet = (id: string) => {
    setWallets(prev => prev.filter(w => w.id !== id));
    addLog("Carteira removida com sucesso.", "info");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    addLog("Endereço copiado para a área de transferência.", "info");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-[#121214] border border-zinc-800 rounded-3xl p-8 shadow-xl">
        <h3 className="text-xl font-bold mb-8 flex items-center gap-2">
          <ShieldCheck className="text-emerald-500" />
          Adicionar Carteira Manualmente
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Moeda Associada</label>
              <select 
                value={selectedCoin}
                onChange={(e) => setSelectedCoin(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              >
                {SUPPORTED_COINS.map(coin => (
                  <option key={coin.id} value={coin.id}>{coin.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Rótulo (Identificador)</label>
              <input 
                type="text" 
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Ex: Minha Ledger BTC"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Endereço Público</label>
              <textarea 
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                className="w-full h-32 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none font-mono text-sm"
                placeholder="Insira o endereço da sua carteira aqui..."
              />
              <p className="text-[10px] text-zinc-600 font-medium">Verifique o endereço com cuidado. Transferências para endereços incorretos são irreversíveis.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleAddWallet}
          className="mt-8 w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Registrar Carteira com Segurança
        </button>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-widest px-2">Carteiras Registradas ({wallets.length})</h4>
        {wallets.length === 0 ? (
          <div className="bg-zinc-900/30 border-2 border-dashed border-zinc-800 rounded-3xl p-12 text-center text-zinc-600">
            <WalletIcon size={40} className="mx-auto mb-4 opacity-20" />
            <p>Nenhuma carteira registrada. Adicione uma para começar a minerar.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {wallets.map(wallet => {
              const coin = SUPPORTED_COINS.find(c => c.id === wallet.coinId);
              return (
                <div key={wallet.id} className="bg-[#121214] border border-zinc-800 rounded-3xl p-6 flex items-center justify-between hover:border-zinc-700 transition-all group">
                  <div className="flex items-center gap-6">
                    <div className="bg-zinc-900 p-3 rounded-2xl">
                      <img src={coin?.image} className="w-10 h-10 rounded-full" alt={coin?.name} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-bold text-lg text-zinc-200">{wallet.label}</h5>
                        <span className="px-2 py-0.5 bg-zinc-800 rounded text-[10px] font-bold text-zinc-500 uppercase tracking-tighter">{coin?.name}</span>
                      </div>
                      <p className="text-sm text-zinc-500 mono flex items-center gap-2 group-hover:text-zinc-300 transition-colors">
                        {wallet.address}
                        <button onClick={() => copyToClipboard(wallet.address)} className="p-1 hover:text-emerald-500" title="Copiar Endereço">
                          <Copy size={12} />
                        </button>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => removeWallet(wallet.id)}
                      className="p-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-xl border border-rose-500/20"
                      title="Remover Carteira"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};


export enum Algorithm {
  SHA256 = 'SHA-256',
  Ethash = 'Ethash',
  Scrypt = 'Scrypt',
  X11 = 'X11',
  CryptoNight = 'CryptoNight',
  RandomX = 'RandomX',
  KawPow = 'KawPow',
  BeamHash = 'BeamHash',
  Blake2b = 'Blake2b',
  Equihash = 'Equihash',
  MTP = 'MTP'
}

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  algorithm: Algorithm;
  image: string;
}

export interface Wallet {
  id: string;
  coinId: string;
  address: string;
  label: string;
}

export interface PoolConfig {
  url: string;
  port: number;
  user: string;
  password?: string;
}

export interface ActiveMiner {
  id: string;
  coinId: string;
  algorithm: Algorithm;
  walletId: string;
  pool: PoolConfig;
  status: 'mining' | 'paused' | 'stopped';
  currentHashrate: number; // in H/s
  totalMined: number;
  startTime?: number;
}

export interface ResourceStats {
  cpuUsage: number;
  gpuUsage: number;
  temp: number;
}

export interface PriceData {
  brl: number;
  usd: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

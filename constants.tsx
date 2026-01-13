
import { Algorithm, Coin } from './types';

export const SUPPORTED_COINS: Coin[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', algorithm: Algorithm.SHA256, image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
  { id: 'ethereum-classic', symbol: 'ETC', name: 'Ethereum Classic', algorithm: Algorithm.Ethash, image: 'https://assets.coingecko.com/coins/images/453/small/ethereum-classic.png' },
  { id: 'litecoin', symbol: 'LTC', name: 'Litecoin', algorithm: Algorithm.Scrypt, image: 'https://assets.coingecko.com/coins/images/2/small/litecoin.png' },
  { id: 'dogecoin', symbol: 'DOGE', name: 'Dogecoin', algorithm: Algorithm.Scrypt, image: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png' },
  { id: 'monero', symbol: 'XMR', name: 'Monero', algorithm: Algorithm.RandomX, image: 'https://assets.coingecko.com/coins/images/69/small/monero.png' },
  { id: 'ravencoin', symbol: 'RVN', name: 'Ravencoin', algorithm: Algorithm.KawPow, image: 'https://assets.coingecko.com/coins/images/3415/small/ravencoin.png' },
  { id: 'zcash', symbol: 'ZEC', name: 'Zcash', algorithm: Algorithm.Equihash, image: 'https://assets.coingecko.com/coins/images/486/small/zcash.png' },
  { id: 'dash', symbol: 'DASH', name: 'Dash', algorithm: Algorithm.X11, image: 'https://assets.coingecko.com/coins/images/19/small/dash.png' },
];

export const ALGO_UNITS: Record<Algorithm, string> = {
  [Algorithm.SHA256]: 'TH/s',
  [Algorithm.Ethash]: 'MH/s',
  [Algorithm.Scrypt]: 'MH/s',
  [Algorithm.X11]: 'GH/s',
  [Algorithm.CryptoNight]: 'KH/s',
  [Algorithm.RandomX]: 'KH/s',
  [Algorithm.KawPow]: 'MH/s',
  [Algorithm.BeamHash]: 'H/s',
  [Algorithm.Blake2b]: 'GH/s',
  [Algorithm.Equihash]: 'KSol/s',
  [Algorithm.MTP]: 'H/s',
};


import { Party, ElectionStats } from './types';

export const PARTIES: Party[] = [
  {
    id: 'mfp',
    name: 'ก้าวไกล',
    nameEn: 'Move Forward',
    color: '#F47920',
    seats: 151,
    prevSeats: 81,
    votes: 14233895,
    votePercentage: 36.2,
    ideology: 'progressive',
    // Added missing candidate and logoUrl
    candidate: 'Pita Limjaroenrat',
    logoUrl: ''
  },
  {
    id: 'pt',
    name: 'เพื่อไทย',
    nameEn: 'Pheu Thai',
    color: '#DA3731',
    seats: 141,
    prevSeats: 136,
    votes: 10865836,
    votePercentage: 27.6,
    ideology: 'liberal',
    // Added missing candidate and logoUrl
    candidate: 'Paetongtarn Shinawatra',
    logoUrl: ''
  },
  {
    id: 'bjt',
    name: 'ภูมิใจไทย',
    nameEn: 'Bhumjaithai',
    color: '#0C1D6E',
    seats: 71,
    prevSeats: 51,
    votes: 1121541,
    votePercentage: 2.8,
    ideology: 'centrist',
    // Added missing candidate and logoUrl
    candidate: 'Anutin Charnvirakul',
    logoUrl: ''
  },
  {
    id: 'pprp',
    name: 'พลังประชารัฐ',
    nameEn: 'Palang Pracharath',
    color: '#0047BB',
    seats: 40,
    prevSeats: 116,
    votes: 530017,
    votePercentage: 1.3,
    ideology: 'conservative',
    // Added missing candidate and logoUrl
    candidate: 'Prawit Wongsuwan',
    logoUrl: ''
  },
  {
    id: 'utn',
    name: 'รวมไทยสร้างชาติ',
    nameEn: 'United Thai Nation',
    color: '#1F295B',
    seats: 36,
    prevSeats: 0,
    votes: 4673691,
    votePercentage: 11.9,
    ideology: 'conservative',
    // Added missing candidate and logoUrl
    candidate: 'Prayut Chan-o-cha',
    logoUrl: ''
  },
  {
    id: 'dem',
    name: 'ประชาธิปัตย์',
    nameEn: 'Democrat',
    color: '#00AEEF',
    seats: 25,
    prevSeats: 53,
    votes: 925349,
    votePercentage: 2.3,
    ideology: 'conservative',
    // Added missing candidate and logoUrl
    candidate: 'Jurin Laksanawisit',
    logoUrl: ''
  },
  {
    id: 'cht',
    name: 'ชาติไทยพัฒนา',
    nameEn: 'Chartthaipattana',
    color: '#FF008A',
    seats: 10,
    prevSeats: 10,
    votes: 192497,
    votePercentage: 0.5,
    ideology: 'centrist',
    // Added missing candidate and logoUrl
    candidate: 'Varawut Silpa-archa',
    logoUrl: ''
  },
  {
    id: 'others',
    name: 'อื่นๆ',
    nameEn: 'Others',
    color: '#4B5563',
    seats: 26,
    prevSeats: 53,
    votes: 6862340,
    votePercentage: 17.4,
    ideology: 'centrist',
    // Added missing candidate and logoUrl
    candidate: 'Various',
    logoUrl: ''
  }
];

export const INITIAL_STATS: ElectionStats = {
  totalSeats: 500,
  majorityThreshold: 251,
  percentageCounted: 99.4,
  lastUpdated: new Date().toISOString(),
  totalVotes: 39500000
};

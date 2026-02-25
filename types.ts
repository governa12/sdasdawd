
export interface Party {
  id: string;
  name: string;
  nameEn?: string;
  color: string;
  seats: number;
  prevSeats: number;
  votes: number;
  votePercentage: number;
  ideology: 'liberal' | 'conservative' | 'centrist' | 'progressive';
  candidate: string;
  logoUrl: string;
}

export interface ElectionStats {
  totalSeats: number;
  majorityThreshold: number;
  percentageCounted: number;
  lastUpdated: string;
  totalVotes: number;
  noVoteStats?: {
    votes: number;
    percentage: number;
  };
}

export interface AnalysedMove {
  ply: number;
  color: string;
  san: string;
  bestMove: string | null;
  centipawnLoss: number | null;
  classification: string | null;
  principalVariation: string[];
}

export interface GameAnalysis {
  id: string;
  depth: number;
  whiteAccuracy: number | null;
  blackAccuracy: number | null;
  totalPositionsAnalysed: number;
  moves: AnalysedMove[];
}

export interface GameSummary {
  id: string;
  white: string | null;
  black: string | null;
  result: string | null;
  playedAt: string | null;
  analyses: Pick<
    GameAnalysis,
    'id' | 'depth' | 'whiteAccuracy' | 'blackAccuracy' | 'totalPositionsAnalysed'
  >[];
}

export interface GameReview extends Omit<GameSummary, 'analyses'> {
  pgn: string;
  analysis?: GameAnalysis;
  analyses?: GameAnalysis[];
}

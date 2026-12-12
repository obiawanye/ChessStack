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
  id?: string;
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

export interface GameReview {
  id?: string;
  white?: string | null;
  black?: string | null;
  result?: string | null;
  playedAt?: string | null;
  pgn: string;
  analysis?: GameAnalysis;
  analyses?: GameAnalysis[];
}

export interface EngineAnalysisResult {
  depth: number;
  accuracy: {
    white: { accuracy: number | null };
    black: { accuracy: number | null };
  };
  totalPositionsAnalysed: number;
  moves: {
    ply: number;
    color: string;
    san: string;
    bestMove: string;
    centipawnLoss: number | null;
    classification: string;
    principalVariation: string[];
  }[];
}

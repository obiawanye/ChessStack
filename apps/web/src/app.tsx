import { useEffect, useState } from 'react';
import { apiRequest } from './api.js';
import AccountPanel from './components/account-panel.js';
import BoardView from './components/board-view.js';
import PgnInput from './components/pgn-input.js';
import type { EngineAnalysisResult, GameReview } from './types.js';

const savedGameIdKey = 'chessstack-saved-game-id';

export default function Web() {
  const [path, setPath] = useState(window.location.pathname);
  const [pgn, setPgn] = useState('');
  const [review, setReview] = useState<GameReview | null>(null);
  const [storageError, setStorageError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savePrompt, setSavePrompt] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<{ user: { id: string } }>('/auth/me')
      .then(() => {
        if (active) setIsAuthenticated(true);
      })
      .catch(() => {
        if (active) setIsAuthenticated(false);
      });

    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    try {
      const savedGameId = window.localStorage.getItem(savedGameIdKey);
      if (window.location.pathname.replace(/\/+$/, '') === '/board' && savedGameId) {
        setIsLoadingReview(true);
        apiRequest<{ game: GameReview }>(`/games/${encodeURIComponent(savedGameId)}`)
          .then(({ game }) => {
            if (!active) return;
            setPgn(game.pgn);
            setReview(game);
          })
          .catch((cause: unknown) => {
            if (active) {
              setReviewLoadError(
                cause instanceof Error ? cause.message : 'Unable to reload this game analysis.',
              );
            }
          })
          .finally(() => {
            if (active) setIsLoadingReview(false);
          });
      }
    } catch (error) {
      console.warn('Unable to read the accepted PGN from browser storage.', error);
      setStorageError(
        'This browser could not save the game. Please enable local storage and try again.',
      );
    }
    return () => {
      active = false;
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const openGame = (game: GameReview) => {
    try {
      if (game.id) {
        window.localStorage.setItem(savedGameIdKey, game.id);
      } else {
        window.localStorage.removeItem(savedGameIdKey);
      }
    } catch (error) {
      console.warn('Unable to save the reviewed game for the board view.', error);
      setStorageError(
        'This browser could not save the game. Please enable local storage and try again.',
      );
    }
    setPgn(game.pgn);
    setReview(game);
    setReviewLoadError('');
    window.history.pushState({}, '', '/board');
    setPath('/board');
  };

  const reviewPgn = async (submittedPgn: string) => {
    const { data } = await apiRequest<{ data: EngineAnalysisResult }>('/analysis', {
      method: 'POST',
      body: JSON.stringify({ pgn: submittedPgn }),
    });
    openGame({
      pgn: submittedPgn,
      analysis: {
        depth: data.depth,
        whiteAccuracy: data.accuracy.white.accuracy,
        blackAccuracy: data.accuracy.black.accuracy,
        totalPositionsAnalysed: data.totalPositionsAnalysed,
        moves: data.moves.map((move) => ({
          ply: move.ply,
          color: move.color,
          san: move.san,
          bestMove: move.bestMove,
          centipawnLoss: move.centipawnLoss,
          classification: move.classification,
          principalVariation: move.principalVariation,
        })),
      },
    });
  };

  const saveReview = async () => {
    if (!isAuthenticated) {
      setSavePrompt(
        'Sign in or create an account to save this analysis. Your current review will be kept.',
      );
      window.history.pushState({}, '', '/');
      setPath('/');
      return;
    }

    setIsSaving(true);
    setReviewLoadError('');
    try {
      const { game } = await apiRequest<{ game: GameReview }>('/games', {
        method: 'POST',
        body: JSON.stringify({ pgn }),
      });
      openGame(game);
    } catch (cause) {
      setReviewLoadError(cause instanceof Error ? cause.message : 'Unable to save this game.');
    } finally {
      setIsSaving(false);
    }
  };

  const returnToImport = () => {
    window.history.pushState({}, '', '/');
    setPath('/');
  };

  useEffect(() => {
    if (!isAuthenticated || !savePrompt) return;
    setSavePrompt('');
    window.history.pushState({}, '', '/board');
    setPath('/board');
  }, [isAuthenticated, savePrompt]);

  const isBoardPage = path.replace(/\/+$/, '') === '/board';

  return (
    <main className="app-shell">
      <header className="app-header">
        <a
          className="brand"
          href="/"
          aria-label="ChessStack home"
          onClick={(event) => {
            event.preventDefault();
            returnToImport();
          }}
        >
          <img className="brand-mark" src="/ChessStack-Favicon.png" alt="" />
          ChessStack
        </a>
      </header>
      <div className="app-content">
        {isBoardPage ? (
          pgn ? (
            <BoardView
              pgn={pgn}
              analysis={review?.analysis ?? review?.analyses?.[0] ?? null}
              analysisLoadError={reviewLoadError}
              isSaving={isSaving}
              onSaveGame={() => void saveReview()}
              onBack={returnToImport}
            />
          ) : isLoadingReview ? (
            <section className="board-error" aria-live="polite">
              <p className="eyebrow">Game review</p>
              <h1>Loading your saved analysis…</h1>
            </section>
          ) : (
            <section className="board-error">
              <p className="eyebrow">PGN viewer</p>
              <h1>No game to show yet.</h1>
              <p>Paste a PGN and analyze it to open the game review.</p>
              <button
                type="button"
                className="pgn-button pgn-paste-button"
                onClick={returnToImport}
              >
                Back to import
              </button>
            </section>
          )
        ) : (
          <section className="page-content">
            <p className="eyebrow">Chess position analysis</p>
            <h1>See the board. Understand the moment.</h1>
            <p className="page-description">
              Analyze any game for free. Create an account only when you want to save reviews.
            </p>
            <div className="home-tools">
              <aside className="pgn-card" aria-label="PGN import">
                <PgnInput onReview={reviewPgn} />
              </aside>
              {review && (
                <button
                  type="button"
                  className="account-text-button return-to-review"
                  onClick={() => {
                    window.history.pushState({}, '', '/board');
                    setPath('/board');
                  }}
                >
                  Return to your current analysis
                </button>
              )}
              {savePrompt && (
                <p className="account-message" role="status">
                  {savePrompt}
                </p>
              )}
              <AccountPanel onOpenGame={openGame} onSessionChange={setIsAuthenticated} />
            </div>
            {storageError && (
              <p className="pgn-status storage-error" role="alert">
                {storageError}
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

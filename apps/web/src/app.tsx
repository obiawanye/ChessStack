import { useEffect, useState } from 'react';
import { apiRequest } from './api.js';
import AccountPanel from './components/account-panel.js';
import BoardView from './components/board-view.js';
import NavMenu from './components/nav-menu.js';
import PgnInput from './components/pgn-input.js';
import type { GameReview } from './types.js';

const acceptedPgnKey = 'chessstack-accepted-pgn';
const savedGameIdKey = 'chessstack-saved-game-id';

export default function Web() {
  const [path, setPath] = useState(window.location.pathname);
  const [pgn, setPgn] = useState('');
  const [review, setReview] = useState<GameReview | null>(null);
  const [storageError, setStorageError] = useState('');
  const [reviewLoadError, setReviewLoadError] = useState('');
  const [isLoadingReview, setIsLoadingReview] = useState(false);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    let active = true;
    try {
      setPgn(window.localStorage.getItem(acceptedPgnKey) ?? '');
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
      window.localStorage.setItem(acceptedPgnKey, game.pgn);
      window.localStorage.setItem(savedGameIdKey, game.id);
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
    const { game } = await apiRequest<{ game: GameReview }>('/games', {
      method: 'POST',
      body: JSON.stringify({ pgn: submittedPgn }),
    });
    openGame(game);
  };

  const returnToImport = () => {
    window.history.pushState({}, '', '/');
    setPath('/');
  };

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
          <span className="brand-mark" aria-hidden="true">
            ♞
          </span>
          ChessStack
        </a>
        <NavMenu />
      </header>
      <div className="app-content">
        {isBoardPage ? (
          pgn ? (
            <BoardView
              pgn={pgn}
              analysis={review?.analysis ?? review?.analyses?.[0] ?? null}
              analysisLoadError={reviewLoadError}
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
              Paste a PGN to save your game and explore its Stockfish analysis move by move.
            </p>
            <div className="home-tools">
              <AccountPanel onOpenGame={openGame} />
              <aside className="pgn-card" aria-label="PGN import">
                <PgnInput onReview={reviewPgn} />
              </aside>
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

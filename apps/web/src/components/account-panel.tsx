import { useEffect, useState, type FormEvent } from 'react';
import { apiRequest } from '../api.js';
import type { GameReview, GameSummary } from '../types.js';

interface User {
  id: string;
  email: string;
  displayName: string | null;
}

interface AccountResponse {
  user: User;
}

interface GamesResponse {
  games: GameSummary[];
}

interface AccountPanelProps {
  onOpenGame: (game: GameReview) => void;
  onSessionChange: (authenticated: boolean) => void;
}

export default function AccountPanel({ onOpenGame, onSessionChange }: AccountPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<GameSummary[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<AccountResponse>('/auth/me')
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          onSessionChange(true);
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;
        onSessionChange(false);
        if (cause instanceof Error && cause.message !== 'Sign in to continue.') {
          setError(cause.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiRequest<GamesResponse>('/games')
      .then(({ games: savedGames }) => {
        if (active) setGames(savedGames);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Unable to load saved games.');
        }
      });
    return () => {
      active = false;
    };
  }, [user?.id]);

  const submitCredentials = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setStatus('');
    setIsBusy(true);
    try {
      const { user: signedInUser } = await apiRequest<AccountResponse>(
        `/auth/${isRegistering ? 'register' : 'login'}`,
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
      );
      setUser(signedInUser);
      onSessionChange(true);
      setPassword('');
      setStatus(isRegistering ? 'Your account is ready.' : 'You are signed in.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in.');
    } finally {
      setIsBusy(false);
    }
  };

  const signOut = async () => {
    setIsBusy(true);
    setError('');
    try {
      await apiRequest<void>('/auth/logout', { method: 'POST' });
      setUser(null);
      onSessionChange(false);
      setGames([]);
      setStatus('You are signed out.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign out.');
    } finally {
      setIsBusy(false);
    }
  };

  const openGame = async (gameId: string) => {
    setIsBusy(true);
    setError('');
    try {
      const { game } = await apiRequest<{ game: GameReview }>(
        `/games/${encodeURIComponent(gameId)}`,
      );
      onOpenGame(game);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load this game.');
    } finally {
      setIsBusy(false);
    }
  };

  const deleteGame = async (gameId: string) => {
    setIsBusy(true);
    setError('');
    try {
      await apiRequest<void>(`/games/${encodeURIComponent(gameId)}`, { method: 'DELETE' });
      setGames((savedGames) => savedGames.filter((game) => game.id !== gameId));
      setStatus('Game deleted.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to delete this game.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <section className="account-card" aria-label="Account and saved games">
      <div className="account-heading">
        <div>
          <p className="eyebrow">Your chess library</p>
          <h2>
            {user ? `Welcome${user.displayName ? `, ${user.displayName}` : ''}` : 'Save your games'}
          </h2>
        </div>
        {user && (
          <button type="button" className="board-button" onClick={signOut} disabled={isBusy}>
            Sign out
          </button>
        )}
      </div>

      {!user ? (
        <>
          <p className="account-secondary-text">
            Game analysis is free. Sign in or create an account to save reviews and revisit them
            later.
          </p>
          <form className="account-form account-form-single" onSubmit={submitCredentials}>
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                minLength={10}
                maxLength={128}
                required
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
              />
            </label>
            <button type="submit" className="pgn-button pgn-paste-button" disabled={isBusy}>
              {isBusy ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}
            </button>
            <button
              type="button"
              className="account-text-button"
              onClick={() => {
                setIsRegistering((registering) => !registering);
                setError('');
                setStatus('');
              }}
            >
              {isRegistering
                ? 'Already have an account? Sign in'
                : 'New to ChessStack? Create an account'}
            </button>
          </form>
        </>
      ) : (
        <div className="account-dashboard">
          <section className="saved-games" aria-label="Saved games">
            <h3>Saved games</h3>
            {games.length === 0 ? (
              <p className="account-secondary-text">No saved games yet.</p>
            ) : (
              games.map((game) => (
                <div className="saved-game-entry" key={game.id}>
                  <button
                    type="button"
                    className="saved-game-row"
                    onClick={() => void openGame(game.id)}
                    disabled={isBusy}
                  >
                    <span>
                      {game.white ?? 'White'} — {game.black ?? 'Black'}
                    </span>
                    <span>{game.result ?? '*'}</span>
                  </button>
                  <button
                    type="button"
                    className="account-text-button"
                    onClick={() => void deleteGame(game.id)}
                    disabled={isBusy}
                    aria-label={`Delete ${game.white ?? 'White'} versus ${game.black ?? 'Black'}`}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
        </div>
      )}
      {(status || error) && (
        <p
          className={`account-message${error ? ' account-message-error' : ''}`}
          role={error ? 'alert' : 'status'}
        >
          {error || status}
        </p>
      )}
    </section>
  );
}

import React, { useState, useEffect } from 'react';
import { LinkedAccount, AccountProvider, CriticalMoment, View, ToastMessage } from './types';
import { getRecentLogs } from './services/logger';
import { APP_NAME } from './constants';
import { persistence } from './services/persistence';
import { ReplayMode } from './components/ReplayMode';
import { RetryMode } from './components/RetryMode';
import { gameAnalysis } from './services/gameAnalysis';
import { useGameLibrary } from './hooks/useGameLibrary';

const Icons = {
  Brain: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
  User: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Bug: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>,
};

const getDisplayOpponent = (gameWhite: string, gameBlack: string, currentUsername?: string): string => {
  if (!currentUsername) return `${gameWhite} vs ${gameBlack}`;

  const normalizedCurrent = currentUsername.toLowerCase();
  const isWhite = gameWhite.toLowerCase() === normalizedCurrent;
  const isBlack = gameBlack.toLowerCase() === normalizedCurrent;

  if (isWhite) return `vs ${gameBlack}`;
  if (isBlack) return `vs ${gameWhite}`;
  return `${gameWhite} vs ${gameBlack}`;
};

const getResultTone = (result: string, gameWhite: string, gameBlack: string, currentUsername?: string): string => {
  if (!currentUsername || result === '1/2-1/2') return 'text-amber-400';

  const normalizedCurrent = currentUsername.toLowerCase();
  const isWhite = gameWhite.toLowerCase() === normalizedCurrent;
  const isBlack = gameBlack.toLowerCase() === normalizedCurrent;

  if ((isWhite && result === '1-0') || (isBlack && result === '0-1')) {
    return 'text-emerald-400';
  }

  if ((isWhite && result === '0-1') || (isBlack && result === '1-0')) {
    return 'text-red-400';
  }

  return 'text-amber-400';
};

interface ImportFormProps {
  provider: AccountProvider;
  label: string;
  onSubmit: (usernameInput: string, provider: AccountProvider) => void;
}

interface NavBarProps {
  active: 'games' | 'profile';
  onNav: React.Dispatch<React.SetStateAction<View>>;
}

interface NavBtnProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

export default function App() {
  // Hooks manage the core domain logic
  const gameLibrary = useGameLibrary();

  // MVP State: view, user, selection tracking
  const [view, setView] = useState<View>(View.ONBOARDING);
  const [user, setUser] = useState<LinkedAccount | null>(null);
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [selectedMoment, setSelectedMoment] = useState<CriticalMoment | null>(null);
  const [loadingState, setLoadingState] = useState<{ status: string, progress: number } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  // Load persisted data on mount
  useEffect(() => {
    try {
      const loadedUser = persistence.loadUser();
      if (loadedUser) {
        setUser(loadedUser);
        setView(View.GAME_LIST);
      }
    } catch (e) { console.error('[App] Load error:', e); }
  }, []);

  // Persist user when changed
  useEffect(() => {
    if (user) persistence.saveUser(user);
  }, [user]);

  const showToast = (text: string, type: 'error' | 'success' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const handleFullReset = () => {
    if (window.confirm("Are you sure? This will delete all local data.")) {
      persistence.clearAll();
      window.location.reload();
    }
  };

  const handleImport = async (usernameInput: string, provider: AccountProvider) => {
    const username = usernameInput.trim();
    if (!username) {
      showToast('Please enter a username', 'error');
      return;
    }

    setLoadingState({ status: `Connecting to ${provider}...`, progress: 10 });
    try {
      const totalGames = await gameLibrary.importGames(username, provider);
      setLoadingState({ status: `Imported ${totalGames} games`, progress: 100 });

      // Save user account
      const newUser: LinkedAccount = {
        provider,
        username: username === 'demo' ? 'Demo User' : username,
        status: 'active',
        lastSyncAt: Date.now()
      };
      setUser(newUser);

      setLoadingState(null);
      setView(View.GAME_LIST);
      showToast(`Imported ${totalGames} games`, 'success');
    } catch (e: unknown) {
      console.error('[App] Import error:', e);
      const message = e instanceof Error ? e.message : 'Import failed';
      showToast(message, 'error');
      setLoadingState(null);
    }
  };

  const handleLogout = () => {
    persistence.clearAll();
    window.location.reload();
  };

  if (loadingState) return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6">
      <div className="w-16 h-16 mb-6 rounded-full border-4 border-slate-800 border-t-cyan-500 animate-spin"></div>
      <h2 className="text-xl text-slate-200 font-semibold mb-2">{loadingState.status}</h2>
    </div>
  );

  const Layout = ({ children }: { children: React.ReactNode }) => (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col items-end pointer-events-none space-y-2">
        {toasts.map(t => (
          <div key={t.id} className={`px-4 py-3 rounded-lg shadow-xl backdrop-blur-md border text-sm font-medium max-w-sm ${t.type === 'error' ? 'bg-red-900/90 border-red-500/50' : 'bg-slate-800/90 border-slate-700'}`}>{t.text}</div>
        ))}
      </div>
      <button onClick={() => setShowDiagnostics(!showDiagnostics)} className="fixed bottom-4 right-4 p-3 bg-slate-900/50 hover:bg-slate-800 text-slate-600 rounded-full z-50 border border-slate-800/50 backdrop-blur-sm transition-all hover:scale-110"><Icons.Bug /></button>
      {showDiagnostics && (
        <div className="fixed inset-0 z-[200] bg-slate-950/95 backdrop-blur p-6 overflow-auto font-mono text-xs">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-800">
            <h2 className="text-lg font-bold text-cyan-500">Diagnostics</h2>
            <button onClick={() => setShowDiagnostics(false)} className="px-4 py-2 bg-slate-800 rounded hover:bg-slate-700 text-slate-300 transition-colors">Close</button>
          </div>
          <div className="mb-6">
            <button onClick={handleFullReset} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg w-full transition-colors">RESET ALL DATA</button>
          </div>
          <div className="space-y-2">
            {getRecentLogs().map((log: any, i: number) => (
              <div key={i} className={`border-l-2 pl-2 py-2 ${log.level === 'error' ? 'border-red-500' : 'border-slate-700'}`}>
                <span className="font-bold mr-2 text-slate-400">{log.event}</span>
                <span className="opacity-70 text-slate-500 break-all">{JSON.stringify(log.data).slice(0, 100)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // ONBOARDING VIEW
  if (view === View.ONBOARDING) return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-8">
          <div className="flex flex-col items-center justify-center gap-3 mb-8">
            <Icons.Brain />
            <h1 className="text-2xl font-bold tracking-tight text-white">{APP_NAME}</h1>
          </div>
          <div className="space-y-4">
            <ImportForm provider="lichess" label="Connect Lichess" onSubmit={handleImport} />
          </div>
          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <button onClick={() => handleImport('demo', 'lichess')} className="text-xs text-slate-500 hover:text-slate-400 transition-colors">Try Demo Mode</button>
          </div>
        </div>
      </div>
    </Layout>
  );

  // GAME_LIST VIEW
  if (view === View.GAME_LIST) {
    return (
      <Layout>
        <div className="min-h-screen pb-20">
          <header className="p-6 border-b border-slate-800">
            <h1 className="text-3xl font-bold text-white mb-2">Your Games</h1>
            <p className="text-slate-400">{gameLibrary.gameCount} games imported</p>
          </header>
          <div className="p-6 space-y-3">
            {gameLibrary.gameCount === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">No games yet. Import from Lichess!</p>
                <button onClick={() => setView(View.ONBOARDING)} className="bg-cyan-500 hover:bg-cyan-400 text-white px-4 py-2 rounded-lg transition-all text-sm">Import Games</button>
              </div>
            ) : (
              gameLibrary.games.map(game => (
                <button
                  key={game.id}
                  onClick={() => { setSelectedGameId(game.id); setSelectedMoment(null); setView(View.GAME_DETAIL); }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-4 text-left hover:border-cyan-500/50 transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start sm:gap-4">
                    <div className="flex-1">
                      <div className="font-semibold text-slate-200">{getDisplayOpponent(game.white, game.black, user?.username)}</div>
                      <div className="text-xs text-slate-500 mt-1">{new Date(game.date).toLocaleDateString()} • {game.timeControl}</div>
                    </div>
                    <div className={`text-lg font-bold sm:text-right ${getResultTone(game.result, game.white, game.black, user?.username)}`}>
                      {game.result}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
          <NavBar active="games" onNav={setView} />
        </div>
      </Layout>
    );
  }

  // GAME_DETAIL VIEW
  if (view === View.GAME_DETAIL) {
    const game = gameLibrary.getGameById(selectedGameId || '');
    if (!game) return <Layout><div className="h-screen flex items-center justify-center p-6"><button onClick={() => setView(View.GAME_LIST)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-6 py-3 rounded-xl transition-all hover:scale-[1.02]">Back</button></div></Layout>;

    return (
      <Layout>
        <div className="min-h-screen pb-20">
          <header className="p-6 border-b border-slate-800">
            <button onClick={() => { setSelectedMoment(null); setView(View.GAME_LIST); }} className="text-sm text-slate-500 hover:text-slate-400 mb-4 transition-colors flex items-center gap-1">← Back</button>
            <h1 className="text-2xl font-bold text-white">{getDisplayOpponent(game.white, game.black, user?.username)}</h1>
            <p className="text-sm text-slate-400 mt-2">{new Date(game.date).toLocaleDateString()} • {game.timeControl}</p>
          </header>
          <div className="p-6 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <p className="text-slate-400 text-sm mb-4">Ready to review this game?</p>
              <div className="space-y-3">
                <button
                  onClick={() => { setSelectedMoment(null); setView(View.REPLAY_MODE); }}
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-lg font-semibold transition-all hover:scale-[1.02] active:scale-95"
                >
                  Replay Mode
                </button>
                <button
                  onClick={() => { setSelectedMoment(null); setView(View.RETRY_MODE); }}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-3 rounded-lg font-semibold transition-all hover:scale-[1.02] active:scale-95 border border-slate-700"
                >
                  Retry Mode
                </button>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
              <h3 className="font-semibold text-slate-200 mb-2">Game Info</h3>
              <div className="space-y-2 text-sm text-slate-400">
                <div>Result: {game.result}</div>
                <div>Rated: {game.rated ? 'Yes' : 'No'}</div>
                <div>Source: {game.source}</div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // REPLAY_MODE VIEW
  if (view === View.REPLAY_MODE) {
    const game = gameLibrary.getGameById(selectedGameId || '');
    if (!game) return <Layout><div className="h-screen flex items-center justify-center p-6"><button onClick={() => setView(View.GAME_LIST)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-6 py-3 rounded-xl transition-all hover:scale-[1.02]">Back</button></div></Layout>;

    return (
      <Layout>
        <ReplayMode
          game={game}
          onBack={() => { setSelectedMoment(null); setView(View.GAME_DETAIL); }}
        />
      </Layout>
    );
  }

  // RETRY_MODE VIEW
  if (view === View.RETRY_MODE) {
    const game = gameLibrary.getGameById(selectedGameId || '');
    if (!game) return <Layout><div className="h-screen flex items-center justify-center p-6"><button onClick={() => setView(View.GAME_LIST)} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-6 py-3 rounded-xl transition-all hover:scale-[1.02]">Back</button></div></Layout>;

    // If moment already selected, show RetryMode
    if (selectedMoment) {
      return (
        <Layout>
          <RetryMode
            game={game}
            moment={selectedMoment}
            onBack={() => { setSelectedMoment(null); setView(View.GAME_DETAIL); }}
          />
        </Layout>
      );
    }

    // Otherwise, show moment selection
    const moments = gameAnalysis.identifyCriticalMoments(game);
    return (
      <Layout>
        <div className="min-h-screen pb-20">
          <header className="p-6 border-b border-slate-800">
            <button onClick={() => { setSelectedMoment(null); setView(View.GAME_DETAIL); }} className="text-sm text-slate-500 hover:text-slate-400 mb-4 transition-colors flex items-center gap-1">← Back</button>
            <h1 className="text-2xl font-bold text-white">Select Moment to Practice</h1>
            <p className="text-sm text-slate-400 mt-2">Found {moments.length} critical moments in this game</p>
          </header>
          <div className="p-6 space-y-3">
            {moments.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400 mb-4">No critical moments identified yet.</p>
                <button onClick={() => { setSelectedMoment(null); setView(View.GAME_DETAIL); }} className="text-slate-500 hover:text-slate-400 text-sm">Go Back</button>
              </div>
            ) : (
              moments.map((moment, idx) => (
                <button
                  key={moment.id}
                  onClick={() => { setSelectedMoment(moment); }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-4 text-left hover:border-cyan-500/50 transition-all"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="font-semibold text-slate-200">Moment #{idx + 1}: {moment.reason}</div>
                      <div className="text-sm text-slate-400 mt-2">{moment.consequence}</div>
                      <div className="text-xs text-slate-500 mt-2">Move {moment.moveNumber}</div>
                    </div>
                    <div className="text-cyan-400 text-lg">→</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </Layout>
    );
  }

  // PROFILE VIEW
  if (view === View.PROFILE) {
    return (
      <Layout>
        <div className="min-h-screen pb-20 p-6">
          <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold text-white">Profile</h1>
            <button onClick={handleLogout} className="text-sm text-red-400 hover:text-red-300 transition-colors">Log Out</button>
          </header>
          {user && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6 flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-800 rounded-full border-2 border-cyan-500 flex items-center justify-center"><Icons.User /></div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">{user.username}</h2>
                <p className="text-sm text-slate-400 capitalize">{user.provider} • {user.status}</p>
                {user.lastSyncAt && (
                  <p className="text-xs text-slate-500 mt-1">Last sync: {new Date(user.lastSyncAt).toLocaleString()}</p>
                )}
              </div>
            </div>
          )}
          <NavBar active="profile" onNav={setView} />
        </div>
      </Layout>
    );
  }

  return <div>Unknown view</div>;
}

const ImportForm: React.FC<ImportFormProps> = ({ provider, label, onSubmit }) => {
  const [val, setVal] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(val, provider); }} className="relative">
      <input
        type="text"
        placeholder="Username"
        value={val}
        onChange={e => setVal(e.target.value)}
        className="w-full bg-slate-950 border border-slate-700 rounded-lg py-4 px-5 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none transition-colors"
      />
      <button
        type="submit"
        disabled={!val.trim()}
        className="absolute right-2 top-2 bottom-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg text-xs text-slate-300 transition-colors border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {label}
      </button>
    </form>
  );
};

const NavBar: React.FC<NavBarProps> = ({ active, onNav }) => (
  <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur border-t border-slate-800 pb-safe pt-3 px-6 flex justify-around z-50">
    <NavBtn icon={<Icons.Brain />} label="Games" active={active === 'games'} onClick={() => onNav(View.GAME_LIST)} />
    <NavBtn icon={<Icons.User />} label="Profile" active={active === 'profile'} onClick={() => onNav(View.PROFILE)} />
  </nav>
);

const NavBtn: React.FC<NavBtnProps> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all hover:scale-110 ${active ? 'text-cyan-400' : 'text-slate-500'}`}
  >
    {icon}
    <span className="text-xs font-medium">{label}</span>
  </button>
);

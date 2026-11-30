import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Trophy, MapPin, Zap, Award, TrendingUp, CheckCircle2, X } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { AnimatePresence, motion } from 'motion/react';
import { TrackLeaderboardAvatars } from '../components/TrackLeaderboardAvatars';
import { UserAvatar } from '../components/UserAvatar';
import { Leaderboard } from '../components/Leaderboard';

export function Home() {
  const location = useLocation();
  const { currentUser } = useAuth();
  const routeNotice = (location.state as { accountNotice?: string } | null)?.accountNotice || null;
  const [accountNotice, setAccountNotice] = useState<string | null>(routeNotice);
  const xpToNextLevel = ((currentUser.level + 1) * 1000) - currentUser.xp;
  const xpProgress = (currentUser.xp / ((currentUser.level + 1) * 1000)) * 100;

  useEffect(() => {
    if (routeNotice) {
      setAccountNotice(routeNotice);
    }
  }, [routeNotice]);

  useEffect(() => {
    if (!accountNotice) return;
    const timer = window.setTimeout(() => setAccountNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [accountNotice]);

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      <AnimatePresence>
        {accountNotice && (
          <motion.div
            key="home-account-notice"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            role="status"
            className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2 font-bold shadow-sm"
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{accountNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setAccountNotice(null)}
              aria-label="Fechar aviso"
              className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header com perfil */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="flex items-center gap-3 sm:gap-4 mb-4">
          <UserAvatar
            src={currentUser.avatar}
            name={currentUser.name}
            className="size-12 sm:size-14 shrink-0 ring-2 ring-white/40 shadow-md"
            fallbackTextClassName="text-lg sm:text-xl"
          />
          <div className="min-w-0 flex-1 flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
              <h2 className="text-[15px] sm:text-xl font-bold leading-tight truncate">
                Olá, {currentUser.name}!
              </h2>
              <div className="flex items-center gap-1.5 text-xs sm:text-sm text-purple-100 font-bold tabular-nums">
                <Zap size={14} className="shrink-0 text-yellow-300" />
                <span>Nível {currentUser.level}</span>
              </div>
            </div>
            <Link 
              to="/perfil"
              className="inline-flex items-center justify-center px-3.5 sm:px-4 min-h-[44px] bg-white/20 rounded-full hover:bg-white/30 transition-colors text-xs sm:text-sm font-medium whitespace-nowrap shrink-0"
            >
              Ver Perfil
            </Link>
          </div>
        </div>

        {/* Barra de XP */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm tabular-nums">
            <span className="font-bold whitespace-nowrap">{currentUser.xp} XP</span>
            <span className="text-purple-100 text-right">{xpToNextLevel} XP para o nível {currentUser.level + 1}</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-yellow-300 to-orange-400"
            />
          </div>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md transition-colors">
          <div className="flex flex-col items-center text-center">
            <MapPin className="text-blue-600 dark:text-blue-400 mb-1.5 sm:mb-2" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{currentUser.totalDistance.toFixed(1)}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">km total</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md transition-colors">
          <div className="flex flex-col items-center text-center">
            <Trophy className="text-yellow-600 dark:text-amber-400 mb-1.5 sm:mb-2" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{currentUser.achievements.length}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">conquistas</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md transition-colors">
          <div className="flex flex-col items-center text-center">
            <Award className="text-purple-600 dark:text-purple-400 mb-1.5 sm:mb-2" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{currentUser.level}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">nível</div>
          </div>
        </div>
      </div>

      {/* Pistas em destaque */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-slate-100">
            <TrendingUp className="shrink-0 text-purple-600 dark:text-purple-400" size={20} />
            Pistas em Destaque
          </h3>
          <Link to="/pistas" className="text-purple-600 dark:text-purple-400 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 hover:underline">
            Ver todas
          </Link>
        </div>

        <div className="space-y-3">
          {mockTracks.slice(0, 3).map((track) => (
            <Link
              key={track.id}
              to={`/pistas/${track.id}`}
              className="block bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 shadow-md hover:shadow-lg transition-all"
            >
              <div className="flex justify-between items-start gap-3 mb-2.5">
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-base text-gray-900 dark:text-slate-100 truncate">{track.name}</h4>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 truncate">por {track.creatorName}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 ${
                  track.difficulty === 'facil' ? 'bg-green-100 dark:bg-green-950/70 text-green-700 dark:text-green-300' :
                  track.difficulty === 'medio' ? 'bg-yellow-100 dark:bg-amber-950/70 text-yellow-700 dark:text-amber-300' :
                  'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
                }`}>
                  {track.difficulty === 'facil' ? 'Fácil' : track.difficulty === 'medio' ? 'Médio' : 'Difícil'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs sm:text-sm text-gray-600 dark:text-slate-400 mb-3">
                <span className="whitespace-nowrap">📍 {track.distance} km</span>
                <span className="whitespace-nowrap">🏔️ {track.terrain}</span>
                <span className="whitespace-nowrap">✅ {track.completions} conclusões</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-gray-100 dark:border-slate-800">
                <span className="text-xs text-gray-500 dark:text-slate-400 font-medium flex items-center gap-1 whitespace-nowrap">
                  <Trophy size={13} className="shrink-0 text-amber-500" />
                  Líderes da pista
                </span>
                <TrackLeaderboardAvatars track={track} />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Ranking de voltas mais rápidas */}
      <Leaderboard limit={5} />
    </div>
  );
}

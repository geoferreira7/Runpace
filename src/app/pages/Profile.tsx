import { Link } from 'react-router';
import { Award, MapPin, Trophy, TrendingUp, Calendar, Activity, Sun, Moon, Monitor, UserPlus } from 'lucide-react';
import { allAchievements, mockRuns } from '../data/mockData';
import { motion } from 'motion/react';
import { UserAvatar } from '../components/UserAvatar';
import { useTheme, ThemePreference } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export function Profile() {
  const { currentUser, isAuthenticated } = useAuth();
  const xpToNextLevel = ((currentUser.level + 1) * 1000) - currentUser.xp;
  const xpProgress = (currentUser.xp / ((currentUser.level + 1) * 1000)) * 100;

  const unlockedAchievements = currentUser.achievements;
  const lockedAchievements = allAchievements.filter(
    a => !unlockedAchievements.find(ua => ua.id === a.id)
  );

  const totalRuns = mockRuns.length;
  const recentRuns = mockRuns.slice(0, 3);
  const { theme, setTheme } = useTheme();

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Claro', icon: Sun },
    { value: 'dark', label: 'Escuro', icon: Moon },
    { value: 'system', label: 'Automático', icon: Monitor },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      {/* Cabeçalho do Perfil */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-col items-center mb-5 sm:mb-6">
          <UserAvatar
            src={currentUser.avatar}
            name={currentUser.name}
            className="size-18 sm:size-20 ring-4 ring-white/30 shadow-lg mb-3"
            fallbackTextClassName="text-2xl"
          />
          <h1 className="text-xl sm:text-2xl font-bold mb-1">{currentUser.name}</h1>
          <div className="flex items-center gap-2 text-purple-100">
            <Trophy size={18} />
            <span className="text-lg sm:text-xl font-bold">Nível {currentUser.level}</span>
          </div>
          {currentUser.favoriteTerrain && (
            <p className="text-xs text-purple-100/90 mt-1">
              Terreno favorito: {currentUser.favoriteTerrain} · Meta {currentUser.weeklyGoalKm || 25} km/sem
            </p>
          )}
        </div>

        {/* Barra de XP */}
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex justify-between gap-2 text-xs sm:text-sm tabular-nums">
            <span className="font-bold whitespace-nowrap">{currentUser.xp} XP</span>
            <span className="text-purple-100 text-right">{xpToNextLevel} XP para próximo nível</span>
          </div>
          <div className="h-3.5 sm:h-4 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-yellow-300 to-orange-400"
            />
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md text-center transition-colors">
          <MapPin className="mx-auto mb-1.5 sm:mb-2 text-blue-600 dark:text-blue-400" size={22} />
          <div className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1 tabular-nums text-gray-900 dark:text-slate-100">{currentUser.totalDistance.toFixed(1)}</div>
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">km corridos</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md text-center transition-colors">
          <Trophy className="mx-auto mb-1.5 sm:mb-2 text-yellow-600 dark:text-amber-400" size={22} />
          <div className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1 tabular-nums text-gray-900 dark:text-slate-100">{currentUser.achievements.length}</div>
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">conquistas</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md text-center transition-colors">
          <TrendingUp className="mx-auto mb-1.5 sm:mb-2 text-green-600 dark:text-emerald-400" size={22} />
          <div className="text-xl sm:text-2xl font-bold mb-0.5 sm:mb-1 tabular-nums text-gray-900 dark:text-slate-100">{totalRuns}</div>
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">corridas</div>
        </div>
      </div>

      {/* Cadastro e Conta */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-slate-100">
              {isAuthenticated ? 'Gerenciar Cadastro' : 'Cadastro de Corredor'}
            </h2>
            <p className="text-sm text-gray-600 dark:text-slate-400">
              {isAuthenticated
                ? `Conectado como ${currentUser.email || currentUser.name}`
                : 'Crie sua conta pessoal ou entre com um cadastro existente'}
            </p>
          </div>
          <Link
            to="/cadastro"
            className="min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 transition-opacity shrink-0"
          >
            <UserPlus size={16} />
            {isAuthenticated ? 'Editar Cadastro' : 'Abrir Cadastros'}
          </Link>
        </div>
      </div>

      {/* Preferências de Aparência */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-slate-100">Aparência</h2>
            <p className="text-sm text-gray-600 dark:text-slate-400">
              Escolha o tema visual do aplicativo
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label="Tema do aplicativo"
            className="grid grid-cols-3 gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl"
          >
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const selected = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(option.value)}
                  className={`min-h-[40px] flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    selected
                      ? 'bg-white dark:bg-slate-700 text-purple-600 dark:text-purple-300 shadow-sm'
                      : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon size={15} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Botão para Histórico Completo */}
      <div>
        <Link
          to="/historico"
          className="block bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Activity size={24} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-bold">Ver Histórico Completo</h3>
                <p className="text-xs sm:text-sm text-white/80 truncate">Análise detalhada de todas as corridas</p>
              </div>
            </div>
            <div className="text-2xl sm:text-3xl shrink-0">→</div>
          </div>
        </Link>
      </div>

      {/* Conquistas Desbloqueadas */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
        <h2 className="text-lg sm:text-xl font-bold mb-3.5 sm:mb-4 flex items-center gap-2 text-gray-900 dark:text-slate-100">
          <Award className="shrink-0 text-purple-600 dark:text-purple-400" size={20} />
          Conquistas Desbloqueadas
        </h2>
        <div className="space-y-3">
          {unlockedAchievements.map((achievement) => (
            <div
              key={achievement.id}
              className="flex items-start gap-3 sm:gap-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/40 dark:to-blue-950/40 rounded-xl"
            >
              <div className="text-2xl sm:text-3xl shrink-0">{achievement.icon}</div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-sm sm:text-base mb-0.5 sm:mb-1 text-gray-900 dark:text-slate-100">{achievement.name}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mb-1">{achievement.description}</p>
                {achievement.unlockedAt && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
                    <Calendar size={12} />
                    Desbloqueada em {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conquistas Bloqueadas */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
        <h2 className="text-lg sm:text-xl font-bold mb-3.5 sm:mb-4 flex items-center gap-2 text-gray-500 dark:text-slate-400">
          <Award className="shrink-0 text-gray-400 dark:text-slate-500" size={20} />
          Conquistas Bloqueadas
        </h2>
        <div className="space-y-3">
          {lockedAchievements.map((achievement) => (
            <div
              key={achievement.id}
              className="flex items-start gap-3 sm:gap-4 p-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl opacity-60"
            >
              <div className="text-2xl sm:text-3xl grayscale shrink-0">{achievement.icon}</div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-sm sm:text-base mb-0.5 sm:mb-1 text-gray-700 dark:text-slate-200">{achievement.name}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">{achievement.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Atividade Recente */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
        <h2 className="text-lg sm:text-xl font-bold mb-3.5 sm:mb-4 flex items-center gap-2 text-gray-900 dark:text-slate-100">
          <Calendar className="shrink-0 text-blue-600 dark:text-blue-400" size={20} />
          Atividade Recente
        </h2>
        <div className="space-y-2.5 sm:space-y-3">
          {recentRuns.map((run, index) => (
            <div key={index} className="flex justify-between items-center gap-3 p-2.5 sm:p-3 border-b border-gray-100 dark:border-slate-800 last:border-0">
              <div className="min-w-0 flex-1">
                <div className="font-bold text-sm sm:text-base mb-0.5 sm:mb-1 text-gray-900 dark:text-slate-100 truncate">{run.trackName}</div>
                <div className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                  {new Date(run.date).toLocaleDateString('pt-BR')} • {Math.floor(run.time)}min • {run.distance}km
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-purple-600 dark:text-purple-400 font-bold text-sm whitespace-nowrap">+{run.xpEarned} XP</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Award, MapPin, Trophy, TrendingUp, Calendar, Activity, UserPlus, CheckCircle2, AlertCircle, LogOut, Save, Settings, ArrowLeft, X } from 'lucide-react';
import { allAchievements, mockRuns } from '../data/mockData';
import { AnimatePresence, motion } from 'motion/react';
import { UserAvatar } from '../components/UserAvatar';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { useAuth } from '../context/AuthContext';
import { AVATAR_PRESETS, TERRAIN_OPTIONS } from '../data/runnerOptions';

export function Profile() {
  const location = useLocation();
  const { currentUser, isAuthenticated, updateAccountProfile, logoutAccount } = useAuth();
  const xpToNextLevel = ((currentUser.level + 1) * 1000) - currentUser.xp;
  const xpProgress = (currentUser.xp / ((currentUser.level + 1) * 1000)) * 100;

  const unlockedAchievements = currentUser.achievements;
  const lockedAchievements = allAchievements.filter(
    a => !unlockedAchievements.find(ua => ua.id === a.id)
  );

  const totalRuns = mockRuns.length;
  const recentRuns = mockRuns.slice(0, 3);

  const routeNotice = (location.state as { accountNotice?: string } | null)?.accountNotice || null;
  const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(Boolean(routeNotice));
  const [editName, setEditName] = useState(currentUser.name);
  const [editTerrain, setEditTerrain] = useState(currentUser.favoriteTerrain || 'Parque');
  const [editGoal, setEditGoal] = useState(String(currentUser.weeklyGoalKm || 25));
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(routeNotice);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  useEffect(() => {
    setEditName(currentUser.name);
    setEditTerrain(currentUser.favoriteTerrain || 'Parque');
    setEditGoal(String(currentUser.weeklyGoalKm || 25));
    setEditAvatar(currentUser.avatar || '');
  }, [currentUser]);

  useEffect(() => {
    if (routeNotice) {
      setProfileSuccess(routeNotice);
      setIsAccountSettingsOpen(true);
    }
  }, [routeNotice]);

  useEffect(() => {
    if (!profileSuccess) return;
    const timer = window.setTimeout(() => {
      setProfileSuccess(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [profileSuccess]);

  useEffect(() => {
    if (!profileError) return;
    const timer = window.setTimeout(() => {
      setProfileError(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [profileError]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    if (editName.trim().length < 2) {
      setProfileError('O nome de exibição deve ter pelo menos 2 caracteres.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateAccountProfile({
        name: editName.trim(),
        favoriteTerrain: editTerrain,
        weeklyGoalKm: Number(editGoal) || 20,
        avatar: editAvatar,
      });
      setProfileSuccess('Dados do perfil atualizados com sucesso.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Erro ao atualizar dados.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    setProfileError(null);
    setProfileSuccess(null);
    setConfirmingLogout(false);
    setIsAccountSettingsOpen(false);
    await logoutAccount();
  };

  const closeSettingsView = () => {
    setProfileError(null);
    setProfileSuccess(null);
    setConfirmingLogout(false);
    setIsAccountSettingsOpen(false);
  };

  if (isAuthenticated && isAccountSettingsOpen) {
    return (
      <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeSettingsView}
            className="min-h-[44px] px-2 -ml-2 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          >
            <ArrowLeft size={16} />
            Voltar ao Perfil
          </button>

          <button
            type="button"
            onClick={closeSettingsView}
            aria-label="Fechar atualização de dados do cadastro"
            title="Fechar atualização de dados"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
          >
            <Settings size={20} className="rotate-45" />
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors space-y-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-slate-100">
              Atualização de Dados do Cadastro
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
              Atualize seu nome de exibição, avatar e metas pessoais
            </p>
          </div>

          <AnimatePresence>
            {profileError && (
              <motion.div
                key="profile-error-toast"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-2 font-medium"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle size={18} className="shrink-0" />
                  <span>{profileError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileError(null)}
                  aria-label="Fechar aviso"
                  className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
                >
                  <X size={15} />
                </button>
              </motion.div>
            )}

            {profileSuccess && (
              <motion.div
                key="profile-success-toast"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                role="status"
                className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2 font-bold"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 size={18} className="shrink-0" />
                  <span>{profileSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileSuccess(null)}
                  aria-label="Fechar aviso"
                  className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
                >
                  <X size={15} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
              <UserAvatar
                src={editAvatar}
                name={editName || currentUser.name}
                className="size-16 ring-2 ring-purple-200 dark:ring-purple-800"
                fallbackTextClassName="text-xl"
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-2">
                  Avatar do perfil
                </div>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_PRESETS.map((preset) => {
                    const selected = editAvatar === preset.url;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setEditAvatar(preset.url)}
                        title={preset.label}
                        aria-label={preset.label}
                        className={`rounded-full p-0.5 transition-all ${
                          selected
                            ? 'ring-2 ring-purple-600 scale-105'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <UserAvatar
                          src={preset.url}
                          name={editName || preset.label}
                          className="size-9"
                          fallbackTextClassName="text-xs"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-edit-name" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Nome de exibição
                </label>
                <input
                  id="profile-edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={60}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  E-mail cadastrado
                </label>
                <div className="w-full min-h-[44px] px-3.5 py-2.5 bg-gray-50 dark:bg-slate-950/60 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-800 rounded-xl text-sm flex items-center truncate">
                  {currentUser.email || 'Não informado'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-edit-terrain" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Terreno favorito
                </label>
                <select
                  id="profile-edit-terrain"
                  value={editTerrain}
                  onChange={(e) => setEditTerrain(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {TERRAIN_OPTIONS.map((terrain) => (
                    <option key={terrain} value={terrain}>
                      {terrain}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="profile-edit-goal" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Meta semanal (km)
                </label>
                <input
                  id="profile-edit-goal"
                  type="number"
                  min={1}
                  max={500}
                  value={editGoal}
                  onChange={(e) => setEditGoal(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-sm hover:opacity-95 transition-all disabled:opacity-60 shadow-sm"
            >
              <Save size={16} />
              {savingProfile ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </form>

          <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setConfirmingLogout(true)}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center gap-2 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
            >
              <LogOut size={16} />
              Sair da Conta
            </button>
          </div>
        </div>

        <LogoutConfirmModal
          open={confirmingLogout}
          onCancel={() => setConfirmingLogout(false)}
          onConfirm={handleLogout}
        />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      {/* Cabeçalho do Perfil */}
      <div className="relative bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => setIsAccountSettingsOpen(true)}
            aria-expanded={isAccountSettingsOpen}
            aria-label="Atualizar dados do cadastro"
            title="Atualizar dados do cadastro"
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Settings size={20} />
          </button>
        ) : (
          <Link
            to="/cadastro"
            aria-label="Atualizar dados do cadastro"
            title="Atualizar dados do cadastro"
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Settings size={20} />
          </Link>
        )}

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

      {/* Prompt de Cadastro quando não conectado */}
      {!isAuthenticated && (
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-slate-100">
                Cadastro de Corredor
              </h2>
              <p className="text-sm text-gray-600 dark:text-slate-400">
                Crie sua conta pessoal ou entre com um cadastro existente para editar seus dados aqui
              </p>
            </div>
            <Link
              to="/cadastro"
              className="min-h-[44px] px-4 py-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs sm:text-sm font-bold shadow-sm hover:opacity-95 transition-opacity shrink-0"
            >
              <UserPlus size={16} />
              Abrir Cadastros
            </Link>
          </div>
        </div>
      )}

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

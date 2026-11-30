import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from '../components/UserAvatar';

type AuthTab = 'cadastro' | 'entrar' | 'editar';

const TERRAIN_OPTIONS = ['Parque', 'Montanha', 'Praia', 'Urbano', 'Trilha', 'Pista'];

const AVATAR_PRESETS = [
  {
    label: 'Iniciais',
    url: '',
  },
  {
    label: 'Corredor 1',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  },
  {
    label: 'Corredor 2',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  {
    label: 'Corredor 3',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  },
  {
    label: 'Corredor 4',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  },
  {
    label: 'Corredor 5',
    url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  },
];

export function Register() {
  const {
    currentUser,
    isAuthenticated,
    runners,
    loadingRunners,
    registerAccount,
    loginAccount,
    updateAccountProfile,
    logoutAccount,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthTab>(isAuthenticated ? 'editar' : 'cadastro');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [runnerSearch, setRunnerSearch] = useState('');

  // Campos de novo cadastro
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [favoriteTerrain, setFavoriteTerrain] = useState('Parque');
  const [weeklyGoalKm, setWeeklyGoalKm] = useState('25');
  const [avatar, setAvatar] = useState('');

  // Campos de login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Campos de edição
  const [editName, setEditName] = useState(currentUser.name);
  const [editTerrain, setEditTerrain] = useState(currentUser.favoriteTerrain || 'Parque');
  const [editGoal, setEditGoal] = useState(String(currentUser.weeklyGoalKm || 25));
  const [editAvatar, setEditAvatar] = useState(currentUser.avatar || '');

  useEffect(() => {
    if (isAuthenticated) {
      setEditName(currentUser.name);
      setEditTerrain(currentUser.favoriteTerrain || 'Parque');
      setEditGoal(String(currentUser.weeklyGoalKm || 25));
      setEditAvatar(currentUser.avatar || '');
    }
  }, [isAuthenticated, currentUser]);

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Informe seu nome completo com pelo menos 2 caracteres.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Informe um endereço de e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('As senhas digitadas não coincidem.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await registerAccount({
        name: trimmedName,
        email: trimmedEmail,
        password,
        favoriteTerrain,
        weeklyGoalKm: Number(weeklyGoalKm) || 20,
        avatar,
      });
      setPassword('');
      setConfirmPassword('');
      setActiveTab('editar');
      setSuccessMessage(`Cadastro realizado! Bem-vindo ao RunPace, ${created.name}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao cadastrar conta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage('Preencha seu e-mail e senha para entrar.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginAccount({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      setLoginPassword('');
      setActiveTab('editar');
      setSuccessMessage(`Sessão iniciada como ${user.name}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'E-mail ou senha inválidos.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (editName.trim().length < 2) {
      setErrorMessage('O nome deve ter pelo menos 2 caracteres.');
      return;
    }

    setSubmitting(true);
    try {
      await updateAccountProfile({
        name: editName.trim(),
        favoriteTerrain: editTerrain,
        weeklyGoalKm: Number(editGoal) || 20,
        avatar: editAvatar,
      });
      setSuccessMessage('Dados do cadastro atualizados com sucesso.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    await logoutAccount();
    setActiveTab('cadastro');
    setSuccessMessage('Você saiu da sua conta.');
  };

  const filteredRunners = useMemo(() => {
    const q = runnerSearch.trim().toLowerCase();
    if (!q) return runners;
    return runners.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.favoriteTerrain.toLowerCase().includes(q)
    );
  }, [runners, runnerSearch]);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5 sm:space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 mb-2"
          >
            <ArrowLeft size={16} />
            Voltar ao início
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-slate-100">
            Cadastro de Corredores
          </h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-0.5">
            Crie sua conta, acesse seu perfil ou consulte os corredores registrados no RunPace
          </p>
        </div>

        {/* Sessão atual */}
        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl px-4 py-2.5 shadow-sm">
          <UserAvatar
            src={currentUser.avatar}
            name={currentUser.name}
            className="size-10"
            fallbackTextClassName="text-sm"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-gray-900 dark:text-slate-100 truncate">
              {currentUser.name}
            </div>
            <div className="text-xs text-gray-500 dark:text-slate-400">
              {isAuthenticated ? 'Conta conectada' : 'Perfil demonstrativo'}
            </div>
          </div>
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-2 min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <LogOut size={14} />
              Sair
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Coluna principal: Formulários de Cadastro / Login / Edição */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-md">
          {/* Abas */}
          <div className="flex flex-wrap gap-1.5 p-1 bg-gray-100 dark:bg-slate-800 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => handleTabChange('cadastro')}
              className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'cadastro'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <UserPlus size={16} />
              Novo Cadastro
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('entrar')}
              className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'entrar'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                  : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <LogIn size={16} />
              Entrar
            </button>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => handleTabChange('editar')}
                className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'editar'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <UserCheck size={16} />
                Meu Cadastro
              </button>
            )}
          </div>

          {/* Alertas */}
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 font-medium"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 size={18} className="shrink-0" />
                <span>{successMessage}</span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold">
                <Link to="/" className="underline hover:no-underline">
                  Ir para Início
                </Link>
                <Link to="/perfil" className="underline hover:no-underline">
                  Ver Perfil
                </Link>
                <Link to="/chat" className="underline hover:no-underline">
                  Abrir Chat
                </Link>
              </div>
            </div>
          )}

          {/* Formulário: Novo Cadastro */}
          {activeTab === 'cadastro' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Prévia e Avatar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
                <UserAvatar
                  src={avatar}
                  name={name || 'Novo Corredor'}
                  className="size-16 ring-2 ring-purple-200 dark:ring-purple-800"
                  fallbackTextClassName="text-xl"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-gray-700 dark:text-slate-300 mb-2">
                    Escolha seu avatar
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_PRESETS.map((preset) => {
                      const selected = avatar === preset.url;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setAvatar(preset.url)}
                          title={preset.label}
                          aria-label={preset.label}
                          className={`rounded-full p-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                            selected
                              ? 'ring-2 ring-purple-600 scale-105'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                        >
                          <UserAvatar
                            src={preset.url}
                            name={name || preset.label}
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
                  <label htmlFor="reg-name" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Nome completo
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Ana Paula Costa"
                    maxLength={60}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label htmlFor="reg-email" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    E-mail
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    maxLength={120}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Senha (mín. 6 caracteres)
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Crie uma senha"
                      minLength={6}
                      maxLength={128}
                      required
                      className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Confirmar senha
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    minLength={6}
                    maxLength={128}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-terrain" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Terreno favorito
                  </label>
                  <select
                    id="reg-terrain"
                    value={favoriteTerrain}
                    onChange={(e) => setFavoriteTerrain(e.target.value)}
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
                  <label htmlFor="reg-goal" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Meta semanal (km)
                  </label>
                  <input
                    id="reg-goal"
                    type="number"
                    min={1}
                    max={500}
                    value={weeklyGoalKm}
                    onChange={(e) => setWeeklyGoalKm(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-sm hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 shadow-md"
              >
                {submitting ? 'Cadastrando...' : 'Criar Cadastro'}
              </button>
            </form>
          )}

          {/* Formulário: Entrar */}
          {activeTab === 'entrar' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  E-mail cadastrado
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Senha
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Sua senha"
                    required
                    className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    aria-label={showLoginPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200"
                  >
                    {showLoginPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-sm hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 shadow-md"
              >
                {submitting ? 'Entrando...' : 'Entrar na Conta'}
              </button>
            </form>
          )}

          {/* Formulário: Editar Meu Cadastro */}
          {activeTab === 'editar' && isAuthenticated && (
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-gray-100 dark:border-slate-800">
                <UserAvatar
                  src={editAvatar}
                  name={editName || currentUser.name}
                  className="size-16 ring-2 ring-purple-200 dark:ring-purple-800"
                  fallbackTextClassName="text-xl"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-500 dark:text-slate-400 mb-1">
                    {currentUser.email}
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

              <div>
                <label htmlFor="edit-name" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                  Nome exibido
                </label>
                <input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={60}
                  required
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-terrain" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Terreno favorito
                  </label>
                  <select
                    id="edit-terrain"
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
                  <label htmlFor="edit-goal" className="block text-xs font-bold text-gray-700 dark:text-slate-300 mb-1.5">
                    Meta semanal (km)
                  </label>
                  <input
                    id="edit-goal"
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
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold text-sm hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-60 shadow-md"
              >
                {submitting ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </form>
          )}
        </div>

        {/* Coluna secundária: Corredores Cadastrados */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-md">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-lg font-bold flex items-center gap-2 text-gray-900 dark:text-slate-100">
              <Users size={19} className="text-purple-600 dark:text-purple-400" />
              Corredores Cadastrados
            </h2>
            <span className="text-xs text-gray-500 dark:text-slate-400 tabular-nums">
              {runners.length} contas
            </span>
          </div>

          <div className="relative mb-4">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
            />
            <input
              type="search"
              value={runnerSearch}
              onChange={(e) => setRunnerSearch(e.target.value)}
              placeholder="Buscar por nome ou terreno..."
              aria-label="Buscar corredores cadastrados"
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {loadingRunners ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-slate-400">
              Carregando corredores...
            </div>
          ) : filteredRunners.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-slate-400">
              Nenhum corredor encontrado.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-800 max-h-[440px] overflow-y-auto pr-1">
              {filteredRunners.map((runner) => {
                const isSelf = isAuthenticated && runner.id === currentUser.id;
                return (
                  <div
                    key={runner.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={runner.avatar}
                        name={runner.name}
                        className="size-10 shrink-0"
                        fallbackTextClassName="text-xs"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-gray-900 dark:text-slate-100 truncate">
                          {runner.name}
                          {isSelf && (
                            <span className="ml-1.5 text-xs font-medium text-purple-600 dark:text-purple-400">
                              (Você)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-slate-400 truncate tabular-nums">
                          {runner.favoriteTerrain} · Meta {runner.weeklyGoalKm} km/sem
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-xs font-bold text-gray-800 dark:text-slate-200">
                        Nível {runner.level}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        {runner.totalDistance.toFixed(1)} km
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

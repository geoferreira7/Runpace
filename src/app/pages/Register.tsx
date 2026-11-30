import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from '../components/UserAvatar';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { AVATAR_PRESETS, TERRAIN_OPTIONS } from '../data/runnerOptions';

type AuthTab = 'cadastro' | 'entrar';

export function Register() {
  const navigate = useNavigate();
  const {
    currentUser,
    isAuthenticated,
    registerAccount,
    loginAccount,
    logoutAccount,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AuthTab>('cadastro');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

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

  useEffect(() => {
    if (!errorMessage) return;
    const timer = window.setTimeout(() => {
      setErrorMessage(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [errorMessage]);

  const handleTabChange = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMessage(null);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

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
      navigate('/criar-pista', {
        state: {
          accountNotice: `Cadastro realizado! Bem-vindo ao RunPace, ${created.name}.`,
        },
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao cadastrar conta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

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
      navigate('/', {
        state: {
          accountNotice: `Sessão iniciada como ${user.name}.`,
        },
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'E-mail ou senha inválidos.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setErrorMessage(null);
    setConfirmingLogout(false);
    await logoutAccount();
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-5 sm:space-y-6">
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
            Cadastro de Corredor
          </h1>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-0.5">
            Crie sua conta ou entre com um cadastro existente
          </p>
        </div>

        {isAuthenticated && (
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
                Conta conectada
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfirmingLogout(true)}
              className="ml-1 min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-medium text-gray-700 dark:text-slate-300 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
            >
              <LogOut size={14} />
              Sair
            </button>
          </div>
        )}
      </div>

      <LogoutConfirmModal
        open={confirmingLogout}
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={handleLogout}
      />

      {isAuthenticated && (
        <div className="bg-purple-50 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-800/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-sm text-purple-900 dark:text-purple-100">
            Você já está conectado. Gerencie seu nome de exibição e preferências na aba de perfil.
          </div>
          <Link
            to="/perfil"
            className="min-h-[42px] px-4 py-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs sm:text-sm font-bold shrink-0"
          >
            <UserCheck size={16} />
            Ir para Perfil
          </Link>
        </div>
      )}

      {/* Formulários de Cadastro / Login */}
      <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-md">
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
        </div>

        {/* Alertas temporários */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              key="register-error-toast"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center justify-between gap-2 font-medium"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle size={18} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                aria-label="Fechar aviso"
                className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
              >
                <X size={15} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Formulário: Novo Cadastro */}
        {activeTab === 'cadastro' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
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
                  Nome de exibição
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
      </div>
    </div>
  );
}

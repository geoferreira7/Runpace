import { useEffect, useRef } from 'react';
import { Link, useLocation, useOutlet } from 'react-router';
import { Home, Map, Trophy, User, Plus, Moon, Sun, MessageCircle, UserPlus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { UserAvatar } from './UserAvatar';
import runpaceLogoMark from '../../assets/images/runpace_logo_mark_transparent.png';

const navItems = [
  {
    to: '/',
    label: 'Início',
    icon: Home,
    isActive: (path: string) => path === '/',
  },
  {
    to: '/pistas',
    label: 'Pistas',
    icon: Map,
    isActive: (path: string) => path === '/pistas' || path.startsWith('/pistas/'),
  },
  {
    to: '/criar-pista',
    label: 'Criar',
    icon: Plus,
    isActive: (path: string) => path === '/criar-pista',
  },
  {
    to: '/desafios',
    label: 'Desafios',
    icon: Trophy,
    isActive: (path: string) => path === '/desafios',
  },
  {
    to: '/perfil',
    label: 'Perfil',
    icon: User,
    isActive: (path: string) => path === '/perfil' || path === '/historico',
  },
];

const pageVariants = {
  enter: (direction: number) => ({
    x: direction * 18,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction * -18,
    opacity: 0,
  }),
};

export function Layout() {
  const location = useLocation();
  const outlet = useOutlet();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { currentUser, isAuthenticated } = useAuth();
  const { totalUnread } = useChat();

  const currentIndex = navItems.findIndex((item) => item.isActive(location.pathname));
  const prevStateRef = useRef({ index: currentIndex, path: location.pathname });

  let direction = 1;
  if (currentIndex !== -1 && prevStateRef.current.index !== -1) {
    if (currentIndex !== prevStateRef.current.index) {
      direction = currentIndex > prevStateRef.current.index ? 1 : -1;
    } else if (location.pathname !== prevStateRef.current.path) {
      direction = location.pathname.length >= prevStateRef.current.path.length ? 1 : -1;
    }
  } else if (prevStateRef.current.path.startsWith('/chat') && !location.pathname.startsWith('/chat')) {
    direction = -1;
  } else if (
    location.pathname.startsWith('/chat') &&
    prevStateRef.current.path.startsWith('/chat/') &&
    location.pathname === '/chat'
  ) {
    direction = -1;
  }

  const isChatRoute = location.pathname === '/chat' || location.pathname.startsWith('/chat/');
  const isRunningRoute = location.pathname.startsWith('/correr/');

  useEffect(() => {
    prevStateRef.current = { index: currentIndex, path: location.pathname };
  }, [currentIndex, location.pathname]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-gray-900 dark:text-slate-100 transition-colors duration-200">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-gray-200 dark:border-slate-800 shadow-sm transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between gap-8">
            <Link
              to="/"
              aria-label="RunPace - Início"
              className="inline-flex items-center min-h-[44px] px-1 shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <img
                src={runpaceLogoMark}
                alt="RunPace"
                referrerPolicy="no-referrer"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={resolvedTheme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                title={resolvedTheme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                {resolvedTheme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {isAuthenticated ? (
                <div
                  aria-label={currentUser.name}
                  title={currentUser.name}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl"
                >
                  <UserAvatar
                    src={currentUser.avatar}
                    name={currentUser.name}
                    className="size-8 ring-2 ring-purple-200 dark:ring-purple-800"
                    fallbackTextClassName="text-xs"
                  />
                </div>
              ) : (
                <Link
                  to="/cadastro"
                  aria-label="Cadastros"
                  title="Cadastros"
                  className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                    location.pathname === '/cadastro'
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                      : 'text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <UserPlus size={20} />
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="relative max-w-7xl mx-auto pb-24 overflow-x-hidden">
        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <motion.div
            key={location.pathname}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="w-full"
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Chat Bubble */}
      {!isChatRoute && !isRunningRoute && (
        <Link
          to="/chat"
          aria-label="Abrir chat"
          title="Chat com grupos e amizades"
          className="fixed right-4 bottom-20 sm:right-6 sm:bottom-22 z-40 size-14 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
        >
          <MessageCircle size={25} strokeWidth={2.2} />
          {totalUnread > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900 tabular-nums shadow-sm">
              {totalUnread > 9 ? '9+' : totalUnread}
            </span>
          )}
        </Link>
      )}

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-gray-200 dark:border-slate-800 shadow-lg transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-2 sm:px-4">
          <div className="flex justify-around items-center h-16">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.isActive(location.pathname);

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[64px] sm:min-w-[78px] h-12 px-3 rounded-full transition-colors duration-150 ${
                    active
                      ? 'text-white'
                      : 'text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-active-pill"
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 shadow-md"
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center">
                    <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
                  </span>
                  <span className={`relative z-10 text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}

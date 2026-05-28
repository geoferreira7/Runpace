import { Outlet, Link, useLocation } from 'react-router';
import { Home, Map, Trophy, User, Plus } from 'lucide-react';

export function Layout() {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏃</span>
            <h1 className="text-xl">RunPace</h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto pb-20">
        <Outlet />
      </div>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around items-center h-16">
            <Link
              to="/"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive('/') ? 'text-purple-600' : 'text-gray-600 hover:text-purple-500'
              }`}
            >
              <Home size={24} />
              <span className="text-xs">Início</span>
            </Link>

            <Link
              to="/pistas"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive('/pistas') ? 'text-purple-600' : 'text-gray-600 hover:text-purple-500'
              }`}
            >
              <Map size={24} />
              <span className="text-xs">Pistas</span>
            </Link>

            <Link
              to="/criar-pista"
              className="flex flex-col items-center gap-1 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg transform hover:scale-105 transition-transform"
            >
              <Plus size={28} />
              <span className="text-xs">Criar</span>
            </Link>

            <Link
              to="/desafios"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive('/desafios') ? 'text-purple-600' : 'text-gray-600 hover:text-purple-500'
              }`}
            >
              <Trophy size={24} />
              <span className="text-xs">Desafios</span>
            </Link>

            <Link
              to="/perfil"
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive('/perfil') ? 'text-purple-600' : 'text-gray-600 hover:text-purple-500'
              }`}
            >
              <User size={24} />
              <span className="text-xs">Perfil</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}

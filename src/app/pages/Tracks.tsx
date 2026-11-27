import { useState } from 'react';
import { Link } from 'react-router';
import { Search, Filter } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { TrackLeaderboardAvatars } from '../components/TrackLeaderboardAvatars';

export function Tracks() {
  const [searchTerm, setSearchTerm] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('todas');

  const filteredTracks = mockTracks.filter(track => {
    const matchesSearch = track.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         track.terrain.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === 'todas' || track.difficulty === difficultyFilter;
    return matchesSearch && matchesDifficulty;
  });

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2 text-gray-900 dark:text-slate-100">🗺️ Explorar Pistas</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">Descubra novos circuitos para correr</p>
      </div>

      {/* Busca e filtros */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-slate-500" size={20} />
          <input
            type="text"
            placeholder="Buscar pistas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl border border-gray-200 dark:border-slate-800 focus:ring-2 focus:ring-purple-500 focus:border-transparent shadow-sm transition-colors"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setDifficultyFilter('todas')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'todas'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            <Filter size={16} className="inline mr-1" />
            Todas
          </button>
          <button
            onClick={() => setDifficultyFilter('facil')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'facil'
                ? 'bg-green-600 text-white'
                : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            😊 Fácil
          </button>
          <button
            onClick={() => setDifficultyFilter('medio')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'medio'
                ? 'bg-yellow-600 text-white'
                : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            😐 Médio
          </button>
          <button
            onClick={() => setDifficultyFilter('dificil')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'dificil'
                ? 'bg-red-600 text-white'
                : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800'
            }`}
          >
            😤 Difícil
          </button>
        </div>
      </div>

      {/* Lista de pistas */}
      <div className="space-y-4">
        {filteredTracks.map((track) => (
          <Link
            key={track.id}
            to={`/pistas/${track.id}`}
            className="block bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md hover:shadow-xl transition-all"
          >
            <div className="flex justify-between items-start gap-3 mb-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-base sm:text-lg font-bold mb-0.5 sm:mb-1 text-gray-900 dark:text-slate-100 truncate">{track.name}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 truncate">por {track.creatorName}</p>
              </div>
              <span className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 ${
                track.difficulty === 'facil' ? 'bg-green-100 dark:bg-green-950/70 text-green-700 dark:text-green-300' :
                track.difficulty === 'medio' ? 'bg-yellow-100 dark:bg-amber-950/70 text-yellow-800 dark:text-amber-300' :
                'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
              }`}>
                {track.difficulty === 'facil' ? 'Fácil' : track.difficulty === 'medio' ? 'Médio' : 'Difícil'}
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3">
              <div className="text-center p-2 bg-purple-50 dark:bg-purple-950/40 rounded-lg">
                <div className="text-base sm:text-lg text-purple-600 dark:text-purple-300 font-bold tabular-nums">{track.distance}</div>
                <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">km</div>
              </div>
              <div className="text-center p-2 bg-blue-50 dark:bg-blue-950/40 rounded-lg">
                <div className="text-base sm:text-lg text-blue-600 dark:text-blue-300 font-bold tabular-nums">{track.bestTime || '-'}</div>
                <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">melhor tempo</div>
              </div>
              <div className="text-center p-2 bg-green-50 dark:bg-emerald-950/40 rounded-lg">
                <div className="text-base sm:text-lg text-green-600 dark:text-emerald-300 font-bold tabular-nums">{track.completions}</div>
                <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400">conclusões</div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400 min-w-0">
                <span className="px-2.5 sm:px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 rounded-full text-xs whitespace-nowrap">
                  🏔️ {track.terrain}
                </span>
              </div>
              <TrackLeaderboardAvatars track={track} />
            </div>
          </Link>
        ))}

        {filteredTracks.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-slate-400">
            <p className="text-lg font-bold mb-2">Nenhuma pista encontrada</p>
            <p className="text-sm">Tente ajustar seus filtros de busca</p>
          </div>
        )}
      </div>
    </div>
  );
}

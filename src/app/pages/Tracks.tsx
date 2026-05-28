import { useState } from 'react';
import { Link } from 'react-router';
import { Search, Filter } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { motion } from 'motion/react';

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
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl mb-2">🗺️ Explorar Pistas</h1>
        <p className="text-gray-600">Descubra novos circuitos para correr</p>
      </motion.div>

      {/* Busca e filtros */}
      <div className="space-y-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="relative"
        >
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar pistas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent shadow-sm"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-2 overflow-x-auto pb-2"
        >
          <button
            onClick={() => setDifficultyFilter('todas')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'todas'
                ? 'bg-purple-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200'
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
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            😊 Fácil
          </button>
          <button
            onClick={() => setDifficultyFilter('medio')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'medio'
                ? 'bg-yellow-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            😐 Médio
          </button>
          <button
            onClick={() => setDifficultyFilter('dificil')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
              difficultyFilter === 'dificil'
                ? 'bg-red-600 text-white'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            😤 Difícil
          </button>
        </motion.div>
      </div>

      {/* Lista de pistas */}
      <div className="space-y-4">
        {filteredTracks.map((track, index) => (
          <motion.div
            key={track.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <Link 
              to={`/pistas/${track.id}`}
              className="block bg-white rounded-2xl p-5 shadow-md hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg mb-1">{track.name}</h3>
                  <p className="text-sm text-gray-600">por {track.creatorName}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  track.difficulty === 'facil' ? 'bg-green-100 text-green-700' :
                  track.difficulty === 'medio' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {track.difficulty === 'facil' ? 'Fácil' : track.difficulty === 'medio' ? 'Médio' : 'Difícil'}
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="text-center p-2 bg-purple-50 rounded-lg">
                  <div className="text-lg">{track.distance}</div>
                  <div className="text-xs text-gray-600">km</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                  <div className="text-lg">{track.bestTime || '-'}</div>
                  <div className="text-xs text-gray-600">melhor tempo</div>
                </div>
                <div className="text-center p-2 bg-green-50 rounded-lg">
                  <div className="text-lg">{track.completions}</div>
                  <div className="text-xs text-gray-600">conclusões</div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="px-3 py-1 bg-gray-100 rounded-full">
                  🏔️ {track.terrain}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}

        {filteredTracks.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">Nenhuma pista encontrada</p>
            <p className="text-sm">Tente ajustar seus filtros de busca</p>
          </div>
        )}
      </div>
    </div>
  );
}

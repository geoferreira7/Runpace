import { Link } from 'react-router';
import { Trophy, MapPin, Zap, Award, TrendingUp } from 'lucide-react';
import { mockUser, mockTracks } from '../data/mockData';
import { motion } from 'motion/react';

export function Home() {
  const xpToNextLevel = ((mockUser.level + 1) * 1000) - mockUser.xp;
  const xpProgress = (mockUser.xp / ((mockUser.level + 1) * 1000)) * 100;

  return (
    <div className="p-6 space-y-6">
      {/* Header com perfil */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-6 text-white shadow-xl"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="text-5xl">{mockUser.avatar}</div>
            <div>
              <h2 className="text-2xl">Olá, {mockUser.name}!</h2>
              <div className="flex items-center gap-2 text-purple-100">
                <Zap size={16} />
                <span>Nível {mockUser.level}</span>
              </div>
            </div>
          </div>
          <Link 
            to="/perfil"
            className="px-4 py-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            Ver Perfil
          </Link>
        </div>

        {/* Barra de XP */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>{mockUser.xp} XP</span>
            <span>{xpToNextLevel} XP para o nível {mockUser.level + 1}</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full bg-gradient-to-r from-yellow-300 to-orange-400"
            />
          </div>
        </div>
      </motion.div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-4 shadow-md"
        >
          <div className="flex flex-col items-center">
            <MapPin className="text-blue-600 mb-2" size={24} />
            <div className="text-2xl">{mockUser.totalDistance.toFixed(1)}</div>
            <div className="text-xs text-gray-600">km total</div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-4 shadow-md"
        >
          <div className="flex flex-col items-center">
            <Trophy className="text-yellow-600 mb-2" size={24} />
            <div className="text-2xl">{mockUser.achievements.length}</div>
            <div className="text-xs text-gray-600">conquistas</div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-4 shadow-md"
        >
          <div className="flex flex-col items-center">
            <Award className="text-purple-600 mb-2" size={24} />
            <div className="text-2xl">{mockUser.level}</div>
            <div className="text-xs text-gray-600">nível</div>
          </div>
        </motion.div>
      </div>

      {/* Pistas em destaque */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl flex items-center gap-2">
            <TrendingUp className="text-purple-600" />
            Pistas em Destaque
          </h3>
          <Link to="/pistas" className="text-purple-600 text-sm hover:underline">
            Ver todas
          </Link>
        </div>

        <div className="space-y-3">
          {mockTracks.slice(0, 3).map((track, index) => (
            <motion.div
              key={track.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
            >
              <Link 
                to={`/pistas/${track.id}`}
                className="block bg-white rounded-2xl p-4 shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-medium">{track.name}</h4>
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
                <div className="flex gap-4 text-sm text-gray-600">
                  <span>📍 {track.distance} km</span>
                  <span>🏔️ {track.terrain}</span>
                  <span>✅ {track.completions} conclusões</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Call to action */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Link
          to="/criar-pista"
          className="block bg-gradient-to-r from-orange-500 to-pink-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-shadow"
        >
          <h3 className="text-xl mb-2">🎨 Crie sua própria pista!</h3>
          <p className="text-white/90">
            Projete um circuito personalizado e desafie outros corredores
          </p>
        </Link>
      </motion.div>
    </div>
  );
}

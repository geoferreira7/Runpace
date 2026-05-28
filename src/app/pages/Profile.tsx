import { Link } from 'react-router';
import { Award, MapPin, Trophy, TrendingUp, Calendar, Activity } from 'lucide-react';
import { mockUser, allAchievements, mockRuns } from '../data/mockData';
import { motion } from 'motion/react';

export function Profile() {
  const xpToNextLevel = ((mockUser.level + 1) * 1000) - mockUser.xp;
  const xpProgress = (mockUser.xp / ((mockUser.level + 1) * 1000)) * 100;

  const unlockedAchievements = mockUser.achievements;
  const lockedAchievements = allAchievements.filter(
    a => !unlockedAchievements.find(ua => ua.id === a.id)
  );

  const totalRuns = mockRuns.length;
  const recentRuns = mockRuns.slice(0, 3);

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho do Perfil */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-6 text-white shadow-xl"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="text-6xl mb-3">{mockUser.avatar}</div>
          <h1 className="text-2xl mb-1">{mockUser.name}</h1>
          <div className="flex items-center gap-2 text-purple-100">
            <Trophy size={20} />
            <span className="text-xl">Nível {mockUser.level}</span>
          </div>
        </div>

        {/* Barra de XP */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>{mockUser.xp} XP</span>
            <span>{xpToNextLevel} XP para próximo nível</span>
          </div>
          <div className="h-4 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full bg-gradient-to-r from-yellow-300 to-orange-400"
            />
          </div>
        </div>
      </motion.div>

      {/* Estatísticas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-4"
      >
        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <MapPin className="mx-auto mb-2 text-blue-600" size={28} />
          <div className="text-2xl mb-1">{mockUser.totalDistance.toFixed(1)}</div>
          <div className="text-xs text-gray-600">km corridos</div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <Trophy className="mx-auto mb-2 text-yellow-600" size={28} />
          <div className="text-2xl mb-1">{mockUser.achievements.length}</div>
          <div className="text-xs text-gray-600">conquistas</div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-md text-center">
          <TrendingUp className="mx-auto mb-2 text-green-600" size={28} />
          <div className="text-2xl mb-1">{totalRuns}</div>
          <div className="text-xs text-gray-600">corridas</div>
        </div>
      </motion.div>

      {/* Botão para Histórico Completo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Link
          to="/historico"
          className="block bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity size={28} />
              <div>
                <h3 className="text-lg">Ver Histórico Completo</h3>
                <p className="text-sm text-white/80">Análise detalhada de todas as corridas</p>
              </div>
            </div>
            <div className="text-3xl">→</div>
          </div>
        </Link>
      </motion.div>

      {/* Conquistas Desbloqueadas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-6 shadow-md"
      >
        <h2 className="text-xl mb-4 flex items-center gap-2">
          <Award className="text-purple-600" />
          Conquistas Desbloqueadas
        </h2>
        <div className="space-y-3">
          {unlockedAchievements.map((achievement) => (
            <div
              key={achievement.id}
              className="flex items-start gap-4 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl"
            >
              <div className="text-3xl">{achievement.icon}</div>
              <div className="flex-1">
                <h3 className="font-medium mb-1">{achievement.name}</h3>
                <p className="text-sm text-gray-600 mb-1">{achievement.description}</p>
                {achievement.unlockedAt && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={12} />
                    Desbloqueada em {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Conquistas Bloqueadas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-2xl p-6 shadow-md"
      >
        <h2 className="text-xl mb-4 flex items-center gap-2 text-gray-500">
          <Award className="text-gray-400" />
          Conquistas Bloqueadas
        </h2>
        <div className="space-y-3">
          {lockedAchievements.map((achievement) => (
            <div
              key={achievement.id}
              className="flex items-start gap-4 p-3 bg-gray-50 rounded-xl opacity-60"
            >
              <div className="text-3xl grayscale">{achievement.icon}</div>
              <div className="flex-1">
                <h3 className="font-medium mb-1 text-gray-700">{achievement.name}</h3>
                <p className="text-sm text-gray-600">{achievement.description}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Atividade Recente */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 shadow-md"
      >
        <h2 className="text-xl mb-4 flex items-center gap-2">
          <Calendar className="text-blue-600" />
          Atividade Recente
        </h2>
        <div className="space-y-3">
          {recentRuns.map((run, index) => (
            <div key={index} className="flex justify-between items-center p-3 border-b border-gray-100 last:border-0">
              <div>
                <div className="font-medium mb-1">{run.trackName}</div>
                <div className="text-sm text-gray-600">
                  {new Date(run.date).toLocaleDateString('pt-BR')} • {Math.floor(run.time)}min • {run.distance}km
                </div>
              </div>
              <div className="text-right">
                <div className="text-purple-600">+{run.xpEarned} XP</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

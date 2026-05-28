import { useParams, useNavigate, useLocation } from 'react-router';
import { Trophy, MapPin, Timer, Zap, Heart, Flame, TrendingUp, Share2, Home } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function RunCompleted() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const track = mockTracks.find(t => t.id === id);
  
  const runData = location.state || {
    time: 0,
    distance: 0,
    calories: 0,
    avgHeartRate: 0
  };

  if (!track) {
    return <div className="p-6">Pista não encontrada</div>;
  }

  const timeInMinutes = runData.time / 60;
  const pace = runData.distance > 0 ? timeInMinutes / runData.distance : 0;
  const speed = runData.distance > 0 ? (runData.distance / timeInMinutes) * 60 : 0;
  const xpEarned = Math.round(runData.distance * 50);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Dados simulados de ritmo por km
  const paceData = Array.from({ length: Math.floor(runData.distance) }, (_, i) => ({
    km: i + 1,
    pace: pace + (Math.random() - 0.5) * 0.5,
    heartRate: runData.avgHeartRate + Math.random() * 20 - 10
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Celebração */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="text-center py-8"
        >
          <div className="text-8xl mb-4">🎉</div>
          <h1 className="text-3xl mb-2">Parabéns!</h1>
          <p className="text-gray-600">Você concluiu a corrida</p>
        </motion.div>

        {/* XP Ganho */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-6 text-white text-center shadow-xl"
        >
          <Trophy className="mx-auto mb-3 text-yellow-300" size={48} />
          <div className="text-5xl mb-2">+{xpEarned} XP</div>
          <div className="text-white/80">Experiência ganha</div>
        </motion.div>

        {/* Nome da Pista */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-md text-center"
        >
          <h2 className="text-2xl mb-2">{track.name}</h2>
          <p className="text-gray-600">{track.terrain} • {track.difficulty}</p>
        </motion.div>

        {/* Estatísticas Principais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Timer className="text-purple-600" size={28} />
              <span className="text-sm text-gray-600">Tempo</span>
            </div>
            <div className="text-3xl mb-1">{formatTime(runData.time)}</div>
            <div className="text-xs text-gray-500">
              {track.bestTime && runData.time / 60 < track.bestTime ? '🏆 Novo recorde!' : 'Tempo total'}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="text-blue-600" size={28} />
              <span className="text-sm text-gray-600">Distância</span>
            </div>
            <div className="text-3xl mb-1">{runData.distance.toFixed(2)}</div>
            <div className="text-xs text-gray-500">quilômetros</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Zap className="text-yellow-600" size={28} />
              <span className="text-sm text-gray-600">Ritmo Médio</span>
            </div>
            <div className="text-3xl mb-1">{pace.toFixed(2)}</div>
            <div className="text-xs text-gray-500">min/km</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <TrendingUp className="text-green-600" size={28} />
              <span className="text-sm text-gray-600">Velocidade</span>
            </div>
            <div className="text-3xl mb-1">{speed.toFixed(1)}</div>
            <div className="text-xs text-gray-500">km/h</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Flame className="text-orange-600" size={28} />
              <span className="text-sm text-gray-600">Calorias</span>
            </div>
            <div className="text-3xl mb-1">{runData.calories}</div>
            <div className="text-xs text-gray-500">kcal queimadas</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <Heart className="text-red-600" size={28} />
              <span className="text-sm text-gray-600">FC Média</span>
            </div>
            <div className="text-3xl mb-1">{runData.avgHeartRate}</div>
            <div className="text-xs text-gray-500">bpm</div>
          </div>
        </motion.div>

        {/* Gráfico de Ritmo */}
        {paceData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <h3 className="text-lg mb-4">Ritmo por Quilômetro</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={paceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="km" 
                  label={{ value: 'Km', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  label={{ value: 'Ritmo (min/km)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="pace" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Frequência Cardíaca */}
        {paceData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <h3 className="text-lg mb-4">Frequência Cardíaca</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={paceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="km" 
                  label={{ value: 'Km', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  label={{ value: 'BPM', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="heartRate" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: '#ef4444' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Botões de Ação */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="space-y-3"
        >
          <button className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <Share2 size={20} />
            Compartilhar Resultado
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow"
          >
            <Home size={20} />
            Voltar ao Início
          </button>
        </motion.div>
      </div>
    </div>
  );
}

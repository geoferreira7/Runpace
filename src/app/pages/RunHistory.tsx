import { Link } from 'react-router';
import { Calendar, MapPin, Timer, Zap, TrendingUp, ArrowLeft } from 'lucide-react';
import { mockRuns } from '../data/mockData';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export function RunHistory() {
  const totalRuns = mockRuns.length;
  const totalDistance = mockRuns.reduce((sum, run) => sum + run.distance, 0);
  const totalTime = mockRuns.reduce((sum, run) => sum + run.time, 0);
  const avgPace = totalDistance > 0 ? totalTime / totalDistance : 0;

  // Dados para gráfico de distância por semana
  const weeklyData = [
    { week: 'Sem 1', distance: 12.5, runs: 3 },
    { week: 'Sem 2', distance: 18.2, runs: 4 },
    { week: 'Sem 3', distance: 15.8, runs: 3 },
    { week: 'Sem 4', distance: 22.3, runs: 5 }
  ];

  const formatTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    if (hrs > 0) {
      return `${hrs}h ${mins}min`;
    }
    return `${mins}min`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link
            to="/perfil"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar
          </Link>
          <h1 className="text-3xl mb-2">📊 Histórico de Corridas</h1>
          <p className="text-gray-600">Acompanhe seu progresso e desempenho</p>
        </motion.div>

        {/* Estatísticas Gerais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-4 gap-4"
        >
          <div className="bg-white rounded-2xl p-4 shadow-md text-center">
            <Calendar className="mx-auto mb-2 text-purple-600" size={24} />
            <div className="text-2xl mb-1">{totalRuns}</div>
            <div className="text-xs text-gray-600">corridas</div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md text-center">
            <MapPin className="mx-auto mb-2 text-blue-600" size={24} />
            <div className="text-2xl mb-1">{totalDistance.toFixed(1)}</div>
            <div className="text-xs text-gray-600">km total</div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md text-center">
            <Timer className="mx-auto mb-2 text-green-600" size={24} />
            <div className="text-2xl mb-1">{formatTime(totalTime)}</div>
            <div className="text-xs text-gray-600">tempo total</div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md text-center">
            <Zap className="mx-auto mb-2 text-yellow-600" size={24} />
            <div className="text-2xl mb-1">{avgPace.toFixed(1)}</div>
            <div className="text-xs text-gray-600">ritmo médio</div>
          </div>
        </motion.div>

        {/* Gráfico de Progresso Semanal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-md"
        >
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="text-purple-600" />
            Progresso Semanal
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis label={{ value: 'Distância (km)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Bar dataKey="distance" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Lista de Corridas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-md"
        >
          <h3 className="text-lg mb-4">Todas as Corridas</h3>
          <div className="space-y-4">
            {mockRuns.map((run, index) => (
              <motion.div
                key={run.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium mb-1">{run.trackName}</h4>
                    <p className="text-sm text-gray-600">
                      {new Date(run.date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                    +{run.xpEarned} XP
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-3 text-center">
                  <div className="p-2 bg-gray-50 rounded-lg">
                    <MapPin size={16} className="mx-auto mb-1 text-gray-600" />
                    <div className="text-sm">{run.distance}</div>
                    <div className="text-xs text-gray-500">km</div>
                  </div>

                  <div className="p-2 bg-gray-50 rounded-lg">
                    <Timer size={16} className="mx-auto mb-1 text-gray-600" />
                    <div className="text-sm">{formatTime(run.time)}</div>
                    <div className="text-xs text-gray-500">tempo</div>
                  </div>

                  <div className="p-2 bg-gray-50 rounded-lg">
                    <Zap size={16} className="mx-auto mb-1 text-gray-600" />
                    <div className="text-sm">{run.avgPace.toFixed(1)}</div>
                    <div className="text-xs text-gray-500">min/km</div>
                  </div>

                  <div className="p-2 bg-gray-50 rounded-lg">
                    <TrendingUp size={16} className="mx-auto mb-1 text-gray-600" />
                    <div className="text-sm">{run.avgSpeed.toFixed(1)}</div>
                    <div className="text-xs text-gray-500">km/h</div>
                  </div>

                  <div className="p-2 bg-gray-50 rounded-lg">
                    <div className="text-lg mb-1">🔥</div>
                    <div className="text-sm">{run.calories}</div>
                    <div className="text-xs text-gray-500">kcal</div>
                  </div>
                </div>

                {run.splits && run.splits.length > 0 && (
                  <details className="mt-3">
                    <summary className="text-sm text-purple-600 cursor-pointer hover:underline">
                      Ver splits detalhados
                    </summary>
                    <div className="mt-3 space-y-2">
                      {run.splits.map((split) => (
                        <div key={split.km} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded">
                          <span className="text-gray-600">Km {split.km}</span>
                          <span className="font-medium">{split.pace.toFixed(2)} min/km</span>
                          <span className="text-gray-500">{Math.floor(split.time / 60)}:{(split.time % 60).toString().padStart(2, '0')}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

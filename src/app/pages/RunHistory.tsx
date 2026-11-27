import { Link } from 'react-router';
import { Calendar, MapPin, Timer, Zap, TrendingUp, ArrowLeft } from 'lucide-react';
import { mockRuns } from '../data/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useTheme } from '../context/ThemeContext';

export function RunHistory() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-gray-900 dark:text-slate-100 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6">
        {/* Header */}
        <div>
          <Link
            to="/perfil"
            className="flex items-center gap-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 mb-3 sm:mb-4 text-sm sm:text-base"
          >
            <ArrowLeft size={20} />
            Voltar
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2">📊 Histórico de Corridas</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">Acompanhe seu progresso e desempenho</p>
        </div>

        {/* Estatísticas Gerais */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md text-center">
            <Calendar className="mx-auto mb-1.5 sm:mb-2 text-purple-600 dark:text-purple-400" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums mb-0.5 sm:mb-1">{totalRuns}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">corridas</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md text-center">
            <MapPin className="mx-auto mb-1.5 sm:mb-2 text-blue-600 dark:text-blue-400" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums mb-0.5 sm:mb-1">{totalDistance.toFixed(1)}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">km total</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md text-center">
            <Timer className="mx-auto mb-1.5 sm:mb-2 text-green-600 dark:text-emerald-400" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums mb-0.5 sm:mb-1">{formatTime(totalTime)}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">tempo total</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md text-center">
            <Zap className="mx-auto mb-1.5 sm:mb-2 text-yellow-600 dark:text-amber-400" size={22} />
            <div className="text-xl sm:text-2xl font-bold tabular-nums mb-0.5 sm:mb-1">{avgPace.toFixed(1)}</div>
            <div className="text-xs text-gray-600 dark:text-slate-400">ritmo médio</div>
          </div>
        </div>

        {/* Gráfico de Progresso Semanal */}
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md">
          <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4 flex items-center gap-2">
            <TrendingUp className="text-purple-600 dark:text-purple-400" />
            Progresso Semanal
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e5e7eb'} />
              <XAxis dataKey="week" tick={{ fill: isDark ? '#94a3b8' : '#4b5563' }} stroke={isDark ? '#475569' : '#9ca3af'} />
              <YAxis
                tick={{ fill: isDark ? '#94a3b8' : '#4b5563' }}
                stroke={isDark ? '#475569' : '#9ca3af'}
                label={{ value: 'Distância (km)', angle: -90, position: 'insideLeft', fill: isDark ? '#94a3b8' : '#4b5563' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0f172a' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e5e7eb',
                  color: isDark ? '#f1f5f9' : '#111827',
                  borderRadius: '0.75rem',
                }}
              />
              <Bar dataKey="distance" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lista de Corridas */}
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md">
          <h3 className="text-base sm:text-lg font-bold mb-3.5 sm:mb-4">Todas as Corridas</h3>
          <div className="space-y-3.5 sm:space-y-4">
            {mockRuns.map((run) => (
              <div
                key={run.id}
                className="border border-gray-200 dark:border-slate-800 rounded-xl p-3.5 sm:p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start gap-2.5 mb-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-sm sm:text-base mb-0.5 sm:mb-1 truncate">{run.trackName}</h4>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                      {new Date(run.date).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <span className="px-2.5 sm:px-3 py-1 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0">
                    +{run.xpEarned} XP
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3 text-center">
                  <div className="p-2 bg-gray-50 dark:bg-slate-800/70 rounded-lg">
                    <MapPin size={15} className="mx-auto mb-1 text-gray-600 dark:text-slate-400" />
                    <div className="text-xs sm:text-sm font-bold tabular-nums">{run.distance}</div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">km</div>
                  </div>

                  <div className="p-2 bg-gray-50 dark:bg-slate-800/70 rounded-lg">
                    <Timer size={15} className="mx-auto mb-1 text-gray-600 dark:text-slate-400" />
                    <div className="text-xs sm:text-sm font-bold tabular-nums">{formatTime(run.time)}</div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">tempo</div>
                  </div>

                  <div className="p-2 bg-gray-50 dark:bg-slate-800/70 rounded-lg">
                    <Zap size={15} className="mx-auto mb-1 text-gray-600 dark:text-slate-400" />
                    <div className="text-xs sm:text-sm font-bold tabular-nums">{run.avgPace.toFixed(1)}</div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">min/km</div>
                  </div>

                  <div className="p-2 bg-gray-50 dark:bg-slate-800/70 rounded-lg">
                    <TrendingUp size={15} className="mx-auto mb-1 text-gray-600 dark:text-slate-400" />
                    <div className="text-xs sm:text-sm font-bold tabular-nums">{run.avgSpeed.toFixed(1)}</div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">km/h</div>
                  </div>

                  <div className="p-2 bg-gray-50 dark:bg-slate-800/70 rounded-lg">
                    <div className="text-sm sm:text-lg leading-none mb-1">🔥</div>
                    <div className="text-xs sm:text-sm font-bold tabular-nums">{run.calories}</div>
                    <div className="text-[11px] sm:text-xs text-gray-500 dark:text-slate-400">kcal</div>
                  </div>
                </div>

                {run.splits && run.splits.length > 0 && (
                  <details className="mt-3">
                    <summary className="text-sm text-purple-600 dark:text-purple-400 cursor-pointer hover:underline">
                      Ver splits detalhados
                    </summary>
                    <div className="mt-3 space-y-2">
                      {run.splits.map((split) => (
                        <div key={split.km} className="flex justify-between items-center text-sm p-2 bg-gray-50 dark:bg-slate-800/70 rounded">
                          <span className="text-gray-600 dark:text-slate-400">Km {split.km}</span>
                          <span className="font-medium">{split.pace.toFixed(2)} min/km</span>
                          <span className="text-gray-500 dark:text-slate-400">{Math.floor(split.time / 60)}:{(split.time % 60).toString().padStart(2, '0')}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

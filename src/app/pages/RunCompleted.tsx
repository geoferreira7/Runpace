import { useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { Trophy, MapPin, Timer, Zap, Heart, Flame, TrendingUp, Share2, Home } from 'lucide-react';
import { mockTracks, mockRuns, recordCompletedRun } from '../data/mockData';
import { motion } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../context/ThemeContext';
import {
  PaceProgressChart,
  PacePoint,
  formatDurationLabel,
} from '../components/PaceProgressChart';

export function RunCompleted() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const track = mockTracks.find(t => t.id === id);
  
  const runData = (location.state as {
    time?: number;
    distance?: number;
    calories?: number;
    avgHeartRate?: number;
    paceHistory?: PacePoint[];
  } | null) || {
    time: 0,
    distance: 0,
    calories: 0,
    avgHeartRate: 0,
    paceHistory: [],
  };

  const safeTime = runData.time || 0;
  const safeDistance = runData.distance || 0;
  const safeCalories = runData.calories || 0;
  const safeHeartRate = runData.avgHeartRate || 0;

  const recordedRef = useRef(false);
  useEffect(() => {
    if (recordedRef.current || !track || safeTime <= 0 || safeDistance <= 0) return;
    recordedRef.current = true;
    recordCompletedRun({
      runId: `run-${Date.now().toString(36)}`,
      trackId: track.id,
      timeSeconds: safeTime,
      distanceKm: safeDistance,
      calories: safeCalories,
      avgHeartRate: safeHeartRate,
    });
  }, [track, safeTime, safeDistance, safeCalories, safeHeartRate]);

  if (!track) {
    return <div className="p-6 text-gray-900 dark:text-slate-100">Pista não encontrada</div>;
  }

  const timeInMinutes = safeTime / 60;
  const pace = safeDistance > 0 ? timeInMinutes / safeDistance : 0;
  const speed = safeDistance > 0 && timeInMinutes > 0 ? (safeDistance / timeInMinutes) * 60 : 0;
  const xpEarned = Math.round(safeDistance * 50);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Progresso do ritmo ao longo da duração da pista
  const durationPaceData: PacePoint[] = (() => {
    if (runData.paceHistory && runData.paceHistory.length >= 2) {
      return runData.paceHistory;
    }

    const matchingRun = mockRuns.find(r => r.trackId === track.id);
    if (matchingRun?.splits && matchingRun.splits.length > 0) {
      let accSec = 0;
      return matchingRun.splits.map(split => {
        accSec += split.time;
        return {
          durationLabel: formatDurationLabel(accSec),
          durationMinutes: Number((accSec / 60).toFixed(1)),
          pace: split.pace,
          distanceKm: split.km,
          label: `Km ${split.km}`,
        };
      });
    }

    const totalSec = safeTime > 10 ? safeTime : (track.bestTime || 30) * 60;
    const basePace = pace > 0 ? pace : (track.bestTime || 30) / Math.max(1, track.distance);
    return Array.from({ length: 6 }, (_, i) => {
      const ratio = (i + 1) / 6;
      const sec = Math.round(totalSec * ratio);
      const offset = Math.sin(ratio * Math.PI * 1.5) * 0.25;
      return {
        durationLabel: formatDurationLabel(sec),
        durationMinutes: Number((sec / 60).toFixed(1)),
        pace: Number(Math.max(3.5, basePace + offset).toFixed(2)),
        distanceKm: Number(((safeDistance > 0 ? safeDistance : track.distance) * ratio).toFixed(2)),
      };
    });
  })();

  // Dados simulados de ritmo/FC por km
  const paceData = Array.from({ length: Math.floor(safeDistance) }, (_, i) => ({
    km: i + 1,
    pace: pace + (Math.random() - 0.5) * 0.5,
    heartRate: safeHeartRate + Math.random() * 20 - 10
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-gray-900 dark:text-slate-100 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-5 sm:space-y-6">
        {/* Celebração */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
          className="text-center py-6 sm:py-8"
        >
          <div className="text-7xl sm:text-8xl mb-3 sm:mb-4">🎉</div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2">Parabéns!</h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">Você concluiu a corrida</p>
        </motion.div>

        {/* XP Ganho */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-5 sm:p-6 text-white text-center shadow-xl"
        >
          <Trophy className="mx-auto mb-2.5 sm:mb-3 text-yellow-300" size={42} />
          <div className="text-4xl sm:text-5xl font-bold tabular-nums mb-1.5 sm:mb-2">+{xpEarned} XP</div>
          <div className="text-sm sm:text-base text-white/80">Experiência ganha</div>
        </motion.div>

        {/* Nome da Pista */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md text-center"
        >
          <h2 className="text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2">{track.name}</h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">{track.terrain} • {track.difficulty}</p>
        </motion.div>

        {/* Estatísticas Principais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-3 sm:gap-4"
        >
          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Timer className="shrink-0 text-purple-600 dark:text-purple-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Tempo</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{formatTime(safeTime)}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">
              {track.bestTime && safeTime > 0 && safeTime / 60 < track.bestTime ? '🏆 Novo recorde!' : 'Tempo total'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <MapPin className="shrink-0 text-blue-600 dark:text-blue-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Distância</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{safeDistance.toFixed(2)}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">quilômetros</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Zap className="shrink-0 text-yellow-600 dark:text-amber-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Ritmo Médio</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{pace.toFixed(2)}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">min/km</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <TrendingUp className="shrink-0 text-green-600 dark:text-emerald-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Velocidade</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{speed.toFixed(1)}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">km/h</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Flame className="shrink-0 text-orange-600 dark:text-orange-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Calorias</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{safeCalories}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">kcal queimadas</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Heart className="shrink-0 text-red-600 dark:text-red-400" size={22} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">FC Média</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold tabular-nums mb-1">{safeHeartRate}</div>
            <div className="text-xs text-gray-500 dark:text-slate-400">bpm</div>
          </div>
        </motion.div>

        {/* Gráfico de Progresso do Ritmo ao Longo da Duração */}
        {durationPaceData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <PaceProgressChart
              data={durationPaceData}
              title="Ritmo em Blocos"
            />
          </motion.div>
        )}

        {/* Frequência Cardíaca */}
        {paceData.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md"
          >
            <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4">Frequência Cardíaca</h3>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={paceData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#e5e7eb'} />
                <XAxis 
                  dataKey="km" 
                  tick={{ fill: isDark ? '#94a3b8' : '#4b5563' }}
                  stroke={isDark ? '#475569' : '#9ca3af'}
                  label={{ value: 'Km', position: 'insideBottom', offset: -5, fill: isDark ? '#94a3b8' : '#4b5563' }}
                />
                <YAxis 
                  tick={{ fill: isDark ? '#94a3b8' : '#4b5563' }}
                  stroke={isDark ? '#475569' : '#9ca3af'}
                  label={{ value: 'BPM', angle: -90, position: 'insideLeft', fill: isDark ? '#94a3b8' : '#4b5563' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#334155' : '#e5e7eb',
                    color: isDark ? '#f1f5f9' : '#111827',
                    borderRadius: '0.75rem',
                  }}
                />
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

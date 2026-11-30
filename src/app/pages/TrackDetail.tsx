import { useParams, useNavigate, Link } from 'react-router';
import { ArrowLeft, Play, Trophy, Clock, MapPin, Users } from 'lucide-react';
import { mockTracks, mockRuns } from '../data/mockData';
import {
  PaceProgressChart,
  PacePoint,
  formatDurationLabel,
} from '../components/PaceProgressChart';
import { Leaderboard } from '../components/Leaderboard';

export function TrackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const track = mockTracks.find(t => t.id === id);

  if (!track) {
    return (
      <div className="p-6 text-gray-900 dark:text-slate-100">
        <p>Pista não encontrada</p>
      </div>
    );
  }

  const trackRun = mockRuns.find(r => r.trackId === track.id);

  const paceChartData: PacePoint[] = (() => {
    if (trackRun?.splits && trackRun.splits.length > 0) {
      let elapsedSec = 0;
      return trackRun.splits.map((split) => {
        elapsedSec += split.time;
        return {
          durationLabel: formatDurationLabel(elapsedSec),
          durationMinutes: Number((elapsedSec / 60).toFixed(1)),
          pace: split.pace,
          distanceKm: split.km,
          label: `Km ${split.km}`,
        };
      });
    }

    const totalMinutes = track.bestTime || Math.max(15, Math.round(track.distance * 6));
    const basePace = track.distance > 0 ? totalMinutes / track.distance : 6.0;
    const segments = Math.max(4, Math.min(8, Math.round(track.distance)));
    const diffAmp = track.difficulty === 'dificil' ? 0.45 : track.difficulty === 'medio' ? 0.28 : 0.15;

    return Array.from({ length: segments }, (_, index) => {
      const progress = (index + 1) / segments;
      const elapsedSec = Math.round(totalMinutes * 60 * progress);
      const wave = Math.sin(progress * Math.PI * 1.5) * diffAmp - progress * 0.12;
      return {
        durationLabel: formatDurationLabel(elapsedSec),
        durationMinutes: Number((elapsedSec / 60).toFixed(1)),
        pace: Number(Math.max(3.5, basePace + wave).toFixed(2)),
        distanceKm: Number((track.distance * progress).toFixed(2)),
        label: `Km ${(track.distance * progress).toFixed(1)}`,
      };
    });
  })();

  return (
    <div className="min-h-screen">
      {/* Header com imagem de fundo */}
      <div className="relative h-64 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600">
        <div className="absolute inset-0 bg-black/20" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 flex items-center gap-2 text-white bg-black/35 px-4 py-2 rounded-full backdrop-blur-sm hover:bg-black/45 transition-colors"
        >
          <ArrowLeft size={20} />
          Voltar
        </button>
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <h1 className="text-3xl mb-2 font-bold drop-shadow-xs">{track.name}</h1>
          <p className="text-white/95">por {track.creatorName}</p>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
        {/* Estatísticas */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md transition-colors">
            <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
              <MapPin className="shrink-0 text-blue-600 dark:text-blue-400" size={20} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Distância</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{track.distance} km</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md transition-colors">
            <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
              <Clock className="shrink-0 text-purple-600 dark:text-purple-400" size={20} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Melhor Tempo</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{track.bestTime || '-'} min</div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md transition-colors">
            <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
              <Trophy className="shrink-0 text-yellow-600 dark:text-amber-400" size={20} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Dificuldade</span>
            </div>
            <span className={`inline-block px-2.5 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-bold ${
              track.difficulty === 'facil' ? 'bg-green-100 dark:bg-green-950/70 text-green-700 dark:text-green-300' :
              track.difficulty === 'medio' ? 'bg-yellow-100 dark:bg-amber-950/70 text-yellow-800 dark:text-amber-300' :
              'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
            }`}>
              {track.difficulty === 'facil' ? '😊 Fácil' : track.difficulty === 'medio' ? '😐 Médio' : '😤 Difícil'}
            </span>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-md transition-colors">
            <div className="flex items-center gap-2 sm:gap-3 mb-1.5 sm:mb-2">
              <Users className="shrink-0 text-green-600 dark:text-emerald-400" size={20} />
              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">Conclusões</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums text-gray-900 dark:text-slate-100">{track.completions}</div>
          </div>
        </div>

        {/* Informações adicionais */}
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
          <h3 className="text-base sm:text-lg font-bold mb-3 text-gray-900 dark:text-slate-100">Detalhes da Pista</h3>
          <div className="space-y-3 text-sm sm:text-base">
            <div className="flex justify-between items-center gap-2 py-2 border-b border-gray-100 dark:border-slate-800">
              <span className="text-gray-600 dark:text-slate-400">Tipo de Terreno</span>
              <span className="font-bold text-gray-900 dark:text-slate-100">🏔️ {track.terrain}</span>
            </div>
            <div className="flex justify-between items-center gap-2 py-2 border-b border-gray-100 dark:border-slate-800">
              <span className="text-gray-600 dark:text-slate-400">Data de Criação</span>
              <span className="font-bold text-gray-900 dark:text-slate-100">{new Date(track.createdAt).toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-center gap-2 py-2">
              <span className="text-gray-600 dark:text-slate-400">XP por Conclusão</span>
              <span className="text-purple-600 dark:text-purple-400 font-bold">+{Math.round(track.distance * 50)} XP</span>
            </div>
          </div>
        </div>

        {/* Botões de ação */}
        <div className="space-y-3">
          <Link
            to={`/correr/${track.id}`}
            className="relative overflow-hidden flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow font-medium"
          >
            <Play size={24} />
            Iniciar Corrida
          </Link>

          <button
            className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-orange-500 to-pink-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow font-medium"
          >
            <Trophy size={24} />
            Criar Desafio
          </button>
        </div>

        {/* Gráfico de Progresso do Ritmo */}
        <PaceProgressChart
          data={paceChartData}
          title="Ritmo na Pista"
        />

        {/* Ranking */}
        <Leaderboard
          trackId={track.id}
          showTrackFilter={false}
          title="Melhores Tempos na Pista"
        />
      </div>
    </div>
  );
}

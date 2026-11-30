import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Timer, Trophy, Zap } from 'lucide-react';
import { mockRuns, mockTracks, mockUser } from '../data/mockData';
import { Run, Track } from '../types';
import { UserAvatar } from './UserAvatar';

export interface LeaderboardEntry {
  key: string;
  runnerName: string;
  avatarUrl: string;
  trackId: string;
  trackName: string;
  distanceKm: number;
  lapTimeMin: number;
  paceMinPerKm: number;
  isCurrentUser: boolean;
  source: 'track' | 'recorded';
}

interface LeaderboardProps {
  trackId?: string;
  tracks?: Track[];
  runs?: Run[];
  title?: string;
  showTrackFilter?: boolean;
  limit?: number;
  className?: string;
}

function formatLapTime(minutes: number): string {
  const totalSeconds = Math.max(1, Math.round(minutes * 60));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (secs === 0) {
    return `${mins}:00 min`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')} min`;
}

function formatPace(paceMinPerKm: number): string {
  if (!Number.isFinite(paceMinPerKm) || paceMinPerKm <= 0) return '-';
  const totalSec = Math.round(paceMinPerKm * 60);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')} /km`;
}

export function buildLeaderboardEntries(
  tracks: Track[],
  runs: Run[],
  selectedTrackId?: string
): LeaderboardEntry[] {
  const targetTracks =
    selectedTrackId && selectedTrackId !== 'all'
      ? tracks.filter((t) => t.id === selectedTrackId)
      : tracks;

  const bestByRunnerAndTrack = new Map<string, LeaderboardEntry>();

  const upsertEntry = (entry: LeaderboardEntry) => {
    const existing = bestByRunnerAndTrack.get(entry.key);
    if (!existing || entry.lapTimeMin < existing.lapTimeMin) {
      bestByRunnerAndTrack.set(entry.key, entry);
    }
  };

  for (const track of targetTracks) {
    const safeDistance = Math.max(0.1, track.distance);

    if (track.topRunners && track.topRunners.length > 0) {
      for (const runner of track.topRunners) {
        if (typeof runner.time !== 'number' || runner.time <= 0) continue;
        const normalizedName = runner.name.trim();
        upsertEntry({
          key: `${track.id}::${normalizedName.toLowerCase()}`,
          runnerName: normalizedName,
          avatarUrl: runner.avatarUrl,
          trackId: track.id,
          trackName: track.name,
          distanceKm: track.distance,
          lapTimeMin: runner.time,
          paceMinPerKm: runner.time / safeDistance,
          isCurrentUser: normalizedName.toLowerCase() === mockUser.name.toLowerCase(),
          source: 'track',
        });
      }
    } else if (typeof track.bestTime === 'number' && track.bestTime > 0) {
      const normalizedCreator = track.creatorName.trim();
      upsertEntry({
        key: `${track.id}::${normalizedCreator.toLowerCase()}`,
        runnerName: normalizedCreator,
        avatarUrl:
          normalizedCreator.toLowerCase() === mockUser.name.toLowerCase()
            ? mockUser.avatar
            : '',
        trackId: track.id,
        trackName: track.name,
        distanceKm: track.distance,
        lapTimeMin: track.bestTime,
        paceMinPerKm: track.bestTime / safeDistance,
        isCurrentUser: normalizedCreator.toLowerCase() === mockUser.name.toLowerCase(),
        source: 'recorded',
      });
    }

    // Integra corridas gravadas pelo usuário na pista correspondente
    const matchingRuns = runs.filter((r) => r.trackId === track.id && r.time > 0);
    for (const run of matchingRuns) {
      const runDistance = Math.max(0.1, run.distance || track.distance);
      upsertEntry({
        key: `${track.id}::${mockUser.name.toLowerCase()}`,
        runnerName: mockUser.name,
        avatarUrl: mockUser.avatar,
        trackId: track.id,
        trackName: track.name,
        distanceKm: runDistance,
        lapTimeMin: run.time,
        paceMinPerKm: run.time / runDistance,
        isCurrentUser: true,
        source: 'recorded',
      });
    }
  }

  const entries = Array.from(bestByRunnerAndTrack.values());

  // Em uma pista específica, ordena pelo menor tempo total; no ranking geral, ordena pelo ritmo mais rápido (min/km)
  const isSingleTrack = Boolean(selectedTrackId && selectedTrackId !== 'all');
  entries.sort((a, b) =>
    isSingleTrack
      ? a.lapTimeMin - b.lapTimeMin
      : a.paceMinPerKm - b.paceMinPerKm || a.lapTimeMin - b.lapTimeMin
  );

  return entries;
}

export function Leaderboard({
  trackId,
  tracks,
  runs,
  title = 'Voltas Mais Rápidas',
  showTrackFilter = true,
  limit,
  className = '',
}: LeaderboardProps) {
  const [selectedTrackId, setSelectedTrackId] = useState<string>(trackId || 'all');
  const [expanded, setExpanded] = useState(false);
  const [, setVersion] = useState(0);

  useEffect(() => {
    if (trackId) {
      setSelectedTrackId(trackId);
    }
  }, [trackId]);

  useEffect(() => {
    const onUpdate = () => setVersion((v) => v + 1);
    window.addEventListener('runpace-data-updated', onUpdate);
    return () => window.removeEventListener('runpace-data-updated', onUpdate);
  }, []);

  const activeTracks = tracks || mockTracks;
  const activeRuns = runs || mockRuns;
  const filterKey = trackId || selectedTrackId;

  const entries = useMemo(
    () => buildLeaderboardEntries(activeTracks, activeRuns, filterKey),
    [activeTracks, activeRuns, filterKey]
  );

  const visibleEntries =
    limit && !expanded ? entries.slice(0, limit) : entries;

  const selectedTrack =
    filterKey !== 'all' ? activeTracks.find((t) => t.id === filterKey) : undefined;

  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors ${className}`}
    >
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 sm:mb-4">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg flex items-center gap-2 font-bold text-gray-900 dark:text-slate-100">
            <Trophy className="shrink-0 text-amber-500 dark:text-amber-400" size={20} />
            <span className="truncate">{title}</span>
          </h3>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            {selectedTrack
              ? `${selectedTrack.name} • ${selectedTrack.distance} km`
              : 'Melhores ritmos e tempos das pistas registradas'}
          </p>
        </div>

        {entries.length > 0 && (
          <span className="text-xs bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 px-2.5 py-1 rounded-full font-bold whitespace-nowrap shrink-0 tabular-nums">
            {entries.length} {entries.length === 1 ? 'registro' : 'registros'}
          </span>
        )}
      </div>

      {/* Filtro por pista gravada */}
      {showTrackFilter && !trackId && activeTracks.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
          <button
            type="button"
            onClick={() => setSelectedTrackId('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
              selectedTrackId === 'all'
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xs'
                : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
            }`}
          >
            Todas as Pistas
          </button>
          {activeTracks.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedTrackId(track.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedTrackId === track.id
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xs'
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              {track.name}
            </button>
          ))}
        </div>
      )}

      {/* Lista de classificação */}
      {visibleEntries.length === 0 ? (
        <div className="text-center py-6 px-3 bg-gray-50 dark:bg-slate-800/60 rounded-xl">
          <Timer className="mx-auto mb-2 text-gray-300 dark:text-slate-600" size={32} />
          <p className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
            Nenhum tempo registrado nesta pista ainda
          </p>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Complete uma corrida nesta pista para inaugurar o ranking!
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleEntries.map((entry, index) => {
            const rank = index + 1;
            const rankBadge =
              rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

            return (
              <div
                key={entry.key}
                className={`flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl transition-colors ${
                  entry.isCurrentUser
                    ? 'bg-purple-50/90 dark:bg-purple-950/35 ring-1 ring-purple-300 dark:ring-purple-700/70'
                    : 'bg-gray-50 dark:bg-slate-800/70 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <span
                    className={`shrink-0 text-center font-bold tabular-nums ${
                      rank <= 3
                        ? 'text-lg sm:text-xl w-6 sm:w-7'
                        : 'text-xs w-6 sm:w-7 text-gray-500 dark:text-slate-400'
                    }`}
                  >
                    {rankBadge}
                  </span>

                  <UserAvatar
                    src={entry.avatarUrl}
                    name={entry.runnerName}
                    className="size-8 sm:size-9 shrink-0 ring-2 ring-white dark:ring-slate-900 shadow-xs"
                    fallbackTextClassName="text-xs"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-gray-900 dark:text-slate-100 text-sm truncate">
                        {entry.runnerName}
                      </span>
                      {entry.isCurrentUser && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold bg-purple-600 text-white rounded-full shrink-0">
                          Você
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 truncate">
                      {!trackId && filterKey === 'all' ? (
                        <Link
                          to={`/pistas/${entry.trackId}`}
                          className="hover:text-purple-600 dark:hover:text-purple-400 truncate font-medium"
                        >
                          {entry.trackName}
                        </Link>
                      ) : (
                        <span>{rank}º Colocado</span>
                      )}
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5 tabular-nums shrink-0">
                        <Zap size={11} className="text-amber-500" />
                        {formatPace(entry.paceMinPerKm)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-purple-600 dark:text-purple-400 font-bold text-sm tabular-nums whitespace-nowrap">
                    {formatLapTime(entry.lapTimeMin)}
                  </div>
                  <div className="text-[11px] text-gray-500 dark:text-slate-400 tabular-nums">
                    {entry.distanceKm.toFixed(1)} km
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {limit && entries.length > limit && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full mt-3 py-2 text-xs font-bold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/30 rounded-xl transition-colors"
        >
          {expanded ? 'Mostrar menos' : `Ver todos (${entries.length})`}
        </button>
      )}
    </div>
  );
}

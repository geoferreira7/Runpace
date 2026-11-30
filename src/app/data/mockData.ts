import { User, Track, Challenge, Achievement, Run } from '../types';

export const mockUser: User = {
  id: '1',
  name: 'Runner Pro',
  level: 12,
  xp: 2450,
  totalDistance: 145.8,
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  achievements: [
    {
      id: '1',
      name: 'Primeira Corrida',
      description: 'Complete sua primeira corrida',
      icon: '🎯',
      unlockedAt: new Date('2026-01-15')
    },
    {
      id: '2',
      name: 'Maratonista',
      description: 'Corra 100km no total',
      icon: '🏅',
      unlockedAt: new Date('2026-02-10')
    },
    {
      id: '3',
      name: 'Criador',
      description: 'Crie sua primeira pista',
      icon: '🎨',
      unlockedAt: new Date('2026-01-20')
    }
  ]
};

export const mockTracks: Track[] = [
  {
    id: '1',
    name: 'Trilha da Montanha',
    distance: 5.5,
    difficulty: 'dificil',
    terrain: 'Montanha',
    creatorId: '1',
    creatorName: 'Runner Pro',
    createdAt: new Date('2026-02-01'),
    bestTime: 35,
    completions: 12,
    elevation: 450,
    checkpoints: [
      { id: 'cp1', name: 'Início da Trilha', distance: 0 },
      { id: 'cp2', name: 'Mirante do Vale', distance: 2.2, description: 'Vista panorâmica' },
      { id: 'cp3', name: 'Pico da Montanha', distance: 3.8, description: 'Ponto mais alto' },
      { id: 'cp4', name: 'Descida Final', distance: 5.0 }
    ],
    topRunners: [
      {
        id: 'r1',
        name: 'Speed Runner',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        time: 35,
        rank: 1
      },
      {
        id: 'r2',
        name: 'Runner Pro',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        time: 38,
        rank: 2
      },
      {
        id: 'r3',
        name: 'City Runner',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        time: 42,
        rank: 3
      }
    ]
  },
  {
    id: '2',
    name: 'Volta no Parque',
    distance: 3.2,
    difficulty: 'facil',
    terrain: 'Parque',
    creatorId: '2',
    creatorName: 'Speed Runner',
    createdAt: new Date('2026-02-15'),
    bestTime: 18,
    completions: 45,
    elevation: 20,
    checkpoints: [
      { id: 'cp1', name: 'Portão Principal', distance: 0 },
      { id: 'cp2', name: 'Lago Central', distance: 1.6, description: 'Zona de descanso' },
      { id: 'cp3', name: 'Bosque das Árvores', distance: 2.5 }
    ],
    topRunners: [
      {
        id: 'r4',
        name: 'Camila Rocha',
        avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
        time: 18,
        rank: 1
      },
      {
        id: 'r5',
        name: 'Lucas Silva',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        time: 19,
        rank: 2
      },
      {
        id: 'r6',
        name: 'Beatriz Ramos',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        time: 21,
        rank: 3
      }
    ]
  },
  {
    id: '3',
    name: 'Circuito Urbano',
    distance: 8.0,
    difficulty: 'medio',
    terrain: 'Urbano',
    creatorId: '3',
    creatorName: 'City Runner',
    createdAt: new Date('2026-02-20'),
    bestTime: 48,
    completions: 28,
    elevation: 80,
    checkpoints: [
      { id: 'cp1', name: 'Praça Central', distance: 0 },
      { id: 'cp2', name: 'Avenida Principal', distance: 2.5 },
      { id: 'cp3', name: 'Ponte do Rio', distance: 4.5 },
      { id: 'cp4', name: 'Parque Municipal', distance: 6.2 }
    ],
    topRunners: [
      {
        id: 'r7',
        name: 'Gabriel Souza',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        time: 48,
        rank: 1
      },
      {
        id: 'r8',
        name: 'Juliana Dias',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        time: 51,
        rank: 2
      },
      {
        id: 'r9',
        name: 'Felipe Santos',
        avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
        time: 53,
        rank: 3
      }
    ]
  },
  {
    id: '4',
    name: 'Praia ao Amanhecer',
    distance: 6.5,
    difficulty: 'medio',
    terrain: 'Praia',
    creatorId: '1',
    creatorName: 'Runner Pro',
    createdAt: new Date('2026-02-25'),
    bestTime: 40,
    completions: 19,
    elevation: 15,
    checkpoints: [
      { id: 'cp1', name: 'Início da Orla', distance: 0 },
      { id: 'cp2', name: 'Pier dos Pescadores', distance: 2.0 },
      { id: 'cp3', name: 'Ponta das Rochas', distance: 4.5 },
      { id: 'cp4', name: 'Retorno', distance: 6.5 }
    ],
    topRunners: [
      {
        id: 'r10',
        name: 'Runner Pro',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        time: 40,
        rank: 1
      },
      {
        id: 'r11',
        name: 'Mariana Costa',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        time: 42,
        rank: 2
      },
      {
        id: 'r12',
        name: 'Rodrigo Lima',
        avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
        time: 45,
        rank: 3
      }
    ]
  }
];

export const mockRuns: Run[] = [
  {
    id: '1',
    trackId: '4',
    trackName: 'Praia ao Amanhecer',
    userId: '1',
    time: 40,
    distance: 6.5,
    date: new Date('2026-02-26T06:30:00'),
    xpEarned: 325,
    avgPace: 6.15,
    avgSpeed: 9.75,
    calories: 520,
    elevationGain: 15,
    heartRateAvg: 145,
    heartRateMax: 168,
    splits: [
      { km: 1, time: 368, pace: 6.13 },
      { km: 2, time: 372, pace: 6.20 },
      { km: 3, time: 365, pace: 6.08 },
      { km: 4, time: 370, pace: 6.17 },
      { km: 5, time: 375, pace: 6.25 },
      { km: 6, time: 368, pace: 6.13 }
    ]
  },
  {
    id: '2',
    trackId: '1',
    trackName: 'Trilha da Montanha',
    userId: '1',
    time: 38,
    distance: 5.5,
    date: new Date('2026-02-24T07:00:00'),
    xpEarned: 275,
    avgPace: 6.91,
    avgSpeed: 8.68,
    calories: 485,
    elevationGain: 450,
    heartRateAvg: 158,
    heartRateMax: 182,
    splits: [
      { km: 1, time: 385, pace: 6.42 },
      { km: 2, time: 420, pace: 7.0 },
      { km: 3, time: 435, pace: 7.25 },
      { km: 4, time: 410, pace: 6.83 },
      { km: 5, time: 390, pace: 6.5 }
    ]
  },
  {
    id: '3',
    trackId: '2',
    trackName: 'Volta no Parque',
    userId: '1',
    time: 19,
    distance: 3.2,
    date: new Date('2026-02-22T18:30:00'),
    xpEarned: 160,
    avgPace: 5.94,
    avgSpeed: 10.1,
    calories: 245,
    elevationGain: 20,
    heartRateAvg: 138,
    heartRateMax: 155,
    splits: [
      { km: 1, time: 355, pace: 5.92 },
      { km: 2, time: 358, pace: 5.97 },
      { km: 3, time: 360, pace: 6.0 }
    ]
  },
  {
    id: '4',
    trackId: '3',
    trackName: 'Circuito Urbano',
    userId: '1',
    time: 52,
    distance: 8.0,
    date: new Date('2026-02-20T17:00:00'),
    xpEarned: 400,
    avgPace: 6.5,
    avgSpeed: 9.23,
    calories: 680,
    elevationGain: 80,
    heartRateAvg: 142,
    heartRateMax: 165,
    splits: [
      { km: 1, time: 385, pace: 6.42 },
      { km: 2, time: 390, pace: 6.5 },
      { km: 3, time: 388, pace: 6.47 },
      { km: 4, time: 392, pace: 6.53 },
      { km: 5, time: 390, pace: 6.5 },
      { km: 6, time: 395, pace: 6.58 },
      { km: 7, time: 388, pace: 6.47 },
      { km: 8, time: 392, pace: 6.53 }
    ]
  }
];

export const mockChallenges: Challenge[] = [
  {
    id: '1',
    trackId: '1',
    trackName: 'Trilha da Montanha',
    challengerId: '2',
    challengerName: 'Speed Runner',
    challengedId: '1',
    challengedName: 'Runner Pro',
    status: 'aceito',
    challengerTime: 38,
    reward: 500
  },
  {
    id: '2',
    trackId: '3',
    trackName: 'Circuito Urbano',
    challengerId: '3',
    challengerName: 'City Runner',
    status: 'aberto',
    challengerTime: 50,
    reward: 300
  }
];

export const allAchievements: Achievement[] = [
  { id: '1', name: 'Primeira Corrida', description: 'Complete sua primeira corrida', icon: '🎯' },
  { id: '2', name: 'Maratonista', description: 'Corra 100km no total', icon: '🏅' },
  { id: '3', name: 'Criador', description: 'Crie sua primeira pista', icon: '🎨' },
  { id: '4', name: 'Velocista', description: 'Complete uma corrida em tempo recorde', icon: '⚡' },
  { id: '5', name: 'Desafiante', description: 'Vença 10 desafios', icon: '🏆' },
  { id: '6', name: 'Explorador', description: 'Complete 20 pistas diferentes', icon: '🗺️' },
  { id: '7', name: 'Persistente', description: 'Corra 7 dias seguidos', icon: '🔥' },
  { id: '8', name: 'Mestre', description: 'Alcance o nível 50', icon: '👑' }
];

const CUSTOM_TRACKS_STORAGE_KEY = 'runpace-custom-tracks';
const CUSTOM_RUNS_STORAGE_KEY = 'runpace-custom-runs';

function notifyDataUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('runpace-data-updated'));
  }
}

try {
  if (typeof window !== 'undefined') {
    const savedRaw = window.localStorage.getItem(CUSTOM_TRACKS_STORAGE_KEY);
    if (savedRaw) {
      const savedTracks = JSON.parse(savedRaw) as Track[];
      if (Array.isArray(savedTracks)) {
        for (const t of savedTracks.reverse()) {
          if (!mockTracks.some((existing) => existing.id === t.id)) {
            mockTracks.unshift({
              ...t,
              createdAt: new Date(t.createdAt),
            });
          }
        }
      }
    }

    const savedRunsRaw = window.localStorage.getItem(CUSTOM_RUNS_STORAGE_KEY);
    if (savedRunsRaw) {
      const savedRuns = JSON.parse(savedRunsRaw) as Run[];
      if (Array.isArray(savedRuns)) {
        for (const r of savedRuns.reverse()) {
          if (!mockRuns.some((existing) => existing.id === r.id)) {
            mockRuns.unshift({
              ...r,
              date: new Date(r.date),
            });
            const targetTrack = mockTracks.find((t) => t.id === r.trackId);
            if (targetTrack) {
              targetTrack.completions += 1;
              if (!targetTrack.bestTime || r.time < targetTrack.bestTime) {
                targetTrack.bestTime = Number(r.time.toFixed(2));
              }
            }
          }
        }
      }
    }
  }
} catch {
  // Ignore invalid storage entries
}

export function addCustomTrack(track: Track): void {
  const initialRunners =
    track.bestTime && track.bestTime > 0
      ? [
          {
            id: `r-${track.id}`,
            name: track.creatorName,
            avatarUrl: mockUser.avatar,
            time: track.bestTime,
            rank: 1,
          },
        ]
      : undefined;

  const trackWithRunners: Track = {
    ...track,
    topRunners: track.topRunners || initialRunners,
  };

  mockTracks.unshift(trackWithRunners);
  try {
    if (typeof window !== 'undefined') {
      const savedRaw = window.localStorage.getItem(CUSTOM_TRACKS_STORAGE_KEY);
      const currentSaved: Track[] = savedRaw ? JSON.parse(savedRaw) : [];
      window.localStorage.setItem(
        CUSTOM_TRACKS_STORAGE_KEY,
        JSON.stringify([trackWithRunners, ...currentSaved])
      );
    }
  } catch {
    // Ignore storage quota errors
  }
  notifyDataUpdated();
}

export function recordCompletedRun(params: {
  runId: string;
  trackId: string;
  timeSeconds: number;
  distanceKm: number;
  calories: number;
  avgHeartRate?: number;
}): void {
  const { runId, trackId, timeSeconds, distanceKm, calories, avgHeartRate } = params;
  if (timeSeconds <= 0 || distanceKm <= 0) return;
  if (mockRuns.some((r) => r.id === runId)) return;

  const track = mockTracks.find((t) => t.id === trackId);
  if (!track) return;

  const timeMinutes = Number(Math.max(0.1, timeSeconds / 60).toFixed(2));
  const avgPace = Number((timeMinutes / distanceKm).toFixed(2));
  const avgSpeed = Number(((distanceKm / timeMinutes) * 60).toFixed(2));

  const newRun: Run = {
    id: runId,
    trackId: track.id,
    trackName: track.name,
    userId: mockUser.id,
    time: timeMinutes,
    distance: Number(distanceKm.toFixed(2)),
    date: new Date(),
    xpEarned: Math.round(distanceKm * 50),
    avgPace,
    avgSpeed,
    calories,
    elevationGain: track.elevation || 0,
    heartRateAvg: avgHeartRate || undefined,
  };

  mockRuns.unshift(newRun);
  track.completions += 1;
  if (!track.bestTime || timeMinutes < track.bestTime) {
    track.bestTime = timeMinutes;
  }

  try {
    if (typeof window !== 'undefined') {
      const savedRaw = window.localStorage.getItem(CUSTOM_RUNS_STORAGE_KEY);
      const currentSaved: Run[] = savedRaw ? JSON.parse(savedRaw) : [];
      window.localStorage.setItem(
        CUSTOM_RUNS_STORAGE_KEY,
        JSON.stringify([newRun, ...currentSaved])
      );
    }
  } catch {
    // Ignore storage quota errors
  }
  notifyDataUpdated();
}

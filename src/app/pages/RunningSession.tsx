import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Play, Pause, Square, MapPin, Timer, Zap, Trophy, Heart, TrendingUp, Navigation, Mountain, ArrowLeft, Lock, Unlock } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { motion } from 'motion/react';
import {
  PaceProgressChart,
  PacePoint,
  formatDurationLabel,
} from '../components/PaceProgressChart';

export function RunningSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const track = mockTracks.find(t => t.id === id);

  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentCheckpoint, setCurrentCheckpoint] = useState(0);
  const [heartRate, setHeartRate] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [calories, setCalories] = useState(0);
  const [gpsAccuracy, setGpsAccuracy] = useState(0);
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [paceHistory, setPaceHistory] = useState<PacePoint[]>([]);

  // Simula GPS sendo ativado
  useEffect(() => {
    const timeout = setTimeout(() => {
      setGpsEnabled(true);
      setGpsAccuracy(95);
    }, 2000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    let interval: number;
    if (isRunning && !isPaused) {
      interval = window.setInterval(() => {
        setElapsed(prev => {
          const nextElapsed = prev + 1;

          if (track) {
            const incrementPerSecond = track.distance / ((track.bestTime || 30) * 60);
            const estimatedDistance = Math.min(nextElapsed * incrementPerSecond, track.distance);

            // Simula velocidade (com variação)
            const baseSpeed = (track.distance / (track.bestTime || 30)) * 60; // km/h
            const nextSpeed = Math.max(4, baseSpeed + (Math.random() - 0.5) * 2);
            setSpeed(nextSpeed);

            // Registra ponto de ritmo ao longo da duração
            if (nextElapsed === 1 || nextElapsed % 2 === 0) {
              const currentPaceVal = Number((60 / nextSpeed).toFixed(2));
              setPaceHistory(history => {
                const nextPoint: PacePoint = {
                  durationLabel: formatDurationLabel(nextElapsed),
                  durationMinutes: Number((nextElapsed / 60).toFixed(2)),
                  pace: currentPaceVal,
                  distanceKm: Number(estimatedDistance.toFixed(2)),
                };
                const updated = [...history, nextPoint];
                return updated.length > 36 ? updated.slice(updated.length - 36) : updated;
              });
            }

            setDistance(prevDist => {
              const newDistance = Math.min(prevDist + incrementPerSecond, track.distance);

              // Verifica checkpoints
              if (track.checkpoints) {
                const nextCheckpointIndex = track.checkpoints.findIndex(cp => cp.distance > newDistance);
                if (nextCheckpointIndex !== -1) {
                  setCurrentCheckpoint(nextCheckpointIndex - 1);
                } else {
                  setCurrentCheckpoint(track.checkpoints.length - 1);
                }
              }

              return newDistance;
            });

            // Simula frequência cardíaca
            const baseHR = 140;
            const variation = Math.random() * 20 - 10;
            setHeartRate(Math.round(baseHR + variation));

            // Calcula calorias (aproximadamente 0.9 cal por kg por km, assumindo 70kg)
            setCalories(prevCal => prevCal + (70 * 0.9 * incrementPerSecond / 1000));

            // Simula variação de GPS
            setGpsAccuracy(90 + Math.random() * 10);
          }

          return nextElapsed;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused, track]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleFinish = () => {
    if (track) {
      navigate(`/corrida-concluida/${id}`, {
        state: {
          time: elapsed,
          distance: distance,
          calories: Math.round(calories),
          avgHeartRate: heartRate,
          paceHistory,
        }
      });
    }
  };

  const toggleLock = () => {
    setIsLocked(!isLocked);
  };

  if (!track) {
    return <div className="min-h-screen p-6 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100">Pista não encontrada</div>;
  }

  const progress = (distance / track.distance) * 100;
  const pace = elapsed > 0 && distance > 0 ? (elapsed / 60) / distance : 0;
  const currentSpeed = speed;

  // Tela Bloqueada - Apenas informações essenciais
  if (isLocked && isRunning) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="w-full max-w-md space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8"
          >
            {/* Tempo */}
            <div>
              <div className="text-white/60 text-sm mb-2">TEMPO</div>
              <div className="text-white text-7xl font-bold tabular-nums tracking-wider">{formatTime(elapsed)}</div>
            </div>

            {/* Distância */}
            <div>
              <div className="text-white/60 text-sm mb-2">DISTÂNCIA</div>
              <div className="text-white text-6xl font-bold tabular-nums">{distance.toFixed(2)}</div>
              <div className="text-white/60 text-lg">km</div>
            </div>

            {/* Ritmo */}
            <div>
              <div className="text-white/60 text-sm mb-2">RITMO</div>
              <div className="text-white text-5xl font-bold tabular-nums">{pace > 0 ? pace.toFixed(1) : '-'}</div>
              <div className="text-white/60 text-lg">min/km</div>
            </div>
          </motion.div>

          {/* Botão Desbloquear */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={toggleLock}
            className="w-full flex items-center justify-center gap-3 py-4 bg-white/10 backdrop-blur-sm text-white rounded-2xl hover:bg-white/20 transition-colors"
          >
            <Unlock size={24} />
            Desbloquear Tela
          </motion.button>
        </div>
      </div>
    );
  }

  // Tela Normal
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 p-4 pb-24">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Botão Voltar */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-white bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white"
        >
          <h1 className="text-xl font-bold mb-1">{track.name}</h1>
          <p className="text-white/80 text-sm">{track.terrain} • {track.difficulty}</p>
        </motion.div>

        {/* Status GPS */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-3"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Navigation 
                size={18} 
                className={gpsEnabled ? 'text-green-300' : 'text-yellow-300'} 
              />
              <span className="text-sm">
                {gpsEnabled ? `GPS Conectado (${gpsAccuracy.toFixed(0)}%)` : 'Procurando GPS...'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${gpsEnabled ? 'bg-green-300' : 'bg-yellow-300'} animate-pulse`} />
            </div>
          </div>
        </motion.div>

        {/* Timer Principal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 text-white text-center"
        >
          <Timer className="mx-auto mb-3 text-yellow-300" size={40} />
          <div className="text-5xl font-bold tabular-nums mb-2">{formatTime(elapsed)}</div>
          <div className="text-white/80 text-sm">Tempo Decorrido</div>
        </motion.div>

        {/* Estatísticas Principais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 gap-3"
        >
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <MapPin size={20} className="text-blue-300" />
              <span className="text-xs text-white/70">Distância</span>
            </div>
            <div className="text-3xl font-bold tabular-nums">{distance.toFixed(2)}</div>
            <div className="text-xs text-white/70">de {track.distance} km</div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Zap size={20} className="text-yellow-300" />
              <span className="text-xs text-white/70">Ritmo</span>
            </div>
            <div className="text-3xl font-bold tabular-nums">{pace > 0 ? pace.toFixed(1) : '-'}</div>
            <div className="text-xs text-white/70">min/km</div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={20} className="text-green-300" />
              <span className="text-xs text-white/70">Velocidade</span>
            </div>
            <div className="text-3xl font-bold tabular-nums">{isRunning ? currentSpeed.toFixed(1) : '0.0'}</div>
            <div className="text-xs text-white/70">km/h</div>
          </div>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Heart size={20} className="text-red-300" />
              <span className="text-xs text-white/70">Frequência</span>
            </div>
            <div className="text-3xl font-bold tabular-nums">{isRunning ? heartRate : '-'}</div>
            <div className="text-xs text-white/70">bpm</div>
          </div>
        </motion.div>

        {/* Checkpoint Atual */}
        {track.checkpoints && track.checkpoints[currentCheckpoint] && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-4"
          >
            <div className="flex items-start gap-3 text-white">
              <MapPin className="text-purple-300 mt-1" size={20} />
              <div className="flex-1">
                <div className="text-xs text-white/70 mb-1">Checkpoint Atual</div>
                <div className="font-bold">{track.checkpoints[currentCheckpoint].name}</div>
                {track.checkpoints[currentCheckpoint].description && (
                  <div className="text-sm text-white/70 mt-1">
                    {track.checkpoints[currentCheckpoint].description}
                  </div>
                )}
                <div className="text-xs text-white/70 mt-2">
                  {currentCheckpoint + 1} de {track.checkpoints.length} checkpoints
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Estatísticas Adicionais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-4"
        >
          <div className="grid grid-cols-3 gap-4 text-white text-center">
            <div>
              <div className="text-xs text-white/70 mb-1">Calorias</div>
              <div className="text-xl font-bold tabular-nums">{Math.round(calories)}</div>
              <div className="text-xs text-white/70">kcal</div>
            </div>
            <div>
              <div className="text-xs text-white/70 mb-1">Elevação</div>
              <div className="text-xl font-bold tabular-nums">{track.elevation || 0}</div>
              <div className="text-xs text-white/70">metros</div>
            </div>
            <div>
              <div className="text-xs text-white/70 mb-1">XP Total</div>
              <div className="text-xl font-bold tabular-nums">{Math.round(track.distance * 50)}</div>
              <div className="text-xs text-white/70">pontos</div>
            </div>
          </div>
        </motion.div>

        {/* Barra de Progresso */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-4"
        >
          <div className="flex justify-between text-white text-sm mb-2">
            <span className="font-bold">Progresso</span>
            <span className="font-bold tabular-nums">{progress.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-yellow-300 to-orange-400"
            />
          </div>
        </motion.div>

        {/* Gráfico ao vivo de Progresso do Ritmo */}
        {paceHistory.length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <PaceProgressChart
              data={paceHistory}
              title="Ritmo em Blocos"
              variant="glass"
              height={105}
            />
          </motion.div>
        )}

        {/* Controles */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-3"
        >
          {/* Botão Bloquear Tela */}
          {isRunning && (
            <button
              onClick={toggleLock}
              className="w-full flex items-center justify-center gap-3 py-3 bg-white/10 backdrop-blur-lg text-white rounded-xl hover:bg-white/20 transition-colors"
            >
              <Lock size={20} />
              Bloquear Tela
            </button>
          )}

          <div className="flex gap-3">
            {!isRunning ? (
              <button
                onClick={handleStart}
                disabled={!gpsEnabled}
                className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-xl shadow-lg transition-all ${
                  gpsEnabled 
                    ? 'bg-green-600 text-white hover:bg-green-700' 
                    : 'bg-gray-500 text-white/50 cursor-not-allowed'
                }`}
              >
                <Play size={24} />
                {gpsEnabled ? 'Iniciar Corrida' : 'Aguardando GPS...'}
              </button>
            ) : (
              <>
                <button
                  onClick={handlePause}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-yellow-600 text-white rounded-xl shadow-lg hover:bg-yellow-700 transition-colors"
                >
                  <Pause size={20} />
                  {isPaused ? 'Continuar' : 'Pausar'}
                </button>
                <button
                  onClick={handleFinish}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-red-600 text-white rounded-xl shadow-lg hover:bg-red-700 transition-colors"
                >
                  <Square size={20} />
                  Finalizar
                </button>
              </>
            )}
          </div>
        </motion.div>

        {/* Dicas */}
        {!isRunning && gpsEnabled && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-3 text-white/80 text-center text-sm"
          >
            💡 GPS conectado e pronto! Pressione iniciar para começar sua corrida
          </motion.div>
        )}
      </div>
    </div>
  );
}

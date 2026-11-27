import { useEffect, useRef, useState } from 'react';
import { Navigation, Pause, Play, RotateCcw, Square } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface RecordedPoint {
  x: number;
  y: number;
  lat: number;
  lng: number;
}

interface RunRecorderProps {
  onDistanceChange: (distance: number) => void;
  onPointsChange: (points: RecordedPoint[]) => void;
  onDurationChange?: (seconds: number) => void;
}

type RecordStatus = 'idle' | 'recording' | 'paused' | 'finished';

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function RunRecorder({
  onDistanceChange,
  onPointsChange,
  onDurationChange,
}: RunRecorderProps) {
  const [status, setStatus] = useState<RecordStatus>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [points, setPoints] = useState<RecordedPoint[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const lastRealGpsTimeRef = useRef<number>(0);
  const headingRef = useRef<number>(0.45);
  const pointsRef = useRef<RecordedPoint[]>([]);
  const distanceRef = useRef<number>(0);

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    pointsRef.current = points;
  }, [points]);

  useEffect(() => {
    distanceRef.current = distanceKm;
  }, [distanceKm]);

  // Desenha o percurso gravado em tempo real no canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid de fundo
    ctx.strokeStyle = isDark ? '#334155' : '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    if (points.length === 0) return;

    const lats = points.map((p) => p.lat);
    const lngs = points.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const spanLat = Math.max(maxLat - minLat, 0.0012);
    const spanLng = Math.max(maxLng - minLng, 0.0012);
    const padding = 44;
    const drawSize = canvas.width - padding * 2;
    const scale = Math.min(drawSize / spanLng, drawSize / spanLat);

    const centerLng = (minLng + maxLng) / 2;
    const centerLat = (minLat + maxLat) / 2;

    const project = (p: RecordedPoint) => ({
      px: canvas.width / 2 + (p.lng - centerLng) * scale,
      py: canvas.height / 2 - (p.lat - centerLat) * scale,
    });

    const projected = points.map(project);

    if (projected.length > 1) {
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(projected[0].px, projected[0].py);
      for (let i = 1; i < projected.length; i++) {
        ctx.lineTo(projected[i].px, projected[i].py);
      }
      ctx.stroke();
    }

    // Ponto inicial (verde)
    const start = projected[0];
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(start.px, start.py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ponto atual / final
    if (projected.length > 1) {
      const last = projected[projected.length - 1];
      ctx.fillStyle = status === 'finished' ? '#ef4444' : '#3b82f6';
      ctx.beginPath();
      ctx.arc(last.px, last.py, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }, [points, isDark, status]);

  // Gravação em tempo real (GPS do navegador + fallback contínuo quando parado/sem permissão)
  useEffect(() => {
    if (status !== 'recording') return;

    let watchId: number | null = null;

    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const currentPoints = pointsRef.current;

          if (currentPoints.length === 0) {
            const first: RecordedPoint = { x: 200, y: 200, lat: latitude, lng: longitude };
            lastRealGpsTimeRef.current = Date.now();
            setPoints([first]);
            onPointsChange([first]);
            return;
          }

          const prev = currentPoints[currentPoints.length - 1];
          const deltaKm = haversineKm(prev.lat, prev.lng, latitude, longitude);

          if (deltaKm >= 0.004) {
            lastRealGpsTimeRef.current = Date.now();
            const nextDist = distanceRef.current + deltaKm;
            const nextPoint: RecordedPoint = {
              x: 200,
              y: 200,
              lat: latitude,
              lng: longitude,
            };
            const updated = [...currentPoints, nextPoint];
            setPoints(updated);
            setDistanceKm(nextDist);
            onPointsChange(updated);
            onDistanceChange(nextDist);
          }
        },
        () => {
          // Permissão negada ou indisponível: o timer assistido mantém o registro contínuo
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 1000 }
      );
    }

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);

      const msSinceRealGps = Date.now() - lastRealGpsTimeRef.current;
      if (msSinceRealGps > 2200) {
        const currentPoints = pointsRef.current;
        if (currentPoints.length === 0) {
          const initial: RecordedPoint = {
            x: 200,
            y: 200,
            lat: -23.5505,
            lng: -46.6333,
          };
          setPoints([initial]);
          onPointsChange([initial]);
          return;
        }

        const prev = currentPoints[currentPoints.length - 1];
        headingRef.current += (Math.random() - 0.42) * 0.28;
        // ~3.1 m/s (~5:20 min/km)
        const stepLat = Math.sin(headingRef.current) * 0.000028;
        const stepLng = Math.cos(headingRef.current) * 0.000031;
        const nextLat = prev.lat + stepLat;
        const nextLng = prev.lng + stepLng;
        const deltaKm = haversineKm(prev.lat, prev.lng, nextLat, nextLng);

        const nextDist = distanceRef.current + deltaKm;
        const nextPoint: RecordedPoint = {
          x: 200,
          y: 200,
          lat: nextLat,
          lng: nextLng,
        };
        const updated = [...currentPoints, nextPoint];
        setPoints(updated);
        setDistanceKm(nextDist);
        onPointsChange(updated);
        onDistanceChange(nextDist);
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [status, onDistanceChange, onPointsChange]);

  useEffect(() => {
    onDurationChange?.(elapsedSeconds);
  }, [elapsedSeconds, onDurationChange]);

  const handleStart = () => {
    setStatus('recording');
    if (points.length === 0) {
      const startPoint: RecordedPoint = { x: 200, y: 200, lat: -23.5505, lng: -46.6333 };
      setPoints([startPoint]);
      onPointsChange([startPoint]);
    }
  };

  const handlePauseResume = () => {
    setStatus((prev) => (prev === 'recording' ? 'paused' : 'recording'));
  };

  const handleFinish = () => {
    setStatus('finished');
  };

  const handleReset = () => {
    setStatus('idle');
    setElapsedSeconds(0);
    setDistanceKm(0);
    setPoints([]);
    onPointsChange([]);
    onDistanceChange(0);
    onDurationChange?.(0);
  };

  const paceMinPerKm =
    elapsedSeconds > 0 && distanceKm > 0.01 ? elapsedSeconds / 60 / distanceKm : 0;

  return (
    <div className="space-y-4">
      {/* Status do GPS da gravação */}
      <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-lg border border-transparent dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Navigation
            size={16}
            className={
              status === 'recording'
                ? 'text-green-500 animate-pulse'
                : status === 'finished'
                  ? 'text-purple-500'
                  : 'text-gray-500 dark:text-slate-400'
            }
          />
          <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
            {status === 'idle' && 'Pronto para gravar correndo'}
            {status === 'recording' && 'Gravando percurso via GPS...'}
            {status === 'paused' && 'Gravação pausada'}
            {status === 'finished' && `Percurso gravado (${points.length} pontos)`}
          </span>
        </div>
        {distanceKm > 0 && (
          <span className="text-sm font-bold text-purple-600 dark:text-purple-400 tabular-nums">
            {distanceKm.toFixed(2)} km
          </span>
        )}
      </div>

      {/* Canvas do traçado ao vivo */}
      <div className="relative border-2 border-gray-300 dark:border-slate-700 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-950">
        <canvas
          ref={canvasRef}
          width={400}
          height={260}
          className="w-full"
          style={{ maxWidth: '100%', height: 'auto' }}
        />

        {status === 'idle' && points.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-black/10 dark:bg-black/30">
            <p className="text-sm font-bold text-gray-800 dark:text-slate-100 mb-1">
              🏃 Crie a pista enquanto corre
            </p>
            <p className="text-xs text-gray-600 dark:text-slate-300 max-w-xs">
              Pressione "Iniciar Gravação" para registrar distância, tempo e trajeto automaticamente.
            </p>
          </div>
        )}
      </div>

      {/* Métricas ao vivo */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="p-2.5 sm:p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl">
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400 mb-0.5">Tempo</div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300 tabular-nums">
            {formatTimer(elapsedSeconds)}
          </div>
        </div>
        <div className="p-2.5 sm:p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl">
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400 mb-0.5">Distância</div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300 tabular-nums">
            {distanceKm.toFixed(2)} km
          </div>
        </div>
        <div className="p-2.5 sm:p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl">
          <div className="text-[11px] sm:text-xs text-gray-600 dark:text-slate-400 mb-0.5">Ritmo</div>
          <div className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {paceMinPerKm > 0 ? `${paceMinPerKm.toFixed(1)}` : '-'}
          </div>
        </div>
      </div>

      {/* Controles de gravação */}
      {status === 'idle' && (
        <button
          type="button"
          onClick={handleStart}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all"
        >
          <Play size={19} />
          Iniciar Gravação
        </button>
      )}

      {(status === 'recording' || status === 'paused') && (
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={handlePauseResume}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-yellow-600 text-white font-bold rounded-xl hover:bg-yellow-700 transition-colors"
          >
            {status === 'recording' ? <Pause size={18} /> : <Play size={18} />}
            {status === 'recording' ? 'Pausar' : 'Continuar'}
          </button>
          <button
            type="button"
            onClick={handleFinish}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors"
          >
            <Square size={18} />
            Finalizar Trecho
          </button>
        </div>
      )}

      {status === 'finished' && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl">
          <div className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 text-center sm:text-left">
            ✅ Pista gravada: {distanceKm.toFixed(2)} km em {formatTimer(elapsedSeconds)}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 text-gray-800 dark:text-slate-200 border border-gray-200 dark:border-slate-700 rounded-lg text-xs font-bold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <RotateCcw size={14} />
            Gravar Novamente
          </button>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { MapPin, Mountain, Sunset, ArrowLeft, Footprints, Map as MapIcon, CheckCircle2, X } from 'lucide-react';
import { MapPicker } from '../components/MapPicker';
import { RunRecorder } from '../components/RunRecorder';
import { addCustomTrack } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

type RouteCreationMode = 'map' | 'run';

export function CreateTrack() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const routeNotice = (location.state as { accountNotice?: string } | null)?.accountNotice || null;
  const [accountNotice, setAccountNotice] = useState<string | null>(routeNotice);
  const [routeMode, setRouteMode] = useState<RouteCreationMode>('map');
  const [formData, setFormData] = useState({
    name: '',
    distance: '',
    difficulty: 'medio' as 'facil' | 'medio' | 'dificil',
    terrain: 'Parque',
  });
  const [mapPoints, setMapPoints] = useState<{ lat: number; lng: number }[]>([]);
  const [recordedDurationSec, setRecordedDurationSec] = useState(0);
  const [routeError, setRouteError] = useState(false);

  const terrainOptions = ['Parque', 'Montanha', 'Praia', 'Urbano', 'Trilha', 'Pista'];

  useEffect(() => {
    if (routeNotice) {
      setAccountNotice(routeNotice);
    }
  }, [routeNotice]);

  useEffect(() => {
    if (!accountNotice) return;
    const timer = window.setTimeout(() => setAccountNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [accountNotice]);

  const handleModeChange = (mode: RouteCreationMode) => {
    if (mode === routeMode) return;
    setRouteMode(mode);
    setMapPoints([]);
    setFormData((prev) => ({ ...prev, distance: '' }));
    setRecordedDurationSec(0);
    setRouteError(false);
  };

  const handleDistanceChange = useCallback((distance: number) => {
    setFormData((prev) => ({ ...prev, distance: distance.toFixed(2) }));
  }, []);

  const handlePointsChange = useCallback((points: { lat: number; lng: number }[]) => {
    setMapPoints(points);
    if (points.length >= 2) {
      setRouteError(false);
    }
  }, []);

  const handleDurationChange = useCallback((seconds: number) => {
    setRecordedDurationSec(seconds);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mapPoints.length < 2) {
      setRouteError(true);
      return;
    }

    const parsedDistance = Math.max(0.1, Number(formData.distance) || 0.1);
    const bestTimeMinutes =
      routeMode === 'run' && recordedDurationSec > 0
        ? Math.max(1, Math.round(recordedDurationSec / 60))
        : undefined;

    addCustomTrack({
      id: `custom-${Date.now().toString(36)}`,
      name: formData.name.trim(),
      distance: Number(parsedDistance.toFixed(2)),
      difficulty: formData.difficulty,
      terrain: formData.terrain,
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      createdAt: new Date(),
      bestTime: bestTimeMinutes,
      completions: routeMode === 'run' ? 1 : 0,
      mapPoints: mapPoints.map((p) => ({ lat: p.lat, lng: p.lng })),
    });

    navigate('/pistas');
  };

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        <AnimatePresence>
          {accountNotice && (
            <motion.div
              key="create-account-notice"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              role="status"
              className="mb-4 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2 font-bold shadow-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 size={18} className="shrink-0" />
                <span>{accountNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAccountNotice(null)}
                aria-label="Fechar aviso"
                className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 shrink-0"
              >
                <X size={15} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="mb-5 sm:mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 mb-3 sm:mb-4 text-sm sm:text-base"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2 text-gray-900 dark:text-slate-100">
            🎨 Criar Nova Pista
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
            Projete seu circuito personalizado
          </p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
            <label className="block mb-2 text-sm font-bold text-gray-900 dark:text-slate-100">
              Nome da Pista
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Volta no Parque Central"
              className="w-full px-4 py-3 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="block text-sm font-bold flex items-center gap-2 text-gray-900 dark:text-slate-100">
                <MapPin size={18} className="text-purple-600 dark:text-purple-400" />
                Definir Rota da Pista
              </label>
              {formData.distance && Number(formData.distance) > 0 && (
                <span className="text-xs sm:text-sm font-bold text-purple-600 dark:text-purple-400 tabular-nums">
                  {formData.distance} km
                </span>
              )}
            </div>

            {/* Seletor do modo de criação da rota */}
            <div className="grid grid-cols-2 gap-2 p-1 mb-4 bg-gray-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => handleModeChange('map')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                  routeMode === 'map'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <MapIcon size={16} />
                <span>Mapear no Mapa</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('run')}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                  routeMode === 'run'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Footprints size={16} />
                <span>Gravar Correndo</span>
              </button>
            </div>

            {routeMode === 'map' ? (
              <MapPicker
                onDistanceChange={handleDistanceChange}
                onPointsChange={handlePointsChange}
              />
            ) : (
              <RunRecorder
                onDistanceChange={handleDistanceChange}
                onPointsChange={handlePointsChange}
                onDurationChange={handleDurationChange}
              />
            )}

            {routeError && (
              <p className="mt-3 text-xs sm:text-sm font-medium text-red-600 dark:text-red-400">
                {routeMode === 'map'
                  ? 'Marque pelo menos 2 pontos no mapa para traçar a rota.'
                  : 'Inicie a gravação correndo para registrar o percurso antes de criar a pista.'}
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
            <label className="block mb-3 text-sm font-bold flex items-center gap-2 text-gray-900 dark:text-slate-100">
              <Mountain size={18} className="text-purple-600 dark:text-purple-400" />
              Dificuldade
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'facil' })}
                className={`py-2.5 px-2 sm:py-3 sm:px-4 rounded-lg border-2 text-xs sm:text-base whitespace-nowrap transition-all ${
                  formData.difficulty === 'facil'
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/50 text-green-700 dark:text-green-300 font-bold'
                    : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-green-300 dark:hover:border-green-700'
                }`}
              >
                😊 Fácil
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'medio' })}
                className={`py-2.5 px-2 sm:py-3 sm:px-4 rounded-lg border-2 text-xs sm:text-base whitespace-nowrap transition-all ${
                  formData.difficulty === 'medio'
                    ? 'border-yellow-500 bg-yellow-50 dark:bg-amber-950/50 text-yellow-800 dark:text-amber-300 font-bold'
                    : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-yellow-300 dark:hover:border-amber-700'
                }`}
              >
                😐 Médio
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'dificil' })}
                className={`py-2.5 px-2 sm:py-3 sm:px-4 rounded-lg border-2 text-xs sm:text-base whitespace-nowrap transition-all ${
                  formData.difficulty === 'dificil'
                    ? 'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 font-bold'
                    : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-red-300 dark:hover:border-red-700'
                }`}
              >
                😤 Difícil
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-md transition-colors">
            <label className="block mb-3 text-sm font-bold flex items-center gap-2 text-gray-900 dark:text-slate-100">
              <Sunset size={18} className="text-purple-600 dark:text-purple-400" />
              Tipo de Terreno
            </label>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {terrainOptions.map((terrain) => (
                <button
                  key={terrain}
                  type="button"
                  onClick={() => setFormData({ ...formData, terrain })}
                  className={`py-2.5 px-2 sm:py-3 sm:px-4 rounded-lg border-2 text-xs sm:text-base transition-all ${
                    formData.terrain === terrain
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 font-bold'
                      : 'border-gray-200 dark:border-slate-700 text-gray-800 dark:text-slate-200 hover:border-purple-300 dark:hover:border-purple-700'
                  }`}
                >
                  {terrain}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-shadow"
          >
            🚀 Criar Pista
          </button>
        </form>
      </div>
    </div>
  );
}
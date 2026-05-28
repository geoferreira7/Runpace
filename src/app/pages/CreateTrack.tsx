import { useState } from 'react';
import { useNavigate } from 'react-router';
import { MapPin, Mountain, Sunset, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { MapPicker } from '../components/MapPicker';

export function CreateTrack() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    distance: '',
    difficulty: 'medio' as 'facil' | 'medio' | 'dificil',
    terrain: 'Parque'
  });
  const [mapPoints, setMapPoints] = useState<any[]>([]);
  const [useMapPicker, setUseMapPicker] = useState(false);

  const terrainOptions = ['Parque', 'Montanha', 'Praia', 'Urbano', 'Trilha', 'Pista'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aqui seria salvo no backend
    console.log('Nova pista criada:', formData, 'Pontos GPS:', mapPoints);
    navigate('/pistas');
  };

  const handleDistanceFromMap = (distance: number) => {
    setFormData({ ...formData, distance: distance.toFixed(2) });
  };

  const handlePointsChange = (points: any[]) => {
    setMapPoints(points);
  };

  return (
    <div className="min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Voltar
          </button>
          <h1 className="text-3xl mb-2">🎨 Criar Nova Pista</h1>
          <p className="text-gray-600">Projete seu circuito personalizado</p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <label className="block mb-2 text-sm font-medium">Nome da Pista</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Volta no Parque Central"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-medium flex items-center gap-2">
                <MapPin size={18} className="text-purple-600" />
                Definir Rota
              </label>
              <button
                type="button"
                onClick={() => setUseMapPicker(!useMapPicker)}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  useMapPicker
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {useMapPicker ? '📍 Usando Mapa GPS' : '📝 Inserir Manual'}
              </button>
            </div>

            {useMapPicker ? (
              <MapPicker
                onDistanceChange={handleDistanceFromMap}
                onPointsChange={handlePointsChange}
              />
            ) : (
              <>
                <label className="block mb-2 text-sm text-gray-600">Distância (km)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.distance}
                  onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                  placeholder="5.0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
                <p className="mt-2 text-xs text-gray-500">
                  💡 Dica: Use o mapa GPS para traçar a rota e calcular a distância automaticamente
                </p>
              </>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <label className="block mb-3 text-sm font-medium flex items-center gap-2">
              <Mountain size={18} className="text-purple-600" />
              Dificuldade
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'facil' })}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  formData.difficulty === 'facil'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                😊 Fácil
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'medio' })}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  formData.difficulty === 'medio'
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                    : 'border-gray-200 hover:border-yellow-300'
                }`}
              >
                😐 Médio
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, difficulty: 'dificil' })}
                className={`py-3 px-4 rounded-lg border-2 transition-all ${
                  formData.difficulty === 'dificil'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-red-300'
                }`}
              >
                😤 Difícil
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-md"
          >
            <label className="block mb-3 text-sm font-medium flex items-center gap-2">
              <Sunset size={18} className="text-purple-600" />
              Tipo de Terreno
            </label>
            <div className="grid grid-cols-3 gap-3">
              {terrainOptions.map((terrain) => (
                <button
                  key={terrain}
                  type="button"
                  onClick={() => setFormData({ ...formData, terrain })}
                  className={`py-3 px-4 rounded-lg border-2 transition-all ${
                    formData.terrain === terrain
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  {terrain}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow"
          >
            🚀 Criar Pista
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
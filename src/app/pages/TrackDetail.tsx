import { useParams, useNavigate, Link } from 'react-router';
import { ArrowLeft, Play, Trophy, Clock, MapPin, Users } from 'lucide-react';
import { mockTracks } from '../data/mockData';
import { motion } from 'motion/react';

export function TrackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const track = mockTracks.find(t => t.id === id);

  if (!track) {
    return (
      <div className="p-6">
        <p>Pista não encontrada</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header com imagem de fundo */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-64 bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600"
      >
        <div className="absolute inset-0 bg-black/20" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 flex items-center gap-2 text-white bg-black/30 px-4 py-2 rounded-full backdrop-blur-sm"
        >
          <ArrowLeft size={20} />
          Voltar
        </button>
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <h1 className="text-3xl mb-2">{track.name}</h1>
          <p className="text-white/90">por {track.creatorName}</p>
        </div>
      </motion.div>

      <div className="p-6 space-y-6">
        {/* Estatísticas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <MapPin className="text-purple-600" size={24} />
              <span className="text-sm text-gray-600">Distância</span>
            </div>
            <div className="text-2xl">{track.distance} km</div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="text-blue-600" size={24} />
              <span className="text-sm text-gray-600">Melhor Tempo</span>
            </div>
            <div className="text-2xl">{track.bestTime || '-'} min</div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <Trophy className="text-yellow-600" size={24} />
              <span className="text-sm text-gray-600">Dificuldade</span>
            </div>
            <span className={`inline-block px-3 py-1 rounded-full text-sm ${
              track.difficulty === 'facil' ? 'bg-green-100 text-green-700' :
              track.difficulty === 'medio' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {track.difficulty === 'facil' ? '😊 Fácil' : track.difficulty === 'medio' ? '😐 Médio' : '😤 Difícil'}
            </span>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-md">
            <div className="flex items-center gap-3 mb-2">
              <Users className="text-green-600" size={24} />
              <span className="text-sm text-gray-600">Conclusões</span>
            </div>
            <div className="text-2xl">{track.completions}</div>
          </div>
        </motion.div>

        {/* Informações adicionais */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-md"
        >
          <h3 className="text-lg mb-3">Detalhes da Pista</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Tipo de Terreno</span>
              <span>🏔️ {track.terrain}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Data de Criação</span>
              <span>{new Date(track.createdAt).toLocaleDateString('pt-BR')}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">XP por Conclusão</span>
              <span className="text-purple-600">+{Math.round(track.distance * 50)} XP</span>
            </div>
          </div>
        </motion.div>

        {/* Botões de ação */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Link
              to={`/correr/${track.id}`}
              className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow"
            >
              <Play size={24} />
              Iniciar Corrida
            </Link>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-orange-500 to-pink-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-shadow"
          >
            <Trophy size={24} />
            Criar Desafio
          </motion.button>
        </div>

        {/* Ranking */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-md"
        >
          <h3 className="text-lg mb-4 flex items-center gap-2">
            <Trophy className="text-yellow-600" />
            Top 3 Melhores Tempos
          </h3>
          <div className="space-y-3">
            {[
              { position: 1, name: 'Speed Runner', time: 35, emoji: '🥇' },
              { position: 2, name: 'Runner Pro', time: 38, emoji: '🥈' },
              { position: 3, name: 'City Runner', time: 42, emoji: '🥉' }
            ].map((runner) => (
              <div key={runner.position} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{runner.emoji}</span>
                  <span>{runner.name}</span>
                </div>
                <span className="text-purple-600">{runner.time} min</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

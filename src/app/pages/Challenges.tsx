import { useState } from 'react';
import { Trophy, Swords, CheckCircle, Clock } from 'lucide-react';
import { mockChallenges } from '../data/mockData';
import { motion } from 'motion/react';

export function Challenges() {
  const [activeTab, setActiveTab] = useState<'abertos' | 'meus'>('abertos');

  const openChallenges = mockChallenges.filter(c => c.status === 'aberto');
  const myChallenges = mockChallenges.filter(c => c.status !== 'aberto');

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl mb-2">🏆 Desafios</h1>
        <p className="text-gray-600">Compete com outros corredores</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-md">
        <button
          onClick={() => setActiveTab('abertos')}
          className={`flex-1 py-3 rounded-lg transition-all ${
            activeTab === 'abertos'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          Desafios Abertos
        </button>
        <button
          onClick={() => setActiveTab('meus')}
          className={`flex-1 py-3 rounded-lg transition-all ${
            activeTab === 'meus'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          Meus Desafios
        </button>
      </div>

      {/* Desafios Abertos */}
      {activeTab === 'abertos' && (
        <div className="space-y-4">
          {openChallenges.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 bg-white rounded-2xl shadow-md"
            >
              <Trophy className="mx-auto mb-4 text-gray-300" size={48} />
              <p className="text-lg text-gray-500 mb-2">Nenhum desafio aberto</p>
              <p className="text-sm text-gray-400">Seja o primeiro a criar um desafio!</p>
            </motion.div>
          ) : (
            openChallenges.map((challenge, index) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-5 shadow-md"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-lg mb-1">{challenge.trackName}</h3>
                    <p className="text-sm text-gray-600">
                      Desafio de {challenge.challengerName}
                    </p>
                  </div>
                  <Swords className="text-orange-600" size={24} />
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Tempo a Bater</div>
                    <div className="text-xl text-purple-600">{challenge.challengerTime} min</div>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">Recompensa</div>
                    <div className="text-xl text-yellow-600">+{challenge.reward} XP</div>
                  </div>
                </div>

                <button className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-shadow">
                  Aceitar Desafio
                </button>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Meus Desafios */}
      {activeTab === 'meus' && (
        <div className="space-y-4">
          {myChallenges.map((challenge, index) => (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-5 shadow-md"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg mb-1">{challenge.trackName}</h3>
                  <p className="text-sm text-gray-600">
                    {challenge.status === 'aceito' ? 'Desafio Aceito' : 'Concluído'}
                  </p>
                </div>
                {challenge.status === 'aceito' ? (
                  <Clock className="text-blue-600" size={24} />
                ) : (
                  <CheckCircle className="text-green-600" size={24} />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-xs text-gray-600 mb-1">{challenge.challengerName}</div>
                  <div className="text-xl text-purple-600">{challenge.challengerTime} min</div>
                </div>
                {challenge.challengedTime && (
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-gray-600 mb-1">{challenge.challengedName}</div>
                    <div className="text-xl text-blue-600">{challenge.challengedTime} min</div>
                  </div>
                )}
              </div>

              {challenge.status === 'aceito' && !challenge.challengedTime && (
                <button className="w-full mt-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg transition-shadow">
                  Completar Desafio
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

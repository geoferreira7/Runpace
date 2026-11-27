import { useState } from 'react';
import { Trophy, Swords, CheckCircle, Clock } from 'lucide-react';
import { mockChallenges } from '../data/mockData';

export function Challenges() {
  const [activeTab, setActiveTab] = useState<'abertos' | 'meus'>('abertos');

  const openChallenges = mockChallenges.filter(c => c.status === 'aberto');
  const myChallenges = mockChallenges.filter(c => c.status !== 'aberto');

  return (
    <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold mb-1.5 sm:mb-2 text-gray-900 dark:text-slate-100">🏆 Desafios</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">Compete com outros corredores</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl p-1 shadow-md transition-colors">
        <button
          onClick={() => setActiveTab('abertos')}
          className={`flex-1 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base transition-all font-medium ${
            activeTab === 'abertos'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
          }`}
        >
          Desafios Abertos
        </button>
        <button
          onClick={() => setActiveTab('meus')}
          className={`flex-1 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base transition-all font-medium ${
            activeTab === 'meus'
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-md'
              : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
          }`}
        >
          Meus Desafios
        </button>
      </div>

      {/* Desafios Abertos */}
      {activeTab === 'abertos' && (
        <div className="space-y-3.5 sm:space-y-4">
          {openChallenges.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl shadow-md transition-colors">
              <Trophy className="mx-auto mb-4 text-gray-300 dark:text-slate-600" size={48} />
              <p className="text-lg text-gray-500 dark:text-slate-400 mb-2">Nenhum desafio aberto</p>
              <p className="text-sm text-gray-400 dark:text-slate-500">Seja o primeiro a criar um desafio!</p>
            </div>
          ) : (
            openChallenges.map((challenge, index) => (
              <div
                key={challenge.id}
                className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-bold mb-0.5 sm:mb-1 text-gray-900 dark:text-slate-100 truncate">{challenge.trackName}</h3>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 truncate">
                      Desafio de {challenge.challengerName}
                    </p>
                  </div>
                  <Swords className="shrink-0 text-purple-600 dark:text-purple-400" size={22} />
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-3.5 sm:mb-4">
                  <div className="p-2.5 sm:p-3 bg-purple-50 dark:bg-purple-950/40 rounded-lg">
                    <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Tempo a Bater</div>
                    <div className="text-lg sm:text-xl text-purple-600 dark:text-purple-300 font-bold tabular-nums">{challenge.challengerTime} min</div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-yellow-50 dark:bg-amber-950/40 rounded-lg">
                    <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Recompensa</div>
                    <div className="text-lg sm:text-xl text-yellow-600 dark:text-amber-300 font-bold tabular-nums">+{challenge.reward} XP</div>
                  </div>
                </div>

                <button className={`w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-shadow ${index === 0 ? 'font-bold' : 'font-medium'}`}>
                  Aceitar Desafio
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Meus Desafios */}
      {activeTab === 'meus' && (
        <div className="space-y-3.5 sm:space-y-4">
          {myChallenges.map((challenge) => (
            <div
              key={challenge.id}
              className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base sm:text-lg font-bold mb-0.5 sm:mb-1 text-gray-900 dark:text-slate-100 truncate">{challenge.trackName}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                    {challenge.status === 'aceito' ? 'Desafio Aceito' : 'Concluído'}
                  </p>
                </div>
                {challenge.status === 'aceito' ? (
                  <Clock className="shrink-0 text-blue-600 dark:text-blue-400" size={22} />
                ) : (
                  <CheckCircle className="shrink-0 text-green-600 dark:text-emerald-400" size={22} />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="p-2.5 sm:p-3 bg-red-50 dark:bg-red-950/40 rounded-lg">
                  <div className="text-xs text-gray-600 dark:text-slate-400 mb-1 truncate">{challenge.challengerName}</div>
                  <div className="text-lg sm:text-xl text-red-600 dark:text-red-400 font-bold tabular-nums">{challenge.challengerTime} min</div>
                </div>
                {challenge.challengedTime && (
                  <div className="p-2.5 sm:p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg">
                    <div className="text-xs text-gray-600 dark:text-slate-400 mb-1 truncate">{challenge.challengedName}</div>
                    <div className="text-lg sm:text-xl text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">{challenge.challengedTime} min</div>
                  </div>
                )}
              </div>

              {challenge.status === 'aceito' && !challenge.challengedTime && (
                <button className="w-full mt-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg hover:shadow-lg transition-shadow">
                  Completar Desafio
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  Check,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Send,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { mockTracks } from '../data/mockData';
import { UserAvatar } from '../components/UserAvatar';

type FilterTab = 'todas' | 'grupos' | 'amizades';

function formatMessageTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function Chat() {
  const { roomId } = useParams<{ roomId?: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    friends,
    groups,
    messagesByRoom,
    unreadByRoom,
    setActiveRoomId,
    sendMessage,
    createGroup,
    addFriend,
    addMemberToGroup,
  } = useChat();

  const [filterTab, setFilterTab] = useState<FilterTab>('todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftText, setDraftText] = useState('');
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showFriendsModal, setShowFriendsModal] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);

  // Estado do modal de novo grupo
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');
  const [groupTrack, setGroupTrack] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveRoomId(roomId || null);
    return () => setActiveRoomId(null);
  }, [roomId, setActiveRoomId]);

  const activeFriends = useMemo(
    () => friends.filter((f) => f.status === 'amigo'),
    [friends]
  );
  const suggestedRunners = useMemo(
    () => friends.filter((f) => f.status === 'sugestao'),
    [friends]
  );

  const activeGroup = useMemo(
    () => (roomId ? groups.find((g) => g.roomId === roomId) : undefined),
    [groups, roomId]
  );
  const activeFriend = useMemo(
    () => (roomId ? activeFriends.find((f) => f.roomId === roomId) : undefined),
    [activeFriends, roomId]
  );

  const activeMessages = useMemo(
    () => (roomId ? messagesByRoom[roomId] || [] : []),
    [messagesByRoom, roomId]
  );

  useEffect(() => {
    if (roomId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [roomId, activeMessages.length]);

  const conversationItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const groupEntries = groups
      .filter((g) => !query || g.name.toLowerCase().includes(query) || (g.trackName || '').toLowerCase().includes(query))
      .map((group) => {
        const msgs = messagesByRoom[group.roomId] || [];
        const lastMsg = msgs[msgs.length - 1];
        const sortTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : new Date(group.createdAt).getTime();
        return {
          kind: 'group' as const,
          roomId: group.roomId,
          title: group.name,
          subtitle: `${group.memberIds.length} membros${group.trackName ? ` • ${group.trackName}` : ''}`,
          lastMessageText: lastMsg
            ? `${lastMsg.senderId === currentUser.id ? 'Você' : lastMsg.senderName}: ${lastMsg.text}`
            : group.description,
          lastTime: lastMsg ? formatMessageTime(lastMsg.createdAt) : '',
          unread: unreadByRoom[group.roomId] || 0,
          sortTime,
          group,
        };
      });

    const friendEntries = activeFriends
      .filter((f) => !query || f.name.toLowerCase().includes(query) || f.favoriteTerrain.toLowerCase().includes(query))
      .map((friend) => {
        const msgs = messagesByRoom[friend.roomId] || [];
        const lastMsg = msgs[msgs.length - 1];
        const sortTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;
        return {
          kind: 'friend' as const,
          roomId: friend.roomId,
          title: friend.name,
          subtitle: `Nível ${friend.level} • ${friend.favoriteTerrain}`,
          lastMessageText: lastMsg
            ? `${lastMsg.senderId === currentUser.id ? 'Você' : friend.name}: ${lastMsg.text}`
            : 'Toque para iniciar a conversa',
          lastTime: lastMsg ? formatMessageTime(lastMsg.createdAt) : '',
          unread: unreadByRoom[friend.roomId] || 0,
          sortTime,
          friend,
        };
      });

    const combined =
      filterTab === 'grupos'
        ? groupEntries
        : filterTab === 'amizades'
          ? friendEntries
          : [...groupEntries, ...friendEntries];

    return combined.sort((a, b) => b.sortTime - a.sortTime);
  }, [activeFriends, currentUser.id, filterTab, groups, messagesByRoom, searchQuery, unreadByRoom]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId || !draftText.trim()) return;
    sendMessage(roomId, draftText);
    setDraftText('');
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const newRoomId = createGroup({
      name: groupName,
      description: groupDesc,
      trackName: groupTrack || undefined,
      memberIds: selectedMemberIds,
    });
    setGroupName('');
    setGroupDesc('');
    setGroupTrack('');
    setSelectedMemberIds([]);
    setShowCreateGroupModal(false);
    navigate(`/chat/${newRoomId}`);
  };

  const toggleMemberSelection = (id: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const friendsNotInActiveGroup = useMemo(() => {
    if (!activeGroup) return [];
    return activeFriends.filter((f) => !activeGroup.memberIds.includes(f.id));
  }, [activeFriends, activeGroup]);

  const hasActiveRoom = Boolean(roomId && (activeGroup || activeFriend));

  return (
    <div className="p-4 sm:p-6">
      <div className="md:grid md:grid-cols-[340px_1fr] md:gap-5 md:h-[calc(100vh-11.5rem)] md:min-h-[540px]">
        {/* Painel esquerdo: Lista de Grupos e Amizades */}
        <div
          className={`flex flex-col space-y-4 md:h-full md:overflow-hidden ${
            hasActiveRoom ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1 text-gray-900 dark:text-slate-100">
                💬 Chat
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                Converse com seus grupos e amizades
              </p>
            </div>
          </div>

          {/* Ações rápidas */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowCreateGroupModal(true)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-shadow"
            >
              <Plus size={17} />
              Novo Grupo
            </button>
            <button
              type="button"
              onClick={() => setShowFriendsModal(true)}
              className="relative flex items-center justify-center gap-2 py-2.5 px-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 rounded-xl text-xs sm:text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              <UserPlus size={17} className="text-purple-600 dark:text-purple-400" />
              Amizades
              {suggestedRunners.length > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-purple-100 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 rounded-full">
                  +{suggestedRunners.length}
                </span>
              )}
            </button>
          </div>

          {/* Busca */}
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar grupos ou amizades..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Abas de filtro */}
          <div className="flex gap-1.5 bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl p-1 shadow-sm">
            {(
              [
                { id: 'todas', label: 'Todas' },
                { id: 'grupos', label: `Grupos (${groups.length})` },
                { id: 'amizades', label: `Amigos (${activeFriends.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Lista de conversas */}
          <div className="space-y-2.5 md:flex-1 md:overflow-y-auto md:pr-1">
            {conversationItems.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl p-6 text-center shadow-sm">
                <MessageCircle className="mx-auto mb-2.5 text-gray-300 dark:text-slate-600" size={36} />
                <p className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
                  Nenhuma conversa encontrada
                </p>
                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Crie um grupo ou adicione amizades para começar!
                </p>
              </div>
            ) : (
              conversationItems.map((item) => {
                const selected = item.roomId === roomId;
                return (
                  <button
                    key={item.roomId}
                    type="button"
                    onClick={() => navigate(`/chat/${item.roomId}`)}
                    className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all shadow-sm ${
                      selected
                        ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700'
                        : 'bg-white dark:bg-slate-900 border-transparent dark:border-slate-800 hover:border-purple-200 dark:hover:border-slate-700'
                    }`}
                  >
                    {item.kind === 'group' ? (
                      <div className="size-12 shrink-0 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white flex items-center justify-center shadow-sm">
                        <Users size={21} />
                      </div>
                    ) : (
                      <UserAvatar
                        src={item.friend.avatarUrl}
                        name={item.friend.name}
                        className="size-12 shrink-0 ring-2 ring-purple-100 dark:ring-slate-800"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-slate-100 truncate">
                          {item.title}
                        </h3>
                        {item.lastTime && (
                          <span className="text-[11px] text-gray-500 dark:text-slate-400 shrink-0 tabular-nums">
                            {item.lastTime}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 truncate mb-0.5">
                        {item.subtitle}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-gray-600 dark:text-slate-400 truncate">
                          {item.lastMessageText}
                        </p>
                        {item.unread > 0 && (
                          <span className="px-2 py-0.5 text-[11px] font-bold bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full shrink-0 tabular-nums">
                            {item.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Painel direito: Conversa ativa */}
        <div
          className={`flex flex-col bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl shadow-md overflow-hidden ${
            hasActiveRoom ? 'flex h-[calc(100vh-11.5rem)] min-h-[480px] md:h-full' : 'hidden md:flex md:h-full'
          }`}
        >
          {hasActiveRoom ? (
            <>
              {/* Cabeçalho da conversa */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => navigate('/chat')}
                    aria-label="Voltar para conversas"
                    className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                  >
                    <ArrowLeft size={20} />
                  </button>

                  {activeGroup ? (
                    <div className="size-10 sm:size-11 shrink-0 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white flex items-center justify-center shadow-sm">
                      <Users size={19} />
                    </div>
                  ) : activeFriend ? (
                    <UserAvatar
                      src={activeFriend.avatarUrl}
                      name={activeFriend.name}
                      className="size-10 sm:size-11 shrink-0"
                    />
                  ) : null}

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-sm sm:text-base text-gray-900 dark:text-slate-100 truncate">
                      {activeGroup ? activeGroup.name : activeFriend?.name}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                      {activeGroup
                        ? `${activeGroup.memberIds.length} membros${activeGroup.trackName ? ` • ${activeGroup.trackName}` : ''}`
                        : activeFriend
                          ? `Nível ${activeFriend.level} • ${activeFriend.favoriteTerrain}`
                          : ''}
                    </p>
                  </div>
                </div>

                {activeGroup && (
                  <button
                    type="button"
                    onClick={() => setShowAddMemberModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 rounded-xl text-xs font-bold hover:bg-purple-100 dark:hover:bg-purple-950 transition-colors shrink-0"
                  >
                    <UserPlus size={15} />
                    <span>+ Membro</span>
                  </button>
                )}
              </div>

              {/* Lista de mensagens */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/70 dark:bg-slate-950/60">
                {activeMessages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4">
                    <MessageCircle className="mb-3 text-gray-300 dark:text-slate-700" size={40} />
                    <p className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
                      Nenhuma mensagem ainda
                    </p>
                    <p className="text-xs text-gray-500 dark:text-slate-400 max-w-xs">
                      Envie a primeira mensagem para combinar um treino ou desafio!
                    </p>
                  </div>
                ) : (
                  activeMessages.map((msg) => {
                    const isMine = msg.senderId === currentUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isMine && (
                          <UserAvatar
                            src={msg.senderAvatar}
                            name={msg.senderName}
                            className="size-7 shrink-0 mb-1"
                            fallbackTextClassName="text-xs"
                          />
                        )}
                        <div
                          className={`max-w-[78%] sm:max-w-[70%] px-3.5 py-2.5 rounded-2xl shadow-xs ${
                            isMine
                              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-br-sm'
                              : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-slate-100 rounded-bl-sm'
                          }`}
                        >
                          {!isMine && activeGroup && (
                            <div className="text-[11px] font-bold text-purple-600 dark:text-purple-400 mb-0.5">
                              {msg.senderName}
                            </div>
                          )}
                          <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                            {msg.text}
                          </p>
                          <div
                            className={`text-[10px] mt-1 text-right tabular-nums ${
                              isMine ? 'text-purple-100' : 'text-gray-400 dark:text-slate-400'
                            }`}
                          >
                            {formatMessageTime(msg.createdAt)}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Barra de envio */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 p-3 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <input
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 min-h-[44px] px-4 py-2.5 bg-gray-100 dark:bg-slate-800 text-sm text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="submit"
                  disabled={!draftText.trim()}
                  aria-label="Enviar mensagem"
                  className="min-h-[44px] min-w-[44px] px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl flex items-center justify-center gap-1.5 font-bold text-sm shadow-sm hover:shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Send size={18} />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="size-16 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
                <MessageCircle size={32} />
              </div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-1.5">
                Selecione uma conversa
              </h2>
              <p className="text-sm text-gray-600 dark:text-slate-400 max-w-sm mb-5">
                Escolha um grupo criado ou uma amizade na lista ao lado para conversar em tempo real.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateGroupModal(true)}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl text-sm font-bold shadow-md"
                >
                  + Criar Grupo
                </button>
                <button
                  type="button"
                  onClick={() => setShowFriendsModal(true)}
                  className="px-4 py-2.5 bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100 rounded-xl text-sm font-bold"
                >
                  Ver Amizades
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Criar Novo Grupo */}
      {showCreateGroupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-slate-100">
                Criar Novo Grupo
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateGroupModal(false)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGroupSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-slate-100 mb-1.5">
                  Nome do Grupo
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Ex: Corrida do Sábado"
                  required
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-slate-100 mb-1.5">
                  Descrição
                </label>
                <input
                  type="text"
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Ex: Treino leve de 5km às 7h"
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-slate-100 mb-1.5">
                  Pista Associada (opcional)
                </label>
                <select
                  value={groupTrack}
                  onChange={(e) => setGroupTrack(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 text-gray-900 dark:text-slate-100 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Sem pista específica</option>
                  {mockTracks.map((track) => (
                    <option key={track.id} value={track.name}>
                      {track.name} ({track.distance} km)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-900 dark:text-slate-100 mb-2">
                  Convidar Amizades ({selectedMemberIds.length} selecionadas)
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {activeFriends.map((friend) => {
                    const checked = selectedMemberIds.includes(friend.id);
                    return (
                      <button
                        key={friend.id}
                        type="button"
                        onClick={() => toggleMemberSelection(friend.id)}
                        className={`w-full flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-colors ${
                          checked
                            ? 'bg-purple-50 dark:bg-purple-950/40 border-purple-500'
                            : 'bg-gray-50 dark:bg-slate-800/70 border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <UserAvatar src={friend.avatarUrl} name={friend.name} className="size-9 shrink-0" />
                          <div className="text-left min-w-0">
                            <div className="text-sm font-bold text-gray-900 dark:text-slate-100 truncate">
                              {friend.name}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-slate-400">
                              Nível {friend.level} • {friend.favoriteTerrain}
                            </div>
                          </div>
                        </div>
                        <div
                          className={`size-6 rounded-full flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-purple-600 text-white'
                              : 'border-2 border-gray-300 dark:border-slate-600'
                          }`}
                        >
                          {checked && <Check size={14} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-shadow"
              >
                Criar Grupo e Conversar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Amizades do App */}
      {showFriendsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-slate-100">
                Amizades no RunPace
              </h2>
              <button
                type="button"
                onClick={() => setShowFriendsModal(false)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            {suggestedRunners.length > 0 && (
              <div className="mb-5">
                <h3 className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-2.5">
                  Corredores para Adicionar
                </h3>
                <div className="space-y-2.5">
                  {suggestedRunners.map((runner) => (
                    <div
                      key={runner.id}
                      className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <UserAvatar src={runner.avatarUrl} name={runner.name} className="size-10 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-sm text-gray-900 dark:text-slate-100 truncate">
                            {runner.name}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-slate-400 flex items-center gap-1">
                            <span>Nível {runner.level}</span>
                            <span>•</span>
                            <MapPin size={11} />
                            <span>{runner.favoriteTerrain}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addFriend(runner.id)}
                        className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold rounded-lg shrink-0 shadow-xs hover:shadow-md transition-shadow"
                      >
                        + Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-gray-700 dark:text-slate-300 mb-2.5">
                Suas Amizades ({activeFriends.length})
              </h3>
              <div className="space-y-2.5">
                {activeFriends.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <UserAvatar src={friend.avatarUrl} name={friend.name} className="size-10 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-gray-900 dark:text-slate-100 truncate">
                          {friend.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-slate-400">
                          Nível {friend.level} • {friend.favoriteTerrain}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowFriendsModal(false);
                        navigate(`/chat/${friend.roomId}`);
                      }}
                      className="px-3.5 py-2 bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 text-xs font-bold rounded-lg shrink-0 hover:bg-purple-200 dark:hover:bg-purple-950 transition-colors"
                    >
                      Conversar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Adicionar Membro ao Grupo */}
      {showAddMemberModal && activeGroup && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                Adicionar ao Grupo
              </h2>
              <button
                type="button"
                onClick={() => setShowAddMemberModal(false)}
                className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            {friendsNotInActiveGroup.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm text-gray-600 dark:text-slate-400 mb-4">
                  Todas as suas amizades já fazem parte deste grupo.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddMemberModal(false);
                    setShowFriendsModal(true);
                  }}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold rounded-xl"
                >
                  Adicionar Novas Amizades
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {friendsNotInActiveGroup.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-slate-800/70 rounded-xl"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <UserAvatar src={friend.avatarUrl} name={friend.name} className="size-10 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-sm text-gray-900 dark:text-slate-100 truncate">
                          {friend.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-slate-400">
                          Nível {friend.level} • {friend.favoriteTerrain}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addMemberToGroup(activeGroup.id, friend.id)}
                      className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold rounded-lg shrink-0"
                    >
                      + Adicionar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

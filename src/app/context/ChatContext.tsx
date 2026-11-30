import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { ChatGroup, ChatMessage, ChatStatePayload, FriendRunner } from '../types';
import { useAuth } from './AuthContext';

interface CreateGroupInput {
  name: string;
  description: string;
  trackName?: string;
  memberIds: string[];
}

interface ChatContextType {
  friends: FriendRunner[];
  groups: ChatGroup[];
  messagesByRoom: Record<string, ChatMessage[]>;
  unreadByRoom: Record<string, number>;
  totalUnread: number;
  activeRoomId: string | null;
  setActiveRoomId: (roomId: string | null) => void;
  sendMessage: (roomId: string, text: string) => void;
  createGroup: (input: CreateGroupInput) => string;
  addFriend: (friendId: string) => void;
  addMemberToGroup: (groupId: string, memberId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

function mergeMessages(existing: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  const withoutOptimistic = incoming.clientId
    ? existing.filter((m) => m.id !== incoming.id && m.clientId !== incoming.clientId)
    : existing.filter((m) => m.id !== incoming.id);
  return [...withoutOptimistic, incoming];
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  const [friends, setFriends] = useState<FriendRunner[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([]);
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, ChatMessage[]>>({});
  const [unreadByRoom, setUnreadByRoom] = useState<Record<string, number>>({});
  const [activeRoomId, setActiveRoomIdState] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const activeRoomRef = useRef<string | null>(null);
  const currentUserIdRef = useRef(currentUser.id);
  currentUserIdRef.current = currentUser.id;
  const pendingEventsRef = useRef<string[]>([]);
  const reconnectTimerRef = useRef<number | null>(null);

  const setActiveRoomId = useCallback((roomId: string | null) => {
    activeRoomRef.current = roomId;
    setActiveRoomIdState(roomId);
    if (roomId) {
      setUnreadByRoom((prev) => {
        if (!prev[roomId]) return prev;
        const next = { ...prev };
        delete next[roomId];
        return next;
      });
    }
  }, []);

  const applyInitialState = useCallback((payload: ChatStatePayload) => {
    setFriends(payload.friends || []);
    setGroups(payload.groups || []);
    setMessagesByRoom(payload.messagesByRoom || {});
  }, []);

  const emitEvent = useCallback((type: string, payload: Record<string, unknown>) => {
    const serialized = JSON.stringify({ type, payload });
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(serialized);
    } else {
      pendingEventsRef.current.push(serialized);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/chat/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ChatStatePayload | null) => {
        if (!cancelled && data) {
          applyInitialState(data);
        }
      })
      .catch(() => {
        // WebSocket init will hydrate state once connected
      });

    let attempt = 0;

    const connect = () => {
      if (cancelled) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        attempt = 0;
        while (pendingEventsRef.current.length > 0 && ws.readyState === WebSocket.OPEN) {
          const next = pendingEventsRef.current.shift();
          if (next) ws.send(next);
        }
      };

      ws.onmessage = (event) => {
        let parsed: { type?: string; payload?: unknown };
        try {
          parsed = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!parsed || !parsed.type) return;

        if (parsed.type === 'init' && parsed.payload) {
          applyInitialState(parsed.payload as ChatStatePayload);
          return;
        }

        if (parsed.type === 'message:new' && parsed.payload) {
          const msg = parsed.payload as ChatMessage;
          setMessagesByRoom((prev) => ({
            ...prev,
            [msg.roomId]: mergeMessages(prev[msg.roomId] || [], msg),
          }));

          if (msg.senderId !== currentUserIdRef.current && activeRoomRef.current !== msg.roomId) {
            setUnreadByRoom((prev) => ({
              ...prev,
              [msg.roomId]: (prev[msg.roomId] || 0) + 1,
            }));
          }
          return;
        }

        if (parsed.type === 'group:created' && parsed.payload) {
          const newGroup = parsed.payload as ChatGroup;
          setGroups((prev) => {
            if (prev.some((g) => g.id === newGroup.id)) {
              return prev.map((g) => (g.id === newGroup.id ? newGroup : g));
            }
            return [newGroup, ...prev];
          });
          setMessagesByRoom((prev) => (prev[newGroup.roomId] ? prev : { ...prev, [newGroup.roomId]: [] }));
          return;
        }

        if (parsed.type === 'group:updated' && parsed.payload) {
          const updatedGroup = parsed.payload as ChatGroup;
          setGroups((prev) => prev.map((g) => (g.id === updatedGroup.id ? updatedGroup : g)));
          return;
        }

        if (parsed.type === 'friend:updated' && parsed.payload) {
          const updatedFriend = parsed.payload as FriendRunner;
          setFriends((prev) => prev.map((f) => (f.id === updatedFriend.id ? updatedFriend : f)));
          setMessagesByRoom((prev) =>
            prev[updatedFriend.roomId] ? prev : { ...prev, [updatedFriend.roomId]: [] }
          );
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        const delay = Math.min(5000, 800 * Math.pow(1.5, attempt));
        attempt += 1;
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [applyInitialState]);

  const sendMessage = useCallback(
    (roomId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !roomId) return;

      const clientId = `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const optimisticMessage: ChatMessage = {
        id: clientId,
        clientId,
        roomId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };

      setMessagesByRoom((prev) => ({
        ...prev,
        [roomId]: mergeMessages(prev[roomId] || [], optimisticMessage),
      }));

      emitEvent('message:send', {
        clientId,
        roomId,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderAvatar: currentUser.avatar,
        text: trimmed,
      });
    },
    [currentUser.avatar, currentUser.id, currentUser.name, emitEvent]
  );

  const createGroup = useCallback(
    (input: CreateGroupInput) => {
      const groupId = `g-${Date.now().toString(36)}`;
      const roomId = `group-${groupId}`;
      const uniqueMembers = Array.from(new Set([currentUser.id, ...input.memberIds]));

      const optimisticGroup: ChatGroup = {
        id: groupId,
        name: input.name.trim(),
        description: input.description.trim() || 'Grupo de corrida criado no RunPace',
        trackName: input.trackName || undefined,
        memberIds: uniqueMembers,
        createdBy: currentUser.id,
        createdAt: new Date().toISOString(),
        roomId,
      };

      setGroups((prev) => [optimisticGroup, ...prev]);
      setMessagesByRoom((prev) => ({ ...prev, [roomId]: prev[roomId] || [] }));

      emitEvent('group:create', {
        id: groupId,
        name: optimisticGroup.name,
        description: optimisticGroup.description,
        trackName: optimisticGroup.trackName,
        memberIds: uniqueMembers,
        createdBy: currentUser.id,
      });

      return roomId;
    },
    [currentUser.id, emitEvent]
  );

  const addFriend = useCallback(
    (friendId: string) => {
      setFriends((prev) =>
        prev.map((f) => (f.id === friendId ? { ...f, status: 'amigo' } : f))
      );
      emitEvent('friend:add', { friendId });
    },
    [emitEvent]
  );

  const addMemberToGroup = useCallback(
    (groupId: string, memberId: string) => {
      setGroups((prev) =>
        prev.map((g) =>
          g.id === groupId && !g.memberIds.includes(memberId)
            ? { ...g, memberIds: [...g.memberIds, memberId] }
            : g
        )
      );
      emitEvent('group:addMember', { groupId, memberId });
    },
    [emitEvent]
  );

  const totalUnread = Object.values(unreadByRoom).reduce((sum, count) => sum + count, 0);

  return (
    <ChatContext.Provider
      value={{
        friends,
        groups,
        messagesByRoom,
        unreadByRoom,
        totalUnread,
        activeRoomId,
        setActiveRoomId,
        sendMessage,
        createGroup,
        addFriend,
        addMemberToGroup,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return ctx;
}

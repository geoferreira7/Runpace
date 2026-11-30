import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

interface FriendRunner {
  id: string;
  name: string;
  avatarUrl: string;
  level: number;
  favoriteTerrain: string;
  status: 'amigo' | 'sugestao';
  roomId: string;
}

interface ChatGroup {
  id: string;
  name: string;
  description: string;
  trackName?: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
  roomId: string;
}

interface ChatMessage {
  id: string;
  clientId?: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  createdAt: string;
}

interface ChatStatePayload {
  friends: FriendRunner[];
  groups: ChatGroup[];
  messagesByRoom: Record<string, ChatMessage[]>;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_DIR = process.env.K_SERVICE
  ? '/tmp/runpace-data'
  : path.join(__dirname, '.data');
const STORE_FILE = path.join(STORE_DIR, 'chat-store.json');

const CURRENT_USER_ID = '1';

function createSeedState(): ChatStatePayload {
  const friends: FriendRunner[] = [
    {
      id: '2',
      name: 'Speed Runner',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      level: 15,
      favoriteTerrain: 'Montanha',
      status: 'amigo',
      roomId: 'dm-2',
    },
    {
      id: '3',
      name: 'City Runner',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      level: 11,
      favoriteTerrain: 'Urbano',
      status: 'amigo',
      roomId: 'dm-3',
    },
    {
      id: '4',
      name: 'Camila Rocha',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      level: 14,
      favoriteTerrain: 'Parque',
      status: 'amigo',
      roomId: 'dm-4',
    },
    {
      id: '5',
      name: 'Lucas Silva',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      level: 10,
      favoriteTerrain: 'Parque',
      status: 'sugestao',
      roomId: 'dm-5',
    },
    {
      id: '6',
      name: 'Beatriz Ramos',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      level: 9,
      favoriteTerrain: 'Praia',
      status: 'sugestao',
      roomId: 'dm-6',
    },
    {
      id: '7',
      name: 'Gabriel Souza',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      level: 13,
      favoriteTerrain: 'Urbano',
      status: 'sugestao',
      roomId: 'dm-7',
    },
    {
      id: '8',
      name: 'Mariana Costa',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      level: 12,
      favoriteTerrain: 'Praia',
      status: 'sugestao',
      roomId: 'dm-8',
    },
  ];

  const groups: ChatGroup[] = [
    {
      id: 'g1',
      name: 'Pelotão da Montanha',
      description: 'Treinos de subida e ritmo forte aos fins de semana',
      trackName: 'Trilha da Montanha',
      memberIds: ['1', '2', '4'],
      createdBy: '1',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      roomId: 'group-g1',
    },
    {
      id: 'g2',
      name: 'Treino Parque Matinal',
      description: 'Corrida leve às 06h30 no portão principal',
      trackName: 'Volta no Parque',
      memberIds: ['1', '3', '4'],
      createdBy: '4',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      roomId: 'group-g2',
    },
    {
      id: 'g3',
      name: 'Desafio 10K Urbano',
      description: 'Preparação para baixar o pace no asfalto',
      trackName: 'Circuito Urbano',
      memberIds: ['1', '2', '3'],
      createdBy: '3',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      roomId: 'group-g3',
    },
  ];

  const now = Date.now();
  const messagesByRoom: Record<string, ChatMessage[]> = {
    'group-g1': [
      {
        id: 'm1',
        roomId: 'group-g1',
        senderId: '2',
        senderName: 'Speed Runner',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        text: 'Pessoal, bora repetir a Trilha da Montanha no sábado às 7h?',
        createdAt: new Date(now - 1000 * 60 * 90).toISOString(),
      },
      {
        id: 'm2',
        roomId: 'group-g1',
        senderId: '4',
        senderName: 'Camila Rocha',
        senderAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
        text: 'Fechado! Quero tentar baixar dos 37 minutos dessa vez.',
        createdAt: new Date(now - 1000 * 60 * 65).toISOString(),
      },
    ],
    'group-g2': [
      {
        id: 'm3',
        roomId: 'group-g2',
        senderId: '4',
        senderName: 'Camila Rocha',
        senderAvatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
        text: 'Amanhã o encontro é no Portão Principal para 2 voltas no parque!',
        createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
      },
    ],
    'group-g3': [
      {
        id: 'm4',
        roomId: 'group-g3',
        senderId: '3',
        senderName: 'City Runner',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        text: 'Lancei um desafio novo no Circuito Urbano. Quem topa?',
        createdAt: new Date(now - 1000 * 60 * 240).toISOString(),
      },
    ],
    'dm-2': [
      {
        id: 'm5',
        roomId: 'dm-2',
        senderId: '2',
        senderName: 'Speed Runner',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        text: 'Vi seu tempo na Trilha da Montanha, mandou muito bem! Vamos correr juntos essa semana?',
        createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
      },
    ],
    'dm-3': [
      {
        id: 'm6',
        roomId: 'dm-3',
        senderId: '3',
        senderName: 'City Runner',
        senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        text: 'Valeu por aceitar a amizade! Bora combinar um longão no domingo.',
        createdAt: new Date(now - 1000 * 60 * 300).toISOString(),
      },
    ],
    'dm-4': [],
  };

  return { friends, groups, messagesByRoom };
}

function loadStore(): ChatStatePayload {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as ChatStatePayload;
      if (parsed && Array.isArray(parsed.friends) && Array.isArray(parsed.groups) && parsed.messagesByRoom) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Erro ao carregar chat-store.json, usando estado inicial:', err);
  }
  const seed = createSeedState();
  saveStore(seed);
  return seed;
}

function saveStore(data: ChatStatePayload): void {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Erro ao salvar chat-store.json:', err);
  }
}

const chatState: ChatStatePayload = loadStore();

function roomExists(roomId: string): boolean {
  if (chatState.groups.some((g) => g.roomId === roomId)) return true;
  if (chatState.friends.some((f) => f.roomId === roomId && f.status === 'amigo')) return true;
  return false;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/chat/state', (_req, res) => {
    res.json(chatState);
  });

  const server = createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const broadcast = (payload: unknown) => {
    const serialized = JSON.stringify(payload);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  };

  wss.on('error', (err) => {
    console.error('WebSocketServer error:', err);
  });

  wss.on('connection', (ws) => {
    ws.on('error', (err) => {
      console.error('WebSocket client error:', err);
    });
    ws.send(JSON.stringify({ type: 'init', payload: chatState }));

    ws.on('message', (rawData) => {
      let event: { type?: string; payload?: Record<string, unknown> };
      try {
        event = JSON.parse(rawData.toString());
      } catch {
        return;
      }

      if (!event || typeof event.type !== 'string' || !event.payload) return;

      if (event.type === 'message:send') {
        const roomId = typeof event.payload.roomId === 'string' ? event.payload.roomId.trim() : '';
        const text = typeof event.payload.text === 'string' ? event.payload.text.trim() : '';
        const senderId = typeof event.payload.senderId === 'string' ? event.payload.senderId : CURRENT_USER_ID;
        const senderName = typeof event.payload.senderName === 'string' ? event.payload.senderName : 'Runner Pro';
        const senderAvatar = typeof event.payload.senderAvatar === 'string' ? event.payload.senderAvatar : '';
        const clientId = typeof event.payload.clientId === 'string' ? event.payload.clientId : undefined;

        if (!roomId || !text || !roomExists(roomId)) return;

        const existingList = chatState.messagesByRoom[roomId] || [];
        if (clientId && existingList.some((m) => m.clientId === clientId)) {
          return;
        }

        const newMessage: ChatMessage = {
          id: crypto.randomUUID(),
          clientId,
          roomId,
          senderId,
          senderName,
          senderAvatar,
          text: text.slice(0, 1000),
          createdAt: new Date().toISOString(),
        };

        chatState.messagesByRoom[roomId] = [...existingList, newMessage];
        saveStore(chatState);
        broadcast({ type: 'message:new', payload: newMessage });
        return;
      }

      if (event.type === 'group:create') {
        const name = typeof event.payload.name === 'string' ? event.payload.name.trim() : '';
        const description = typeof event.payload.description === 'string' ? event.payload.description.trim() : '';
        const trackName = typeof event.payload.trackName === 'string' ? event.payload.trackName.trim() : undefined;
        const rawMembers = Array.isArray(event.payload.memberIds) ? event.payload.memberIds : [];
        const createdBy = typeof event.payload.createdBy === 'string' ? event.payload.createdBy : CURRENT_USER_ID;
        const groupId = typeof event.payload.id === 'string' && event.payload.id.trim()
          ? event.payload.id.trim()
          : `g-${crypto.randomUUID().slice(0, 8)}`;

        if (!name) return;
        if (chatState.groups.some((g) => g.id === groupId)) return;

        const validMemberSet = new Set<string>([CURRENT_USER_ID]);
        for (const m of rawMembers) {
          if (typeof m === 'string' && m.trim()) {
            validMemberSet.add(m.trim());
          }
        }

        const roomId = `group-${groupId}`;
        const newGroup: ChatGroup = {
          id: groupId,
          name: name.slice(0, 80),
          description: description.slice(0, 200) || 'Grupo de corrida criado no RunPace',
          trackName: trackName || undefined,
          memberIds: Array.from(validMemberSet),
          createdBy,
          createdAt: new Date().toISOString(),
          roomId,
        };

        chatState.groups = [newGroup, ...chatState.groups];
        if (!chatState.messagesByRoom[roomId]) {
          chatState.messagesByRoom[roomId] = [];
        }
        saveStore(chatState);
        broadcast({ type: 'group:created', payload: newGroup });
        return;
      }

      if (event.type === 'group:addMember') {
        const groupId = typeof event.payload.groupId === 'string' ? event.payload.groupId : '';
        const memberId = typeof event.payload.memberId === 'string' ? event.payload.memberId : '';
        if (!groupId || !memberId) return;

        const targetGroup = chatState.groups.find((g) => g.id === groupId);
        if (!targetGroup) return;
        if (targetGroup.memberIds.includes(memberId)) return;

        targetGroup.memberIds = [...targetGroup.memberIds, memberId];
        saveStore(chatState);
        broadcast({ type: 'group:updated', payload: targetGroup });
        return;
      }

      if (event.type === 'friend:add') {
        const friendId = typeof event.payload.friendId === 'string' ? event.payload.friendId : '';
        if (!friendId) return;

        const friend = chatState.friends.find((f) => f.id === friendId);
        if (!friend) return;

        if (friend.status !== 'amigo') {
          friend.status = 'amigo';
          if (!chatState.messagesByRoom[friend.roomId]) {
            chatState.messagesByRoom[friend.roomId] = [];
          }
          saveStore(chatState);
        }
        broadcast({ type: 'friend:updated', payload: friend });
      }
    });
  });

  const distDir = path.join(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isRunningViaTsx = process.execArgv.some((arg) => arg.includes('tsx'));
  const isDev =
    process.env.npm_lifecycle_event === 'dev' ||
    (isRunningViaTsx && process.env.NODE_ENV === 'development' && !process.env.K_SERVICE);

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distIndex)) {
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      res.sendFile(distIndex);
    });
  } else {
    app.get('/', (_req, res) => {
      res.status(200).send('RunPace server running');
    });
  }

  server.on('error', (err) => {
    console.error('HTTP server error:', err);
  });

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`RunPace server running on http://0.0.0.0:${port} (mode=${isDev ? 'development' : 'production'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

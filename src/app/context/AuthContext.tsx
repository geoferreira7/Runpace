import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { mockUser } from '../data/mockData';
import { PublicRunner, User } from '../types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  favoriteTerrain: string;
  weeklyGoalKm: number;
  avatar: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name: string;
  favoriteTerrain: string;
  weeklyGoalKm: number;
  avatar: string;
}

interface ServerUserPayload {
  id: string;
  name: string;
  email?: string;
  avatar: string;
  favoriteTerrain: string;
  weeklyGoalKm: number;
  level: number;
  xp: number;
  totalDistance: number;
  createdAt: string;
}

interface AuthContextType {
  currentUser: User;
  isAuthenticated: boolean;
  runners: PublicRunner[];
  loadingRunners: boolean;
  registerAccount: (input: RegisterInput) => Promise<User>;
  loginAccount: (input: LoginInput) => Promise<User>;
  updateAccountProfile: (input: UpdateProfileInput) => Promise<User>;
  logoutAccount: () => Promise<void>;
  refreshRunners: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function toClientUser(payload: ServerUserPayload): User {
  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    favoriteTerrain: payload.favoriteTerrain,
    weeklyGoalKm: payload.weeklyGoalKm,
    createdAt: payload.createdAt,
    level: payload.level,
    xp: payload.xp,
    totalDistance: payload.totalDistance,
    avatar: payload.avatar,
    achievements: payload.id === mockUser.id ? mockUser.achievements : [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(null);
  const [runners, setRunners] = useState<PublicRunner[]>([]);
  const [loadingRunners, setLoadingRunners] = useState(true);

  const refreshRunners = useCallback(async () => {
    try {
      const res = await fetch('/api/runners');
      if (res.ok) {
        const data = (await res.json()) as { runners?: PublicRunner[] };
        if (Array.isArray(data.runners)) {
          setRunners(data.runners);
        }
      }
    } catch {
      // Ignore transient network failures
    } finally {
      setLoadingRunners(false);
    }
  }, []);

  useEffect(() => {
    refreshRunners();
  }, [refreshRunners]);

  const registerAccount = useCallback(
    async (input: RegisterInput): Promise<User> => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as {
        error?: string;
        token?: string;
        user?: ServerUserPayload;
        runner?: PublicRunner;
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Não foi possível concluir o cadastro.');
      }

      const clientUser = toClientUser(data.user);
      setAuthToken(data.token);
      setAuthenticatedUser(clientUser);
      if (data.runner) {
        setRunners((prev) => [data.runner!, ...prev.filter((r) => r.id !== data.runner!.id)]);
      } else {
        await refreshRunners();
      }
      return clientUser;
    },
    [refreshRunners]
  );

  const loginAccount = useCallback(async (input: LoginInput): Promise<User> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      error?: string;
      token?: string;
      user?: ServerUserPayload;
    };
    if (!res.ok || !data.token || !data.user) {
      throw new Error(data.error || 'E-mail ou senha inválidos.');
    }

    const clientUser = toClientUser(data.user);
    setAuthToken(data.token);
    setAuthenticatedUser(clientUser);
    return clientUser;
  }, []);

  const updateAccountProfile = useCallback(
    async (input: UpdateProfileInput): Promise<User> => {
      if (!authToken) {
        throw new Error('Faça login para atualizar o cadastro.');
      }
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(input),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: ServerUserPayload;
        runner?: PublicRunner;
      };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'Erro ao atualizar cadastro.');
      }

      const clientUser = toClientUser(data.user);
      setAuthenticatedUser(clientUser);
      if (data.runner) {
        setRunners((prev) => prev.map((r) => (r.id === data.runner!.id ? data.runner! : r)));
      }
      return clientUser;
    },
    [authToken]
  );

  const logoutAccount = useCallback(async () => {
    const token = authToken;
    setAuthToken(null);
    setAuthenticatedUser(null);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore logout request errors
      }
    }
  }, [authToken]);

  const currentUser: User = authenticatedUser || {
    ...mockUser,
    favoriteTerrain: 'Parque',
    weeklyGoalKm: 35,
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: Boolean(authenticatedUser && authToken),
        runners,
        loadingRunners,
        registerAccount,
        loginAccount,
        updateAccountProfile,
        logoutAccount,
        refreshRunners,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { LoginInput, User } from '../types/auth';
import { signIn as apiSignIn, getCurrentUser, ApiError } from '../api/auth';
import { queryClient } from '../api/queryClient';
import { saveToken, readToken, removeToken } from './authStorage';

export interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionError: string | null;
  signIn: (credentials: LoginInput) => Promise<void>;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface SessionLoadResult {
  user: User | null;
  accessToken: string | null;
  sessionError: string | null;
}

async function loadSessionState(): Promise<SessionLoadResult> {
  try {
    const storedToken = await readToken();
    if (!storedToken) {
      return { user: null, accessToken: null, sessionError: null };
    }

    const currentUser = await getCurrentUser(storedToken);
    return { user: currentUser, accessToken: storedToken, sessionError: null };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // При 401 токен недействителен — удаляем его и завершаем сессию
      await removeToken();
      return { user: null, accessToken: null, sessionError: null };
    }

    // При ошибке сети или 5xx не удаляем токен из SecureStore,
    // но не считаем сессию подтверждённой до успешного ответа /auth/me
    return {
      user: null,
      accessToken: null,
      sessionError:
        error instanceof Error
          ? error.message
          : 'Не удалось восстановить сессию.',
    };
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    loadSessionState().then((result) => {
      if (!isMounted) return;
      setUser(result.user);
      setAccessToken(result.accessToken);
      setSessionError(result.sessionError);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);
    const result = await loadSessionState();
    setUser(result.user);
    setAccessToken(result.accessToken);
    setSessionError(result.sessionError);
    setIsLoading(false);
  }, []);

  const signIn = useCallback(async (credentials: LoginInput) => {
    const response = await apiSignIn(credentials);
    queryClient.clear();
    await saveToken(response.accessToken);
    setAccessToken(response.accessToken);
    setUser(response.user);
    setSessionError(null);
  }, []);

  const signOut = useCallback(async () => {
    await removeToken();
    queryClient.clear();
    setAccessToken(null);
    setUser(null);
    setSessionError(null);
  }, []);

  const value: AuthContextType = {
    user,
    accessToken,
    isLoading,
    isAuthenticated: Boolean(user && accessToken),
    sessionError,
    signIn,
    signOut,
    restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

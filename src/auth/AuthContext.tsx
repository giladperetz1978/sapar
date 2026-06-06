import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { getStoredSession, saveSession } from './storage';
import type { UserSession } from './types';

interface AuthContextValue {
  session: UserSession | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isAuthModalOpen: boolean;
  setUserSession: (session: UserSession | null) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(() => getStoredSession());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const setUserSession = (nextSession: UserSession | null) => {
    setSession(nextSession);
    saveSession(nextSession);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: !!session,
      isGuest: session?.mode === 'guest',
      openAuthModal: () => setIsAuthModalOpen(true),
      closeAuthModal: () => setIsAuthModalOpen(false),
      isAuthModalOpen,
      setUserSession,
      logout: () => setUserSession(null),
    }),
    [isAuthModalOpen, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

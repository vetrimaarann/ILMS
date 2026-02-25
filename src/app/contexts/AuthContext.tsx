import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';
import { apiClient } from '../services/api';

interface Session {
  tenantId: number;
  role: string;
  email: string;
  fullName?: string;
  accessToken: string;
}

interface LoginPayload {
  tenantId: number;
  role: string;
  email: string;
  password: string;
}

interface RegisterPayload {
  tenantId: number;
  role: string;
  fullName: string;
  email: string;
  password: string;
}

interface AuthContextType {
  loading: boolean;
  session: Session | null;
  login: (payload: LoginPayload) => Promise<void>;
  requestAccess: (payload: RegisterPayload) => Promise<{ message: string }>;
  loginWithFirebasePhoneToken: (args: { tenantId: number; firebaseIdToken: string }) => Promise<void>;
  signOut: () => void;
  setSession: (session: Session | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_KEY = 'ilms.session';
const TOKEN_KEY = 'ilms.auth.token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSessionState] = useState<Session | null>(() => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    setLoading(false);
  }, []);

  const setSession = (nextSession: Session | null) => {
    setSessionState(nextSession);
    if (nextSession) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
      localStorage.setItem(TOKEN_KEY, nextSession.accessToken);
    } else {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
  };

  const login = async (payload: LoginPayload) => {
    const data = {
      tenant_id: payload.tenantId,
      email: payload.email,
      password: payload.password,
      login_type: 'tenant',
    };

    const res = await apiClient.post<{ access_token: string }>('/auth/login', data);
    const accessToken = res.access_token;
    if (!accessToken) {
      throw new Error('Missing access token');
    }

    const me = await apiClient.get<{ item: { full_name: string; email: string; role_name: string } }>('/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-Id': payload.tenantId.toString(),
      },
    });

    const nextSession: Session = {
      tenantId: payload.tenantId,
      role: me.item.role_name,
      email: me.item.email,
      fullName: me.item.full_name,
      accessToken,
    };
    setSession(nextSession);
  };

  const requestAccess = async (payload: RegisterPayload) => {
    const res = await apiClient.post<{ message: string }>('/auth/register', {
      tenant_id: payload.tenantId,
      role_name: payload.role,
      full_name: payload.fullName,
      email: payload.email,
      password: payload.password,
    });
    return { message: res.message || 'Account awaiting admin approval.' };
  };

  const loginWithFirebasePhoneToken = async (args: { tenantId: number; firebaseIdToken: string }) => {
    const res = await apiClient.post<{ access_token: string }>('/auth/phone/login', {
      tenant_id: args.tenantId,
      firebase_id_token: args.firebaseIdToken,
    });
    const accessToken = res.access_token;
    if (!accessToken) {
      throw new Error('Missing access token');
    }

    const me = await apiClient.get<{ item: { full_name: string; email: string; role_name: string } }>('/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-Id': args.tenantId.toString(),
      },
    });

    const nextSession: Session = {
      tenantId: args.tenantId,
      role: me.item.role_name,
      email: me.item.email,
      fullName: me.item.full_name,
      accessToken,
    };
    setSession(nextSession);
  };

  const signOut = () => {
    setSession(null);
  };

  const value = useMemo(
    () => ({
      loading,
      session,
      login,
      requestAccess,
      loginWithFirebasePhoneToken,
      signOut,
      setSession,
    }),
    [loading, session]
  );

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

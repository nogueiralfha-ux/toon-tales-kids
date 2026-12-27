import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { authService, UserAccount, KidProfile, PlanType, AppModule } from '../services/authService';

export interface AuthContextType {
  user: UserAccount | null;
  session: any | null;
  activeKid: KidProfile | null;
  kids: KidProfile[];
  loading: boolean;
  isConfigured: boolean;
  signInParent: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  signUpParent: (data: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    kidName?: string;
    kidAge?: number;
    plan?: PlanType;
    modules?: AppModule[];
  }) => Promise<{ success: boolean; message?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  switchActiveChild: (kidId: string) => void;
  addChildProfile: (kid: Omit<KidProfile, 'id' | 'xp' | 'completedEpisodes'>) => KidProfile | null;
  updateChildXp: (amount: number, reason?: string) => void;
  markEpisodeCompletedForActiveChild: (episodeId: string) => void;
  hasModuleAccess: (module: AppModule) => boolean;
  updateUserPlan: (newPlan: PlanType, status?: 'active' | 'pending' | 'expired') => void;
}

const VALID_MODULES: AppModule[] = ['biblical', 'labkids', 'school'];
const VALID_PLANS: PlanType[] = ['vitalicio', 'familiar', 'pessoal', 'degustacao'];

function normalizePlanSlug(raw: unknown): PlanType {
  if (typeof raw === 'string') {
    const lower = raw.toLowerCase();
    if (lower.includes('vitalicio') || lower.includes('fundador') || lower.includes('lifetime')) {
      return 'vitalicio';
    }
    if (lower.includes('familiar')) return 'familiar';
    if (lower.includes('pessoal')) return 'pessoal';
    if (VALID_PLANS.includes(lower as PlanType)) return lower as PlanType;
  }
  return 'degustacao';
}

function normalizeModules(raw: unknown): AppModule[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is AppModule => VALID_MODULES.includes(item as AppModule));
}

interface ActiveSubRow {
  status?: string;
  plan?: { slug?: string } | null;
}

function deriveEntitlementsFromSupabase(
  sbUser: any,
  activeSubRow?: ActiveSubRow | null
): UserAccount {
  const appMeta = (sbUser.app_metadata || {}) as Record<string, unknown>;
  const userMeta = (sbUser.user_metadata || {}) as Record<string, unknown>;

  const role: 'admin' | 'parent' = appMeta.role === 'admin' ? 'admin' : 'parent';

  let plan: PlanType = 'degustacao';
  let planStatus: 'active' | 'pending' | 'expired' = 'pending';
  let unlockedModules: AppModule[] = [];

  if (role === 'admin') {
    plan = 'vitalicio';
    planStatus = 'active';
    unlockedModules = ['biblical', 'labkids', 'school'];
  } else if (appMeta.planStatus === 'active') {
    plan = normalizePlanSlug(appMeta.plan);
    if (plan === 'degustacao') plan = 'pessoal';
    planStatus = 'active';
    const metaMods = normalizeModules(appMeta.unlockedModules);
    unlockedModules =
      metaMods.length > 0
        ? metaMods
        : plan === 'vitalicio'
        ? ['biblical', 'labkids', 'school']
        : ['biblical'];
  } else if (activeSubRow && activeSubRow.status === 'ACTIVE') {
    const subPlan = normalizePlanSlug(activeSubRow.plan?.slug);
    plan = subPlan === 'degustacao' ? 'familiar' : subPlan;
    planStatus = 'active';
    unlockedModules =
      plan === 'vitalicio' ? ['biblical', 'labkids', 'school'] : ['biblical'];
  } else {
    plan = 'degustacao';
    planStatus = appMeta.planStatus === 'expired' ? 'expired' : 'pending';
    unlockedModules = [];
  }

  // Preserva perfis infantis locais do mesmo usuário, mas SEMPRE sobrescreve entitlements pelo servidor
  const cached = authService.getCurrentUser();
  const sameUser = cached && cached.id === sbUser.id;
  const fallbackKid: KidProfile = {
    id: 'kid-' + String(sbUser.id).substring(0, 8),
    name: typeof userMeta.kidName === 'string' && userMeta.kidName.trim() ? userMeta.kidName : 'Aventureiro',
    age: typeof userMeta.kidAge === 'number' ? userMeta.kidAge : 6,
    avatarType: 'david',
    avatarColor: 'from-amber-500 to-orange-600',
    favoriteCharacter: 'david',
    xp: 0,
    completedEpisodes: [],
  };

  const kids = sameUser && cached.kids && cached.kids.length > 0 ? cached.kids : [fallbackKid];
  const activeKidId =
    sameUser && cached.activeKidId && kids.some((k) => k.id === cached.activeKidId)
      ? cached.activeKidId
      : kids[0].id;

  return {
    id: sbUser.id,
    name:
      (typeof userMeta.name === 'string' && userMeta.name.trim()) ||
      (typeof sbUser.email === 'string' ? sbUser.email.split('@')[0] : 'Responsável'),
    email: sbUser.email || '',
    phone: typeof userMeta.phone === 'string' ? userMeta.phone : undefined,
    role,
    plan,
    planStatus,
    unlockedModules,
    createdAt: sbUser.created_at || new Date().toISOString(),
    kids,
    activeKidId,
  };
}

async function fetchActiveSubscriptionRow(sbUserId: string): Promise<ActiveSubRow | null> {
  try {
    const { data, error } = await supabase
      .from('subscriptions')
      .select('status, plan:subscription_plans(slug)')
      .eq('userId', sbUserId)
      .eq('status', 'ACTIVE')
      .maybeSingle();

    if (!error && data) {
      return data as ActiveSubRow;
    }
  } catch {}
  return null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<UserAccount | null>(() =>
    configured ? null : import.meta.env.DEV ? authService.getCurrentUser() : null
  );
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const activeKid: KidProfile | null =
    user && user.kids && user.kids.length > 0
      ? user.kids.find((k) => k.id === user.activeKidId) || user.kids[0]
      : null;

  const kids: KidProfile[] = user?.kids || [];

  useEffect(() => {
    let mounted = true;

    async function hydrateFromSession(activeSession: any | null) {
      if (!mounted) return;
      setSession(activeSession);

      if (activeSession?.user) {
        const subRow = await fetchActiveSubscriptionRow(activeSession.user.id);
        if (!mounted) return;
        const verifiedUser = deriveEntitlementsFromSupabase(activeSession.user, subRow);
        setUser(verifiedUser);
        authService.setCurrentUser(verifiedUser);
      } else {
        setUser(null);
        authService.logout();
      }
    }

    async function initAuth() {
      if (configured) {
        try {
          const { data, error } = await supabase.auth.getSession();
          if (!error && data?.session) {
            await hydrateFromSession(data.session);
          } else if (mounted) {
            setSession(null);
            setUser(null);
            authService.logout();
          }
        } catch (err) {
          console.warn('[Supabase Auth] Session fetch notice:', err);
          if (mounted) {
            setSession(null);
            setUser(null);
          }
        }
      } else if (mounted) {
        setUser(import.meta.env.DEV ? authService.getCurrentUser() : null);
      }

      if (mounted) {
        setLoading(false);
      }
    }

    void initAuth();

    if (configured) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, newSession) => {
        if (!mounted) return;
        void hydrateFromSession(newSession);
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, [configured]);

  const signInParent = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password?.trim() || '';

    if (!cleanEmail || !cleanPassword) {
      return { success: false, message: 'Informe seu e-mail e sua senha.' };
    }

    if (configured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (error || !data?.user) {
          return {
            success: false,
            message:
              error?.message === 'Invalid login credentials'
                ? 'E-mail ou senha inválidos.'
                : error?.message || 'E-mail ou senha inválidos.',
          };
        }

        const subRow = await fetchActiveSubscriptionRow(data.user.id);
        const verifiedUser = deriveEntitlementsFromSupabase(data.user, subRow);
        setSession(data.session);
        setUser(verifiedUser);
        authService.setCurrentUser(verifiedUser);
        return { success: true };
      } catch (err: any) {
        return {
          success: false,
          message: err?.message || 'Erro de conexão ao autenticar.',
        };
      }
    }

    if (!import.meta.env.DEV) {
      return {
        success: false,
        message: 'Autenticação indisponível no momento. Configure o Supabase.',
      };
    }

    const res = authService.login(cleanEmail, cleanPassword);
    if (res.success && res.user) {
      setUser(res.user);
      return { success: true };
    }
    return { success: false, message: res.message || 'E-mail ou senha incorretos.' };
  };

  const signUpParent = async (data: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    kidName?: string;
    kidAge?: number;
    plan?: PlanType;
    modules?: AppModule[];
  }): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPassword = data.password?.trim() || '';

    if (!data.name.trim()) {
      return { success: false, message: 'Informe seu nome completo.' };
    }
    if (!cleanEmail.includes('@')) {
      return { success: false, message: 'Informe um e-mail válido.' };
    }
    if (cleanPassword.length < 6) {
      return { success: false, message: 'A senha deve ter no mínimo 6 caracteres.' };
    }

    if (configured) {
      try {
        const { data: authData, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              name: data.name.trim(),
              phone: data.phone || '',
              kidName: data.kidName?.trim() || 'Aventureiro',
              kidAge: data.kidAge || 6,
            },
          },
        });

        if (error) {
          return { success: false, message: error.message || 'Erro ao criar conta.' };
        }

        if (authData?.session && authData.user) {
          const subRow = await fetchActiveSubscriptionRow(authData.user.id);
          const verifiedUser = deriveEntitlementsFromSupabase(authData.user, subRow);
          setSession(authData.session);
          setUser(verifiedUser);
          authService.setCurrentUser(verifiedUser);
          return { success: true };
        }

        return {
          success: true,
          message: 'Conta criada! Verifique seu e-mail para confirmar o acesso.',
        };
      } catch (err: any) {
        return { success: false, message: err?.message || 'Erro de conexão ao cadastrar.' };
      }
    }

    if (!import.meta.env.DEV) {
      return {
        success: false,
        message: 'Cadastro indisponível no momento. Configure o Supabase.',
      };
    }

    const localRes = authService.register({
      ...data,
      plan: 'degustacao',
      modules: [],
    });
    if (localRes.success && localRes.user) {
      setUser(localRes.user);
      return { success: true };
    }

    return { success: false, message: localRes.message || 'Erro ao cadastrar.' };
  };

  const signOut = async () => {
    if (configured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('[Supabase SignOut Error]:', err);
      }
    }
    authService.logout();
    setUser(null);
    setSession(null);
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Informe um e-mail válido.' };
    }

    if (configured) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/app` : undefined,
        });
        if (error) {
          return { success: false, message: error.message };
        }
        return { success: true, message: 'Link de redefinição enviado para seu e-mail!' };
      } catch (err: any) {
        return { success: false, message: err?.message || 'Erro ao enviar e-mail de redefinição.' };
      }
    }

    return {
      success: false,
      message: 'Redefinição de senha disponível apenas com o Supabase configurado.',
    };
  };

  const switchActiveChild = (kidId: string) => {
    if (!user) return;
    authService.switchActiveKid(user.id, kidId);
    setUser({ ...user, activeKidId: kidId });
  };

  const addChildProfile = (kid: Omit<KidProfile, 'id' | 'xp' | 'completedEpisodes'>): KidProfile | null => {
    if (!user) return null;
    const newKid = authService.addKidProfile(user.id, kid);
    if (newKid) {
      const updatedUser = { ...user, kids: [...user.kids, newKid] };
      authService.setCurrentUser(updatedUser);
      setUser(updatedUser);
    }
    return newKid;
  };

  const updateChildXp = (amount: number) => {
    if (!user || !activeKid) return;
    const updatedKids = user.kids.map((k) => {
      if (k.id === activeKid.id) {
        return { ...k, xp: Math.max(0, k.xp + amount) };
      }
      return k;
    });
    const updatedUser = { ...user, kids: updatedKids };
    authService.saveUsers(
      authService.getUsers().map((u) => (u.id === user.id ? updatedUser : u))
    );
    authService.setCurrentUser(updatedUser);
    setUser(updatedUser);
  };

  const markEpisodeCompletedForActiveChild = (episodeId: string) => {
    if (!user || !activeKid) return;
    if (activeKid.completedEpisodes.includes(episodeId)) return;

    const updatedEpisodes = [...activeKid.completedEpisodes, episodeId];
    const updatedKids = user.kids.map((k) => {
      if (k.id === activeKid.id) {
        return {
          ...k,
          completedEpisodes: updatedEpisodes,
          xp: k.xp + 100,
        };
      }
      return k;
    });

    const updatedUser = { ...user, kids: updatedKids };
    authService.saveUsers(
      authService.getUsers().map((u) => (u.id === user.id ? updatedUser : u))
    );
    authService.setCurrentUser(updatedUser);
    setUser(updatedUser);
  };

  const hasModuleAccess = (module: AppModule): boolean => {
    return authService.hasModuleAccess(user, module);
  };

  const updateUserPlan = (newPlan: PlanType, status: 'active' | 'pending' | 'expired' = 'active') => {
    if (!user) return;
    if (configured && user.role !== 'admin') return;
    authService.updateUserPlan(user.id, newPlan, status);
    const updated = { ...user, plan: newPlan, planStatus: status };
    authService.setCurrentUser(updated);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        activeKid,
        kids,
        loading,
        isConfigured: configured,
        signInParent,
        signUpParent,
        signOut,
        resetPassword,
        switchActiveChild,
        addChildProfile,
        updateChildXp,
        markEpisodeCompletedForActiveChild,
        hasModuleAccess,
        updateUserPlan,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider');
  }
  return context;
};

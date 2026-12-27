export interface KidProfile {
  id: string;
  name: string;
  age: number;
  avatarType: string;
  avatarColor: string;
  favoriteCharacter: string;
  xp: number;
  completedEpisodes: string[];
}

export type PlanType = 'vitalicio' | 'familiar' | 'pessoal' | 'degustacao';
export type AppModule = 'biblical' | 'labkids' | 'school';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'parent' | 'ambassador';
  plan: PlanType;
  planStatus: 'active' | 'pending' | 'expired';
  unlockedModules?: AppModule[];
  createdAt: string;
  expiresAt?: string;
  kids: KidProfile[];
  activeKidId: string;
  notes?: string;
}

const STORAGE_USERS_KEY = 'toontales_registered_users';
const STORAGE_CURRENT_USER_KEY = 'toontales_active_session';

const VALID_MODULES: AppModule[] = ['biblical', 'labkids', 'school'];

function stripSensitiveFields(user: UserAccount & { password?: unknown }): UserAccount {
  const { password: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

export const authService = {
  getUsers(): UserAccount[] {
    try {
      const stored = localStorage.getItem(STORAGE_USERS_KEY);
      if (!stored) {
        return [];
      }
      const parsed = JSON.parse(stored) as Array<UserAccount & { password?: unknown }>;
      if (!Array.isArray(parsed)) return [];
      return parsed.map(stripSensitiveFields);
    } catch {
      return [];
    }
  },

  saveUsers(users: UserAccount[]) {
    try {
      const sanitized = users.map((u) => stripSensitiveFields(u as UserAccount & { password?: unknown }));
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(sanitized));
    } catch {}
  },

  getCurrentUser(): UserAccount | null {
    try {
      const stored = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      if (!stored) {
        return null;
      }
      const user = JSON.parse(stored) as UserAccount & { password?: unknown };
      if (!user || !user.id || !user.email) return null;
      return stripSensitiveFields(user);
    } catch {
      return null;
    }
  },

  setCurrentUser(user: UserAccount | null) {
    try {
      if (user) {
        localStorage.setItem(
          STORAGE_CURRENT_USER_KEY,
          JSON.stringify(stripSensitiveFields(user as UserAccount & { password?: unknown }))
        );
      } else {
        localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
      }
    } catch {}
  },

  hasModuleAccess(user: UserAccount | null, module: AppModule): boolean {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.planStatus !== 'active') return false;
    if (user.plan === 'vitalicio') return true;
    return Boolean(user.unlockedModules && user.unlockedModules.includes(module));
  },

  toggleUserModule(userId: string, module: AppModule) {
    if (!VALID_MODULES.includes(module)) return;
    const users = this.getUsers();
    const updated = users.map((u) => {
      if (u.id === userId) {
        const currentModules = u.unlockedModules || [];
        const hasMod = currentModules.includes(module);
        const newMods = hasMod
          ? currentModules.filter((m) => m !== module)
          : [...currentModules, module];
        return { ...u, unlockedModules: newMods };
      }
      return u;
    });
    this.saveUsers(updated);

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      const currentModules = current.unlockedModules || [];
      const hasMod = currentModules.includes(module);
      const newMods = hasMod
        ? currentModules.filter((m) => m !== module)
        : [...currentModules, module];
      this.setCurrentUser({ ...current, unlockedModules: newMods });
    }
  },

  login(email: string, _password?: string): { success: boolean; user?: UserAccount; message?: string } {
    if (!import.meta.env.DEV) {
      return {
        success: false,
        message: 'Autenticação indisponível. Configure o Supabase.',
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!found) {
      return {
        success: false,
        message: 'Conta local não encontrada neste ambiente de desenvolvimento.',
      };
    }

    this.setCurrentUser(found);
    return { success: true, user: found };
  },

  register(data: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    kidName?: string;
    kidAge?: number;
    plan?: PlanType;
    modules?: AppModule[];
  }): { success: boolean; user?: UserAccount; message?: string } {
    const cleanEmail = data.email.trim().toLowerCase();
    const users = this.getUsers();

    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Este e-mail já possui uma conta. Faça login!' };
    }

    const requestedPlan: PlanType = data.plan || 'degustacao';
    const isPaidPlan = requestedPlan !== 'degustacao';
    const newKidId = 'kid-' + Date.now();
    const newKid: KidProfile = {
      id: newKidId,
      name: data.kidName?.trim() || 'Aventureiro',
      age: data.kidAge || 6,
      avatarType: 'david',
      avatarColor: 'from-amber-500 to-orange-600',
      favoriteCharacter: 'david',
      xp: 0,
      completedEpisodes: [],
    };

    const newUser: UserAccount = {
      id: 'user-' + Date.now(),
      name: data.name.trim(),
      email: cleanEmail,
      phone: data.phone || '',
      role: 'parent',
      plan: requestedPlan,
      planStatus: isPaidPlan ? 'active' : 'pending',
      unlockedModules: data.modules || [],
      createdAt: new Date().toISOString(),
      kids: [newKid],
      activeKidId: newKidId,
    };

    users.push(newUser);
    this.saveUsers(users);
    this.setCurrentUser(newUser);

    return { success: true, user: newUser };
  },

  logout() {
    this.setCurrentUser(null);
  },

  updateUserPlan(userId: string, newPlan: PlanType, status: 'active' | 'pending' | 'expired' = 'active') {
    const users = this.getUsers();
    const updated = users.map((u) => {
      if (u.id === userId) {
        return { ...u, plan: newPlan, planStatus: status };
      }
      return u;
    });
    this.saveUsers(updated);

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      this.setCurrentUser({ ...current, plan: newPlan, planStatus: status });
    }
  },

  addKidProfile(userId: string, kid: Omit<KidProfile, 'id' | 'xp' | 'completedEpisodes'>): KidProfile | null {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (!user) return null;

    const newKid: KidProfile = {
      ...kid,
      id: 'kid-' + Date.now(),
      xp: 0,
      completedEpisodes: [],
    };

    user.kids.push(newKid);
    this.saveUsers(users);

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      this.setCurrentUser({ ...current, kids: [...current.kids, newKid] });
    }

    return newKid;
  },

  switchActiveKid(userId: string, kidId: string) {
    const users = this.getUsers();
    const user = users.find((u) => u.id === userId);
    if (user) {
      user.activeKidId = kidId;
      this.saveUsers(users);
    }

    const current = this.getCurrentUser();
    if (current && current.id === userId) {
      this.setCurrentUser({ ...current, activeKidId: kidId });
    }
  },
};

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

import type { User, userRole } from "../types/user.ts";
import { getManagedUsers, upsertManagedUser } from "../utils/platformData";

interface ProfileUpdatePayload {
  name?: string;
  gradeLevel?: string;
  learningGoal?: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, role: userRole) => { ok: boolean; error?: string };
  signup: (name: string, email: string, role: userRole) => { ok: boolean; error?: string };
  updateProfile: (updates: ProfileUpdatePayload) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = "quizplatform_user";
const TAB_STORAGE_KEY = "quizplatform_tab_user";

const createUser = (name: string, email: string, role: userRole): User => {
  const now = new Date();
  return {
    id: Date.now().toString(),
    name,
    email,
    role,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };
};

const loadStoredUser = (): User | null => {
  const savedUser =
    sessionStorage.getItem(TAB_STORAGE_KEY) ??
    localStorage.getItem(STORAGE_KEY);
  if (!savedUser) return null;

  try {
    const parsed = JSON.parse(savedUser) as Partial<User> & {
      createdAt?: string | Date;
      updatedAt?: string | Date;
    };
    if (!parsed.id || !parsed.name || !parsed.email || !parsed.role) {
      return null;
    }

    const managed = getManagedUsers().find(
      (u) => u.email.toLowerCase() === parsed.email?.toLowerCase()
    );
    if (managed?.status === "suspended") {
      sessionStorage.removeItem(TAB_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return {
      id: parsed.id,
      name: managed?.name ?? parsed.name,
      email: parsed.email,
      role: managed?.role ?? parsed.role,
      status: managed?.status ?? parsed.status ?? "active",
      bio: managed?.bio ?? parsed.bio,
      gradeLevel: managed?.gradeLevel ?? parsed.gradeLevel,
      learningGoal: managed?.learningGoal ?? parsed.learningGoal,
      createdAt: parsed.createdAt ? new Date(parsed.createdAt) : new Date(),
      updatedAt: parsed.updatedAt ? new Date(parsed.updatedAt) : new Date(),
    };
  } catch {
    sessionStorage.removeItem(TAB_STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(loadStoredUser);

  useEffect(() => {
    if (user) {
      const serialized = JSON.stringify(user);
      sessionStorage.setItem(TAB_STORAGE_KEY, serialized);
      localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      sessionStorage.removeItem(TAB_STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = (email: string, role: userRole) => {
    const normalizedEmail = email.trim();
    const existing = getManagedUsers().find(
      (u) => u.email.toLowerCase() === normalizedEmail.toLowerCase()
    );

    if (existing?.status === "suspended") {
      return {
        ok: false,
        error: "This account is currently suspended. Contact an administrator.",
      };
    }

    const baseUser = createUser(
      existing?.name ?? normalizedEmail.split("@")[0],
      normalizedEmail,
      role
    );
    const hydrated: User = {
      ...baseUser,
      id: existing?.id ?? baseUser.id,
      bio: existing?.bio,
      gradeLevel: existing?.gradeLevel,
      learningGoal: existing?.learningGoal,
    };
    upsertManagedUser(hydrated);
    setUser(hydrated);
    return { ok: true };
  };

  const signup = (name: string, email: string, role: userRole) => {
    const nextUser = createUser(name.trim(), email.trim(), role);
    upsertManagedUser(nextUser);
    setUser(nextUser);
    return { ok: true };
  };

  const updateProfile = (updates: ProfileUpdatePayload) => {
    setUser((previous) => {
      if (!previous) return null;
      const updated: User = {
        ...previous,
        ...updates,
        updatedAt: new Date(),
      };
      upsertManagedUser(updated);
      return updated;
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};

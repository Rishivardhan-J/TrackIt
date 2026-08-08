import * as React from "react";
import { DEMO_CREDENTIALS } from "../lib/demoAuth";
import type { AdminRole } from "../types";

export type Role = 'admin' | 'student' | null;

interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "admin";
  adminRole?: AdminRole;
}

interface AuthContextType {
  user: User | null;
  role: Role;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(() => {
    const saved = localStorage.getItem('trackit_user');
    return saved ? JSON.parse(saved) : null;
  });

  const role = user?.role || null;

  const login = async (email: string, password: string) => {
    // Artificial delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (email === DEMO_CREDENTIALS.admin.email && password === DEMO_CREDENTIALS.admin.password) {
      const u = { id: 'admin-1', name: 'Admin', email, role: 'admin' as const, adminRole: 'super_admin' as AdminRole };
      setUser(u);
      localStorage.setItem('trackit_user', JSON.stringify(u));
      return;
    }
    
    if (email === DEMO_CREDENTIALS.student.email && password === DEMO_CREDENTIALS.student.password) {
      const u = { id: 'student-1', name: 'Student', email, role: 'student' as const };
      setUser(u);
      localStorage.setItem('trackit_user', JSON.stringify(u));
      return;
    }
    
    throw new Error('Invalid credentials');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('trackit_user');
  };

  return (
    <AuthContext.Provider value={{ user, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import type { User, Session } from '../types/auth';
import {
  getUsers,
  saveUsers,
  getUserByEmail,
  saveSession,
  clearSession,
  getSession,
} from './storage';

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export type AuthResult =
  | { success: true; session: Session }
  | { success: false; error: string };

export function signUp(email: string, password: string): AuthResult {
  if (!email.trim()) return { success: false, error: 'Email is required' };
  if (!password.trim()) return { success: false, error: 'Password is required' };

  const existing = getUserByEmail(email);
  if (existing) {
    return { success: false, error: 'User already exists' };
  }

  const user: User = {
    id: generateId(),
    email: email.trim().toLowerCase(),
    password,
    createdAt: new Date().toISOString(),
  };

  const users = getUsers();
  saveUsers([...users, user]);

  const session: Session = { userId: user.id, email: user.email };
  saveSession(session);

  return { success: true, session };
}

export function logIn(email: string, password: string): AuthResult {
  if (!email.trim()) return { success: false, error: 'Email is required' };
  if (!password.trim()) return { success: false, error: 'Password is required' };

  const user = getUserByEmail(email);
  if (!user || user.password !== password) {
    return { success: false, error: 'Invalid email or password' };
  }

  const session: Session = { userId: user.id, email: user.email };
  saveSession(session);

  return { success: true, session };
}

export function logOut(): void {
  clearSession();
}

export function getCurrentSession(): Session | null {
  return getSession();
}

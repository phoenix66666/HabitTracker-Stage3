import { STORAGE_KEYS } from './constants';
import type { User, Session } from '../types/auth';
import type { Habit } from '../types/habit';

export function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail (e.g. storage quota exceeded)
  }
}

// ── Users 

export function getUsers(): User[] {
  return safeGet<User[]>(STORAGE_KEYS.USERS, []);
}

export function saveUsers(users: User[]): void {
  safeSet(STORAGE_KEYS.USERS, users);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

// ── Session

export function getSession(): Session | null {
  return safeGet<Session | null>(STORAGE_KEYS.SESSION, null);
}

export function saveSession(session: Session | null): void {
  safeSet(STORAGE_KEYS.SESSION, session);
}

export function clearSession(): void {
  saveSession(null);
}

// ── Habits 

export function getHabits(): Habit[] {
  return safeGet<Habit[]>(STORAGE_KEYS.HABITS, []);
}

export function saveHabits(habits: Habit[]): void {
  safeSet(STORAGE_KEYS.HABITS, habits);
}

export function getHabitsForUser(userId: string): Habit[] {
  return getHabits().filter((h) => h.userId === userId);
}

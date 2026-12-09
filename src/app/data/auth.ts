import { useState } from "react";
import { redirect, useNavigate } from "react-router";

export const LOGIN_MESSAGES = {
  invalid: "Invalid username or password. Please try again.",
  locked: "Account temporarily locked. Please try again after 15 minutes.",
  inactive: "Your account is inactive. Please contact the administrator.",
};
export const DEMO_PASSWORD = "password123";

/**
 * Prototype login rules (shared by all three portals):
 *  - wrong password        -> invalid message, retry allowed
 *  - 5 consecutive fails   -> account locked
 *  - username has "inactive" -> inactive-account message
 */
export type Role = "student" | "vendor" | "runner";
const ROLE_KEY = "putrago-role";
const LOCK_KEY = "putrago-login-lock";
const LOCK_MS = 15 * 60 * 1000;
type LockState = Record<string, { fails: number; until?: number }>;
const readLocks = (): LockState => { try { return JSON.parse(sessionStorage.getItem(LOCK_KEY) ?? "{}"); } catch { return {}; } };
const writeLocks = (l: LockState) => { try { sessionStorage.setItem(LOCK_KEY, JSON.stringify(l)); } catch { /* ignore */ } };

export const getRole = (): Role | null => { try { return sessionStorage.getItem(ROLE_KEY) as Role | null; } catch { return null; } };
export const setRole = (r: Role | null) => { try { r ? sessionStorage.setItem(ROLE_KEY, r) : sessionStorage.removeItem(ROLE_KEY); } catch { /* ignore */ } };
/** Route loader: only an authenticated user of the matching role may open a portal (BR-01, FR-AUTH-2). */
export const requireRole = (role: Role) => (getRole() === role ? null : redirect(`/${role}/login`));

/**
 * Prototype login rules (shared by all three portals):
 *  - wrong password          -> invalid message, retry allowed
 *  - 5 consecutive fails     -> account locked for 15 minutes (kept for the session)
 *  - username has "inactive" -> inactive-account message
 */
export function useLogin(role: Role, lockedMessage: string = LOGIN_MESSAGES.locked) {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [, refresh] = useState(0);
  const key = role;
  const lockedNow = () => { const l = readLocks()[key]; return !!l?.until && l.until > Date.now(); };

  const submit = (username: string, password: string) => {
    const locks = readLocks();
    let entry = locks[key] ?? { fails: 0 };
    if (entry.until && entry.until <= Date.now()) entry = { fails: 0 }; // lock expired
    if (entry.until) return setError(lockedMessage);
    if (/inactive/i.test(username)) return setError(LOGIN_MESSAGES.inactive);
    if (!username.trim() || password !== DEMO_PASSWORD) {
      const fails = entry.fails + 1;
      const next = fails >= 5 ? { fails, until: Date.now() + LOCK_MS } : { fails };
      writeLocks({ ...locks, [key]: next });
      refresh((n) => n + 1);
      return setError(fails >= 5 ? lockedMessage : LOGIN_MESSAGES.invalid);
    }
    writeLocks({ ...locks, [key]: { fails: 0 } });
    setError(null);
    setRole(role);
    navigate(`/${role}`);
  };
  return { error, submit, locked: lockedNow(), clear: () => setError(null) };
}

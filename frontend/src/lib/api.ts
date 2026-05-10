/**
 * Base URL des appels API.
 * - Si NEXT_PUBLIC_API_URL est défini et n’est pas l’origine du front (erreur fréquente → 404 Next),
 *   on l’utilise (ex. http://localhost:8080).
 * - Sinon côté navigateur : chaîne vide → URLs relatives `/api/...` proxifiées par Next vers Spring
 *   (voir next.config.mjs, API_PROXY_TARGET).
 */
export function getApiBase(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (fromEnv) {
    const base = fromEnv.replace(/\/$/, "");
    if (typeof window !== "undefined") {
      try {
        if (new URL(base).origin === window.location.origin) {
          return "";
        }
      } catch {
        /* ignore invalid URL */
      }
    }
    return base;
  }
  if (typeof window !== "undefined") {
    return "";
  }
  return "http://127.0.0.1:8080";
}

export const TOKEN_KEY = "hotel_access_token";
export const ROLES_KEY = "hotel_roles";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getStoredRoles(): string[] | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(ROLES_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as string[];
  } catch {
    return null;
  }
}

export function setStoredRoles(roles: string[]): void {
  localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
}

export function hasRole(role: string): boolean {
  const r = getStoredRoles();
  return r?.includes(role) ?? false;
}

/**
 * Page d’entrée après connexion selon le rôle principal (premier match par priorité).
 * Multi-rôles : ADMIN > MANAGER > RECEPTION > HOUSEKEEPING.
 */
export function getPostLoginRedirectPath(roles: string[] | undefined | null): string {
  const r = roles ?? [];
  const ordered: [role: string, path: string][] = [
    ["ROLE_ADMIN", "/dashboard"],
    ["ROLE_MANAGER", "/dashboard"],
    ["ROLE_RECEPTION", "/bookings"],
    ["ROLE_HOUSEKEEPING", "/housekeeping"],
  ];
  for (const [role, path] of ordered) {
    if (r.includes(role)) return path;
  }
  return "/dashboard";
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLES_KEY);
}

/** Corps d’erreur API (JSON Spring) → message lisible */
export async function readApiErrorMessage(res: Response): Promise<string> {
  const t = await res.text();
  try {
    const j = JSON.parse(t) as { message?: string; error?: string };
    if (j.message) return j.message;
    if (j.error) return j.error;
  } catch {
    /* ignore */
  }
  return t || `Erreur ${res.status}`;
}

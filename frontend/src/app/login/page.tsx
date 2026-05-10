"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getApiBase,
  getPostLoginRedirectPath,
  getStoredRoles,
  getStoredToken,
  readApiErrorMessage,
  setStoredRoles,
  setStoredToken,
} from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      router.replace(getPostLoginRedirectPath(getStoredRoles() ?? []));
    }
  }, [router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${getApiBase()}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError(await readApiErrorMessage(res));
        return;
      }
      const data = (await res.json()) as { accessToken?: string; roles?: string[] };
      if (!data.accessToken) {
        setError("Réponse invalide : pas de jeton");
        return;
      }
      setStoredToken(data.accessToken);
      const roles = data.roles?.length ? data.roles : [];
      setStoredRoles(roles);
      router.push(getPostLoginRedirectPath(roles));
    } catch {
      setError("Impossible de joindre l’API. Le backend tourne-t-il sur le port 8080 ?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <nav className="nav">
        <Link href="/">← Accueil</Link>
      </nav>
      <main>
        <h1>Connexion</h1>
        <p style={{ color: "var(--muted)" }}>
          Après connexion, tu es redirigé selon ton rôle :{" "}
          <strong>admin / manager</strong> → tableau de bord, <strong>réception</strong> → réservations,{" "}
          <strong>ménage</strong> → tâches ménage. Les autres pages restent accessibles dans la navigation.
        </p>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
          Seed dev : <strong>admin@hotel.local</strong> / <strong>ChangeMeDev123!</strong> — désactive avec{" "}
          <code style={{ fontSize: "0.85em" }}>APP_SEED_ADMIN_ENABLED=false</code> en prod.
        </p>
        <div className="card">
          <form onSubmit={onSubmit}>
            <div style={{ marginBottom: "1rem" }}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div style={{ marginBottom: "1rem" }}>
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Connexion…" : "Se connecter"}
            </button>
            {error && <p className="error">{error}</p>}
          </form>
          <p style={{ marginTop: "1rem", marginBottom: 0 }}>
            <Link href="/forgot-password">Mot de passe oublié ?</Link>
          </p>
        </div>
      </main>
    </>
  );
}

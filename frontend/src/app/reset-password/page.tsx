"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getApiBase, readApiErrorMessage } from "@/lib/api";

function ResetPasswordForm() {
  const router = useRouter();
  const search = useSearchParams();
  const tokenFromUrl = search.get("t") ?? "";
  const [token, setToken] = useState(tokenFromUrl);
  const [pwd, setPwd] = useState("");
  const [pwd2, setPwd2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (pwd.length < 6) {
      setErr("Mot de passe trop court (6 caractères min.).");
      return;
    }
    if (pwd !== pwd2) {
      setErr("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${getApiBase()}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: pwd }),
      });
      if (!res.ok) {
        setErr(await readApiErrorMessage(res));
        return;
      }
      setOk(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch {
      setErr("Échec réseau.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <nav className="nav">
        <Link href="/login">← Connexion</Link>
      </nav>
      <main>
        <h1>Nouveau mot de passe</h1>
        {ok ? (
          <p className="success">Mot de passe mis à jour. Redirection vers la connexion…</p>
        ) : (
          <>
            <form onSubmit={onSubmit} className="form-grid" style={{ maxWidth: "22rem", marginTop: "1rem" }}>
              <div>
                <label htmlFor="tok">Jeton (coller si besoin)</label>
                <textarea
                  id="tok"
                  rows={3}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem" }}
                  required
                />
              </div>
              <div>
                <label htmlFor="p1">Nouveau mot de passe</label>
                <input
                  id="p1"
                  type="password"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div>
                <label htmlFor="p2">Confirmation</label>
                <input
                  id="p2"
                  type="password"
                  value={pwd2}
                  onChange={(e) => setPwd2(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
              </div>
              <button type="submit" disabled={loading}>
                {loading ? "…" : "Enregistrer"}
              </button>
            </form>
            {err && <p className="error" style={{ marginTop: "1rem" }}>{err}</p>}
          </>
        )}
      </main>
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main><p style={{ color: "var(--muted)" }}>Chargement…</p></main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

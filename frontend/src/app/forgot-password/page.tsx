"use client";

import Link from "next/link";
import { useState } from "react";
import { getApiBase, readApiErrorMessage } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setDevToken(null);
    try {
      const res = await fetch(`${getApiBase()}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        setMsg(await readApiErrorMessage(res));
        return;
      }
      const data = (await res.json()) as { message?: string; resetTokenDev?: string };
      setMsg(data.message ?? "Demande enregistrée.");
      if (data.resetTokenDev) {
        setDevToken(data.resetTokenDev);
      }
    } catch {
      setMsg("Impossible de joindre l’API.");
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
        <h1>Mot de passe oublié</h1>
        <p style={{ color: "var(--muted)", maxWidth: "28rem" }}>
          Indique ton email. Si un compte existe, tu pourras définir un nouveau mot de passe avec le lien (ou le jeton
          ci-dessous en environnement de démo).
        </p>
        <form onSubmit={onSubmit} className="form-grid" style={{ maxWidth: "22rem", marginTop: "1rem" }}>
          <div>
            <label htmlFor="em">Email</label>
            <input
              id="em"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Envoi…" : "Envoyer"}
          </button>
        </form>
        {msg && <p className="success" style={{ marginTop: "1rem" }}>{msg}</p>}
        {devToken && (
          <div className="card" style={{ marginTop: "1rem", maxWidth: "36rem" }}>
            <p style={{ marginTop: 0 }}>
              <strong>Mode démo</strong> — jeton de réinitialisation (coller sur la page suivante) :
            </p>
            <textarea readOnly rows={4} style={{ width: "100%", fontFamily: "monospace", fontSize: "0.8rem" }}>
              {devToken}
            </textarea>
            <p style={{ marginBottom: 0 }}>
              <Link href={`/reset-password?t=${encodeURIComponent(devToken)}`}>Aller à la réinitialisation →</Link>
            </p>
          </div>
        )}
      </main>
    </>
  );
}

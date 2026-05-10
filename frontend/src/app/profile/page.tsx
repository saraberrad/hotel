"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage, setStoredRoles } from "@/lib/api";

type Me = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  roles: string[];
};

export default function ProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [fn, setFn] = useState("");
  const [ln, setLn] = useState("");
  const [em, setEm] = useState("");
  const [ph, setPh] = useState("");
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    try {
      const res = await fetch(`${getApiBase()}/api/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      const data = (await res.json()) as Me;
      setMe(data);
      setFn(data.firstName);
      setLn(data.lastName);
      setEm(data.email);
      setPh(data.phone ?? "");
    } catch {
      setMsg({ err: "Impossible de charger le profil." });
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/me`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: fn.trim(),
          lastName: ln.trim(),
          email: em.trim(),
          phone: ph.trim() || null,
        }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      const data = (await res.json()) as Me;
      setMe(data);
      setStoredRoles(Array.from(data.roles));
      setMsg({ ok: "Profil mis à jour." });
    } catch {
      setMsg({ err: "Échec." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <nav className="nav">
        <Link href="/dashboard">Tableau de bord</Link>
        <Link href="/profile">Profil</Link>
      </nav>
      <main>
        <h1>Mon profil</h1>
        <p style={{ color: "var(--muted)" }}>
          Données du compte personnel (nom, email, téléphone). Les rôles sont gérés par un administrateur.
        </p>
        {me && (
          <p style={{ fontSize: "0.9rem", color: "var(--muted)" }}>
            Rôles : <code>{me.roles.join(", ")}</code>
          </p>
        )}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}
        <form onSubmit={onSave} className="form-grid" style={{ maxWidth: "24rem", marginTop: "1rem" }}>
          <div>
            <label htmlFor="fn">Prénom</label>
            <input id="fn" value={fn} onChange={(e) => setFn(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="ln">Nom</label>
            <input id="ln" value={ln} onChange={(e) => setLn(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="em">Email (connexion)</label>
            <input id="em" type="email" value={em} onChange={(e) => setEm(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="ph">Téléphone</label>
            <input id="ph" value={ph} onChange={(e) => setPh(e.target.value)} />
          </div>
          <button type="submit" disabled={busy}>
            Enregistrer
          </button>
        </form>
      </main>
    </>
  );
}

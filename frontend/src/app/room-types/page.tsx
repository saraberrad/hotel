"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, hasRole, readApiErrorMessage } from "@/lib/api";

type RoomTypeRow = {
  id: number;
  code: string;
  name: string;
  basePrice: number;
  description: string | null;
};

function canManageTypes(): boolean {
  return hasRole("ROLE_ADMIN") || hasRole("ROLE_MANAGER");
}

export default function RoomTypesPage() {
  const router = useRouter();
  const [rows, setRows] = useState<RoomTypeRow[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [description, setDescription] = useState("");

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/room-types`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setLoadErr(await readApiErrorMessage(res));
        return;
      }
      setRows(await res.json());
    } catch {
      setLoadErr("Impossible de charger les types de chambres.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canManageTypes()) return;
    const token = getStoredToken();
    if (!token) return;
    const price = Number(basePrice.replace(",", "."));
    if (Number.isNaN(price) || price < 0) {
      setMsg({ err: "Prix de base invalide." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/room-types`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: code.trim(),
          name: name.trim(),
          basePrice: price,
          description: description.trim() || null,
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
      setMsg({ ok: "Type créé." });
      setCode("");
      setName("");
      setBasePrice("");
      setDescription("");
      await refresh();
    } catch {
      setMsg({ err: "Échec de la création." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <nav className="nav">
        <Link href="/">Accueil</Link>
        <Link href="/dashboard">Tableau de bord</Link>
        <Link href="/rooms">Chambres</Link>
        <Link href="/room-types">Types</Link>
        <Link href="/customers">Clients</Link>
        <Link href="/bookings">Réservations</Link>
        <Link href="/stays">Séjours</Link>
        <Link href="/extras">Extras</Link>
        <Link href="/invoices">Factures</Link>
        <Link href="/housekeeping">Ménage</Link>
        <Link href="/audit">Audit</Link>
        {hasRole("ROLE_ADMIN") && <Link href="/staff">Équipe</Link>}
      </nav>
      <main>
        <h1>Types de chambres</h1>
        <p style={{ color: "var(--muted)" }}>
          Catalogue utilisé pour les chambres et le tarif de base (hébergement). Lecture pour tout le personnel
          autorisé ; création réservée aux <strong>admin</strong> et <strong>managers</strong>.
        </p>

        {loadErr && <p className="error">{loadErr}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        <div className={canManageTypes() ? "form-grid two" : undefined} style={{ marginTop: "1rem" }}>
          {canManageTypes() ? (
            <div className="card" style={{ marginTop: 0 }}>
              <h2>Nouveau type</h2>
              <form onSubmit={onCreate} className="form-grid" style={{ marginTop: "0.75rem" }}>
                <div>
                  <label htmlFor="code">Code</label>
                  <input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="ex. SUITE"
                    required
                    maxLength={50}
                  />
                </div>
                <div>
                  <label htmlFor="name">Libellé</label>
                  <input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
                </div>
                <div>
                  <label htmlFor="price">Prix de base / nuit</label>
                  <input
                    id="price"
                    type="number"
                    min={0}
                    step="0.01"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="desc">Description (optionnel)</label>
                  <textarea
                    id="desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                  />
                </div>
                <div>
                  <button type="submit" disabled={busy}>
                    Créer le type
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          <div className="card" style={{ marginTop: canManageTypes() ? 0 : undefined }}>
            <h2>Liste</h2>
            {!rows && !loadErr && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
            {rows && rows.length === 0 && !loadErr && <p>Aucun type enregistré.</p>}
            {rows && rows.length > 0 && (
              <div style={{ overflowX: "auto", marginTop: "0.75rem" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Libellé</th>
                      <th>Prix / nuit</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <code>{t.code}</code>
                        </td>
                        <td>{t.name}</td>
                        <td>
                          {typeof t.basePrice === "number"
                            ? t.basePrice.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })
                            : String(t.basePrice)}
                        </td>
                        <td style={{ color: "var(--muted)", maxWidth: "18rem" }}>{t.description ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {!canManageTypes() && (
          <p style={{ color: "var(--muted)", marginTop: "1rem" }}>
            Pour créer un type, connecte-toi avec un compte manager ou admin (et déconnecte-toi puis reconnecte-toi
            si les rôles ne sont pas à jour dans le navigateur).
          </p>
        )}
      </main>
    </>
  );
}

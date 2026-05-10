"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage } from "@/lib/api";

type CatalogItem = {
  id: number;
  code: string;
  name: string;
  description: string | null;
  unitPrice: number;
  taxRate: number;
  active: boolean;
};

type StayExtraRow = {
  id: number;
  stayId: number;
  extraItemId: number;
  itemCode: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  lineTotal: number;
};

export default function ExtrasPage() {
  const router = useRouter();
  const [catalog, setCatalog] = useState<CatalogItem[] | null>(null);
  const [lines, setLines] = useState<StayExtraRow[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [stayIdIn, setStayIdIn] = useState("");
  const [addItemId, setAddItemId] = useState("");
  const [addQty, setAddQty] = useState("1");
  const [busy, setBusy] = useState(false);

  const loadCatalog = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/extra-items`, {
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
      setCatalog(await res.json());
    } catch {
      setLoadErr("Impossible de charger le catalogue extras.");
    }
  }, [router]);

  const loadLines = useCallback(
    async (stayId: number) => {
      const token = getStoredToken();
      if (!token) return;
      setLines(null);
      setLoadErr(null);
      try {
        const res = await fetch(`${getApiBase()}/api/stays/${stayId}/extras`, {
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
        setLines(await res.json());
      } catch {
        setMsg({ err: "Impossible de charger les lignes du séjour." });
      }
    },
    [router]
  );

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  async function openStay() {
    const sid = Number(stayIdIn);
    if (!Number.isFinite(sid) || sid <= 0) {
      setMsg({ err: "ID séjour invalide." });
      return;
    }
    setMsg({});
    await loadLines(sid);
  }

  async function addLine(e: React.FormEvent) {
    e.preventDefault();
    const sid = Number(stayIdIn);
    const iid = Number(addItemId);
    const q = Number(addQty);
    if (!Number.isFinite(sid) || sid <= 0 || !Number.isFinite(iid) || iid <= 0 || !Number.isFinite(q) || q < 1) {
      setMsg({ err: "Séjour, article ou quantité invalide." });
      return;
    }
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/stays/${sid}/extras`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ extraItemId: iid, quantity: q }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({ ok: "Ligne ajoutée. Le total au check-out inclura ces extras." });
      setAddQty("1");
      await loadLines(sid);
    } catch {
      setMsg({ err: "Échec de l’ajout." });
    } finally {
      setBusy(false);
    }
  }

  async function removeLine(stayExtraId: number) {
    const sid = Number(stayIdIn);
    if (!Number.isFinite(sid) || sid <= 0) return;
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/stays/${sid}/extras/${stayExtraId}`, {
        method: "DELETE",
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
      setMsg({ ok: "Ligne supprimée." });
      await loadLines(sid);
    } catch {
      setMsg({ err: "Échec de la suppression." });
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
      </nav>
      <main>
        <h1>Extras (consommations)</h1>
        <p style={{ color: "var(--muted)" }}>
          Ajoute des articles sur un séjour <strong>OUVERT</strong> seulement. Au <strong>check-out</strong>, le total
          chambre + extras est enregistré ; la <strong>facture</strong> reprend une ligne hébergement + une ligne par
          extra.
        </p>

        {loadErr && <p className="error">{loadErr}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        <div className="form-grid two" style={{ marginTop: "1rem" }}>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Catalogue (actifs)</h2>
            {!catalog && !loadErr && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
            {catalog && catalog.length === 0 && (
              <p>
                Aucun article. Au prochain démarrage du backend, le seed <code>app.seed.extras</code> crée
                MINIBAR et PETITDEJ si la table est vide. Sinon : POST <code>/api/extra-items</code> (admin/manager)
                ou <code>database/03_extras_seed.sql</code>.
              </p>
            )}
            {catalog && catalog.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Code</th>
                    <th>Nom</th>
                    <th>Prix</th>
                    <th>TVA %</th>
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.code}</td>
                      <td>{c.name}</td>
                      <td>{c.unitPrice}</td>
                      <td>{c.taxRate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="card" style={{ marginTop: 0 }}>
            <h2>Lignes d’un séjour</h2>
            <div className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="sid">ID séjour (OUVERT)</label>
                <input
                  id="sid"
                  type="number"
                  min={1}
                  value={stayIdIn}
                  onChange={(e) => setStayIdIn(e.target.value)}
                />
              </div>
              <div>
                <button type="button" className="secondary" onClick={() => void openStay()} disabled={busy}>
                  Charger les lignes
                </button>
              </div>
            </div>
            <form onSubmit={addLine} className="form-grid" style={{ marginTop: "1rem" }}>
              <div>
                <label htmlFor="item">Article (ID)</label>
                <select
                  id="item"
                  value={addItemId}
                  onChange={(e) => setAddItemId(e.target.value)}
                  required
                >
                  <option value="">—</option>
                  {catalog?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.name} ({c.unitPrice} €)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="qty">Quantité</label>
                <input
                  id="qty"
                  type="number"
                  min={1}
                  value={addQty}
                  onChange={(e) => setAddQty(e.target.value)}
                  required
                />
              </div>
              <div>
                <button type="submit" disabled={busy || !stayIdIn}>
                  Ajouter au séjour
                </button>
              </div>
            </form>
          </div>
        </div>

        {lines && (
          <div className="card" style={{ marginTop: "1rem", overflowX: "auto" }}>
            <h2>Lignes — séjour {stayIdIn}</h2>
            {lines.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>Aucune ligne extra pour ce séjour.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID ligne</th>
                    <th>Article</th>
                    <th>Qté</th>
                    <th>Prix u.</th>
                    <th>Total ligne</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((r) => (
                    <tr key={r.id}>
                      <td>{r.id}</td>
                      <td>
                        {r.itemName} <span style={{ color: "var(--muted)" }}>({r.itemCode})</span>
                      </td>
                      <td>{r.quantity}</td>
                      <td>{r.unitPrice}</td>
                      <td>{r.lineTotal}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          disabled={busy}
                          onClick={() => void removeLine(r.id)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </main>
    </>
  );
}

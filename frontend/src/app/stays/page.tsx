"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken } from "@/lib/api";

type StayRow = {
  id: number;
  bookingId: number;
  roomId: number;
  roomNumber: string;
  customerId: number;
  customerFirstName: string;
  customerLastName: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: string;
  totalAmount: number;
};

export default function StaysPage() {
  const router = useRouter();
  const [rows, setRows] = useState<StayRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [bookingIdIn, setBookingIdIn] = useState("");
  const [formMsg, setFormMsg] = useState<{ ok?: string; err?: string }>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadError(null);
    try {
      const res = await fetch(`${getApiBase()}/api/stays`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setLoadError(await res.text());
        return;
      }
      setRows(await res.json());
    } catch {
      setLoadError("Impossible de charger les séjours.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function submitCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setFormMsg({});
    const token = getStoredToken();
    if (!token) return;
    const id = Number(bookingIdIn);
    if (!Number.isFinite(id) || id <= 0) {
      setFormMsg({ err: "ID réservation invalide." });
      return;
    }
    try {
      const res = await fetch(`${getApiBase()}/api/stays/check-in`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingId: id }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setFormMsg({ err: await res.text() });
        return;
      }
      setFormMsg({ ok: "Check-in enregistré." });
      setBookingIdIn("");
      await refresh();
    } catch {
      setFormMsg({ err: "Échec du check-in." });
    }
  }

  async function doCheckOut(stayId: number) {
    const token = getStoredToken();
    if (!token) return;
    setBusyId(stayId);
    setFormMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/stays/${stayId}/check-out`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setFormMsg({ err: await res.text() });
        return;
      }
      setFormMsg({ ok: "Check-out enregistré. Chambre passée en EN_MENAGE + tâche ménage créée." });
      await refresh();
    } catch {
      setFormMsg({ err: "Échec du check-out." });
    } finally {
      setBusyId(null);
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
        <h1>Séjours (check-in / check-out)</h1>
        <p style={{ color: "var(--muted)" }}>
          Check-in : réservation <strong>CONFIRMEE</strong> avec chambre assignée. Check-out : total
          nuitées × prix du type de chambre (MVP).
        </p>

        {loadError && <p className="error">{loadError}</p>}
        {formMsg.ok && <p className="success">{formMsg.ok}</p>}
        {formMsg.err && <p className="error">{formMsg.err}</p>}

        <div className="card" style={{ marginTop: "1rem" }}>
          <h2>Check-in</h2>
          <form onSubmit={submitCheckIn} className="form-grid" style={{ marginTop: "0.75rem" }}>
            <div style={{ maxWidth: "12rem" }}>
              <label htmlFor="bid">ID réservation</label>
              <input
                id="bid"
                type="number"
                min={1}
                value={bookingIdIn}
                onChange={(e) => setBookingIdIn(e.target.value)}
                required
              />
            </div>
            <div>
              <button type="submit">Enregistrer le check-in</button>
            </div>
          </form>
        </div>

        <h2 style={{ marginTop: "1.75rem" }}>Liste des séjours</h2>
        {!rows && !loadError && (
          <p style={{ color: "var(--muted)" }}>Chargement…</p>
        )}
        {rows && rows.length === 0 && (
          <div className="card">
            <p>Aucun séjour. Effectue un check-in sur une réservation confirmée.</p>
          </div>
        )}
        {rows && rows.length > 0 && (
          <div className="card" style={{ overflowX: "auto", marginTop: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Rés.</th>
                  <th>Chambre</th>
                  <th>Client</th>
                  <th>Arrivée</th>
                  <th>Départ</th>
                  <th>Statut</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.bookingId}</td>
                    <td>{s.roomNumber}</td>
                    <td>
                      {s.customerFirstName} {s.customerLastName}
                    </td>
                    <td>{s.checkInAt ?? "—"}</td>
                    <td>{s.checkOutAt ?? "—"}</td>
                    <td>{s.status}</td>
                    <td>{s.totalAmount}</td>
                    <td>
                      {s.status === "OUVERT" && (
                        <button
                          type="button"
                          className="secondary"
                          disabled={busyId === s.id}
                          onClick={() => void doCheckOut(s.id)}
                        >
                          {busyId === s.id ? "…" : "Check-out"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage } from "@/lib/api";

type Row = {
  id: number;
  customer: { firstName: string; lastName: string };
  roomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  status: string;
};

export default function PlanningPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setErr(null);
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const q = params.toString();
      const res = await fetch(`${getApiBase()}/api/planning/reception${q ? `?${q}` : ""}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setErr(await readApiErrorMessage(res));
        return;
      }
      setRows(await res.json());
    } catch {
      setErr("Impossible de charger le planning.");
    }
  }, [router, from, to]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <>
      <nav className="nav">
        <Link href="/dashboard">Tableau de bord</Link>
        <Link href="/bookings">Réservations</Link>
        <Link href="/planning">Planning réception</Link>
      </nav>
      <main>
        <h1>Planning réception</h1>
        <p style={{ color: "var(--muted)" }}>
          Arrivées prévues (réservations <strong>EN_ATTENTE</strong> ou <strong>CONFIRMEE</strong>) sur la période.
          Laisse vide pour la fenêtre par défaut (J−7 … J+60).
        </p>
        <div className="form-grid" style={{ maxWidth: "28rem", marginTop: "1rem", alignItems: "end" }}>
          <div>
            <label htmlFor="f">Du</label>
            <input id="f" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label htmlFor="t">Au</label>
            <input id="t" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <button type="button" className="secondary" onClick={() => void refresh()}>
              Rafraîchir
            </button>
          </div>
        </div>
        {err && <p className="error">{err}</p>}
        {!rows && !err && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
        {rows && (
          <div className="card" style={{ overflowX: "auto", marginTop: "1rem" }}>
            <table>
              <thead>
                <tr>
                  <th>Arrivée</th>
                  <th>Départ</th>
                  <th>Client</th>
                  <th>Chambre</th>
                  <th>Pers.</th>
                  <th>Statut</th>
                  <th>N° rés.</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.checkInDate}</td>
                    <td>{r.checkOutDate}</td>
                    <td>
                      {r.customer.lastName} {r.customer.firstName}
                    </td>
                    <td>{r.roomNumber ?? "—"}</td>
                    <td>{r.guestsCount}</td>
                    <td>{r.status}</td>
                    <td>{r.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p style={{ color: "var(--muted)" }}>Aucune réservation sur cette période.</p>}
          </div>
        )}
      </main>
    </>
  );
}

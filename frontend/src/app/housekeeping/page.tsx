"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage } from "@/lib/api";

type TaskRow = {
  id: number;
  roomId: number;
  roomNumber: string;
  stayId: number | null;
  status: string;
  note: string | null;
  requestedAt: string;
  completedAt: string | null;
  assignedToEmail: string | null;
};

const STATUSES = ["A_FAIRE", "EN_COURS", "TERMINE"] as const;

export default function HousekeepingPage() {
  const router = useRouter();
  const [rows, setRows] = useState<TaskRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [pending, setPending] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadError(null);
    try {
      const res = await fetch(`${getApiBase()}/api/housekeeping/tasks`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setLoadError(await readApiErrorMessage(res));
        return;
      }
      setRows(await res.json());
    } catch {
      setLoadError("Impossible de charger les tâches ménage.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (rows) {
      const init: Record<number, string> = {};
      for (const r of rows) init[r.id] = r.status;
      setPending(init);
    }
  }, [rows]);

  async function saveTask(taskId: number) {
    const token = getStoredToken();
    if (!token) return;
    const status = pending[taskId];
    if (!status || !STATUSES.includes(status as (typeof STATUSES)[number])) {
      setMsg({ err: "Statut invalide." });
      return;
    }
    setBusyId(taskId);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/housekeeping/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status, note: null }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({
        ok:
          status === "TERMINE"
            ? "Tâche terminée. Si la chambre était en EN_MENAGE, elle repasse en DISPONIBLE."
            : "Statut mis à jour.",
      });
      await refresh();
    } catch {
      setMsg({ err: "Échec de la mise à jour." });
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
        <h1>Ménage</h1>
        <p style={{ color: "var(--muted)" }}>
          Tâches créées au <strong>check-out</strong> (chambre <strong>EN_MENAGE</strong>). Passe une tâche en{" "}
          <strong>TERMINE</strong> pour remettre la chambre en <strong>DISPONIBLE</strong> si elle était encore en
          ménage.
        </p>

        {loadError && <p className="error">{loadError}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        {!rows && !loadError && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
        {rows && rows.length === 0 && (
          <div className="card">
            <p>Aucune tâche. Effectue un check-out sur un séjour pour en générer une.</p>
          </div>
        )}
        {rows && rows.length > 0 && (
          <div className="card" style={{ overflowX: "auto", marginTop: "1rem" }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Chambre</th>
                  <th>Séjour</th>
                  <th>Statut</th>
                  <th>Demandée</th>
                  <th>Terminée</th>
                  <th>Note</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>
                      <strong>{r.roomNumber}</strong>
                    </td>
                    <td>{r.stayId ?? "—"}</td>
                    <td>
                      <select
                        value={pending[r.id] ?? r.status}
                        onChange={(e) => setPending((p) => ({ ...p, [r.id]: e.target.value }))}
                        disabled={busyId === r.id}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{r.requestedAt}</td>
                    <td style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{r.completedAt ?? "—"}</td>
                    <td style={{ maxWidth: "12rem", fontSize: "0.85rem" }}>{r.note ?? "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        disabled={busyId === r.id || (pending[r.id] ?? r.status) === r.status}
                        onClick={() => void saveTask(r.id)}
                      >
                        {busyId === r.id ? "…" : "Enregistrer"}
                      </button>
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

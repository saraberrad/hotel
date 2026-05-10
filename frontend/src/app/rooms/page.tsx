"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, hasRole, readApiErrorMessage } from "@/lib/api";

type RoomType = {
  id: number;
  code: string;
  name: string;
  basePrice: number;
};

type Room = {
  id: number;
  roomNumber: string;
  capacity: number;
  floorNumber: number | null;
  description: string | null;
  status: string;
  roomType: RoomType | null;
};

const STATUSES = [
  "DISPONIBLE",
  "RESERVEE",
  "EN_MENAGE",
  "OCCUPEE",
  "HORS_SERVICE",
] as const;

function canManageRooms(): boolean {
  return hasRole("ROLE_ADMIN") || hasRole("ROLE_MANAGER");
}

function canChangeStatus(): boolean {
  return (
    hasRole("ROLE_ADMIN") ||
    hasRole("ROLE_MANAGER") ||
    hasRole("ROLE_RECEPTION") ||
    hasRole("ROLE_HOUSEKEEPING")
  );
}

function canViewStatusHistory(): boolean {
  return hasRole("ROLE_ADMIN") || hasRole("ROLE_MANAGER");
}

type StatusHistoryRow = {
  id: number;
  oldStatus: string | null;
  newStatus: string | null;
  changedByEmail: string | null;
  note: string | null;
  changedAt: string;
};

export default function RoomsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [roomTypes, setRoomTypes] = useState<RoomType[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);

  const [cNumber, setCNumber] = useState("");
  const [cTypeId, setCTypeId] = useState("");
  const [cCapacity, setCCapacity] = useState("2");
  const [cFloor, setCFloor] = useState("");
  const [cDesc, setCDesc] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [eTypeId, setETypeId] = useState("");
  const [eCapacity, setECapacity] = useState("");
  const [eFloor, setEFloor] = useState("");
  const [eDesc, setEDesc] = useState("");

  const [historyRoomId, setHistoryRoomId] = useState<number | null>(null);
  const [historyLabel, setHistoryLabel] = useState("");
  const [historyRows, setHistoryRows] = useState<StatusHistoryRow[] | null>(null);
  const [historyErr, setHistoryErr] = useState<string | null>(null);
  const [historyBusy, setHistoryBusy] = useState(false);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const [resRooms, resTypes] = await Promise.all([
        fetch(`${getApiBase()}/api/rooms`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${getApiBase()}/api/room-types`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (resRooms.status === 401 || resTypes.status === 401) {
        router.replace("/login");
        return;
      }
      if (!resRooms.ok) {
        setLoadErr(await readApiErrorMessage(resRooms));
        return;
      }
      if (!resTypes.ok) {
        setLoadErr(await readApiErrorMessage(resTypes));
        return;
      }
      setRooms(await resRooms.json());
      setRoomTypes(await resTypes.json());
    } catch {
      setLoadErr("Impossible de charger les chambres.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function loadStatusHistory(roomId: number, roomNumber: string) {
    if (!canViewStatusHistory()) return;
    const token = getStoredToken();
    if (!token) return;
    setHistoryRoomId(roomId);
    setHistoryLabel(roomNumber);
    setHistoryRows(null);
    setHistoryErr(null);
    setHistoryBusy(true);
    try {
      const res = await fetch(`${getApiBase()}/api/rooms/${roomId}/status-history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setHistoryErr("Accès refusé.");
        return;
      }
      if (!res.ok) {
        setHistoryErr(await readApiErrorMessage(res));
        return;
      }
      setHistoryRows(await res.json());
    } catch {
      setHistoryErr("Impossible de charger l’historique.");
    } finally {
      setHistoryBusy(false);
    }
  }

  function openEdit(r: Room) {
    setEditingId(r.id);
    setETypeId(r.roomType ? String(r.roomType.id) : "");
    setECapacity(String(r.capacity));
    setEFloor(r.floorNumber != null ? String(r.floorNumber) : "");
    setEDesc(r.description ?? "");
    setMsg({});
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canManageRooms()) return;
    const token = getStoredToken();
    if (!token) return;
    const typeId = Number(cTypeId);
    const cap = Number(cCapacity);
    if (!typeId || Number.isNaN(cap) || cap < 1) {
      setMsg({ err: "Type et capacité invalides." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const body: Record<string, unknown> = {
        roomNumber: cNumber.trim(),
        roomTypeId: typeId,
        capacity: cap,
        description: cDesc.trim() || null,
      };
      if (cFloor.trim() !== "") {
        const f = Number(cFloor);
        if (!Number.isNaN(f)) body.floorNumber = f;
      }
      const res = await fetch(`${getApiBase()}/api/rooms`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({ ok: "Chambre créée." });
      setCNumber("");
      setCTypeId("");
      setCCapacity("2");
      setCFloor("");
      setCDesc("");
      await refresh();
    } catch {
      setMsg({ err: "Échec de la création." });
    } finally {
      setBusy(false);
    }
  }

  async function onSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId == null || !canManageRooms()) return;
    const token = getStoredToken();
    if (!token) return;
    const typeId = Number(eTypeId);
    const cap = Number(eCapacity);
    if (!typeId || Number.isNaN(cap) || cap < 1) {
      setMsg({ err: "Type et capacité invalides." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const body: Record<string, unknown> = {
        roomTypeId: typeId,
        capacity: cap,
        description: eDesc.trim() || null,
      };
      if (eFloor.trim() !== "") {
        const f = Number(eFloor);
        body.floorNumber = Number.isNaN(f) ? null : f;
      } else {
        body.floorNumber = null;
      }
      const res = await fetch(`${getApiBase()}/api/rooms/${editingId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({ ok: "Chambre mise à jour." });
      setEditingId(null);
      await refresh();
    } catch {
      setMsg({ err: "Échec de la mise à jour." });
    } finally {
      setBusy(false);
    }
  }

  async function patchStatus(roomId: number, status: string) {
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/rooms/${roomId}/status`, {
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
        await refresh();
        return;
      }
      setMsg({ ok: "Statut mis à jour." });
      await refresh();
    } catch {
      setMsg({ err: "Échec du changement de statut." });
    } finally {
      setBusy(false);
    }
  }

  const typeOptions =
    roomTypes?.map((t) => (
      <option key={t.id} value={t.id}>
        {t.code} — {t.name}
      </option>
    )) ?? null;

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
        <h1>Chambres</h1>
        <p style={{ color: "var(--muted)" }}>
          Parc hôtelier.{" "}
          <Link href="/room-types">Types de chambres (prix de base) →</Link>
        </p>

        {loadErr && <p className="error">{loadErr}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        {canManageRooms() && roomTypes && roomTypes.length > 0 && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>Nouvelle chambre</h2>
            <form onSubmit={onCreate} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="rn">Numéro</label>
                <input id="rn" value={cNumber} onChange={(e) => setCNumber(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="rt">Type</label>
                <select id="rt" value={cTypeId} onChange={(e) => setCTypeId(e.target.value)} required>
                  <option value="">—</option>
                  {typeOptions}
                </select>
              </div>
              <div>
                <label htmlFor="cap">Capacité</label>
                <input
                  id="cap"
                  type="number"
                  min={1}
                  value={cCapacity}
                  onChange={(e) => setCCapacity(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="fl">Étage (optionnel)</label>
                <input id="fl" type="number" value={cFloor} onChange={(e) => setCFloor(e.target.value)} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="cd">Description (optionnel)</label>
                <input id="cd" value={cDesc} onChange={(e) => setCDesc(e.target.value)} />
              </div>
              <div>
                <button type="submit" disabled={busy}>
                  Créer
                </button>
              </div>
            </form>
          </div>
        )}

        {canManageRooms() && roomTypes && roomTypes.length === 0 && (
          <p className="error" style={{ marginTop: "1rem" }}>
            Aucun type de chambre : crée d’abord un type dans{" "}
            <Link href="/room-types">Types de chambres</Link>.
          </p>
        )}

        {!rooms && !loadErr && <p style={{ color: "var(--muted)", marginTop: "1rem" }}>Chargement…</p>}

        {rooms && rooms.length === 0 && !loadErr && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <p>
              Aucune chambre.
              {!canManageRooms() && " Demande à un manager ou admin d’en créer."}
            </p>
          </div>
        )}

        {rooms && rooms.length > 0 && (
          <div className="card" style={{ overflowX: "auto", marginTop: "1rem" }}>
            <table>
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Type</th>
                  <th>Capacité</th>
                  <th>Étage</th>
                  <th>Statut</th>
                  {canManageRooms() && <th />}
                  {canViewStatusHistory() && <th>Historique</th>}
                </tr>
              </thead>
              <tbody>
                {rooms.map((r) => (
                  <tr key={r.id}>
                    <td>{r.roomNumber}</td>
                    <td>{r.roomType?.name ?? "—"}</td>
                    <td>{r.capacity}</td>
                    <td>{r.floorNumber ?? "—"}</td>
                    <td>
                      {canChangeStatus() ? (
                        <select
                          value={r.status}
                          disabled={busy}
                          onChange={(e) => void patchStatus(r.id, e.target.value)}
                          style={{ minWidth: "10rem" }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        r.status
                      )}
                    </td>
                    {canManageRooms() && (
                      <td>
                        <button type="button" className="secondary" onClick={() => openEdit(r)}>
                          Modifier
                        </button>
                      </td>
                    )}
                    {canViewStatusHistory() && (
                      <td>
                        <button
                          type="button"
                          className="secondary"
                          style={{ fontSize: "0.85rem" }}
                          onClick={() => void loadStatusHistory(r.id, r.roomNumber)}
                        >
                          Voir
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {historyRoomId != null && canViewStatusHistory() && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>
              Historique des statuts — chambre <strong>{historyLabel}</strong>
            </h2>
            <button
              type="button"
              className="secondary"
              style={{ marginBottom: "0.75rem" }}
              onClick={() => {
                setHistoryRoomId(null);
                setHistoryRows(null);
                setHistoryErr(null);
              }}
            >
              Fermer
            </button>
            {historyBusy && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
            {historyErr && <p className="error">{historyErr}</p>}
            {!historyBusy && historyRows && historyRows.length === 0 && !historyErr && (
              <p style={{ color: "var(--muted)" }}>Aucun changement enregistré.</p>
            )}
            {historyRows && historyRows.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Ancien</th>
                      <th>Nouveau</th>
                      <th>Par</th>
                      <th>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyRows.map((h) => (
                      <tr key={h.id}>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {new Date(h.changedAt).toLocaleString("fr-FR")}
                        </td>
                        <td>{h.oldStatus ?? "—"}</td>
                        <td>{h.newStatus ?? "—"}</td>
                        <td>{h.changedByEmail ?? "—"}</td>
                        <td style={{ color: "var(--muted)", maxWidth: "14rem" }}>
                          {h.note ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {editingId != null && canManageRooms() && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>
              Modifier la chambre{" "}
              <strong>{rooms?.find((x) => x.id === editingId)?.roomNumber ?? editingId}</strong>
            </h2>
            <form onSubmit={onSaveEdit} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="et">Type</label>
                <select id="et" value={eTypeId} onChange={(e) => setETypeId(e.target.value)} required>
                  <option value="">—</option>
                  {typeOptions}
                </select>
              </div>
              <div>
                <label htmlFor="ecap">Capacité</label>
                <input
                  id="ecap"
                  type="number"
                  min={1}
                  value={eCapacity}
                  onChange={(e) => setECapacity(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="efl">Étage</label>
                <input id="efl" type="number" value={eFloor} onChange={(e) => setEFloor(e.target.value)} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="ed">Description</label>
                <input id="ed" value={eDesc} onChange={(e) => setEDesc(e.target.value)} />
              </div>
              <div>
                <button type="submit" disabled={busy}>
                  Enregistrer
                </button>{" "}
                <button type="button" className="secondary" onClick={() => setEditingId(null)}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </>
  );
}

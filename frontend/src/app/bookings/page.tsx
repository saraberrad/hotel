"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, hasRole, readApiErrorMessage } from "@/lib/api";

type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
  phone?: string | null;
};

type CustomerOption = {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
};

type RoomOption = {
  id: number;
  roomNumber: string;
  capacity: number;
  status: string;
};

type BookingRow = {
  id: number;
  customer: Customer;
  roomId: number | null;
  roomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  status: string;
  paymentType: string | null;
  notes?: string | null;
};

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export default function BookingsPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [rows, setRows] = useState<BookingRow[] | null>(null);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [custFirst, setCustFirst] = useState("");
  const [custLast, setCustLast] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custMsg, setCustMsg] = useState<{ ok?: string; err?: string }>({});

  const [bkCustomerId, setBkCustomerId] = useState("");
  const [bkRoomId, setBkRoomId] = useState("");
  const [bkCheckIn, setBkCheckIn] = useState("");
  const [bkCheckOut, setBkCheckOut] = useState("");
  const [bkGuests, setBkGuests] = useState("2");
  const [bkPayment, setBkPayment] = useState("");
  const [bkNotes, setBkNotes] = useState("");
  const [bkMsg, setBkMsg] = useState<{ ok?: string; err?: string }>({});
  const [listMsg, setListMsg] = useState<{ ok?: string; err?: string }>({});
  const [busyBookingId, setBusyBookingId] = useState<number | null>(null);

  const [editBooking, setEditBooking] = useState<BookingRow | null>(null);
  const [editRoomId, setEditRoomId] = useState("");
  const [editCheckIn, setEditCheckIn] = useState("");
  const [editCheckOut, setEditCheckOut] = useState("");
  const [editGuests, setEditGuests] = useState("");
  const [editPay, setEditPay] = useState("");
  const [editNotes, setEditNotes] = useState("");

  const [availRows, setAvailRows] = useState<(RoomOption & { available: boolean })[] | null>(null);
  const [availBusy, setAvailBusy] = useState(false);
  const [availErr, setAvailErr] = useState<string | null>(null);

  const refreshAll = useCallback(async (t: string) => {
    setLoadError(null);
    const base = getApiBase();
    try {
      const [bRes, cRes, rRes] = await Promise.all([
        fetch(`${base}/api/bookings`, { headers: { Authorization: `Bearer ${t}` } }),
        fetch(`${base}/api/customers`, { headers: { Authorization: `Bearer ${t}` } }),
        fetch(`${base}/api/rooms`, { headers: { Authorization: `Bearer ${t}` } }),
      ]);
      if (bRes.status === 401 || cRes.status === 401 || rRes.status === 401) {
        router.replace("/login");
        return;
      }
      if (!bRes.ok) {
        setLoadError(await readApiErrorMessage(bRes));
        return;
      }
      if (!cRes.ok) {
        setLoadError(await readApiErrorMessage(cRes));
        return;
      }
      if (!rRes.ok) {
        setLoadError(await readApiErrorMessage(rRes));
        return;
      }
      setRows(await bRes.json());
      setCustomers(await cRes.json());
      setRooms(await rRes.json());
    } catch {
      setLoadError("Impossible de charger les données.");
    }
  }, [router]);

  useEffect(() => {
    const t = getStoredToken();
    if (!t) {
      router.replace("/login");
      return;
    }
    setToken(t);
    void refreshAll(t);
  }, [router, refreshAll]);

  async function submitCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setCustMsg({});
    const body = {
      firstName: custFirst.trim(),
      lastName: custLast.trim(),
      email: custEmail.trim() === "" ? null : custEmail.trim(),
      phone: custPhone.trim() === "" ? null : custPhone.trim(),
      addressLine: null,
      city: null,
      country: null,
      identityDocument: null,
    };
    try {
      const res = await fetch(`${getApiBase()}/api/customers`, {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setCustMsg({ err: await res.text() });
        return;
      }
      const created = (await res.json()) as CustomerOption;
      setCustMsg({ ok: `Client enregistré (n° ${created.id}).` });
      setCustFirst("");
      setCustLast("");
      setCustEmail("");
      setCustPhone("");
      setBkCustomerId(String(created.id));
      await refreshAll(token);
    } catch {
      setCustMsg({ err: "Échec de l’enregistrement." });
    }
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setBkMsg({});
    const customerId = Number(bkCustomerId);
    if (!Number.isFinite(customerId) || customerId <= 0) {
      setBkMsg({ err: "Choisis un client." });
      return;
    }
    const guests = Number(bkGuests);
    if (!Number.isFinite(guests) || guests < 1) {
      setBkMsg({ err: "Nombre de personnes invalide." });
      return;
    }
    const roomIdParsed = bkRoomId === "" ? null : Number(bkRoomId);
    if (roomIdParsed !== null && (!Number.isFinite(roomIdParsed) || roomIdParsed <= 0)) {
      setBkMsg({ err: "Chambre invalide." });
      return;
    }
    const body: Record<string, unknown> = {
      customerId,
      checkInDate: bkCheckIn,
      checkOutDate: bkCheckOut,
      guestsCount: guests,
      paymentType: bkPayment.trim() === "" ? null : bkPayment.trim(),
      notes: bkNotes.trim() === "" ? null : bkNotes.trim(),
    };
    if (roomIdParsed !== null) {
      body.roomId = roomIdParsed;
    }
    try {
      const res = await fetch(`${getApiBase()}/api/bookings`, {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setBkMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      const b = (await res.json()) as BookingRow;
      setBkMsg({ ok: `Réservation créée (n° ${b.id}, statut ${b.status}).` });
      setBkCheckIn("");
      setBkCheckOut("");
      setBkNotes("");
      await refreshAll(token);
    } catch {
      setBkMsg({ err: "Échec de la création." });
    }
  }

  async function confirmBooking(bookingId: number) {
    const t = token ?? getStoredToken();
    if (!t) return;
    setListMsg({});
    setBusyBookingId(bookingId);
    try {
      const res = await fetch(`${getApiBase()}/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: authHeaders(t),
        body: JSON.stringify({ status: "CONFIRMEE" }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        const text = await res.text();
        try {
          const j = JSON.parse(text) as { error?: string };
          setListMsg({ err: j.error ?? text });
        } catch {
          setListMsg({ err: text });
        }
        return;
      }
      setListMsg({ ok: `Réservation n° ${bookingId} confirmée. Tu peux faire le check-in (page Séjours).` });
      await refreshAll(t);
    } catch {
      setListMsg({ err: "Échec de la confirmation." });
    } finally {
      setBusyBookingId(null);
    }
  }

  function openEdit(b: BookingRow) {
    setEditBooking(b);
    setEditRoomId(b.roomId != null ? String(b.roomId) : "");
    setEditCheckIn(b.checkInDate);
    setEditCheckOut(b.checkOutDate);
    setEditGuests(String(b.guestsCount));
    setEditPay(b.paymentType ?? "");
    setEditNotes(b.notes ?? "");
    setListMsg({});
  }

  async function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editBooking || !token) return;
    const roomIdParsed = editRoomId === "" ? null : Number(editRoomId);
    if (roomIdParsed !== null && (!Number.isFinite(roomIdParsed) || roomIdParsed <= 0)) {
      setListMsg({ err: "Chambre invalide." });
      return;
    }
    const guests = Number(editGuests);
    if (!Number.isFinite(guests) || guests < 1) {
      setListMsg({ err: "Nombre de personnes invalide." });
      return;
    }
    setBusyBookingId(editBooking.id);
    setListMsg({});
    try {
      const body: Record<string, unknown> = {
        checkInDate: editCheckIn,
        checkOutDate: editCheckOut,
        guestsCount: guests,
        paymentType: editPay.trim() === "" ? null : editPay.trim(),
        notes: editNotes.trim() === "" ? null : editNotes.trim(),
      };
      if (roomIdParsed !== null) body.roomId = roomIdParsed;
      const res = await fetch(`${getApiBase()}/api/bookings/${editBooking.id}`, {
        method: "PUT",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setListMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setListMsg({ ok: `Réservation n° ${editBooking.id} mise à jour.` });
      setEditBooking(null);
      await refreshAll(token);
    } catch {
      setListMsg({ err: "Échec de la mise à jour." });
    } finally {
      setBusyBookingId(null);
    }
  }

  async function cancelBooking(bookingId: number) {
    const t = token ?? getStoredToken();
    if (!t) return;
    if (!window.confirm("Annuler cette réservation ?")) return;
    setListMsg({});
    setBusyBookingId(bookingId);
    try {
      const res = await fetch(`${getApiBase()}/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        headers: authHeaders(t),
        body: JSON.stringify({ status: "ANNULEE" }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setListMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setListMsg({ ok: `Réservation n° ${bookingId} annulée.` });
      await refreshAll(t);
    } catch {
      setListMsg({ err: "Échec de l’annulation." });
    } finally {
      setBusyBookingId(null);
    }
  }

  async function checkAvailabilityForPeriod() {
    const t = token ?? getStoredToken();
    if (!t) return;
    setAvailErr(null);
    setAvailRows(null);
    if (!bkCheckIn || !bkCheckOut) {
      setAvailErr("Renseigne l’arrivée et le départ.");
      return;
    }
    if (bkCheckIn >= bkCheckOut) {
      setAvailErr("La date d’arrivée doit être strictement avant le départ.");
      return;
    }
    if (rooms.length === 0) {
      setAvailErr("Aucune chambre dans le parc.");
      return;
    }
    setAvailBusy(true);
    try {
      const base = getApiBase();
      const results = await Promise.all(
        rooms.map(async (r) => {
          const params = new URLSearchParams({
            roomId: String(r.id),
            checkInDate: bkCheckIn,
            checkOutDate: bkCheckOut,
          });
          const res = await fetch(`${base}/api/bookings/availability?${params}`, {
            headers: { Authorization: `Bearer ${t}` },
          });
          if (res.status === 401) {
            router.replace("/login");
            throw new Error("__401");
          }
          if (!res.ok) {
            throw new Error(await readApiErrorMessage(res));
          }
          const data = (await res.json()) as { available: boolean };
          return { ...r, available: data.available };
        })
      );
      setAvailRows(results);
    } catch (e) {
      if ((e as Error).message !== "__401") {
        setAvailErr((e as Error).message || "Échec de la vérification.");
      }
    } finally {
      setAvailBusy(false);
    }
  }

  const guestsMin = Number(bkGuests) || 1;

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
        <Link href="/planning">Planning</Link>
        <Link href="/audit">Audit</Link>
        {hasRole("ROLE_ADMIN") && <Link href="/staff">Équipe</Link>}
      </nav>
      <main>
        <h1>Réservations</h1>
        <p style={{ color: "var(--muted)" }}>
          Données depuis <code>/api/bookings</code> (module réservations + anti
          double réservation côté serveur).
        </p>

        {loadError && <p className="error">{loadError}</p>}

        <div className="form-grid two" style={{ marginTop: "1.25rem" }}>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Nouveau client</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: 0 }}>
              Crée d’abord un client, ou sélectionne-en un existant pour la
              réservation.
            </p>
            <form onSubmit={submitCustomer}>
              <div className="form-grid" style={{ marginTop: "1rem" }}>
                <div>
                  <label htmlFor="c-first">Prénom</label>
                  <input
                    id="c-first"
                    value={custFirst}
                    onChange={(e) => setCustFirst(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="c-last">Nom</label>
                  <input
                    id="c-last"
                    value={custLast}
                    onChange={(e) => setCustLast(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="c-email">Email (optionnel)</label>
                  <input
                    id="c-email"
                    type="email"
                    value={custEmail}
                    onChange={(e) => setCustEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="c-phone">Téléphone (optionnel)</label>
                  <input
                    id="c-phone"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" style={{ marginTop: "1rem" }}>
                Enregistrer le client
              </button>
              {custMsg.ok && <p className="success">{custMsg.ok}</p>}
              {custMsg.err && <p className="error">{custMsg.err}</p>}
            </form>
          </div>

          <div className="card" style={{ marginTop: 0 }}>
            <h2>Nouvelle réservation</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: 0 }}>
              Statut initial : <strong>EN_ATTENTE</strong>. Tu pourras confirmer
              via l’API plus tard si besoin.
            </p>
            <form onSubmit={submitBooking}>
              <div className="form-grid" style={{ marginTop: "1rem" }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="b-customer">Client</label>
                  <select
                    id="b-customer"
                    value={bkCustomerId}
                    onChange={(e) => setBkCustomerId(e.target.value)}
                    required
                  >
                    <option value="">— Choisir —</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.lastName} {c.firstName}
                        {c.email ? ` · ${c.email}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="b-room">Chambre (optionnel)</label>
                  <select
                    id="b-room"
                    value={bkRoomId}
                    onChange={(e) => setBkRoomId(e.target.value)}
                  >
                    <option value="">— Plus tard / à assigner —</option>
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.roomNumber} · cap. {r.capacity} · {r.status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="b-in">Arrivée</label>
                  <input
                    id="b-in"
                    type="date"
                    value={bkCheckIn}
                    onChange={(e) => setBkCheckIn(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="b-out">Départ</label>
                  <input
                    id="b-out"
                    type="date"
                    value={bkCheckOut}
                    onChange={(e) => setBkCheckOut(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="b-guests">Personnes</label>
                  <input
                    id="b-guests"
                    type="number"
                    min={1}
                    value={bkGuests}
                    onChange={(e) => setBkGuests(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="b-pay">Paiement (optionnel)</label>
                  <input
                    id="b-pay"
                    placeholder="CARTE, ESPECES…"
                    value={bkPayment}
                    onChange={(e) => setBkPayment(e.target.value)}
                  />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="b-notes">Notes (optionnel)</label>
                  <textarea
                    id="b-notes"
                    value={bkNotes}
                    onChange={(e) => setBkNotes(e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  marginTop: "1.25rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem" }}>
                  Disponibilité (sans chevauchement de réservation)
                </h3>
                <p style={{ color: "var(--muted)", fontSize: "0.85rem", margin: "0 0 0.75rem" }}>
                  Vérifie quelles chambres sont libres sur la période choisie (réservations{" "}
                  <strong>EN_ATTENTE</strong> ou <strong>CONFIRMEE</strong>). Le statut « parc » (DISPONIBLE…)
                  n’est pas recalculé ici.
                </p>
                <button
                  type="button"
                  className="secondary"
                  disabled={availBusy}
                  onClick={() => void checkAvailabilityForPeriod()}
                >
                  {availBusy ? "Vérification…" : "Vérifier pour ces dates"}
                </button>
                {availErr && (
                  <p className="error" style={{ marginTop: "0.75rem", marginBottom: 0 }}>
                    {availErr}
                  </p>
                )}
                {availRows && availRows.length > 0 && (
                  <div style={{ marginTop: "0.75rem", overflowX: "auto" }}>
                    <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
                      Capacité minimale demandée : <strong>{guestsMin}</strong> pers. —{" "}
                      {
                        availRows.filter((x) => x.available && x.capacity >= guestsMin).length
                      }{" "}
                      chambre(s) libre(s) compatibles.
                    </p>
                    <table>
                      <thead>
                        <tr>
                          <th>N°</th>
                          <th>Cap.</th>
                          <th>Statut parc</th>
                          <th>Créneau</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {availRows.map((row) => {
                          const okPick = row.available && row.capacity >= guestsMin;
                          return (
                            <tr key={row.id}>
                              <td>{row.roomNumber}</td>
                              <td>{row.capacity}</td>
                              <td>{row.status}</td>
                              <td>
                                {row.available ? (
                                  <span className="success">Libre</span>
                                ) : (
                                  <span style={{ color: "var(--muted)" }}>Occupée / réservée</span>
                                )}
                                {row.available && row.capacity < guestsMin && (
                                  <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                                    {" "}
                                    (cap. insuff.)
                                  </span>
                                )}
                              </td>
                              <td>
                                {okPick && (
                                  <button
                                    type="button"
                                    className="secondary"
                                    style={{ fontSize: "0.85rem" }}
                                    onClick={() => setBkRoomId(String(row.id))}
                                  >
                                    Choisir
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <button type="submit" style={{ marginTop: "1rem" }}>
                Créer la réservation
              </button>
              {bkMsg.ok && <p className="success">{bkMsg.ok}</p>}
              {bkMsg.err && <p className="error">{bkMsg.err}</p>}
            </form>
          </div>
        </div>

        <h2 style={{ marginTop: "2rem" }}>Liste des réservations</h2>
        <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: "-0.5rem" }}>
          Statut initial : <strong>EN_ATTENTE</strong>. Pour le <strong>check-in</strong> (page
          Séjours), clique <strong>Confirmer</strong> : la réservation doit être{" "}
          <strong>CONFIRMEE</strong> et avoir une chambre (pas de chevauchement sur la même
          chambre).
        </p>
        {listMsg.ok && <p className="success">{listMsg.ok}</p>}
        {listMsg.err && <p className="error">{listMsg.err}</p>}
        {!rows && !loadError && (
          <p style={{ color: "var(--muted)" }}>Chargement…</p>
        )}
        {rows && rows.length === 0 && (
          <div className="card">
            <p>
              Aucune réservation pour l’instant. Utilise le formulaire ci-dessus
              pour créer un client puis une réservation.
            </p>
          </div>
        )}
        {rows && rows.length > 0 && (
          <div className="card" style={{ overflowX: "auto", marginTop: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Chambre</th>
                  <th>Arrivée</th>
                  <th>Départ</th>
                  <th>Personnes</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td>
                      {b.customer.firstName} {b.customer.lastName}
                    </td>
                    <td>{b.roomNumber ?? "—"}</td>
                    <td>{b.checkInDate}</td>
                    <td>{b.checkOutDate}</td>
                    <td>{b.guestsCount}</td>
                    <td>{b.status}</td>
                    <td>
                      {b.status !== "ANNULEE" && (
                        <>
                          <button
                            type="button"
                            className="secondary"
                            style={{ marginRight: "0.35rem", fontSize: "0.85rem" }}
                            disabled={busyBookingId === b.id}
                            onClick={() => openEdit(b)}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className="secondary"
                            style={{ fontSize: "0.85rem" }}
                            disabled={busyBookingId === b.id}
                            onClick={() => void cancelBooking(b.id)}
                          >
                            Annuler
                          </button>
                        </>
                      )}
                      {b.status === "EN_ATTENTE" && (
                        <>
                          {" "}
                          <button
                            type="button"
                            className="secondary"
                            disabled={
                              busyBookingId === b.id || b.roomId == null
                            }
                            title={
                              b.roomId == null
                                ? "Assigne une chambre ou édite la réservation."
                                : "Passer en CONFIRMEE pour autoriser le check-in"
                            }
                            onClick={() => void confirmBooking(b.id)}
                          >
                            {busyBookingId === b.id ? "…" : "Confirmer"}
                          </button>
                        </>
                      )}
                      {b.status === "CONFIRMEE" && (
                        <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                          {" "}
                          OK check-in
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {editBooking && (
          <div className="card" style={{ marginTop: "1.25rem" }}>
            <h2>Modifier la réservation n° {editBooking.id}</h2>
            <form onSubmit={submitEdit} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="e-room">Chambre</label>
                <select
                  id="e-room"
                  value={editRoomId}
                  onChange={(e) => setEditRoomId(e.target.value)}
                >
                  <option value="">— Non assignée —</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.roomNumber} · cap. {r.capacity}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="e-in">Arrivée</label>
                <input
                  id="e-in"
                  type="date"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="e-out">Départ</label>
                <input
                  id="e-out"
                  type="date"
                  value={editCheckOut}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="e-g">Personnes</label>
                <input
                  id="e-g"
                  type="number"
                  min={1}
                  value={editGuests}
                  onChange={(e) => setEditGuests(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="e-pay">Paiement</label>
                <input id="e-pay" value={editPay} onChange={(e) => setEditPay(e.target.value)} />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="e-notes">Notes</label>
                <textarea id="e-notes" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
              </div>
              <div>
                <button type="submit" disabled={busyBookingId === editBooking.id}>
                  Enregistrer
                </button>{" "}
                <button type="button" className="secondary" onClick={() => setEditBooking(null)}>
                  Fermer
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </>
  );
}

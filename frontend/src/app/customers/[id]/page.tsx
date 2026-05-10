"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage } from "@/lib/api";

type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
};

type Activity = {
  reservations: Array<{
    id: number;
    roomNumber: string | null;
    checkInDate: string;
    checkOutDate: string;
    guestsCount: number;
    status: string;
  }>;
  sejours: Array<{
    id: number;
    roomNumber: string;
    checkInAt: string | null;
    checkOutAt: string | null;
    status: string;
    totalAmount: number;
  }>;
};

export default function CustomerDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setErr(null);
    try {
      const [cRes, aRes] = await Promise.all([
        fetch(`${getApiBase()}/api/customers/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${getApiBase()}/api/customers/${id}/activity`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (cRes.status === 401 || aRes.status === 401) {
        router.replace("/login");
        return;
      }
      if (!cRes.ok) {
        setErr(await readApiErrorMessage(cRes));
        return;
      }
      if (!aRes.ok) {
        setErr(await readApiErrorMessage(aRes));
        return;
      }
      setCustomer(await cRes.json());
      setActivity((await aRes.json()) as Activity);
    } catch {
      setErr("Impossible de charger la fiche.");
    }
  }, [id, router]);

  useEffect(() => {
    if (id) void load();
  }, [id, load]);

  return (
    <>
      <nav className="nav">
        <Link href="/">Accueil</Link>
        <Link href="/dashboard">Tableau de bord</Link>
        <Link href="/customers">← Liste clients</Link>
        <Link href="/bookings">Réservations</Link>
        <Link href="/stays">Séjours</Link>
      </nav>
      <main>
        <h1>Fiche client</h1>
        {err && <p className="error">{err}</p>}
        {customer && (
          <p style={{ color: "var(--muted)" }}>
            <strong>
              {customer.firstName} {customer.lastName}
            </strong>
            {customer.email ? ` · ${customer.email}` : ""}
            {customer.phone ? ` · ${customer.phone}` : ""}
          </p>
        )}

        {activity && (
          <>
            <div className="card" style={{ marginTop: "1rem" }}>
              <h2>Réservations</h2>
              {activity.reservations.length === 0 ? (
                <p style={{ color: "var(--muted)" }}>Aucune.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>N°</th>
                        <th>Chambre</th>
                        <th>Arrivée</th>
                        <th>Départ</th>
                        <th>Pers.</th>
                        <th>Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activity.reservations.map((r) => (
                        <tr key={r.id}>
                          <td>{r.id}</td>
                          <td>{r.roomNumber ?? "—"}</td>
                          <td>{r.checkInDate}</td>
                          <td>{r.checkOutDate}</td>
                          <td>{r.guestsCount}</td>
                          <td>{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="card" style={{ marginTop: "1rem" }}>
              <h2>Séjours</h2>
              {activity.sejours.length === 0 ? (
                <p style={{ color: "var(--muted)" }}>Aucun.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>N° séjour</th>
                        <th>Chambre</th>
                        <th>Check-in</th>
                        <th>Check-out</th>
                        <th>Statut</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activity.sejours.map((s) => (
                        <tr key={s.id}>
                          <td>{s.id}</td>
                          <td>{s.roomNumber}</td>
                          <td>{s.checkInAt ?? "—"}</td>
                          <td>{s.checkOutAt ?? "—"}</td>
                          <td>{s.status}</td>
                          <td>
                            {typeof s.totalAmount === "number"
                              ? s.totalAmount.toLocaleString("fr-FR", {
                                  style: "currency",
                                  currency: "EUR",
                                })
                              : String(s.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

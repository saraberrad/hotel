"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, readApiErrorMessage } from "@/lib/api";

type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  addressLine: string | null;
  city: string | null;
  country: string | null;
  identityDocument: string | null;
};

export default function CustomersPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Customer[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/customers`, {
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
      setLoadErr("Impossible de charger les clients.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/customers`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          addressLine: null,
          city: null,
          country: null,
          identityDocument: null,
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
      setMsg({ ok: "Client créé." });
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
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
      </nav>
      <main>
        <h1>Clients</h1>
        <p style={{ color: "var(--muted)" }}>
          Fiche client minimale (MVP). Utilisée pour les réservations.
        </p>

        {loadErr && <p className="error">{loadErr}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        <div className="form-grid two" style={{ marginTop: "1rem" }}>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Nouveau client</h2>
            <form onSubmit={onCreate} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="fn">Prénom</label>
                <input id="fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="ln">Nom</label>
                <input id="ln" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="em">Email</label>
                <input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="ph">Téléphone</label>
                <input id="ph" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <button type="submit" disabled={busy}>
                  Créer
                </button>
              </div>
            </form>
          </div>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Liste</h2>
            {!rows && !loadErr && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
            {rows && rows.length === 0 && <p>Aucun client.</p>}
            {rows && rows.length > 0 && (
              <div style={{ overflowX: "auto", maxHeight: "24rem", overflowY: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nom</th>
                      <th>Email</th>
                      <th>Tél.</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((c) => (
                      <tr key={c.id}>
                        <td>{c.id}</td>
                        <td>
                          {c.firstName} {c.lastName}
                        </td>
                        <td>{c.email}</td>
                        <td>{c.phone ?? "—"}</td>
                        <td>
                          <Link href={`/customers/${c.id}`}>Fiche →</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

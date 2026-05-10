"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken, hasRole, readApiErrorMessage } from "@/lib/api";

type AuditRow = {
  id: number;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  details: string | null;
  createdAt: string;
};

export default function AuditPage() {
  const router = useRouter();
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/audit-logs?limit=200`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setLoadErr(
          "Accès refusé : le journal d’audit est réservé aux rôles admin et manager."
        );
        setRows([]);
        return;
      }
      if (!res.ok) {
        setLoadErr(await readApiErrorMessage(res));
        return;
      }
      setRows(await res.json());
    } catch {
      setLoadErr("Impossible de charger le journal.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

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
        <h1>Journal d’audit</h1>
        <p style={{ color: "var(--muted)" }}>
          Connexions, réservations, séjours, facturation. Consultation{" "}
          <strong>admin / manager</strong> uniquement. Si la liste est vide, reconnecte-toi une fois ou
          déclenche une action (réservation, check-in…) puis clique sur Rafraîchir — le backend enregistre
          seulement ce qui se passe après activation du module audit.
        </p>

        {loadErr && <p className="error">{loadErr}</p>}

        <p style={{ marginTop: "0.75rem" }}>
          <button type="button" className="secondary" onClick={() => void refresh()}>
            Rafraîchir
          </button>
        </p>

        {!rows && !loadErr && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
        {rows && rows.length > 0 && (
          <div className="card" style={{ marginTop: "1rem", overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Acteur</th>
                  <th>Action</th>
                  <th>Cible</th>
                  <th>ID cible</th>
                  <th>Détails</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontSize: "0.85rem", whiteSpace: "nowrap" }}>{r.createdAt}</td>
                    <td>{r.actorEmail ?? "—"}</td>
                    <td>
                      <code style={{ fontSize: "0.85rem" }}>{r.action}</code>
                    </td>
                    <td>{r.targetType}</td>
                    <td>{r.targetId ?? "—"}</td>
                    <td style={{ maxWidth: "18rem", fontSize: "0.85rem" }}>{r.details ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows && rows.length === 0 && !loadErr && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <p>Aucune entrée : la table était vide et le seed système est peut-être désactivé.</p>
            <p style={{ color: "var(--muted)", marginBottom: 0 }}>
              Redémarre le backend (ligne <code>SYSTEM_READY</code> créée si <code>app.seed.audit-bootstrap=true</code>),
              ou utilise l’app puis rafraîchis.
            </p>
          </div>
        )}
      </main>
    </>
  );
}

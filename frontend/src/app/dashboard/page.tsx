"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  clearStoredToken,
  getApiBase,
  getStoredToken,
  hasRole,
  readApiErrorMessage,
} from "@/lib/api";

type Summary = {
  chambresTotal: number;
  chambresDisponibles: number;
  chambresOccupees: number;
  chambresEnMenage: number;
  chambresReservees: number;
  chambresHorsService: number;
  sejoursOuverts: number;
  reservationsEnAttente: number;
  reservationsConfirmees: number;
  reservationsAnnulees: number;
  facturesEnAttente: number;
  facturesPayees: number;
  tachesMenageAFaire: number;
  tachesMenageEnCours: number;
  clients: number;
  articlesExtrasActifs: number;
  tauxOccupationPourcent: number;
  revenusFacturesPayeesTotal: number;
  topChambresParReservations: Array<{ roomNumber: string; reservationCount: number }>;
};

export default function DashboardPage() {
  const router = useRouter();
  const [hasToken, setHasToken] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/dashboard/summary`, {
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
      setSummary(await res.json());
    } catch {
      setLoadErr("Impossible de charger le tableau de bord.");
    }
  }, [router]);

  useEffect(() => {
    const t = getStoredToken();
    setHasToken(!!t);
    if (!t) router.replace("/login");
    else void loadSummary();
  }, [router, loadSummary]);

  function logout() {
    clearStoredToken();
    router.push("/login");
  }

  async function downloadCsv() {
    const token = getStoredToken();
    if (!token) return;
    try {
      const res = await fetch(`${getApiBase()}/api/dashboard/export.csv`, {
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
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "dashboard-hotel.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setLoadErr("Export CSV impossible.");
    }
  }

  if (!hasToken) {
    return (
      <main>
        <p style={{ color: "var(--muted)" }}>Vérification de la session…</p>
      </main>
    );
  }

  return (
    <>
      <nav className="nav">
        <Link href="/">Accueil</Link>
        <Link href="/rooms">Chambres</Link>
        <Link href="/room-types">Types</Link>
        <Link href="/customers">Clients</Link>
        <Link href="/bookings">Réservations</Link>
        <Link href="/stays">Séjours</Link>
        <Link href="/extras">Extras</Link>
        <Link href="/invoices">Factures</Link>
        <Link href="/housekeeping">Ménage</Link>
        <Link href="/audit">Audit</Link>
        <Link href="/planning">Planning</Link>
        <Link href="/profile">Profil</Link>
        {hasRole("ROLE_ADMIN") && <Link href="/staff">Équipe</Link>}
        <button type="button" className="secondary" onClick={logout}>
          Déconnexion
        </button>
      </nav>
      <main>
        <h1>Tableau de bord</h1>
        <p style={{ color: "var(--muted)" }}>
          Vue synthétique de l’activité (compteurs mis à jour à chaque chargement).
        </p>

        {loadErr && <p className="error">{loadErr}</p>}

        {summary && (
          <div className="form-grid two" style={{ marginTop: "1rem" }}>
            <div className="card" style={{ marginTop: 0 }}>
              <h2>Chambres</h2>
              <ul style={{ margin: "0.5rem 0", paddingLeft: "1.25rem", color: "var(--muted)" }}>
                <li>
                  Total : <strong style={{ color: "var(--text)" }}>{summary.chambresTotal}</strong>
                </li>
                <li>Disponibles : {summary.chambresDisponibles}</li>
                <li>Occupées : {summary.chambresOccupees}</li>
                <li>En ménage : {summary.chambresEnMenage}</li>
                <li>Réservées : {summary.chambresReservees}</li>
                <li>Hors service : {summary.chambresHorsService}</li>
              </ul>
            </div>
            <div className="card" style={{ marginTop: 0 }}>
              <h2>Activité</h2>
              <ul style={{ margin: "0.5rem 0", paddingLeft: "1.25rem", color: "var(--muted)" }}>
                <li>
                  Séjours ouverts :{" "}
                  <strong style={{ color: "var(--text)" }}>{summary.sejoursOuverts}</strong>
                </li>
                <li>Réservations en attente : {summary.reservationsEnAttente}</li>
                <li>Réservations confirmées : {summary.reservationsConfirmees}</li>
                <li>Réservations annulées : {summary.reservationsAnnulees}</li>
                <li>
                  Taux d’occupation (estimation) :{" "}
                  <strong style={{ color: "var(--text)" }}>{summary.tauxOccupationPourcent} %</strong>
                </li>
                <li>
                  Revenus factures payées :{" "}
                  <strong style={{ color: "var(--text)" }}>
                    {typeof summary.revenusFacturesPayeesTotal === "number"
                      ? summary.revenusFacturesPayeesTotal.toLocaleString("fr-FR", {
                          style: "currency",
                          currency: "EUR",
                        })
                      : summary.revenusFacturesPayeesTotal}
                  </strong>
                </li>
                <li>Factures en attente de paiement : {summary.facturesEnAttente}</li>
                <li>Factures payées : {summary.facturesPayees}</li>
                <li>Tâches ménage à faire : {summary.tachesMenageAFaire}</li>
                <li>Tâches ménage en cours : {summary.tachesMenageEnCours}</li>
                <li>Clients : {summary.clients}</li>
                <li>Articles extras actifs : {summary.articlesExtrasActifs}</li>
              </ul>
            </div>
          </div>
        )}

        {summary && summary.topChambresParReservations?.length > 0 && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>Chambres les plus réservées (historique)</h2>
            <ol style={{ margin: "0.5rem 0", paddingLeft: "1.25rem", color: "var(--muted)" }}>
              {summary.topChambresParReservations.map((r) => (
                <li key={r.roomNumber}>
                  Chambre <strong style={{ color: "var(--text)" }}>{r.roomNumber}</strong> —{" "}
                  {r.reservationCount} réservation(s)
                </li>
              ))}
            </ol>
          </div>
        )}

        {!summary && !loadErr && (
          <p style={{ color: "var(--muted)", marginTop: "1rem" }}>Chargement des indicateurs…</p>
        )}

        <div className="card" style={{ marginTop: "1.25rem" }}>
          <h2>Raccourcis</h2>
          <p>
            <Link href="/rooms">Chambres →</Link>
          </p>
          <p>
            <Link href="/room-types">Types de chambres →</Link>
          </p>
          <p>
            <Link href="/customers">Clients →</Link>
          </p>
          <p>
            <Link href="/housekeeping">Tâches ménage →</Link>
          </p>
          <p>
            <Link href="/extras">Extras séjour →</Link>
          </p>
          <p>
            <Link href="/audit">Journal d’audit (admin/manager) →</Link>
          </p>
          {hasRole("ROLE_ADMIN") && (
            <p>
              <Link href="/staff">Gestion de l’équipe (admin) →</Link>
            </p>
          )}
          {(hasRole("ROLE_ADMIN") || hasRole("ROLE_MANAGER")) && (
            <p>
              <button type="button" className="secondary" onClick={() => void downloadCsv()}>
                Exporter le tableau de bord (CSV)
              </button>
            </p>
          )}
          <p>
            <Link href="/planning">Planning réception →</Link>
          </p>
        </div>
      </main>
    </>
  );
}

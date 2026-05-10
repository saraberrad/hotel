"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApiBase, getStoredToken } from "@/lib/api";

type InvoiceSummary = {
  id: number;
  invoiceNumber: string;
  status: string;
  grandTotal: number;
  stayId: number;
  customerFirstName: string;
  customerLastName: string;
};

const FORBIDDEN_INVOICES_HINT =
  "Accès refusé : ce compte n’a pas les droits facturation (réception, manager ou admin). Connecte-toi avec admin@hotel.local si tu utilises le compte seed du backend, ou assigne un rôle dans user_roles.";

async function parseApiError(res: Response): Promise<string> {
  const t = await res.text();
  try {
    const j = JSON.parse(t) as { error?: string; message?: string };
    if (j.message) return j.message;
    if (j.error) return j.error;
  } catch {
    /* ignore */
  }
  return t;
}

type InvoiceDetail = {
  id: number;
  invoiceNumber: string;
  status: string;
  grandTotal: number;
  totalPaid: number;
  balanceDue: number;
  stayId: number;
  bookingId: number;
  customerFirstName: string;
  customerLastName: string;
  lines: Array<{ id: number; label: string; quantity: number; lineTotal: number }>;
  payments: Array<{ id: number; amount: number; paymentMethod: string; paidAt: string }>;
};

export default function InvoicesPage() {
  const router = useRouter();
  const [list, setList] = useState<InvoiceSummary[] | null>(null);
  const [detail, setDetail] = useState<InvoiceDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});

  const [stayIdGen, setStayIdGen] = useState("");
  const [payInvoiceId, setPayInvoiceId] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("CARTE");
  const [busy, setBusy] = useState(false);

  const refreshList = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setLoadError(null);
    try {
      const res = await fetch(`${getApiBase()}/api/invoices`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setLoadError(FORBIDDEN_INVOICES_HINT);
        return;
      }
      if (!res.ok) {
        setLoadError(await res.text());
        return;
      }
      setList(await res.json());
    } catch {
      setLoadError("Impossible de charger les factures.");
    }
  }, [router]);

  useEffect(() => {
    void refreshList();
  }, [refreshList]);

  useEffect(() => {
    if (list && list.length === 0) {
      setPayInvoiceId("");
      setDetail(null);
    }
  }, [list]);

  async function loadDetail(id: number) {
    const token = getStoredToken();
    if (!token) return;
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/invoices/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setMsg({ err: FORBIDDEN_INVOICES_HINT });
        return;
      }
      if (!res.ok) {
        setMsg({ err: await parseApiError(res) });
        return;
      }
      setDetail(await res.json());
      setPayInvoiceId(String(id));
      setPayAmount("");
    } catch {
      setMsg({ err: "Échec du chargement du détail." });
    }
  }

  async function generateFromStay(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    const sid = Number(stayIdGen);
    if (!Number.isFinite(sid) || sid <= 0) {
      setMsg({ err: "ID séjour invalide." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/invoices/from-stay/${sid}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setMsg({ err: FORBIDDEN_INVOICES_HINT });
        return;
      }
      if (!res.ok) {
        setMsg({ err: await parseApiError(res) });
        return;
      }
      const d = (await res.json()) as InvoiceDetail;
      setMsg({
        ok: `Facture ${d.invoiceNumber} créée — ID facture : ${d.id} (à utiliser pour le paiement, pas l’ID séjour).`,
      });
      setStayIdGen("");
      setDetail(d);
      setPayInvoiceId(String(d.id));
      await refreshList();
    } catch {
      setMsg({ err: "Échec de la génération." });
    } finally {
      setBusy(false);
    }
  }

  async function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    const iid = Number(payInvoiceId);
    const amt = Number(payAmount);
    if (!Number.isFinite(iid) || iid <= 0) {
      setMsg({ err: "ID facture invalide." });
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setMsg({ err: "Montant invalide." });
      return;
    }
    if (list && list.length === 0) {
      setMsg({
        err: "Aucune facture en base. Crée d’abord une facture à gauche (ID séjour clôturé), puis utilise l’ID facture affiché dans le message vert ou la colonne « ID ».",
      });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/invoices/${iid}/payments`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amt,
          paymentMethod: payMethod.trim(),
          paymentReference: null,
          note: null,
        }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setMsg({ err: FORBIDDEN_INVOICES_HINT });
        return;
      }
      if (!res.ok) {
        setMsg({ err: await parseApiError(res) });
        return;
      }
      const d = (await res.json()) as InvoiceDetail;
      setMsg({ ok: `Paiement enregistré. Statut facture : ${d.status}.` });
      setDetail(d);
      setPayAmount("");
      await refreshList();
    } catch {
      setMsg({ err: "Échec du paiement." });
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
        <h1>Factures</h1>
        <p style={{ color: "var(--muted)" }}>
          Après un <strong>check-out</strong> (séjour <strong>CLOTURE</strong>), génère une
          facture à partir de l’ID séjour. Puis enregistre un ou plusieurs paiements jusqu’à
          statut <strong>PAYEE</strong>.
        </p>

        {loadError && <p className="error">{loadError}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        <div className="form-grid two" style={{ marginTop: "1rem" }}>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Générer depuis un séjour</h2>
            <form onSubmit={generateFromStay} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div style={{ maxWidth: "12rem" }}>
                <label htmlFor="sid">ID séjour (CLOTURE)</label>
                <input
                  id="sid"
                  type="number"
                  min={1}
                  value={stayIdGen}
                  onChange={(e) => setStayIdGen(e.target.value)}
                  required
                />
              </div>
              <div>
                <button type="submit" disabled={busy}>
                  Créer la facture
                </button>
              </div>
            </form>
          </div>

          <div className="card" style={{ marginTop: 0 }}>
            <h2>Enregistrer un paiement</h2>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", margin: 0 }}>
              <strong>Attention :</strong> ce n’est <strong>pas</strong> l’ID du séjour. C’est l’ID
              interne de la facture (colonne « ID » ci-dessous, ou dans le message après « Créer la
              facture »). Tant qu’aucune facture n’existe, la liste est vide : commence par la
              colonne de gauche.
            </p>
            <form onSubmit={submitPayment} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="iid">ID facture</label>
                <input
                  id="iid"
                  type="number"
                  min={1}
                  value={payInvoiceId}
                  onChange={(e) => setPayInvoiceId(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="amt">Montant</label>
                <input
                  id="amt"
                  type="number"
                  step="0.01"
                  min={0.01}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="pm">Moyen</label>
                <select
                  id="pm"
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                >
                  <option value="CARTE">CARTE</option>
                  <option value="ESPECES">ESPECES</option>
                  <option value="VIREMENT">VIREMENT</option>
                </select>
              </div>
              <div>
                <button type="submit" className="secondary" disabled={busy}>
                  Enregistrer le paiement
                </button>
              </div>
            </form>
          </div>
        </div>

        <h2 style={{ marginTop: "1.75rem" }}>Liste</h2>
        {!list && !loadError && (
          <p style={{ color: "var(--muted)" }}>Chargement…</p>
        )}
        {list && list.length === 0 && (
          <div className="card">
            <p>Aucune facture. Génère-en une à partir d’un séjour clôturé.</p>
          </div>
        )}
        {list && list.length > 0 && (
          <div className="card" style={{ overflowX: "auto", marginTop: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>N° facture</th>
                  <th>Client</th>
                  <th>Séjour</th>
                  <th>Total</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <strong>{inv.id}</strong>
                    </td>
                    <td>{inv.invoiceNumber}</td>
                    <td>
                      {inv.customerFirstName} {inv.customerLastName}
                    </td>
                    <td>{inv.stayId}</td>
                    <td>{inv.grandTotal}</td>
                    <td>{inv.status}</td>
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => void loadDetail(inv.id)}
                      >
                        Détail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {detail && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>Détail — {detail.invoiceNumber}</h2>
            <p style={{ color: "var(--muted)", marginTop: 0 }}>
              <strong>ID facture : {detail.id}</strong> · Réservation / séjour : booking{" "}
              {detail.bookingId}, stay {detail.stayId} · Reste dû :{" "}
              <strong>{detail.balanceDue}</strong> · Payé : {detail.totalPaid} / {detail.grandTotal}
            </p>
            <h3 style={{ fontSize: "1rem" }}>Lignes</h3>
            <ul style={{ margin: "0.5rem 0", paddingLeft: "1.25rem" }}>
              {detail.lines.map((l) => (
                <li key={l.id}>
                  {l.label} ×{l.quantity} = {l.lineTotal}
                </li>
              ))}
            </ul>
            {detail.payments.length > 0 && (
              <>
                <h3 style={{ fontSize: "1rem" }}>Paiements</h3>
                <ul style={{ margin: "0.5rem 0", paddingLeft: "1.25rem" }}>
                  {detail.payments.map((p) => (
                    <li key={p.id}>
                      {p.amount} ({p.paymentMethod}) — {p.paidAt}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </main>
    </>
  );
}

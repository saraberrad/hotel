"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  getApiBase,
  getStoredToken,
  hasRole,
  readApiErrorMessage,
} from "@/lib/api";

type StaffUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  enabled: boolean;
  roles: string[];
};

const ALL_ROLES = [
  "ROLE_ADMIN",
  "ROLE_MANAGER",
  "ROLE_RECEPTION",
  "ROLE_HOUSEKEEPING",
] as const;

export default function StaffPage() {
  const router = useRouter();
  const [rows, setRows] = useState<StaffUser[] | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const [busy, setBusy] = useState(false);
  const [editRolesId, setEditRolesId] = useState<number | null>(null);
  const [roleDraft, setRoleDraft] = useState<Record<string, boolean>>({});

  const [cFirst, setCFirst] = useState("");
  const [cLast, setCLast] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cPass, setCPass] = useState("");
  const [cRoles, setCRoles] = useState<Record<string, boolean>>({
    ROLE_ADMIN: false,
    ROLE_MANAGER: false,
    ROLE_RECEPTION: true,
    ROLE_HOUSEKEEPING: false,
  });

  const refresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    if (!hasRole("ROLE_ADMIN")) {
      setLoadErr("Réservé aux administrateurs.");
      setRows([]);
      return;
    }
    setLoadErr(null);
    try {
      const res = await fetch(`${getApiBase()}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (res.status === 403) {
        setLoadErr("Accès refusé (rôle admin requis côté API).");
        setRows([]);
        return;
      }
      if (!res.ok) {
        setLoadErr(await readApiErrorMessage(res));
        return;
      }
      setRows(await res.json());
    } catch {
      setLoadErr("Impossible de charger l’équipe.");
    }
  }, [router]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function openRoleEditor(u: StaffUser) {
    setEditRolesId(u.id);
    const d: Record<string, boolean> = {};
    for (const r of ALL_ROLES) d[r] = u.roles.includes(r);
    setRoleDraft(d);
  }

  async function saveRoles(userId: number) {
    const token = getStoredToken();
    if (!token) return;
    const chosen = ALL_ROLES.filter((r) => roleDraft[r]);
    if (chosen.length === 0) {
      setMsg({ err: "Choisis au moins un rôle." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ roles: chosen }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({ ok: "Rôles mis à jour." });
      setEditRolesId(null);
      await refresh();
    } catch {
      setMsg({ err: "Échec." });
    } finally {
      setBusy(false);
    }
  }

  async function setEnabled(userId: number, enabled: boolean) {
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled }),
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
      setMsg({ ok: enabled ? "Compte activé." : "Compte désactivé." });
      await refresh();
    } catch {
      setMsg({ err: "Échec." });
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(userId: number, pwd: string) {
    if (pwd.length < 6) {
      setMsg({ err: "Mot de passe trop court (6 min)." });
      return;
    }
    const token = getStoredToken();
    if (!token) return;
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newPassword: pwd }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      if (!res.ok) {
        setMsg({ err: await readApiErrorMessage(res) });
        return;
      }
      setMsg({ ok: "Mot de passe mis à jour." });
      await refresh();
    } catch {
      setMsg({ err: "Échec." });
    } finally {
      setBusy(false);
    }
  }

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) return;
    const roles = ALL_ROLES.filter((r) => cRoles[r]);
    if (roles.length === 0) {
      setMsg({ err: "Choisis au moins un rôle." });
      return;
    }
    setBusy(true);
    setMsg({});
    try {
      const res = await fetch(`${getApiBase()}/api/admin/users`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: cFirst.trim(),
          lastName: cLast.trim(),
          email: cEmail.trim(),
          phone: cPhone.trim() || null,
          password: cPass,
          roles,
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
      setMsg({ ok: "Utilisateur créé." });
      setCFirst("");
      setCLast("");
      setCEmail("");
      setCPhone("");
      setCPass("");
      setCRoles({
        ROLE_ADMIN: false,
        ROLE_MANAGER: false,
        ROLE_RECEPTION: true,
        ROLE_HOUSEKEEPING: false,
      });
      await refresh();
    } catch {
      setMsg({ err: "Échec de la création." });
    } finally {
      setBusy(false);
    }
  }

  if (!hasRole("ROLE_ADMIN") && loadErr === "Réservé aux administrateurs.") {
    return (
      <>
        <nav className="nav">
          <Link href="/dashboard">Tableau de bord</Link>
        </nav>
        <main>
          <h1>Équipe</h1>
          <p className="error">{loadErr}</p>
          <p style={{ color: "var(--muted)" }}>
            Connecte-toi avec un compte <strong>admin</strong>. Si tu viens de te connecter avant cette
            fonction, déconnecte-toi puis reconnecte-toi pour enregistrer tes rôles dans le navigateur.
          </p>
        </main>
      </>
    );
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
        <Link href="/audit">Audit</Link>
        <Link href="/staff">Équipe</Link>
      </nav>
      <main>
        <h1>Équipe (utilisateurs)</h1>
        <p style={{ color: "var(--muted)" }}>
          Création et gestion des comptes <strong>admin uniquement</strong>. Les mots de passe sont hashés côté
          serveur.
        </p>

        {loadErr && !loadErr.startsWith("Réservé") && <p className="error">{loadErr}</p>}
        {msg.ok && <p className="success">{msg.ok}</p>}
        {msg.err && <p className="error">{msg.err}</p>}

        <div className="form-grid two" style={{ marginTop: "1rem" }}>
          <div className="card" style={{ marginTop: 0 }}>
            <h2>Nouvel utilisateur</h2>
            <form onSubmit={onCreate} className="form-grid" style={{ marginTop: "0.75rem" }}>
              <div>
                <label htmlFor="fn">Prénom</label>
                <input id="fn" value={cFirst} onChange={(e) => setCFirst(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="ln">Nom</label>
                <input id="ln" value={cLast} onChange={(e) => setCLast(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="em">Email (login)</label>
                <input id="em" type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} required />
              </div>
              <div>
                <label htmlFor="ph">Téléphone</label>
                <input id="ph" value={cPhone} onChange={(e) => setCPhone(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pw">Mot de passe</label>
                <input
                  id="pw"
                  type="password"
                  value={cPass}
                  onChange={(e) => setCPass(e.target.value)}
                  minLength={6}
                  required
                />
              </div>
              <fieldset style={{ border: "1px solid var(--border)", borderRadius: 8, padding: "0.75rem" }}>
                <legend style={{ padding: "0 0.5rem" }}>Rôles</legend>
                {ALL_ROLES.map((r) => (
                  <label key={r} style={{ display: "block", marginBottom: "0.35rem" }}>
                    <input
                      type="checkbox"
                      checked={cRoles[r]}
                      onChange={(e) => setCRoles((x) => ({ ...x, [r]: e.target.checked }))}
                    />{" "}
                    {r.replace("ROLE_", "")}
                  </label>
                ))}
              </fieldset>
              <div>
                <button type="submit" disabled={busy}>
                  Créer le compte
                </button>
              </div>
            </form>
          </div>

          <div className="card" style={{ marginTop: 0 }}>
            <h2>Comptes</h2>
            {!rows && !loadErr && <p style={{ color: "var(--muted)" }}>Chargement…</p>}
            {rows && rows.length === 0 && !loadErr && <p>Aucun utilisateur.</p>}
            {rows && rows.length > 0 && (
              <div style={{ overflowX: "auto", maxHeight: "28rem", overflowY: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Nom</th>
                      <th>Rôles</th>
                      <th>Actif</th>
                      <th>Mot de passe</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((u) => (
                      <tr key={u.id}>
                        <td>{u.email}</td>
                        <td>
                          {u.firstName} {u.lastName}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="secondary"
                            style={{ fontSize: "0.85rem" }}
                            onClick={() => openRoleEditor(u)}
                          >
                            Modifier
                          </button>
                          <div style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.25rem" }}>
                            {u.roles.join(", ")}
                          </div>
                        </td>
                        <td>
                          <select
                            value={u.enabled ? "1" : "0"}
                            disabled={busy}
                            onChange={(e) => void setEnabled(u.id, e.target.value === "1")}
                          >
                            <option value="1">Oui</option>
                            <option value="0">Non</option>
                          </select>
                        </td>
                        <td>
                          <PasswordCell
                            disabled={busy}
                            onSubmit={(pwd) => void changePassword(u.id, pwd)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {editRolesId !== null && (
          <div className="card" style={{ marginTop: "1rem" }}>
            <h2>Rôles — utilisateur #{editRolesId}</h2>
            {ALL_ROLES.map((r) => (
              <label key={r} style={{ display: "block", marginBottom: "0.35rem" }}>
                <input
                  type="checkbox"
                  checked={roleDraft[r] ?? false}
                  onChange={(e) => setRoleDraft((d) => ({ ...d, [r]: e.target.checked }))}
                />{" "}
                {r.replace("ROLE_", "")}
              </label>
            ))}
            <div style={{ marginTop: "0.75rem" }}>
              <button type="button" disabled={busy} onClick={() => void saveRoles(editRolesId)}>
                Enregistrer les rôles
              </button>{" "}
              <button type="button" className="secondary" onClick={() => setEditRolesId(null)}>
                Annuler
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function PasswordCell({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (pwd: string) => void;
}) {
  const [pwd, setPwd] = useState("");
  return (
    <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", alignItems: "center" }}>
      <input
        type="password"
        placeholder="Nouveau"
        value={pwd}
        onChange={(e) => setPwd(e.target.value)}
        style={{ maxWidth: "7rem" }}
        autoComplete="new-password"
      />
      <button
        type="button"
        className="secondary"
        style={{ fontSize: "0.85rem" }}
        disabled={disabled}
        onClick={() => {
          onSubmit(pwd);
          setPwd("");
        }}
      >
        OK
      </button>
    </div>
  );
}

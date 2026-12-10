"use client";

import { useEffect, useRef, useState } from "react";
import { ALL_DEPARTMENTS, DEPARTMENTS, OTHER_DEPARTMENT, TABS } from "@/lib/constants";
import { countdown, startOfToday, toCsv } from "@/lib/format";
import { DECISION_STATUSES, EVIDENCE, GROUPS, PARTNER_CATEGORIES, PARTNER_STATUSES, PARTNER_TIERS, PILLARS, RISK_STATUSES, ROLES, STATUSES, SUMMIT_ROLES, VIEWS, type Action, type Decision, type Partner, type PortalState, type Risk, type SessionUser, type Solution, type ViewId } from "@/lib/types";
import { PartnersView } from "./partners";
import { ScanQrButton } from "./scan-qr";
import { DepartmentsView, EngagementView, PlanView, ValueView } from "./reference";
import { SolutionsView } from "./solutions";
import { TrackerView } from "./tracker";

type View = ViewId | "access";

const blankAction = (): Action => ({ id: "", title: "", detail: "", owner: "", due: "", group: "This week", status: "Not started", doneWhen: "", notes: "", seq: 0 });
const blankDecision = (): Decision => ({ id: "", title: "", proposed: "", decision: "", status: "Open", seq: 0 });
const blankRisk = (): Risk => ({ id: "", risk: "", mitigation: "", owner: "", status: "Open", seq: 0 });
const blankSolution = (): Solution => ({ id: "", name: "", pillar: "Simpler", level: 2, evidence: "To confirm", owner: "", summary: "", value: "", showcase: "", next: "", seq: 0 });
const blankPartner = (): Partner => ({ id: "", org: "", category: "NRS internal", contact: "", role: "", email: "", phone: "", tier: "–", owner: "", status: "Identified", ask: "To decide", why: "", notes: "", recommended: false, seq: 0 });

export function Portal({ user, initial, loadError }: { user: SessionUser; initial: PortalState; loadError: string | null }) {
  const [state, setState] = useState(initial);
  const [banner, setBanner] = useState(loadError);
  const [toast, setToast] = useState<string | null>(null);
  const [view, setView] = useState<View>("tracker");
  const [theme, setTheme] = useState("light");
  const [group, setGroup] = useState("All");
  const [actionStatus, setActionStatus] = useState("All");
  const [actionQuery, setActionQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [partnerStatus, setPartnerStatus] = useState("All");
  const [partnerQuery, setPartnerQuery] = useState("");
  const [action, setAction] = useState<Action | null>(null);
  const [decision, setDecision] = useState<Decision | null>(null);
  const [risk, setRisk] = useState<Risk | null>(null);
  const [solution, setSolution] = useState<Solution | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [deptChoice, setDeptChoice] = useState("");
  const [armed, setArmed] = useState<string | null>(null);
  const [rollArmed, setRollArmed] = useState(false);
  const [userForm, setUserForm] = useState({ name: "", email: "", role: "editor", password: "" });
  const pending = useRef(0);
  const version = useRef(0);
  const today = startOfToday();
  const clock = countdown(today);
  const canEdit = user.role !== "viewer";
  const isAdmin = user.role === "admin";

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const read = () => {
      const hash = window.location.hash.slice(1);
      if (hash === "access" && isAdmin) setView("access");
      else setView(VIEWS.includes(hash as ViewId) ? hash as ViewId : "tracker");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [isAdmin]);

  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (pending.current > 0) return;
      const ticket = version.current;
      try {
        const response = await fetch("/api/state", { cache: "no-store" });
        if (response.status === 401) { window.location.href = "/admin/login"; return; }
        if (!response.ok) throw new Error("offline");
        const data = await response.json();
        if (ticket !== version.current) return;
        setState(data.state);
        setBanner((current) => current && current.startsWith("Can’t reach") ? null : current);
      } catch {
        setBanner("Can’t reach the tracker yet. It will update when the connection returns.");
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function send(url: string, method: string, body?: unknown) {
    const ticket = ++version.current;
    pending.current += 1;
    try {
      const response = await fetch(url, {
        method,
        headers: body === undefined ? undefined : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { window.location.href = "/admin/login"; return null; }
      if (!response.ok) throw new Error(data.error || "Couldn’t save. Please try again.");
      if (ticket === version.current && data.state) setState(data.state);
      setBanner(null);
      return data as { state: PortalState; count?: number };
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Couldn’t save. Please try again.");
      try {
        const fresh = await fetch("/api/state", { cache: "no-store" });
        if (fresh.ok) {
          const data = await fresh.json();
          if (ticket === version.current) setState(data.state);
        }
      } catch { /* the banner poll will retry */ }
      return null;
    } finally {
      pending.current -= 1;
    }
  }

  async function copyText(filename: string, csv: string) {
    try {
      await navigator.clipboard.writeText(csv);
      setToast("Copied. Paste into Excel or an email.");
    } catch {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
      setToast("Copy was blocked, so the file downloaded instead.");
    }
  }

  function openPartner(id: string | null) {
    const current = id ? state.partners.find((item) => item.id === id) ?? null : blankPartner();
    if (!current) return;
    setPartner(current);
    const known = ALL_DEPARTMENTS.find((item) => item === current.org);
    setDeptChoice(current.category === "NRS internal" ? known || (current.org ? OTHER_DEPARTMENT : "") : "");
    setArmed(null);
  }

  function partnerOrg() {
    if (!partner) return "";
    if (partner.category !== "NRS internal") return partner.org.trim();
    if (deptChoice === OTHER_DEPARTMENT) return partner.org.trim();
    return deptChoice;
  }

  const showDept = partner?.category === "NRS internal";
  const showOrg = !!partner && (!showDept || deptChoice === OTHER_DEPARTMENT);

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <header className="band">
        <div className="wrap">
          <div>
            <div className="logo"><img src="/nrs-logo.png" alt="Nigeria Revenue Service" width={164} height={48} /></div>
            <p className="meta pop">Nigeria Revenue Service · IT Strategy & Programme Management Office</p>
            <h1><img className="rtlogo" src="/revtech-logo.png" alt="RevTech Summit 2027" width={440} height={116} /></h1>
            <p className="tag">Simpler for Taxpayers · Smarter for NRS · Sustain for Nigeria</p>
            <p className="meta" style={{ marginTop: 6 }}>22–23 April 2027 (fallback 29–30 April) · Abuja</p>
          </div>
          <div className="cd" aria-label="Countdown">
            <div><b>{clock.days}</b><span>days to the Summit</span></div>
            <div><b>{clock.phaseCode}</b><span>{clock.phaseName}</span></div>
            <div><b>{clock.gateValue}</b><span>{clock.gateName}</span></div>
          </div>
        </div>
      </header>
      <nav aria-label="Sections">
        <div className="wrap navrow">
          <div className="tabs" id="tabs">
            {TABS.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={view === id ? "page" : undefined}>{label}</a>
            ))}
          </div>
          <div className="navtools">
            <span className="who" title={user.email}>{user.name}</span>
            <button type="button" className="quiet" onClick={() => {
              const next = theme === "dark" ? "light" : "dark";
              document.documentElement.dataset.theme = next;
              localStorage.setItem("revtech-theme", next);
              setTheme(next);
            }}>{theme === "dark" ? "Light" : "Dark"}</button>
            {isAdmin && <ScanQrButton />}
            {canEdit && <a className="btn" href="/admin/check-in">Check-in</a>}
            {canEdit && <a className="btn" href="/admin/outbox">Mail</a>}
            {isAdmin && <a className="btn" href="#access" aria-current={view === "access" ? "page" : undefined}>Access</a>}
            <button type="button" className="quiet" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/admin/login"; }}>Sign out</button>
          </div>
        </div>
      </nav>
      <main id="content">
        <div className="wrap">
          {banner && <p className="note" role="status">{banner}</p>}
          {!banner && !canEdit && <p className="note">You can view this portal but not change it.</p>}
          {state.ephemeral && <p className="note warn">This deployment has no database yet, so edits disappear when the server restarts. Set DATABASE_URL to a Turso database before sharing it.</p>}
          <section className={view === "tracker" ? "view on" : "view"} id="v-tracker">
            <TrackerView
              actions={state.actions} decisions={state.decisions} risks={state.risks} log={state.log} today={today}
              canEdit={canEdit} isAdmin={isAdmin} group={group} status={actionStatus} query={actionQuery} rollArmed={rollArmed}
              onGroup={setGroup} onStatusFilter={setActionStatus} onQuery={setActionQuery}
              onStatus={(id, status) => {
                setState((current) => ({ ...current, actions: current.actions.map((item) => item.id === id ? { ...item, status: status as Action["status"] } : item) }));
                void send(`/api/records/actions/${id}`, "PATCH", { status }).then((result) => result && setToast("Status updated"));
              }}
              onEdit={(id) => { setArmed(null); setAction(id ? state.actions.find((item) => item.id === id) ?? null : blankAction()); }}
              onSaveDecision={(id, text, status) => void send(`/api/records/decisions/${id}`, "PATCH", { decision: text, status }).then((result) => result && setToast("Decision saved"))}
              onEditDecision={(id) => { setArmed(null); setDecision(id ? state.decisions.find((item) => item.id === id) ?? null : blankDecision()); }}
              onEditRisk={(value) => {
                if (value?.startsWith("status:")) {
                  const [, id, status] = value.split(":");
                  void send(`/api/records/risks/${id}`, "PATCH", { status }).then((result) => result && setToast("Risk updated"));
                  return;
                }
                setArmed(null);
                setRisk(value ? state.risks.find((item) => item.id === value) ?? null : blankRisk());
              }}
              onCopy={() => void copyText("revtech-actions.csv", toCsv(
                ["Week", "Action", "Detail", "Owner", "Due", "Status", "Done when", "Notes"],
                state.actions.map((item) => [item.group, item.title, item.detail, item.owner, item.due, item.status, item.doneWhen, item.notes]),
              ))}
              onPrint={() => window.print()}
              onRoll={() => {
                if (!rollArmed) { setRollArmed(true); return; }
                setRollArmed(false);
                void send("/api/roll", "POST").then((result) => result && setToast(`Moved ${result.count ?? 0} actions into This week`));
              }}
              onImport={(file) => void file.text().then((csv) => send("/api/import", "POST", { kind: "actions", csv }).then((result) => result && setToast(`Imported ${result.count ?? 0} actions`)))}
            />
          </section>
          <section className={view === "partners" ? "view on" : "view"}>
            <PartnersView
              partners={state.partners} canEdit={canEdit} isAdmin={isAdmin} contactsHidden={state.contactsHidden}
              category={category} status={partnerStatus} query={partnerQuery}
              onCategory={setCategory} onStatus={setPartnerStatus} onQuery={setPartnerQuery}
              onPartnerStatus={(id, status) => void send(`/api/records/partners/${id}`, "PATCH", { status }).then((result) => result && setToast("Status updated"))}
              onEdit={openPartner}
              onCopy={() => void copyText("revtech-stakeholders.csv", toCsv(
                ["Category", "Organisation", "Contact", "Role", "Email", "Phone", "Tier", "NRS owner", "Status", "Summit role", "Why", "Notes"],
                state.partners.map((item) => [item.category, item.org, item.contact, item.role, item.email, item.phone, item.tier, item.owner, item.status, item.ask, item.why, item.notes]),
              ))}
              onImport={(file) => void file.text().then((csv) => send("/api/import", "POST", { kind: "partners", csv }).then((result) => result && setToast(`Imported ${result.count ?? 0} stakeholders`)))}
            />
          </section>
          <section className={view === "plan" ? "view on" : "view"}><PlanView today={today} /></section>
          <section className={view === "value" ? "view on" : "view"}><ValueView /></section>
          <section className={view === "departments" ? "view on" : "view"}><DepartmentsView /></section>
          <section className={view === "solutions" ? "view on" : "view"}>
            <SolutionsView
              solutions={state.solutions} canEdit={canEdit}
              onLevel={(id, level) => void send(`/api/records/solutions/${id}`, "PATCH", { level }).then((result) => result && setToast("Maturity updated"))}
              onEvidence={(id, evidence) => void send(`/api/records/solutions/${id}`, "PATCH", { evidence }).then((result) => result && setToast("Evidence updated"))}
              onEdit={(id) => { setArmed(null); setSolution(id ? state.solutions.find((item) => item.id === id) ?? null : blankSolution()); }}
              onCopy={() => void copyText("revtech-solutions.csv", toCsv(
                ["Solution", "Pillar", "Level", "Evidence", "Owner", "What it is", "Why it matters", "At the Summit", "Next step"],
                state.solutions.map((item) => [item.name, item.pillar, item.level, item.evidence, item.owner, item.summary, item.value, item.showcase, item.next]),
              ))}
            />
          </section>
          <section className={view === "engagement" ? "view on" : "view"}><EngagementView /></section>
          {view === "access" && isAdmin && (
            <section className="view on">
              <div className="sec">
                <h2>Access</h2>
                <p className="lead">Named people only. Editors update the live record. Viewers can read it, without contact details.</p>
                <form className="card" style={{ marginBottom: 16 }} onSubmit={(event) => {
                  event.preventDefault();
                  void send("/api/users", "POST", userForm).then((result) => {
                    if (!result) return;
                    setUserForm({ name: "", email: "", role: "editor", password: "" });
                    setToast("Access granted");
                  });
                }}>
                  <div className="f2">
                    <label>Name<input value={userForm.name} onChange={(event) => setUserForm({ ...userForm, name: event.target.value })} required /></label>
                    <label>Email<input type="email" value={userForm.email} onChange={(event) => setUserForm({ ...userForm, email: event.target.value })} required /></label>
                    <label>Role<select value={userForm.role} onChange={(event) => setUserForm({ ...userForm, role: event.target.value })}>{ROLES.map((role) => <option key={role} value={role}>{role === "admin" ? "Programme manager" : role === "editor" ? "Editor" : "Viewer"}</option>)}</select></label>
                    <label>Password<input type="text" value={userForm.password} onChange={(event) => setUserForm({ ...userForm, password: event.target.value })} required minLength={8} autoComplete="off" /></label>
                  </div>
                  <div className="row" style={{ marginTop: 12 }}><button className="pri" type="submit">Give access</button></div>
                </form>
                <div className="scroll">
                  <table className="stack">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr></thead>
                    <tbody>
                      {state.users.map((person) => (
                        <tr key={person.id}>
                          <td className="t-title" data-l="Name">{person.name}</td>
                          <td data-l="Email">{person.email}</td>
                          <td data-l="Role">
                            <select aria-label={`Role for ${person.name}`} value={person.role} onChange={(event) => void send(`/api/users/${person.id}`, "PATCH", { role: event.target.value })}>
                              {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                            </select>
                          </td>
                          <td data-l="Active">
                            <button type="button" onClick={() => void send(`/api/users/${person.id}`, "PATCH", { active: !person.active })}>{person.active ? "Active" : "Inactive"}</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
      <footer className="wrap foot">
        <img className="flogo" src="/nrs-logo.png" alt="" width={96} height={28} />
        <span>RevTech Summit 2027 planning hub · Owned by ED Technology, managed by ITSPMO · Changes save for everyone with access.</span>
      </footer>
      <datalist id="deptList">{ALL_DEPARTMENTS.map((item) => <option key={item} value={item} />)}</datalist>

      {action && (
        <div className="modal on" role="dialog" aria-modal="true" aria-labelledby="action-title" onClick={(event) => { if (event.target === event.currentTarget) setAction(null); }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (!canEdit) { setAction(null); return; }
            const body = { title: action.title, detail: action.detail, owner: action.owner, due: action.due, group: action.group, status: action.status, doneWhen: action.doneWhen, notes: action.notes };
            void send(action.id ? `/api/records/actions/${action.id}` : "/api/records/actions", action.id ? "PATCH" : "POST", body).then((result) => {
              if (!result) return;
              setAction(null);
              setToast(action.id ? "Saved" : "Action added");
            });
          }}>
            <h2 id="action-title">{action.id ? (canEdit ? "Edit action" : "Action details") : "Add action"}</h2>
            <label htmlFor="eTitle">Action</label>
            <input id="eTitle" required value={action.title} disabled={!canEdit} onChange={(event) => setAction({ ...action, title: event.target.value })} />
            <label htmlFor="eDetail">Detail</label>
            <input id="eDetail" value={action.detail} disabled={!canEdit} onChange={(event) => setAction({ ...action, detail: event.target.value })} />
            <div className="f2">
              <div><label htmlFor="eOwner">Owner</label><input id="eOwner" list="deptList" value={action.owner} disabled={!canEdit} onChange={(event) => setAction({ ...action, owner: event.target.value })} autoComplete="off" /></div>
              <div><label htmlFor="eDue">Due date</label><input id="eDue" type="date" value={action.due} disabled={!canEdit} onChange={(event) => setAction({ ...action, due: event.target.value })} /></div>
              <div><label htmlFor="eGroup">Week</label><select id="eGroup" value={action.group} disabled={!canEdit} onChange={(event) => setAction({ ...action, group: event.target.value as Action["group"] })}>{GROUPS.map((item) => <option key={item}>{item}</option>)}</select></div>
              <div><label htmlFor="eStatus">Status</label><select id="eStatus" value={action.status} disabled={!canEdit} onChange={(event) => setAction({ ...action, status: event.target.value as Action["status"] })}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</select></div>
            </div>
            <label htmlFor="eDone">Done when</label>
            <textarea id="eDone" value={action.doneWhen} disabled={!canEdit} onChange={(event) => setAction({ ...action, doneWhen: event.target.value })} />
            <label htmlFor="eNotes">Notes and updates</label>
            <textarea id="eNotes" value={action.notes} disabled={!canEdit} onChange={(event) => setAction({ ...action, notes: event.target.value })} />
            <div className="row between" style={{ marginTop: 14 }}>
              {action.id && canEdit ? <button type="button" className={armed === action.id ? "armed" : ""} onClick={() => {
                if (armed !== action.id) { setArmed(action.id); return; }
                const id = action.id;
                void send(`/api/records/actions/${id}`, "DELETE").then((result) => { if (!result) return; setAction(null); setToast("Action deleted"); });
              }}>{armed === action.id ? "Click again to delete" : "Delete"}</button> : <span />}
              <div className="row"><button type="button" onClick={() => setAction(null)}>Cancel</button>{canEdit && <button className="pri" type="submit">Save</button>}</div>
            </div>
          </form>
        </div>
      )}

      {decision && (
        <div className="modal on" role="dialog" aria-modal="true" aria-labelledby="decision-title" onClick={(event) => { if (event.target === event.currentTarget) setDecision(null); }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            const body = { title: decision.title, proposed: decision.proposed, decision: decision.decision, status: decision.status };
            void send(decision.id ? `/api/records/decisions/${decision.id}` : "/api/records/decisions", decision.id ? "PATCH" : "POST", body).then((result) => {
              if (!result) return;
              setDecision(null);
              setToast("Decision saved");
            });
          }}>
            <h2 id="decision-title">{decision.id ? "Edit decision" : "Add decision"}</h2>
            <label>Decision<input value={decision.title} onChange={(event) => setDecision({ ...decision, title: event.target.value })} required /></label>
            <label>Proposed position<textarea value={decision.proposed} onChange={(event) => setDecision({ ...decision, proposed: event.target.value })} /></label>
            <label>Decision taken<textarea value={decision.decision} onChange={(event) => setDecision({ ...decision, decision: event.target.value })} /></label>
            <label>Status<select value={decision.status} onChange={(event) => setDecision({ ...decision, status: event.target.value as Decision["status"] })}>{DECISION_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <div className="row" style={{ justifyContent: "flex-end", marginTop: 14 }}><button type="button" onClick={() => setDecision(null)}>Cancel</button><button className="pri" type="submit">Save</button></div>
          </form>
        </div>
      )}

      {risk && (
        <div className="modal on" role="dialog" aria-modal="true" aria-labelledby="risk-title" onClick={(event) => { if (event.target === event.currentTarget) setRisk(null); }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            const body = { risk: risk.risk, mitigation: risk.mitigation, owner: risk.owner, status: risk.status };
            void send(risk.id ? `/api/records/risks/${risk.id}` : "/api/records/risks", risk.id ? "PATCH" : "POST", body).then((result) => {
              if (!result) return;
              setRisk(null);
              setToast(risk.id ? "Risk updated" : "Risk added");
            });
          }}>
            <h2 id="risk-title">{risk.id ? "Edit risk" : "Add risk"}</h2>
            <label>Risk<textarea value={risk.risk} onChange={(event) => setRisk({ ...risk, risk: event.target.value })} required /></label>
            <label>Mitigation<textarea value={risk.mitigation} onChange={(event) => setRisk({ ...risk, mitigation: event.target.value })} /></label>
            <div className="f2">
              <div><label>Owner<input list="deptList" value={risk.owner} onChange={(event) => setRisk({ ...risk, owner: event.target.value })} /></label></div>
              <div><label>Status<select value={risk.status} onChange={(event) => setRisk({ ...risk, status: event.target.value as Risk["status"] })}>{RISK_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label></div>
            </div>
            <div className="row between" style={{ marginTop: 14 }}>
              {risk.id ? <button type="button" className={armed === risk.id ? "armed" : ""} onClick={() => {
                if (armed !== risk.id) { setArmed(risk.id); return; }
                void send(`/api/records/risks/${risk.id}`, "DELETE").then((result) => { if (!result) return; setRisk(null); setToast("Risk removed"); });
              }}>{armed === risk.id ? "Click again to delete" : "Delete"}</button> : <span />}
              <div className="row"><button type="button" onClick={() => setRisk(null)}>Cancel</button><button className="pri" type="submit">Save</button></div>
            </div>
          </form>
        </div>
      )}

      {solution && (
        <div className="modal on" role="dialog" aria-modal="true" aria-labelledby="solution-title" onClick={(event) => { if (event.target === event.currentTarget) setSolution(null); }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (!canEdit) { setSolution(null); return; }
            const body = { name: solution.name, pillar: solution.pillar, level: solution.level, evidence: solution.evidence, owner: solution.owner, summary: solution.summary, value: solution.value, showcase: solution.showcase, next: solution.next };
            void send(solution.id ? `/api/records/solutions/${solution.id}` : "/api/records/solutions", solution.id ? "PATCH" : "POST", body).then((result) => {
              if (!result) return;
              setSolution(null);
              setToast(solution.id ? "Saved" : "Solution added");
            });
          }}>
            <h2 id="solution-title">{solution.id ? (canEdit ? "Edit solution" : "Solution") : "Add solution"}</h2>
            <label>Solution<input value={solution.name} disabled={!canEdit} required onChange={(event) => setSolution({ ...solution, name: event.target.value })} /></label>
            <div className="f2">
              <div><label>Pillar<select value={solution.pillar} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, pillar: event.target.value as Solution["pillar"] })}>{PILLARS.map((item) => <option key={item}>{item}</option>)}</select></label></div>
              <div><label>Level<select value={solution.level} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, level: Number(event.target.value) })}>{[1, 2, 3, 4, 5].map((level) => <option key={level} value={level}>{level}</option>)}</select></label></div>
              <div><label>Evidence<select value={solution.evidence} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, evidence: event.target.value as Solution["evidence"] })}>{EVIDENCE.map((item) => <option key={item}>{item}</option>)}</select></label></div>
              <div><label>Owner<input list="deptList" value={solution.owner} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, owner: event.target.value })} /></label></div>
            </div>
            <label>What it is<textarea value={solution.summary} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, summary: event.target.value })} /></label>
            <label>Why it matters<textarea value={solution.value} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, value: event.target.value })} /></label>
            <label>At the Summit<textarea value={solution.showcase} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, showcase: event.target.value })} /></label>
            <label>Next step<textarea value={solution.next} disabled={!canEdit} onChange={(event) => setSolution({ ...solution, next: event.target.value })} /></label>
            <div className="row between" style={{ marginTop: 14 }}>
              {solution.id && canEdit ? <button type="button" className={armed === solution.id ? "armed" : ""} onClick={() => {
                if (armed !== solution.id) { setArmed(solution.id); return; }
                void send(`/api/records/solutions/${solution.id}`, "DELETE").then((result) => { if (!result) return; setSolution(null); setToast("Solution removed"); });
              }}>{armed === solution.id ? "Click again to delete" : "Remove"}</button> : <span />}
              <div className="row"><button type="button" onClick={() => setSolution(null)}>Cancel</button>{canEdit && <button className="pri" type="submit">Save</button>}</div>
            </div>
          </form>
        </div>
      )}

      {partner && (
        <div className="modal on" role="dialog" aria-modal="true" aria-labelledby="partner-title" onClick={(event) => { if (event.target === event.currentTarget) setPartner(null); }}>
          <form onSubmit={(event) => {
            event.preventDefault();
            if (!canEdit) { setPartner(null); return; }
            const org = partnerOrg();
            if (!org) { setToast(showDept ? "Choose an NRS department." : "Name the organisation."); return; }
            const body = { ...partner, org, id: undefined, seq: undefined };
            void send(partner.id ? `/api/records/partners/${partner.id}` : "/api/records/partners", partner.id ? "PATCH" : "POST", body).then((result) => {
              if (!result) return;
              setPartner(null);
              setToast(partner.id ? "Saved" : "Stakeholder added");
            });
          }}>
            <h2 id="partner-title">{partner.id ? (canEdit ? "Edit stakeholder" : "Stakeholder details") : "Add stakeholder"}</h2>
            <label>Category<select value={partner.category} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, category: event.target.value as Partner["category"] })}>{PARTNER_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
            {showDept && (
              <label>NRS department
                <select value={deptChoice} disabled={!canEdit} onChange={(event) => setDeptChoice(event.target.value)}>
                  <option value="">Choose a department</option>
                  {DEPARTMENTS.map(([groupName, items]) => (
                    <optgroup key={groupName} label={groupName}>{items.map((item) => <option key={item}>{item}</option>)}</optgroup>
                  ))}
                  <option>{OTHER_DEPARTMENT}</option>
                </select>
              </label>
            )}
            {showOrg && <label>{showDept ? "Department or unit name" : "Organisation"}<input value={partner.org} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, org: event.target.value })} /></label>}
            <div className="f2">
              <div><label>Tier<select value={partner.tier} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, tier: event.target.value as Partner["tier"] })}>{PARTNER_TIERS.map((item) => <option key={item}>{item}</option>)}</select></label></div>
              <div><label>Contact name<input value={partner.contact} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, contact: event.target.value })} autoComplete="off" /></label></div>
              <div><label>Contact role or title<input value={partner.role} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, role: event.target.value })} /></label></div>
              <div><label>Email<input type="email" value={partner.email} disabled={!canEdit || state.contactsHidden} onChange={(event) => setPartner({ ...partner, email: event.target.value })} autoComplete="off" /></label></div>
              <div><label>Phone<input type="tel" value={partner.phone} disabled={!canEdit || state.contactsHidden} onChange={(event) => setPartner({ ...partner, phone: event.target.value })} autoComplete="off" /></label></div>
              <div><label>NRS relationship owner<input list="deptList" value={partner.owner} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, owner: event.target.value })} /></label></div>
              <div><label>Status<select value={partner.status} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, status: event.target.value as Partner["status"] })}>{PARTNER_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label></div>
            </div>
            <label>Role at the Summit<select value={partner.ask} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, ask: event.target.value as Partner["ask"] })}>{SUMMIT_ROLES.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Why them<textarea value={partner.why} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, why: event.target.value })} /></label>
            <label>Notes and next step<textarea value={partner.notes} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, notes: event.target.value })} /></label>
            <label className="row" style={{ marginTop: 10 }}><input type="checkbox" checked={partner.recommended} disabled={!canEdit} onChange={(event) => setPartner({ ...partner, recommended: event.target.checked })} style={{ width: "auto", minHeight: 0 }} /> Mark as recommended</label>
            <div className="row between" style={{ marginTop: 14 }}>
              {partner.id && canEdit ? <button type="button" className={armed === partner.id ? "armed" : ""} onClick={() => {
                if (armed !== partner.id) { setArmed(partner.id); return; }
                void send(`/api/records/partners/${partner.id}`, "DELETE").then((result) => { if (!result) return; setPartner(null); setToast("Stakeholder deleted"); });
              }}>{armed === partner.id ? "Click again to delete" : "Delete"}</button> : <span />}
              <div className="row"><button type="button" onClick={() => setPartner(null)}>Cancel</button>{canEdit && <button className="pri" type="submit">Save</button>}</div>
            </div>
          </form>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

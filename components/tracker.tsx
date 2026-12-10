import { GROUPS, STATUSES, type Action, type Decision, type LogEntry, type Risk } from "@/lib/types";
import { formatDate, isOverdue } from "@/lib/format";

function statusClass(status: string) {
  if (status === "Done") return "s-Done";
  if (status === "In progress") return "s-In";
  if (status === "Blocked") return "s-Blocked";
  return "";
}

export function TrackerView({
  actions, decisions, risks, log, today, canEdit, isAdmin, group, status, query, rollArmed,
  onGroup, onStatusFilter, onQuery, onStatus, onEdit, onSaveDecision, onEditDecision, onEditRisk, onCopy, onPrint, onRoll, onImport,
}: {
  actions: Action[];
  decisions: Decision[];
  risks: Risk[];
  log: LogEntry[];
  today: Date;
  canEdit: boolean;
  isAdmin: boolean;
  group: string;
  status: string;
  query: string;
  rollArmed: boolean;
  onGroup: (value: string) => void;
  onStatusFilter: (value: string) => void;
  onQuery: (value: string) => void;
  onStatus: (id: string, status: string) => void;
  onEdit: (id: string | null) => void;
  onSaveDecision: (id: string, decision: string, status: string) => void;
  onEditDecision: (id: string | null) => void;
  onEditRisk: (id: string | null) => void;
  onCopy: () => void;
  onPrint: () => void;
  onRoll: () => void;
  onImport: (file: File) => void;
}) {
  const q = query.toLowerCase();
  const visible = actions.filter((action) => {
    const weekOk = group === "All" || action.group === group;
    const statusOk = status === "All" || (status === "Overdue" ? isOverdue(action.due, action.status, today) : action.status === status);
    const text = `${action.title} ${action.owner} ${action.detail} ${action.notes}`.toLowerCase();
    return weekOk && statusOk && (!q || text.includes(q));
  });
  const weeks = group === "All" ? GROUPS : GROUPS.filter((item) => item === group);
  const counts = {
    done: actions.filter((action) => action.status === "Done").length,
    total: actions.length,
    notStarted: actions.filter((action) => action.status === "Not started").length,
    progress: actions.filter((action) => action.status === "In progress").length,
    blocked: actions.filter((action) => action.status === "Blocked").length,
    overdue: actions.filter((action) => isOverdue(action.due, action.status, today)).length,
  };
  const pct = counts.total ? Math.round((counts.done / counts.total) * 100) : 0;

  return (
    <>
      <div className="stats">
        <div className="stat progress">
          <b>{pct}%</b>
          <span>{counts.done} of {counts.total} actions done</span>
          <div className="meter" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="stat"><b>{counts.notStarted}</b><span>Not started</span></div>
        <div className="stat"><b>{counts.progress}</b><span>In progress</span></div>
        <div className="stat"><b>{counts.blocked}</b><span>Blocked</span></div>
        <div className="stat"><b>{counts.done}</b><span>Done</span></div>
        <div className={counts.overdue ? "stat bad" : "stat"}><b>{counts.overdue}</b><span>Overdue</span></div>
      </div>
      <div className="tools no-print">
        <div className="seg" role="group" aria-label="Filter by week">
          {["All", ...GROUPS].map((item) => (
            <button key={item} type="button" aria-pressed={group === item} onClick={() => onGroup(item)}>{item}</button>
          ))}
        </div>
        <select aria-label="Filter by status" value={status} onChange={(event) => onStatusFilter(event.target.value)} style={{ width: "auto" }}>
          {["All", ...STATUSES, "Overdue"].map((item) => <option key={item} value={item}>{item === "All" ? "All statuses" : item}</option>)}
        </select>
        <input className="grow" type="search" placeholder="Search actions or owners" aria-label="Search actions or owners" value={query} onChange={(event) => onQuery(event.target.value)} />
        {canEdit && <button className="pri" type="button" onClick={() => onEdit(null)}>Add action</button>}
        <button type="button" onClick={onCopy}>Copy as CSV</button>
        <button type="button" onClick={onPrint}>Print status pack</button>
        {isAdmin && <button type="button" className={rollArmed ? "armed" : ""} onClick={onRoll}>{rollArmed ? "Click again to roll the week" : "Roll next week forward"}</button>}
        {isAdmin && (
          <label className="file btn">
            Import CSV
            <input type="file" accept=".csv,text/csv" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImport(file); event.target.value = ""; }} />
          </label>
        )}
      </div>
      <div className="cols">
        <div>
          {weeks.map((week) => {
            const rows = visible.filter((action) => action.group === week).sort((a, b) => String(a.due || "9").localeCompare(String(b.due || "9")) || a.seq - b.seq);
            const done = actions.filter((action) => action.group === week && action.status === "Done").length;
            const total = actions.filter((action) => action.group === week).length;
            return (
              <section className="grp" key={week}>
                <h3>{week}<small>{done} of {total} done</small></h3>
                {rows.length ? (
                  <div className="scroll">
                    <table className="stack">
                      <thead><tr><th>Action</th><th>Owner</th><th>Due</th><th>Status</th><th></th></tr></thead>
                      <tbody>
                        {rows.map((action) => (
                          <tr key={action.id} className={action.status === "Done" ? "done" : ""}>
                            <td data-l="Action">
                              <span className="t-title">{action.title}</span>
                              {action.detail && <span className="sub">{action.detail}</span>}
                              {action.doneWhen && <span className="sub"><b>Done when:</b> {action.doneWhen}</span>}
                              {action.notes && <span className="sub"><b>Update:</b> {action.notes}</span>}
                            </td>
                            <td data-l="Owner">{action.owner || "—"}</td>
                            <td className="due" data-l="Due">{formatDate(action.due, today)}{isOverdue(action.due, action.status, today) && <span className="pill p-od">Overdue</span>}</td>
                            <td data-l="Status">
                              <select className={`screen-only ${statusClass(action.status)}`} aria-label={`Status for ${action.title}`} value={action.status} disabled={!canEdit} onChange={(event) => onStatus(action.id, event.target.value)}>
                                {STATUSES.map((item) => <option key={item}>{item}</option>)}
                              </select>
                              <span className="print-only">{action.status}</span>
                            </td>
                            <td data-l="">
                              <button type="button" onClick={() => onEdit(action.id)}>{canEdit ? "Edit" : "View"}</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="empty">No actions match.</p>}
              </section>
            );
          })}
        </div>
        <aside className="side">
          <div className="card">
            <div className="row between">
              <h3 style={{ margin: 0 }}>Gate 1 decisions · 30 Nov</h3>
              {canEdit && <button type="button" onClick={() => onEditDecision(null)}>Add</button>}
            </div>
            {decisions.length ? decisions.map((item) => (
              <DecisionRow key={item.id} item={item} canEdit={canEdit} onSave={onSaveDecision} onEdit={() => onEditDecision(item.id)} />
            )) : <p className="empty">No decisions yet.</p>}
          </div>
          <div className="card">
            <div className="row between">
              <h3 style={{ margin: 0 }}>Risks and watch-outs</h3>
              {canEdit && <button type="button" onClick={() => onEditRisk(null)}>Add</button>}
            </div>
            {risks.length ? risks.map((item) => (
              <div className="dec" key={item.id}>
                <div className="q">{item.risk}</div>
                <div className="pr">{item.mitigation}{item.owner ? <> · <i>{item.owner}</i></> : null}</div>
                <div className="row">
                  <select aria-label={`Risk status for ${item.risk}`} value={item.status} disabled={!canEdit} onChange={(event) => onEditRisk(`status:${item.id}:${event.target.value}`)} style={{ width: "auto" }}>
                    {["Open", "Watching", "Closed"].map((option) => <option key={option}>{option}</option>)}
                  </select>
                  {canEdit && <button type="button" onClick={() => onEditRisk(item.id)}>Edit</button>}
                </div>
              </div>
            )) : <p className="empty">No risks logged.</p>}
          </div>
          <div className="card">
            <h3>Activity</h3>
            <ul className="plain log">
              {log.length ? log.map((entry) => (
                <li key={entry.id}>
                  <time dateTime={entry.at}>{formatWhen(entry.at, today)}</time>
                  {entry.by}: {entry.text}
                </li>
              )) : <li className="empty">No activity yet.</li>}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}

function DecisionRow({ item, canEdit, onSave, onEdit }: { item: Decision; canEdit: boolean; onSave: (id: string, decision: string, status: string) => void; onEdit: () => void }) {
  return (
    <div className="dec">
      <div className="q">{item.title}</div>
      <div className="pr">Proposed: {item.proposed || "—"}</div>
      <textarea aria-label={`Decision taken on ${item.title}`} placeholder="Decision taken" defaultValue={item.decision} disabled={!canEdit} key={`${item.id}:${item.decision}:${item.status}`} id={`dec-${item.id}`} />
      <div className="row" style={{ marginTop: 8 }}>
        <select aria-label={`Decision status for ${item.title}`} defaultValue={item.status} disabled={!canEdit} key={`st-${item.id}:${item.status}`} id={`decst-${item.id}`} style={{ width: "auto" }}>
          {["Open", "Decided", "Escalated"].map((option) => <option key={option}>{option}</option>)}
        </select>
        {canEdit && <button type="button" onClick={() => {
          const decision = (document.getElementById(`dec-${item.id}`) as HTMLTextAreaElement).value.trim();
          const status = (document.getElementById(`decst-${item.id}`) as HTMLSelectElement).value;
          onSave(item.id, decision, status);
        }}>Save</button>}
        {canEdit && <button type="button" className="quiet" onClick={onEdit}>Edit</button>}
      </div>
    </div>
  );
}

function formatWhen(value: string, today: Date) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const day = formatDate(date.toISOString().slice(0, 10), today);
  return `${day}, ${date.toTimeString().slice(0, 5)}`;
}

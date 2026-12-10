import { SOURCES } from "@/lib/constants";
import { PARTNER_CATEGORIES, PARTNER_STATUSES, type Partner } from "@/lib/types";

export function PartnersView({
  partners, canEdit, isAdmin, contactsHidden, category, status, query,
  onCategory, onStatus, onQuery, onPartnerStatus, onEdit, onCopy, onImport,
}: {
  partners: Partner[];
  canEdit: boolean;
  isAdmin: boolean;
  contactsHidden: boolean;
  category: string;
  status: string;
  query: string;
  onCategory: (value: string) => void;
  onStatus: (value: string) => void;
  onQuery: (value: string) => void;
  onPartnerStatus: (id: string, status: string) => void;
  onEdit: (id: string | null) => void;
  onCopy: () => void;
  onImport: (file: File) => void;
}) {
  const q = query.toLowerCase();
  const visible = partners.filter((partner) => {
    const categoryOk = category === "All" || partner.category === category;
    const statusOk = status === "All" || partner.status === status;
    const text = `${partner.org} ${partner.contact} ${partner.role} ${partner.owner} ${partner.why} ${partner.notes} ${partner.email}`.toLowerCase();
    return categoryOk && statusOk && (!q || text.includes(q));
  });
  const categories = category === "All" ? PARTNER_CATEGORIES : PARTNER_CATEGORIES.filter((item) => item === category);
  return (
    <>
      <section className="sec" style={{ marginBottom: 18 }}>
        <h2>Stakeholders and partners</h2>
        <p className="lead">One register for everyone we need: NRS owners, government, peer revenue authorities, DFIs and development partners, technology partners and banks. Fill in contact names as they are confirmed. Rows marked <span className="pill rec">Recommended</span> are suggestions to review, not approaches made.</p>
        {contactsHidden && <p className="note">Email and phone are hidden on view-only access.</p>}
      </section>
      <div className="pipe">
        {PARTNER_STATUSES.map((item) => (
          <div key={item}><b>{partners.filter((partner) => partner.status === item).length}</b><span>{item}</span></div>
        ))}
      </div>
      <div className="tools no-print">
        <select aria-label="Filter by category" value={category} onChange={(event) => onCategory(event.target.value)} style={{ width: "auto" }}>
          {["All", ...PARTNER_CATEGORIES].map((item) => <option key={item} value={item}>{item === "All" ? "All categories" : item}</option>)}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(event) => onStatus(event.target.value)} style={{ width: "auto" }}>
          {["All", ...PARTNER_STATUSES].map((item) => <option key={item} value={item}>{item === "All" ? "All statuses" : item}</option>)}
        </select>
        <input className="grow" type="search" placeholder="Search organisations, names or owners" aria-label="Search stakeholders" value={query} onChange={(event) => onQuery(event.target.value)} />
        {canEdit && <button className="pri" type="button" onClick={() => onEdit(null)}>Add stakeholder</button>}
        <button type="button" onClick={onCopy}>Copy as CSV</button>
        {isAdmin && (
          <label className="file btn">
            Import CSV
            <input type="file" accept=".csv,text/csv" onChange={(event) => { const file = event.target.files?.[0]; if (file) onImport(file); event.target.value = ""; }} />
          </label>
        )}
      </div>
      <div>
        {categories.map((item) => {
          const rows = visible.filter((partner) => partner.category === item);
          if (!rows.length) return null;
          const confirmed = rows.filter((partner) => partner.status === "Confirmed").length;
          return (
            <section className="grp" key={item}>
              <h3>{item}<small>{confirmed} confirmed of {rows.length}</small></h3>
              <div className="scroll">
                <table className="stack">
                  <thead><tr><th>Organisation</th><th>Contact</th><th>Tier</th><th>NRS owner</th><th>Status</th><th>Summit role</th><th></th></tr></thead>
                  <tbody>
                    {rows.map((partner) => (
                      <tr key={partner.id}>
                        <td data-l="Organisation">
                          <span className="t-title">{partner.org}</span>
                          {partner.recommended && <> <span className="pill rec">Recommended</span></>}
                          {partner.why && <span className="sub">{partner.why}</span>}
                          {partner.notes && <span className="sub"><b>Next:</b> {partner.notes}</span>}
                        </td>
                        <td data-l="Contact">
                          {partner.contact ? <b>{partner.contact}</b> : <span className="sub">Name to add</span>}
                          {partner.role && <span className="sub">{partner.role}</span>}
                          {partner.email && <span className="sub">{partner.email}</span>}
                          {partner.phone && <span className="sub">{partner.phone}</span>}
                        </td>
                        <td data-l="Tier">{partner.tier === "–" ? "" : partner.tier}</td>
                        <td data-l="NRS owner">{partner.owner}</td>
                        <td data-l="Status">
                          <select aria-label={`Status for ${partner.org}`} value={partner.status} disabled={!canEdit} onChange={(event) => onPartnerStatus(partner.id, event.target.value)}>
                            {PARTNER_STATUSES.map((option) => <option key={option}>{option}</option>)}
                          </select>
                        </td>
                        <td data-l="Summit role">{partner.ask}</td>
                        <td data-l=""><button type="button" onClick={() => onEdit(partner.id)}>{canEdit ? "Edit" : "View"}</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
        {!visible.length && <p className="empty">No stakeholders match.</p>}
      </div>
      <details className="card" style={{ marginTop: 18 }}>
        <summary className="pop">Why these recommendations, and sources</summary>
        <p style={{ marginTop: 10 }}>Technology firms are invited through an open, published call so that no vendor gets preferential access. Sponsorship stays subject to the Gate 1 decision. Recommendations are drawn from public reporting up to November 2026; confirm current contacts before any approach.</p>
        <ul className="srcs">
          {SOURCES.map(([label, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}
        </ul>
      </details>
    </>
  );
}

import { EXECUTIVE_SOLUTIONS } from "@/lib/constants";
import { EVIDENCE, LEVELS, type Solution } from "@/lib/types";

export function SolutionsView({ solutions, canEdit, onLevel, onEvidence, onEdit, onCopy }: {
  solutions: Solution[];
  canEdit: boolean;
  onLevel: (id: string, level: number) => void;
  onEvidence: (id: string, evidence: string) => void;
  onEdit: (id: string | null) => void;
  onCopy: () => void;
}) {
  return (
    <>
      <section className="sec">
        <h2>Solutions maturity matrix</h2>
        <p className="lead">Where each solution stands. Only Rev360 and e-invoicing start as verified. Directors should confirm or change the rest here.</p>
        <div className="lv">
          {LEVELS.slice(1).map((label, index) => <div className={`L${index + 1}`} key={label}><b>Level {index + 1}</b><br />{label}</div>)}
        </div>
        <div className="tools no-print">
          {canEdit && <button className="pri" type="button" onClick={() => onEdit(null)}>Add solution</button>}
          <button type="button" onClick={onCopy}>Copy as CSV</button>
        </div>
        {solutions.length ? (
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Solution</th><th>Pillar</th><th>Level</th><th>Position</th><th>Evidence</th><th>Owner</th><th></th></tr></thead>
              <tbody>
                {solutions.map((solution) => (
                  <tr key={solution.id}>
                    <td className="t-title" data-l="Solution">
                      {solution.name}
                      {solution.summary && <span className="sub">{solution.summary}</span>}
                      {solution.next && <span className="sub"><b>Next:</b> {solution.next}</span>}
                    </td>
                    <td data-l="Pillar">{solution.pillar}</td>
                    <td data-l="Level">
                      <select aria-label={`Level for ${solution.name}`} value={solution.level} disabled={!canEdit} onChange={(event) => onLevel(solution.id, Number(event.target.value))}>
                        {[1, 2, 3, 4, 5].map((level) => <option key={level} value={level}>{level} · {LEVELS[level]}</option>)}
                      </select>
                    </td>
                    <td data-l="Position">
                      <div className="track" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((level) => <i key={level} className={`${level <= solution.level ? `L${level}` : ""}${level === solution.level ? " on" : ""}`} />)}
                      </div>
                    </td>
                    <td data-l="Evidence">
                      <select aria-label={`Evidence for ${solution.name}`} value={solution.evidence} disabled={!canEdit} onChange={(event) => onEvidence(solution.id, event.target.value)}>
                        {EVIDENCE.map((item) => <option key={item}>{item}</option>)}
                      </select>
                    </td>
                    <td data-l="Owner">{solution.owner}</td>
                    <td data-l=""><button type="button" onClick={() => onEdit(solution.id)}>{canEdit ? "Edit" : "View"}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="empty">No solutions recorded yet.</p>}
      </section>
      <section className="sec">
        <h2>Six solutions carry the executive story</h2>
        <div className="grid3">
          {EXECUTIVE_SOLUTIONS.map(([name, pillar, copy, ask], index) => (
            <article className="card" key={name}>
              <p className="k">{index + 1} · {pillar}</p>
              <b className="pop">{name}</b>
              <p style={{ margin: "6px 0" }}>{copy}</p>
              <p style={{ fontSize: 14, color: "var(--mut)", margin: 0 }}><b>Executive ask:</b> {ask}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

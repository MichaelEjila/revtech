import { AUDIENCES, DEPARTMENT_ASKS, EXPERIENCES, GAPS, GOVERNANCE, INTERNAL_VALUE, KPIS, OBJECTIONS, OVERVIEW, PILLARS_COPY, PRINCIPLES, SEQUENCE } from "@/lib/constants";
import { formatDate, GATES, parseDate, PHASES } from "@/lib/format";

export function PlanView({ today }: { today: Date }) {
  const now = PHASES.filter((phase) => {
    const start = parseDate(phase[4]);
    const end = parseDate(phase[5]);
    return start && end && today >= start && today <= end;
  }).map((phase) => phase[0]);
  const nextGate = GATES.find((gate) => {
    const date = parseDate(gate[1]);
    return date && date >= today;
  });
  return (
    <>
      <section className="sec">
        <h2>The programme at a glance</h2>
        <p className="lead">An annual flagship summit where Nigeria sees NRS technology work, uses it, and holds NRS to its commitments.</p>
        <div className="grid3">
          {OVERVIEW.map(([title, copy]) => (
            <article className="card" key={title}>
              <p className="k">{title}</p>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2>Delivery roadmap</h2>
        <p className="lead">Five phases, each closed by a gate. Work moves on only when ED Technology confirms the criteria are met.</p>
        <div className="road">
          {PHASES.map((phase) => (
            <article className={now.includes(phase[0]) ? "ph now" : "ph"} key={phase[0]}>
              <p className="k">{phase[0] === "S" ? "" : `${phase[0]} · `}{phase[2]}{now.includes(phase[0]) ? " · we are here" : ""}</p>
              <b className="pop">{phase[1]}</b>
              <div className="sub">{phase[3]}</div>
            </article>
          ))}
        </div>
        <div className="gates">
          {GATES.map((gate) => (
            <div className={gate === nextGate ? "gate next" : "gate"} key={gate[0]}>
              <b>{gate[0]}</b> · {formatDate(gate[1], today)} · {gate[2]}
            </div>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2>Eight signature experiences</h2>
        <p className="lead">Hands-on experiences where guests use NRS technology themselves.</p>
        <div className="grid2">
          {EXPERIENCES.map(([name, copy, pillar], index) => (
            <article className="card" key={name}>
              <p className="k">{pillar}</p>
              <b className="pop">{index + 1}. {name}</b>
              <p style={{ margin: "4px 0 0" }}>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2>Governance</h2>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>Level</th><th>Who</th><th>Role</th></tr></thead>
            <tbody>
              {GOVERNANCE.map(([level, who, role]) => (
                <tr key={level}>
                  <td className="t-title" data-l="Level">{level}</td>
                  <td data-l="Who">{who}</td>
                  <td data-l="Role">{role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="lead" style={{ marginTop: 10 }}>Approval route: Committee reviews → ITSPMO checks → ED Technology approves → Chairman (reserved decisions).</p>
      </section>
      <section className="sec">
        <h2>How we will know it worked</h2>
        <p className="lead">Indicative targets, to be confirmed by Gate 2 (29 January). 2027 sets the baseline.</p>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>Outcome</th><th>KPI</th><th>Target</th></tr></thead>
            <tbody>
              {KPIS.map(([outcome, kpi, target]) => (
                <tr key={kpi}>
                  <td className="t-title" data-l="Outcome">{outcome}</td>
                  <td data-l="KPI">{kpi}</td>
                  <td data-l="Target">{target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function ValueView() {
  return (
    <>
      <section className="sec">
        <h2>Simpler for Taxpayers, Smarter for NRS, Sustain for Nigeria</h2>
        <div className="grid3">
          {PILLARS_COPY.map(([name, who, copy]) => (
            <article className="card" key={name}>
              <p className="k">{who}</p>
              <b className="pop" style={{ fontSize: 22 }}>{name.toUpperCase()}</b>
              <p style={{ marginTop: 6 }}>{copy}</p>
            </article>
          ))}
        </div>
        <blockquote className="quote">Not a showcase of what NRS has implemented, but a demonstration of what Nigeria can now do, and a public promise of what we will fix next.</blockquote>
      </section>
      <section className="sec">
        <h2>Why it matters inside NRS</h2>
        <div className="grid3">
          {INTERNAL_VALUE.map(([title, points]) => (
            <article className="card" key={title}>
              <p className="k">{title}</p>
              <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2>Why taxpayers and the public would attend</h2>
        <p className="lead">Bring a tax problem, leave with it solved, and see your feedback acted on.</p>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>Audience</th><th>Why they come</th><th>What they leave with</th></tr></thead>
            <tbody>
              {AUDIENCES.map(([audience, why, leave]) => (
                <tr key={audience}>
                  <td className="t-title" data-l="Audience">{audience}</td>
                  <td data-l="Why they come">{why}</td>
                  <td data-l="What they leave with">{leave}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <blockquote className="quote">Tax compliance rises when people believe the system is fair, easy and responsive. A summit where taxpayers speak and leadership listens, then reports back, does more for trust than any campaign.</blockquote>
      </section>
      <section className="sec">
        <h2>Gaps to close before the external launch</h2>
        <div className="grid2">
          {GAPS.map(([gap, fix], index) => (
            <article className="card" key={gap}>
              <p className="k">Gap {index + 1}</p>
              <b>{gap}</b>
              <p style={{ margin: "4px 0 0" }}>{fix}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export function DepartmentsView() {
  return (
    <section className="sec">
      <h2>Your transformation, shown to the nation</h2>
      <p className="lead">What each department gains, what it could showcase and what we ask of it. The showcase list is indicative: each director confirms what is live, or will be by April.</p>
      <div className="scroll">
        <table className="stack">
          <thead><tr><th>Department</th><th>What’s in it for them</th><th>Could showcase</th><th>What we ask</th></tr></thead>
          <tbody>
            {DEPARTMENT_ASKS.map(([name, gain, show, ask]) => (
              <tr key={name}>
                <td className="t-title" data-l="Department">{name}</td>
                <td data-l="What’s in it for them">{gain}</td>
                <td data-l="Could showcase">{show}</td>
                <td data-l="What we ask">{ask}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function EngagementView() {
  return (
    <>
      <section className="sec">
        <h2>Sell it as their stage, not Technology’s event</h2>
        <p className="lead">Departments commit when the Summit makes them look good, costs them little and comes with a clear mandate.</p>
        <div className="grid2">
          {PRINCIPLES.map(([title, copy]) => (
            <article className="card" key={title}>
              <b className="pop">{title}</b>
              <p style={{ margin: "4px 0 0" }}>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="sec">
        <h2>Engagement sequence</h2>
        <ol>{SEQUENCE.map((step) => <li key={step} style={{ marginBottom: 8 }}>{step}</li>)}</ol>
      </section>
      <section className="sec">
        <h2>Likely objections and how to answer them</h2>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>Objection</th><th>Response</th></tr></thead>
            <tbody>
              {OBJECTIONS.map(([objection, response]) => (
                <tr key={objection}>
                  <td className="t-title" data-l="Objection">{objection}</td>
                  <td data-l="Response">{response}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}


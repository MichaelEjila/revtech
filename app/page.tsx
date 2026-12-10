import { PublicFooter, PublicHeader } from "@/components/public-header";
import { AUDIENCES, EXPERIENCES, PILLARS_COPY } from "@/lib/constants";

export const metadata = {
  title: "RevTech Summit 2027",
  description: "Two days in Abuja. Use NRS technology, bring a tax problem, and leave with it solved. 22–23 April 2027.",
};

export default function HomePage() {
  return (
    <>
      <PublicHeader />
      <main>
        <div className="wrap">
          <section className="sec hero">
            <h2>Bring your tax problem. Leave with it solved.</h2>
            <p className="lead">An annual summit where Nigeria uses NRS technology, speaks, and holds NRS to what it will fix next. Registration is free. Your pass is a QR code for the door.</p>
            <div className="row">
              <a className="btn pri" href="/register">Register for a pass</a>
              <a className="btn" href="/#experiences">See the eight experiences</a>
            </div>
          </section>
          <section className="sec">
            <div className="grid3">
              {PILLARS_COPY.map(([name, who, copy]) => (
                <article className="card" key={name}>
                  <p className="k">{who}</p>
                  <b className="pop" style={{ fontSize: 22 }}>{name.toUpperCase()}</b>
                  <p style={{ marginTop: 6 }}>{copy}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="sec" id="experiences">
            <h2>Eight things you can do yourself</h2>
            <p className="lead">Hands-on sessions. Demos use test data. Taxpayer records stay off the stage.</p>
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
          <section className="sec" id="attend">
            <h2>Who should come</h2>
            <div className="grid2">
              {AUDIENCES.map(([audience, why]) => (
                <article className="card" key={audience}>
                  <p className="k">{audience}</p>
                  <p>{why}</p>
                </article>
              ))}
            </div>
            <p className="lead" style={{ marginTop: 16 }}>22–23 April 2027, with 29–30 April held only if the date has to move. An external venue in Abuja.</p>
            <a className="btn pri" href="/register">Register</a>
          </section>
        </div>
      </main>
      <PublicFooter />
    </>
  );
}

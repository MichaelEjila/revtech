export function PublicHeader({ compact = false }: { compact?: boolean }) {
  return (
    <header className={compact ? "band compact" : "band"}>
      <div className="wrap" style={compact ? { display: "block" } : undefined}>
        <div>
          <a className="logo" href="/"><img src="/nrs-logo.png" alt="Nigeria Revenue Service" width={164} height={48} /></a>
          <p className="meta pop">Nigeria Revenue Service</p>
          <h1><img className="rtlogo" src="/revtech-logo.png" alt="RevTech Summit 2027" width={440} height={116} /></h1>
          <p className="tag">Simpler for Taxpayers · Smarter for NRS · Sustain for Nigeria</p>
          {!compact && <p className="meta" style={{ marginTop: 6 }}>22–23 April 2027 (fallback 29–30 April) · Abuja</p>}
        </div>
        {!compact && (
          <div className="cd" aria-label="Summit">
            <div><b>2</b><span>days in Abuja</span></div>
            <div><b>8</b><span>live experiences</span></div>
            <div><b>Free</b><span>register for a pass</span></div>
          </div>
        )}
      </div>
      <nav className="public" aria-label="Public">
        <div className="wrap">
          <a href="/#experiences">Experiences</a>
          <a href="/#attend">Who it’s for</a>
          <a className="btn pri" href="/register">Register</a>
        </div>
      </nav>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="wrap foot">
      <img className="flogo" src="/nrs-logo.png" alt="" width={96} height={28} />
      <span>RevTech Summit 2027 · 22–23 April · Abuja · Nigeria Revenue Service</span>
      <a href="/admin">Planning hub</a>
    </footer>
  );
}

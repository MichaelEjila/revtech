import { createClient, type Client, type InValue } from "@libsql/client";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { hashPassword, verifyPassword } from "./auth";
import { parseCsv } from "./csv";
import { seedActions, seedDecisions, seedPartners, seedRisks, seedSolutions } from "./seed-data";
import type { PortalState, Role, SessionUser } from "./types";
import { actionPatch, actionSchema, decisionPatch, decisionSchema, partnerPatch, partnerSchema, registrationSchema, riskPatch, riskSchema, solutionPatch, solutionSchema } from "./validate";

let client: Client | null = null;
let ready: Promise<void> | null = null;
const ephemeral = false;

export class StoreError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function isEphemeral() {
  return ephemeral;
}

function databaseUrl() {
  const configured = process.env.DATABASE_URL?.trim() || "";
  const remote = configured.startsWith("libsql:") || configured.startsWith("https:") || configured.startsWith("wss:");
  if (process.env.VERCEL) {
    if (!remote) {
      throw new StoreError("Set DATABASE_URL to a Turso database (libsql://…) and DATABASE_AUTH_TOKEN in the Vercel project. A file or memory database is wiped on every restart, so this deployment will not start until those are set.", 503);
    }
    if (!process.env.DATABASE_AUTH_TOKEN) {
      throw new StoreError("Set DATABASE_AUTH_TOKEN for the Turso database in the Vercel project.", 503);
    }
    return configured;
  }
  if (remote) return configured;
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  if (configured.startsWith("file:")) return configured;
  return `file:${path.join(dir, "revtech.db")}`;
}

function db() {
  if (!client) {
    const url = databaseUrl();
    client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  }
  return client;
}

export async function ensureDb() {
  if (!ready) ready = init().catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS actions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    owner TEXT NOT NULL DEFAULT '',
    due TEXT NOT NULL DEFAULT '',
    week_group TEXT NOT NULL,
    status TEXT NOT NULL,
    done_when TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    seq INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS decisions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    proposed TEXT NOT NULL DEFAULT '',
    decision TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    seq INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS risks (
    id TEXT PRIMARY KEY,
    risk TEXT NOT NULL,
    mitigation TEXT NOT NULL DEFAULT '',
    owner TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    seq INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS solutions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    pillar TEXT NOT NULL,
    level INTEGER NOT NULL,
    evidence TEXT NOT NULL,
    owner TEXT NOT NULL DEFAULT '',
    summary TEXT NOT NULL DEFAULT '',
    value TEXT NOT NULL DEFAULT '',
    showcase TEXT NOT NULL DEFAULT '',
    next_step TEXT NOT NULL DEFAULT '',
    seq INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS partners (
    id TEXT PRIMARY KEY,
    org TEXT NOT NULL,
    category TEXT NOT NULL,
    contact TEXT NOT NULL DEFAULT '',
    role_title TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    tier TEXT NOT NULL DEFAULT '–',
    owner TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    ask TEXT NOT NULL DEFAULT 'To decide',
    why TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    recommended INTEGER NOT NULL DEFAULT 0,
    seq INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    updated_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS log (
    id TEXT PRIMARY KEY,
    at TEXT NOT NULL,
    by_user TEXT NOT NULL DEFAULT '',
    text TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    organisation TEXT NOT NULL DEFAULT '',
    audience TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    checked_in_at TEXT NOT NULL DEFAULT '',
    checked_in_by TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS outbox (
    id TEXT PRIMARY KEY,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    text_body TEXT NOT NULL,
    html_body TEXT NOT NULL,
    kind TEXT NOT NULL,
    transport TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
];

const MIGRATIONS: { id: string; statements: string[] }[] = [
  { id: "001_core", statements: SCHEMA },
  {
    id: "002_rate_limits",
    statements: [
      `CREATE TABLE IF NOT EXISTS rate_limits (
        id TEXT PRIMARY KEY,
        bucket TEXT NOT NULL,
        hit_at TEXT NOT NULL
      )`,
      "CREATE INDEX IF NOT EXISTS rate_limits_bucket_hit ON rate_limits (bucket, hit_at)",
    ],
  },
];

const COLUMN_PATCHES: Record<string, [string, string][]> = {
  users: [
    ["email", "TEXT NOT NULL DEFAULT ''"],
    ["name", "TEXT NOT NULL DEFAULT ''"],
    ["role", "TEXT NOT NULL DEFAULT 'viewer'"],
    ["password_hash", "TEXT NOT NULL DEFAULT ''"],
    ["active", "INTEGER NOT NULL DEFAULT 1"],
    ["created_at", "TEXT NOT NULL DEFAULT ''"],
  ],
  actions: [
    ["title", "TEXT NOT NULL DEFAULT ''"],
    ["detail", "TEXT NOT NULL DEFAULT ''"],
    ["owner", "TEXT NOT NULL DEFAULT ''"],
    ["due", "TEXT NOT NULL DEFAULT ''"],
    ["week_group", "TEXT NOT NULL DEFAULT 'Later'"],
    ["status", "TEXT NOT NULL DEFAULT 'Not started'"],
    ["done_when", "TEXT NOT NULL DEFAULT ''"],
    ["notes", "TEXT NOT NULL DEFAULT ''"],
    ["seq", "INTEGER NOT NULL DEFAULT 0"],
    ["updated_at", "TEXT NOT NULL DEFAULT ''"],
    ["updated_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  decisions: [
    ["title", "TEXT NOT NULL DEFAULT ''"],
    ["proposed", "TEXT NOT NULL DEFAULT ''"],
    ["decision", "TEXT NOT NULL DEFAULT ''"],
    ["status", "TEXT NOT NULL DEFAULT 'Open'"],
    ["seq", "INTEGER NOT NULL DEFAULT 0"],
    ["updated_at", "TEXT NOT NULL DEFAULT ''"],
    ["updated_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  risks: [
    ["risk", "TEXT NOT NULL DEFAULT ''"],
    ["mitigation", "TEXT NOT NULL DEFAULT ''"],
    ["owner", "TEXT NOT NULL DEFAULT ''"],
    ["status", "TEXT NOT NULL DEFAULT 'Open'"],
    ["seq", "INTEGER NOT NULL DEFAULT 0"],
    ["updated_at", "TEXT NOT NULL DEFAULT ''"],
    ["updated_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  solutions: [
    ["name", "TEXT NOT NULL DEFAULT ''"],
    ["pillar", "TEXT NOT NULL DEFAULT 'Simpler'"],
    ["level", "INTEGER NOT NULL DEFAULT 1"],
    ["evidence", "TEXT NOT NULL DEFAULT 'To confirm'"],
    ["owner", "TEXT NOT NULL DEFAULT ''"],
    ["summary", "TEXT NOT NULL DEFAULT ''"],
    ["value", "TEXT NOT NULL DEFAULT ''"],
    ["showcase", "TEXT NOT NULL DEFAULT ''"],
    ["next_step", "TEXT NOT NULL DEFAULT ''"],
    ["seq", "INTEGER NOT NULL DEFAULT 0"],
    ["updated_at", "TEXT NOT NULL DEFAULT ''"],
    ["updated_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  partners: [
    ["org", "TEXT NOT NULL DEFAULT ''"],
    ["category", "TEXT NOT NULL DEFAULT ''"],
    ["contact", "TEXT NOT NULL DEFAULT ''"],
    ["role_title", "TEXT NOT NULL DEFAULT ''"],
    ["email", "TEXT NOT NULL DEFAULT ''"],
    ["phone", "TEXT NOT NULL DEFAULT ''"],
    ["tier", "TEXT NOT NULL DEFAULT '–'"],
    ["owner", "TEXT NOT NULL DEFAULT ''"],
    ["status", "TEXT NOT NULL DEFAULT 'Identified'"],
    ["ask", "TEXT NOT NULL DEFAULT 'To decide'"],
    ["why", "TEXT NOT NULL DEFAULT ''"],
    ["notes", "TEXT NOT NULL DEFAULT ''"],
    ["recommended", "INTEGER NOT NULL DEFAULT 0"],
    ["seq", "INTEGER NOT NULL DEFAULT 0"],
    ["updated_at", "TEXT NOT NULL DEFAULT ''"],
    ["updated_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  log: [
    ["at", "TEXT NOT NULL DEFAULT ''"],
    ["by_user", "TEXT NOT NULL DEFAULT ''"],
    ["text", "TEXT NOT NULL DEFAULT ''"],
  ],
  registrations: [
    ["name", "TEXT NOT NULL DEFAULT ''"],
    ["email", "TEXT NOT NULL DEFAULT ''"],
    ["organisation", "TEXT NOT NULL DEFAULT ''"],
    ["audience", "TEXT NOT NULL DEFAULT ''"],
    ["token", "TEXT NOT NULL DEFAULT ''"],
    ["status", "TEXT NOT NULL DEFAULT 'registered'"],
    ["created_at", "TEXT NOT NULL DEFAULT ''"],
    ["checked_in_at", "TEXT NOT NULL DEFAULT ''"],
    ["checked_in_by", "TEXT NOT NULL DEFAULT ''"],
  ],
  outbox: [
    ["to_email", "TEXT NOT NULL DEFAULT ''"],
    ["subject", "TEXT NOT NULL DEFAULT ''"],
    ["text_body", "TEXT NOT NULL DEFAULT ''"],
    ["html_body", "TEXT NOT NULL DEFAULT ''"],
    ["kind", "TEXT NOT NULL DEFAULT ''"],
    ["transport", "TEXT NOT NULL DEFAULT 'mock'"],
    ["created_at", "TEXT NOT NULL DEFAULT ''"],
  ],
  rate_limits: [
    ["bucket", "TEXT NOT NULL DEFAULT ''"],
    ["hit_at", "TEXT NOT NULL DEFAULT ''"],
  ],
};

async function migrate(c: Client) {
  await c.execute(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  )`);
  const applied = await c.execute("SELECT id FROM schema_migrations");
  const have = new Set(applied.rows.map((row) => String(row.id)));
  for (const migration of MIGRATIONS) {
    if (have.has(migration.id)) continue;
    await c.batch([
      ...migration.statements.map((sql) => ({ sql, args: [] as InValue[] })),
      { sql: "INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)", args: [migration.id, now()] },
    ], "write");
  }
  for (const [table, columns] of Object.entries(COLUMN_PATCHES)) {
    const info = await c.execute(`PRAGMA table_info(${table})`);
    const present = new Set(info.rows.map((row) => String(row.name)));
    for (const [name, type] of columns) {
      if (present.has(name)) continue;
      await c.execute(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
    }
  }
}

async function init() {
  const c = db();
  await migrate(c);
  const count = await c.execute("SELECT COUNT(*) AS n FROM users");
  if (Number(count.rows[0]?.n ?? 0) === 0) await seed(c);
}

const REGISTER_IP_LIMIT = 15;
const REGISTER_IP_WINDOW_MS = 15 * 60 * 1000;
const REGISTER_EMAIL_LIMIT = 5;
const REGISTER_EMAIL_WINDOW_MS = 60 * 60 * 1000;

export function registrationAddress(request: Request) {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 80);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 80);
  return "local";
}

export async function guardRegistrationRate(ip: string, email: string) {
  await ensureDb();
  const cutoff = new Date(Date.now() - REGISTER_EMAIL_WINDOW_MS).toISOString();
  await db().execute({ sql: "DELETE FROM rate_limits WHERE hit_at < ?", args: [cutoff] });
  await assertBucket(`register-ip:${ip}`, REGISTER_IP_LIMIT, REGISTER_IP_WINDOW_MS, "Too many registrations from this network. Wait 15 minutes and try again.");
  if (email) await assertBucket(`register-email:${email}`, REGISTER_EMAIL_LIMIT, REGISTER_EMAIL_WINDOW_MS, "This email was used too many times. Wait an hour and try again.");
  const stamp = now();
  const hits: { sql: string; args: InValue[] }[] = [
    { sql: "INSERT INTO rate_limits (id, bucket, hit_at) VALUES (?, ?, ?)", args: [id(), `register-ip:${ip}`, stamp] },
  ];
  if (email) hits.push({ sql: "INSERT INTO rate_limits (id, bucket, hit_at) VALUES (?, ?, ?)", args: [id(), `register-email:${email}`, stamp] });
  await db().batch(hits, "write");
}

async function assertBucket(bucket: string, limit: number, windowMs: number, message: string) {
  const since = new Date(Date.now() - windowMs).toISOString();
  const count = await db().execute({
    sql: "SELECT COUNT(*) AS n FROM rate_limits WHERE bucket = ? AND hit_at >= ?",
    args: [bucket, since],
  });
  if (Number(count.rows[0]?.n ?? 0) >= limit) throw new StoreError(message, 429);
}

function id() {
  return crypto.randomUUID();
}

function now() {
  return new Date().toISOString();
}

async function seed(c: Client) {
  const stamp = now();
  const password = hashPassword(process.env.SEED_PASSWORD || "revtech-2027");
  const people: [string, string, Role][] = [
    ["itspmo@revtech.nrs", "ITSPMO programme manager", "admin"],
    ["committee@revtech.nrs", "Organising Committee", "editor"],
    ["sponsor@revtech.nrs", "Executive Sponsor", "viewer"],
  ];
  const statements: { sql: string; args: InValue[] }[] = people.map(([email, name, role]) => ({
    sql: "INSERT INTO users (id, email, name, role, password_hash, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    args: [id(), email, name, role, password, stamp],
  }));
  for (const row of seedActions) {
    statements.push({
      sql: `INSERT INTO actions (id, title, detail, owner, due, week_group, status, done_when, notes, seq, updated_at, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
      args: [id(), row.title, row.detail, row.owner, row.due, row.group, row.status, row.doneWhen, row.notes, row.seq, stamp],
    });
  }
  for (const row of seedDecisions) {
    statements.push({
      sql: `INSERT INTO decisions (id, title, proposed, decision, status, seq, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, '')`,
      args: [id(), row.title, row.proposed, row.decision, row.status, row.seq, stamp],
    });
  }
  for (const row of seedRisks) {
    statements.push({
      sql: `INSERT INTO risks (id, risk, mitigation, owner, status, seq, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, '')`,
      args: [id(), row.risk, row.mitigation, row.owner, row.status, row.seq, stamp],
    });
  }
  for (const row of seedSolutions) {
    statements.push({
      sql: `INSERT INTO solutions (id, name, pillar, level, evidence, owner, summary, value, showcase, next_step, seq, updated_at, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
      args: [id(), row.name, row.pillar, row.level, row.evidence, row.owner, row.summary, row.value, row.showcase, row.next, row.seq, stamp],
    });
  }
  for (const row of seedPartners) {
    statements.push({
      sql: `INSERT INTO partners (id, org, category, contact, role_title, email, phone, tier, owner, status, ask, why, notes, recommended, seq, updated_at, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')`,
      args: [id(), row.org, row.category, row.contact, row.role, row.email, row.phone, row.tier, row.owner, row.status, row.ask, row.why, row.notes, row.recommended ? 1 : 0, row.seq, stamp],
    });
  }
  statements.push({
    sql: "INSERT INTO log (id, at, by_user, text) VALUES (?, ?, '', ?)",
    args: [id(), stamp, "Loaded the planning baseline from the approved Summit narrative."],
  });
  await c.batch(statements, "write");
}

type Row = Record<string, unknown>;

function str(row: Row, key: string) {
  return String(row[key] ?? "");
}

function num(row: Row, key: string) {
  return Number(row[key] ?? 0);
}

export async function getState(user: SessionUser): Promise<PortalState> {
  await ensureDb();
  const c = db();
  const hide = user.role === "viewer";
  const [actions, decisions, risks, solutions, partners, log, users] = await Promise.all([
    c.execute("SELECT * FROM actions ORDER BY due, seq"),
    c.execute("SELECT * FROM decisions ORDER BY seq"),
    c.execute("SELECT * FROM risks ORDER BY seq"),
    c.execute("SELECT * FROM solutions ORDER BY seq"),
    c.execute("SELECT * FROM partners ORDER BY seq"),
    c.execute(`SELECT l.id, l.at, l.text, l.by_user, u.name AS by_name
               FROM log l LEFT JOIN users u ON u.id = l.by_user
               ORDER BY l.at DESC LIMIT 40`),
    user.role === "admin" ? c.execute("SELECT id, name, email, role, active FROM users ORDER BY name") : Promise.resolve({ rows: [] }),
  ]);
  return {
    actions: actions.rows.map((row) => {
      const r = row as unknown as Row;
      return {
        id: str(r, "id"),
        title: str(r, "title"),
        detail: str(r, "detail"),
        owner: str(r, "owner"),
        due: str(r, "due"),
        group: str(r, "week_group") as PortalState["actions"][number]["group"],
        status: str(r, "status") as PortalState["actions"][number]["status"],
        doneWhen: str(r, "done_when"),
        notes: str(r, "notes"),
        seq: num(r, "seq"),
      };
    }),
    decisions: decisions.rows.map((row) => {
      const r = row as unknown as Row;
      return { id: str(r, "id"), title: str(r, "title"), proposed: str(r, "proposed"), decision: str(r, "decision"), status: str(r, "status") as PortalState["decisions"][number]["status"], seq: num(r, "seq") };
    }),
    risks: risks.rows.map((row) => {
      const r = row as unknown as Row;
      return { id: str(r, "id"), risk: str(r, "risk"), mitigation: str(r, "mitigation"), owner: str(r, "owner"), status: str(r, "status") as PortalState["risks"][number]["status"], seq: num(r, "seq") };
    }),
    solutions: solutions.rows.map((row) => {
      const r = row as unknown as Row;
      return {
        id: str(r, "id"),
        name: str(r, "name"),
        pillar: str(r, "pillar") as PortalState["solutions"][number]["pillar"],
        level: num(r, "level"),
        evidence: str(r, "evidence") as PortalState["solutions"][number]["evidence"],
        owner: str(r, "owner"),
        summary: str(r, "summary"),
        value: str(r, "value"),
        showcase: str(r, "showcase"),
        next: str(r, "next_step"),
        seq: num(r, "seq"),
      };
    }),
    partners: partners.rows.map((row) => {
      const r = row as unknown as Row;
      return {
        id: str(r, "id"),
        org: str(r, "org"),
        category: str(r, "category") as PortalState["partners"][number]["category"],
        contact: str(r, "contact"),
        role: str(r, "role_title"),
        email: hide ? "" : str(r, "email"),
        phone: hide ? "" : str(r, "phone"),
        tier: str(r, "tier") as PortalState["partners"][number]["tier"],
        owner: str(r, "owner"),
        status: str(r, "status") as PortalState["partners"][number]["status"],
        ask: str(r, "ask") as PortalState["partners"][number]["ask"],
        why: str(r, "why"),
        notes: str(r, "notes"),
        recommended: num(r, "recommended") === 1,
        seq: num(r, "seq"),
      };
    }),
    log: log.rows.map((row) => {
      const r = row as unknown as Row;
      const byUser = str(r, "by_user");
      return { id: str(r, "id"), at: str(r, "at"), text: str(r, "text"), by: str(r, "by_name") || (byUser ? "Someone" : "Setup") };
    }),
    users: (users.rows as unknown as Row[]).map((r) => ({
      id: str(r, "id"),
      name: str(r, "name"),
      email: str(r, "email"),
      role: str(r, "role") as Role,
      active: num(r, "active") === 1,
    })),
    contactsHidden: hide,
    ephemeral,
    serverTime: now(),
  };
}

async function writeLog(c: Client, user: SessionUser, text: string, extra: { sql: string; args: InValue[] }[] = []) {
  await c.batch([...extra, { sql: "INSERT INTO log (id, at, by_user, text) VALUES (?, ?, ?, ?)", args: [id(), now(), user.id, text] }], "write");
}

async function one(sql: string, args: InValue[]) {
  const result = await db().execute({ sql, args });
  return (result.rows[0] as unknown as Row | undefined) ?? null;
}

export async function authenticate(email: string, password: string) {
  await ensureDb();
  const row = await one("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  if (!row || num(row, "active") !== 1) return null;
  if (!verifyPassword(password, str(row, "password_hash"))) return null;
  const user: SessionUser = { id: str(row, "id"), email: str(row, "email"), name: str(row, "name"), role: str(row, "role") as Role };
  return user;
}

const actionColumns: Record<string, string> = {
  title: "title",
  detail: "detail",
  owner: "owner",
  due: "due",
  group: "week_group",
  status: "status",
  doneWhen: "done_when",
  notes: "notes",
};

export async function createAction(input: unknown, user: SessionUser) {
  const data = actionSchema.parse(input);
  await ensureDb();
  const rowId = id();
  await writeLog(db(), user, `added “${data.title}”`, [{
    sql: `INSERT INTO actions (id, title, detail, owner, due, week_group, status, done_when, notes, seq, updated_at, updated_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [rowId, data.title, data.detail, data.owner, data.due, data.group, data.status, data.doneWhen, data.notes, Date.now(), now(), user.id],
  }]);
}

export async function updateAction(rowId: string, input: unknown, user: SessionUser) {
  const data = actionPatch.parse(input);
  await ensureDb();
  const current = await one("SELECT * FROM actions WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  const next = {
    title: data.title ?? str(current, "title"),
    detail: data.detail ?? str(current, "detail"),
    owner: data.owner ?? str(current, "owner"),
    due: data.due ?? str(current, "due"),
    group: data.group ?? str(current, "week_group"),
    status: data.status ?? str(current, "status"),
    doneWhen: data.doneWhen ?? str(current, "done_when"),
    notes: data.notes ?? str(current, "notes"),
  };
  const changed = (Object.keys(actionColumns) as (keyof typeof next)[]).filter((key) => {
    const column = actionColumns[key];
    return String(next[key] ?? "") !== str(current, column);
  });
  if (!changed.length) return { missing: false as const };
  if (!next.title.trim()) throw new Error("Give the action a name.");
  const label = changed.length === 1 && changed[0] === "status"
    ? `set “${next.title}” to ${next.status}`
    : `updated “${next.title}” (${changed.join(", ").replace("doneWhen", "done when")})`;
  await writeLog(db(), user, label, [{
    sql: `UPDATE actions SET title=?, detail=?, owner=?, due=?, week_group=?, status=?, done_when=?, notes=?, updated_at=?, updated_by=? WHERE id=?`,
    args: [next.title, next.detail, next.owner, next.due, next.group, next.status, next.doneWhen, next.notes, now(), user.id, rowId],
  }]);
  return { missing: false as const };
}

export async function deleteAction(rowId: string, user: SessionUser) {
  await ensureDb();
  const current = await one("SELECT title FROM actions WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  await writeLog(db(), user, `deleted “${str(current, "title")}”`, [{ sql: "DELETE FROM actions WHERE id = ?", args: [rowId] }]);
  return { missing: false as const };
}

export async function createDecision(input: unknown, user: SessionUser) {
  const data = decisionSchema.parse(input);
  await ensureDb();
  await writeLog(db(), user, `added decision “${data.title}”`, [{
    sql: "INSERT INTO decisions (id, title, proposed, decision, status, seq, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    args: [id(), data.title, data.proposed, data.decision, data.status, Date.now(), now(), user.id],
  }]);
}

export async function updateDecision(rowId: string, input: unknown, user: SessionUser) {
  const data = decisionPatch.parse(input);
  await ensureDb();
  const current = await one("SELECT * FROM decisions WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  const title = data.title ?? str(current, "title");
  const proposed = data.proposed ?? str(current, "proposed");
  const decision = data.decision ?? str(current, "decision");
  const status = data.status ?? str(current, "status");
  if (decision === str(current, "decision") && status === str(current, "status") && title === str(current, "title") && proposed === str(current, "proposed")) {
    return { missing: false as const };
  }
  await writeLog(db(), user, `recorded “${title}”: ${status}${decision ? ` – ${decision}` : ""}`, [{
    sql: "UPDATE decisions SET title=?, proposed=?, decision=?, status=?, updated_at=?, updated_by=? WHERE id=?",
    args: [title, proposed, decision, status, now(), user.id, rowId],
  }]);
  return { missing: false as const };
}

export async function createRisk(input: unknown, user: SessionUser) {
  const data = riskSchema.parse(input);
  await ensureDb();
  await writeLog(db(), user, `added risk “${data.risk}”`, [{
    sql: "INSERT INTO risks (id, risk, mitigation, owner, status, seq, updated_at, updated_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    args: [id(), data.risk, data.mitigation, data.owner, data.status, Date.now(), now(), user.id],
  }]);
}

export async function updateRisk(rowId: string, input: unknown, user: SessionUser) {
  const data = riskPatch.parse(input);
  await ensureDb();
  const current = await one("SELECT * FROM risks WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  const risk = data.risk ?? str(current, "risk");
  const mitigation = data.mitigation ?? str(current, "mitigation");
  const owner = data.owner ?? str(current, "owner");
  const status = data.status ?? str(current, "status");
  if (risk === str(current, "risk") && mitigation === str(current, "mitigation") && owner === str(current, "owner") && status === str(current, "status")) {
    return { missing: false as const };
  }
  await writeLog(db(), user, `set risk “${risk}” to ${status}`, [{
    sql: "UPDATE risks SET risk=?, mitigation=?, owner=?, status=?, updated_at=?, updated_by=? WHERE id=?",
    args: [risk, mitigation, owner, status, now(), user.id, rowId],
  }]);
  return { missing: false as const };
}

export async function deleteRisk(rowId: string, user: SessionUser) {
  await ensureDb();
  const current = await one("SELECT risk FROM risks WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  await writeLog(db(), user, `removed risk “${str(current, "risk")}”`, [{ sql: "DELETE FROM risks WHERE id = ?", args: [rowId] }]);
  return { missing: false as const };
}

export async function createSolution(input: unknown, user: SessionUser) {
  const data = solutionSchema.parse(input);
  await ensureDb();
  await writeLog(db(), user, `added solution “${data.name}”`, [{
    sql: `INSERT INTO solutions (id, name, pillar, level, evidence, owner, summary, value, showcase, next_step, seq, updated_at, updated_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id(), data.name, data.pillar, data.level, data.evidence, data.owner, data.summary, data.value, data.showcase, data.next, Date.now(), now(), user.id],
  }]);
}

export async function updateSolution(rowId: string, input: unknown, user: SessionUser) {
  const data = solutionPatch.parse(input);
  await ensureDb();
  const current = await one("SELECT * FROM solutions WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  const next = {
    name: data.name ?? str(current, "name"),
    pillar: data.pillar ?? str(current, "pillar"),
    level: data.level ?? num(current, "level"),
    evidence: data.evidence ?? str(current, "evidence"),
    owner: data.owner ?? str(current, "owner"),
    summary: data.summary ?? str(current, "summary"),
    value: data.value ?? str(current, "value"),
    showcase: data.showcase ?? str(current, "showcase"),
    next: data.next ?? str(current, "next_step"),
  };
  const changed = [
    next.name !== str(current, "name") ? "name" : "",
    next.pillar !== str(current, "pillar") ? "pillar" : "",
    next.level !== num(current, "level") ? "level" : "",
    next.evidence !== str(current, "evidence") ? "evidence" : "",
    next.owner !== str(current, "owner") ? "owner" : "",
    next.summary !== str(current, "summary") ? "summary" : "",
    next.value !== str(current, "value") ? "value" : "",
    next.showcase !== str(current, "showcase") ? "showcase" : "",
    next.next !== str(current, "next_step") ? "next step" : "",
  ].filter(Boolean);
  if (!changed.length) return { missing: false as const };
  const label = changed.includes("level") ? `moved “${next.name}” to Level ${next.level}` : changed.includes("evidence") && changed.length === 1 ? `marked “${next.name}” as ${next.evidence}` : `updated “${next.name}” (${changed.join(", ")})`;
  await writeLog(db(), user, label, [{
    sql: `UPDATE solutions SET name=?, pillar=?, level=?, evidence=?, owner=?, summary=?, value=?, showcase=?, next_step=?, updated_at=?, updated_by=? WHERE id=?`,
    args: [next.name, next.pillar, next.level, next.evidence, next.owner, next.summary, next.value, next.showcase, next.next, now(), user.id, rowId],
  }]);
  return { missing: false as const };
}

export async function deleteSolution(rowId: string, user: SessionUser) {
  await ensureDb();
  const current = await one("SELECT name FROM solutions WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  await writeLog(db(), user, `removed solution “${str(current, "name")}”`, [{ sql: "DELETE FROM solutions WHERE id = ?", args: [rowId] }]);
  return { missing: false as const };
}

export async function createPartner(input: unknown, user: SessionUser) {
  const data = partnerSchema.parse(input);
  await ensureDb();
  await writeLog(db(), user, `added stakeholder “${data.org}”`, [{
    sql: `INSERT INTO partners (id, org, category, contact, role_title, email, phone, tier, owner, status, ask, why, notes, recommended, seq, updated_at, updated_by)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id(), data.org, data.category, data.contact, data.role, data.email, data.phone, data.tier, data.owner, data.status, data.ask, data.why, data.notes, data.recommended ? 1 : 0, Date.now(), now(), user.id],
  }]);
}

export async function updatePartner(rowId: string, input: unknown, user: SessionUser) {
  const data = partnerPatch.parse(input);
  await ensureDb();
  const current = await one("SELECT * FROM partners WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  const next = {
    org: data.org ?? str(current, "org"),
    category: data.category ?? str(current, "category"),
    contact: data.contact ?? str(current, "contact"),
    role: data.role ?? str(current, "role_title"),
    email: data.email ?? str(current, "email"),
    phone: data.phone ?? str(current, "phone"),
    tier: data.tier ?? str(current, "tier"),
    owner: data.owner ?? str(current, "owner"),
    status: data.status ?? str(current, "status"),
    ask: data.ask ?? str(current, "ask"),
    why: data.why ?? str(current, "why"),
    notes: data.notes ?? str(current, "notes"),
    recommended: data.recommended ?? num(current, "recommended") === 1,
  };
  const changed = (Object.keys(next) as (keyof typeof next)[]).filter((key) => {
    if (key === "recommended") return next.recommended !== (num(current, "recommended") === 1);
    const column = key === "role" ? "role_title" : key;
    return String(next[key] ?? "") !== str(current, column);
  });
  if (!changed.length) return { missing: false as const };
  const label = changed.length === 1 && changed[0] === "status"
    ? `set stakeholder “${next.org}” to ${next.status}`
    : `updated stakeholder “${next.org}” (${changed.join(", ")})`;
  await writeLog(db(), user, label, [{
    sql: `UPDATE partners SET org=?, category=?, contact=?, role_title=?, email=?, phone=?, tier=?, owner=?, status=?, ask=?, why=?, notes=?, recommended=?, updated_at=?, updated_by=? WHERE id=?`,
    args: [next.org, next.category, next.contact, next.role, next.email, next.phone, next.tier, next.owner, next.status, next.ask, next.why, next.notes, next.recommended ? 1 : 0, now(), user.id, rowId],
  }]);
  return { missing: false as const };
}

export async function deletePartner(rowId: string, user: SessionUser) {
  await ensureDb();
  const current = await one("SELECT org FROM partners WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  await writeLog(db(), user, `removed stakeholder “${str(current, "org")}”`, [{ sql: "DELETE FROM partners WHERE id = ?", args: [rowId] }]);
  return { missing: false as const };
}

export async function rollWeek(user: SessionUser) {
  await ensureDb();
  const result = await db().execute("SELECT COUNT(*) AS n FROM actions WHERE week_group = 'Next week'");
  const count = Number(result.rows[0]?.n ?? 0);
  await writeLog(db(), user, `moved ${count} action${count === 1 ? "" : "s"} from Next week to This week`, [{
    sql: "UPDATE actions SET week_group = 'This week', updated_at = ?, updated_by = ? WHERE week_group = 'Next week'",
    args: [now(), user.id],
  }]);
  return count;
}

export async function importCsv(kind: "actions" | "partners", csv: string, user: SessionUser) {
  const { records } = parseCsv(csv);
  if (!records.length) throw new Error("That file has no rows.");
  if (records.length > 500) throw new Error("Import up to 500 rows at a time.");
  await ensureDb();
  if (kind === "actions") {
    const statements = records.map((record) => {
      const data = actionSchema.parse({
        title: record.action || record.title || "",
        detail: record.detail || "",
        owner: record.owner || "",
        due: record.due || "",
        group: record.week || record.group || "Later",
        status: record.status || "Not started",
        doneWhen: record["done when"] || record.donewhen || "",
        notes: record.notes || "",
      });
      return {
        sql: `INSERT INTO actions (id, title, detail, owner, due, week_group, status, done_when, notes, seq, updated_at, updated_by)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id(), data.title, data.detail, data.owner, data.due, data.group, data.status, data.doneWhen, data.notes, Date.now(), now(), user.id] as InValue[],
      };
    });
    await writeLog(db(), user, `imported ${statements.length} actions`, statements);
    return statements.length;
  }
  const statements = records.map((record) => {
    const data = partnerSchema.parse({
      org: record.organisation || record.org || "",
      category: record.category || "NRS internal",
      contact: record.contact || "",
      role: record.role || "",
      email: record.email || "",
      phone: record.phone || "",
      tier: record.tier || "–",
      owner: record["nrs owner"] || record.owner || "",
      status: record.status || "Identified",
      ask: record["summit role"] || record.ask || "To decide",
      why: record.why || "",
      notes: record.notes || "",
      recommended: /^(yes|true|recommended)$/i.test(record.recommended || ""),
    });
    return {
      sql: `INSERT INTO partners (id, org, category, contact, role_title, email, phone, tier, owner, status, ask, why, notes, recommended, seq, updated_at, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id(), data.org, data.category, data.contact, data.role, data.email, data.phone, data.tier, data.owner, data.status, data.ask, data.why, data.notes, data.recommended ? 1 : 0, Date.now(), now(), user.id] as InValue[],
    };
  });
  await writeLog(db(), user, `imported ${statements.length} stakeholders`, statements);
  return statements.length;
}

export async function createUser(input: { name: string; email: string; role: Role; password: string }, actor: SessionUser) {
  await ensureDb();
  const email = input.email.trim().toLowerCase();
  const existing = await one("SELECT id FROM users WHERE email = ?", [email]);
  if (existing) throw new Error("That email already has access.");
  await writeLog(db(), actor, `gave ${input.role} access to ${input.name}`, [{
    sql: "INSERT INTO users (id, email, name, role, password_hash, active, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)",
    args: [id(), email, input.name.trim(), input.role, hashPassword(input.password), now()],
  }]);
}

export async function updateUser(rowId: string, patch: { role?: Role; active?: boolean; password?: string }, actor: SessionUser) {
  await ensureDb();
  const current = await one("SELECT * FROM users WHERE id = ?", [rowId]);
  if (!current) return { missing: true as const };
  if (patch.active === false && str(current, "role") === "admin") {
    const admins = await db().execute("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1");
    if (Number(admins.rows[0]?.n ?? 0) <= 1) throw new Error("Keep at least one active programme manager.");
  }
  const role = patch.role ?? (str(current, "role") as Role);
  const active = patch.active ?? num(current, "active") === 1;
  const password = patch.password ? hashPassword(patch.password) : str(current, "password_hash");
  const note = patch.password ? `reset the password for ${str(current, "name")}` : `set ${str(current, "name")} to ${role}${active ? "" : ", inactive"}`;
  await writeLog(db(), actor, note, [{
    sql: "UPDATE users SET role = ?, active = ?, password_hash = ? WHERE id = ?",
    args: [role, active ? 1 : 0, password, rowId],
  }]);
  return { missing: false as const };
}

export type Registration = {
  id: string;
  name: string;
  email: string;
  organisation: string;
  audience: string;
  token: string;
  status: "registered" | "checked-in";
  createdAt: string;
  checkedInAt: string;
};

function mapRegistration(row: Row): Registration {
  const status = str(row, "status") === "checked-in" ? "checked-in" : "registered";
  return {
    id: str(row, "id"),
    name: str(row, "name"),
    email: str(row, "email"),
    organisation: str(row, "organisation"),
    audience: str(row, "audience"),
    token: str(row, "token"),
    status,
    createdAt: str(row, "created_at"),
    checkedInAt: str(row, "checked_in_at"),
  };
}

export async function registerGuest(input: unknown) {
  const data = registrationSchema.parse(input);
  await ensureDb();
  const email = data.email.toLowerCase();
  const existing = await one("SELECT * FROM registrations WHERE email = ?", [email]);
  if (existing) return { registration: mapRegistration(existing), existing: true as const };
  const token = randomBytes(24).toString("base64url");
  const rowId = id();
  await db().execute({
    sql: `INSERT INTO registrations (id, name, email, organisation, audience, token, status, created_at, checked_in_at, checked_in_by)
          VALUES (?, ?, ?, ?, ?, ?, 'registered', ?, '', '')`,
    args: [rowId, data.name, email, data.organisation, data.audience, token, now()],
  });
  const created = await one("SELECT * FROM registrations WHERE id = ?", [rowId]);
  return { registration: mapRegistration(created!), existing: false as const };
}

export async function getRegistrationByToken(token: string) {
  await ensureDb();
  const row = await one("SELECT * FROM registrations WHERE token = ?", [token]);
  return row ? mapRegistration(row) : null;
}

export async function listRegistrations(query = "") {
  await ensureDb();
  const q = `%${query.trim().toLowerCase().replace(/[%_]/g, "")}%`;
  const result = await db().execute({
    sql: query.trim()
      ? "SELECT * FROM registrations WHERE lower(name) LIKE ? OR lower(email) LIKE ? OR lower(organisation) LIKE ? ORDER BY created_at DESC"
      : "SELECT * FROM registrations ORDER BY created_at DESC",
    args: query.trim() ? [q, q, q] : [],
  });
  return result.rows.map((row) => mapRegistration(row as unknown as Row));
}

export type OutboundMail = {
  to: string;
  subject: string;
  text: string;
  html: string;
  kind: string;
};

export async function storeOutbound(message: OutboundMail, transport: string) {
  await ensureDb();
  const rowId = id();
  await db().execute({
    sql: `INSERT INTO outbox (id, to_email, subject, text_body, html_body, kind, transport, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [rowId, message.to, message.subject, message.text, message.html, message.kind, transport, now()],
  });
  return rowId;
}

export async function listOutbound() {
  await ensureDb();
  const result = await db().execute("SELECT * FROM outbox ORDER BY created_at DESC LIMIT 50");
  return result.rows.map((row) => {
    const record = row as unknown as Row;
    return {
      id: str(record, "id"),
      to: str(record, "to_email"),
      subject: str(record, "subject"),
      text: str(record, "text_body"),
      html: str(record, "html_body"),
      kind: str(record, "kind"),
      transport: str(record, "transport"),
      createdAt: str(record, "created_at"),
    };
  });
}

export async function checkInGuest(token: string, user: SessionUser) {
  await ensureDb();
  const current = await one("SELECT * FROM registrations WHERE token = ?", [token]);
  if (!current) return null;
  if (str(current, "status") === "checked-in") return { registration: mapRegistration(current), already: true as const };
  await db().execute({
    sql: "UPDATE registrations SET status = 'checked-in', checked_in_at = ?, checked_in_by = ? WHERE token = ?",
    args: [now(), user.id, token],
  });
  const next = await one("SELECT * FROM registrations WHERE token = ?", [token]);
  return { registration: mapRegistration(next!), already: false as const };
}

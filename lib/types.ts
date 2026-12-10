export const GROUPS = ["This week", "Next week", "Later"] as const;
export const STATUSES = ["Not started", "In progress", "Done", "Blocked"] as const;
export const DECISION_STATUSES = ["Open", "Decided", "Escalated"] as const;
export const RISK_STATUSES = ["Open", "Watching", "Closed"] as const;
export const EVIDENCE = ["Verified", "Briefing", "To confirm"] as const;
export const PILLARS = ["Simpler", "Smarter", "Sustain", "Enabling"] as const;
export const LEVELS = ["", "Idea", "Pilot", "Live, scaling", "Live at scale", "Optimised"] as const;
export const PARTNER_CATEGORIES = [
  "NRS internal",
  "Government and MDAs",
  "Peer revenue authorities",
  "Regional and multilateral bodies",
  "DFIs and development partners",
  "Technology partners",
  "Banks and fintechs",
  "Academia and innovation",
  "Media",
  "Industry and professional bodies",
] as const;
export const PARTNER_STATUSES = ["Identified", "Approached", "In discussion", "Confirmed", "Declined"] as const;
export const PARTNER_TIERS = ["–", "Tier 1", "Tier 2", "Tier 3"] as const;
export const SUMMIT_ROLES = [
  "To decide",
  "Keynote or speaker",
  "Panellist",
  "Exhibitor or demo",
  "Peer exchange",
  "Delegate",
  "Pilot or MoU partner",
  "Technical support",
  "Sponsor (if approved)",
  "Organiser role",
  "Media partner",
] as const;
export const ROLES = ["admin", "editor", "viewer"] as const;
export const VIEWS = ["tracker", "partners", "plan", "value", "departments", "solutions", "engagement"] as const;

export type WeekGroup = (typeof GROUPS)[number];
export type ActionStatus = (typeof STATUSES)[number];
export type DecisionStatus = (typeof DECISION_STATUSES)[number];
export type RiskStatus = (typeof RISK_STATUSES)[number];
export type Evidence = (typeof EVIDENCE)[number];
export type Pillar = (typeof PILLARS)[number];
export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];
export type PartnerStatus = (typeof PARTNER_STATUSES)[number];
export type PartnerTier = (typeof PARTNER_TIERS)[number];
export type SummitRole = (typeof SUMMIT_ROLES)[number];
export type Role = (typeof ROLES)[number];
export type ViewId = (typeof VIEWS)[number];

export type Action = {
  id: string;
  title: string;
  detail: string;
  owner: string;
  due: string;
  group: WeekGroup;
  status: ActionStatus;
  doneWhen: string;
  notes: string;
  seq: number;
};

export type Decision = {
  id: string;
  title: string;
  proposed: string;
  decision: string;
  status: DecisionStatus;
  seq: number;
};

export type Risk = {
  id: string;
  risk: string;
  mitigation: string;
  owner: string;
  status: RiskStatus;
  seq: number;
};

export type Solution = {
  id: string;
  name: string;
  pillar: Pillar;
  level: number;
  evidence: Evidence;
  owner: string;
  summary: string;
  value: string;
  showcase: string;
  next: string;
  seq: number;
};

export type Partner = {
  id: string;
  org: string;
  category: PartnerCategory;
  contact: string;
  role: string;
  email: string;
  phone: string;
  tier: PartnerTier;
  owner: string;
  status: PartnerStatus;
  ask: SummitRole;
  why: string;
  notes: string;
  recommended: boolean;
  seq: number;
};

export type LogEntry = {
  id: string;
  at: string;
  by: string;
  text: string;
};

export type UserPublic = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
};

export type PortalState = {
  actions: Action[];
  decisions: Decision[];
  risks: Risk[];
  solutions: Solution[];
  partners: Partner[];
  log: LogEntry[];
  users: UserPublic[];
  contactsHidden: boolean;
  ephemeral: boolean;
  serverTime: string;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

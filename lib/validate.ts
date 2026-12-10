import { z } from "zod";
import { AUDIENCE_OPTIONS } from "./constants";
import { DECISION_STATUSES, EVIDENCE, GROUPS, PARTNER_CATEGORIES, PARTNER_STATUSES, PARTNER_TIERS, PILLARS, RISK_STATUSES, ROLES, STATUSES, SUMMIT_ROLES } from "./types";

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => text(max).optional();
const week = z.enum(GROUPS);
const actionStatus = z.enum(STATUSES);
const decisionStatus = z.enum(DECISION_STATUSES);
const riskStatus = z.enum(RISK_STATUSES);
const evidence = z.enum(EVIDENCE);
const pillar = z.enum(PILLARS);
const category = z.enum(PARTNER_CATEGORIES);
const partnerStatus = z.enum(PARTNER_STATUSES);
const tier = z.enum(PARTNER_TIERS);
const ask = z.enum(SUMMIT_ROLES);
const role = z.enum(ROLES);
const due = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal(""));
const email = z.string().trim().max(160).refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email or leave it blank.");

export const actionSchema = z.object({
  title: text(240).min(1, "Give the action a name."),
  detail: text(2000).optional().default(""),
  owner: text(160).optional().default(""),
  due: due.optional().default(""),
  group: week,
  status: actionStatus,
  doneWhen: text(2000).optional().default(""),
  notes: text(4000).optional().default(""),
});

export const actionPatch = z.object({
  title: text(240).min(1, "Give the action a name.").optional(),
  detail: optionalText(2000),
  owner: optionalText(160),
  due: due.optional(),
  group: week.optional(),
  status: actionStatus.optional(),
  doneWhen: optionalText(2000),
  notes: optionalText(4000),
}).refine((value) => Object.values(value).some((item) => item !== undefined), "Nothing to save.");

export const decisionSchema = z.object({
  title: text(240).min(1, "Give the decision a name."),
  proposed: text(2000).optional().default(""),
  decision: text(4000).optional().default(""),
  status: decisionStatus.optional().default("Open"),
});

export const decisionPatch = z.object({
  title: text(240).min(1).optional(),
  proposed: optionalText(2000),
  decision: optionalText(4000),
  status: decisionStatus.optional(),
});

export const riskSchema = z.object({
  risk: text(400).min(1, "Name the risk."),
  mitigation: text(2000).optional().default(""),
  owner: text(160).optional().default(""),
  status: riskStatus.optional().default("Open"),
});

export const riskPatch = z.object({
  risk: text(400).min(1).optional(),
  mitigation: optionalText(2000),
  owner: optionalText(160),
  status: riskStatus.optional(),
});

export const solutionSchema = z.object({
  name: text(240).min(1, "Name the solution."),
  pillar,
  level: z.coerce.number().int().min(1).max(5),
  evidence,
  owner: text(160).optional().default(""),
  summary: text(2000).optional().default(""),
  value: text(2000).optional().default(""),
  showcase: text(2000).optional().default(""),
  next: text(2000).optional().default(""),
});

export const solutionPatch = z.object({
  name: text(240).min(1).optional(),
  pillar: pillar.optional(),
  level: z.coerce.number().int().min(1).max(5).optional(),
  evidence: evidence.optional(),
  owner: optionalText(160),
  summary: optionalText(2000),
  value: optionalText(2000),
  showcase: optionalText(2000),
  next: optionalText(2000),
});

export const partnerSchema = z.object({
  org: text(240).min(1, "Name the organisation or department."),
  category,
  contact: text(160).optional().default(""),
  role: text(160).optional().default(""),
  email: email.optional().default(""),
  phone: text(80).optional().default(""),
  tier: tier.optional().default("–"),
  owner: text(160).optional().default(""),
  status: partnerStatus.optional().default("Identified"),
  ask: ask.optional().default("To decide"),
  why: text(2000).optional().default(""),
  notes: text(4000).optional().default(""),
  recommended: z.boolean().optional().default(false),
});

export const partnerPatch = z.object({
  org: text(240).min(1).optional(),
  category: category.optional(),
  contact: optionalText(160),
  role: optionalText(160),
  email: email.optional(),
  phone: optionalText(80),
  tier: tier.optional(),
  owner: optionalText(160),
  status: partnerStatus.optional(),
  ask: ask.optional(),
  why: optionalText(2000),
  notes: optionalText(4000),
  recommended: z.boolean().optional(),
});

export const registrationSchema = z.object({
  name: text(160).min(1, "Enter your name."),
  email: z.string().trim().email("Enter a valid email.").max(160),
  organisation: text(200).optional().default(""),
  audience: z.enum(AUDIENCE_OPTIONS),
});

export const userSchema = z.object({
  name: text(120).min(1, "Name the person."),
  email: z.string().trim().email("Enter the email they will sign in with.").max(160),
  role,
  password: z.string().min(8, "Use at least 8 characters.").max(200),
});

export const userPatchSchema = z.object({
  role: role.optional(),
  active: z.boolean().optional(),
  password: z.string().min(8).max(200).optional(),
});

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message || "Check the form and try again.";
}

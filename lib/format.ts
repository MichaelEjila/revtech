import { LEVELS } from "./types";

const DN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function startOfToday(from = new Date()) {
  const t = new Date(from);
  t.setHours(0, 0, 0, 0);
  return t;
}

export function parseDate(value: string) {
  const [y, m, d] = String(value || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function daysUntil(date: Date, today = startOfToday()) {
  return Math.round((date.getTime() - today.getTime()) / 864e5);
}

export function formatDate(value: string, today = startOfToday()) {
  const date = parseDate(value);
  if (!date) return "No date";
  const year = date.getFullYear() !== today.getFullYear() ? ` ${date.getFullYear()}` : "";
  return `${DN[date.getDay()]} ${date.getDate()} ${MN[date.getMonth()]}${year}`;
}

export function levelName(level: number) {
  return LEVELS[level] || "Unset";
}

export function csvCell(value: unknown) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

export function toCsv(headers: string[], rows: unknown[][]) {
  return [headers.join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\n");
}

export const GATES = [
  ["Gate 1", "2026-11-30", "Ready to decide"],
  ["Gate 2", "2027-01-29", "Partner contracted"],
  ["Gate 3", "2027-03-31", "Built and registered (end March)"],
  ["Gate 4", "2027-04-09", "Go / no-go"],
  ["Summit", "2027-04-22", "Two days in Abuja"],
  ["Review", "2027-07-22", "Day 90 report"],
] as const;

export const PHASES = [
  ["A", "Set up", "Nov 2026", "Governance, decisions, evaluation", "2026-11-01", "2026-11-30"],
  ["B", "Select & lock", "Dec – Jan", "Partner, budget, date, brand", "2026-12-01", "2027-01-31"],
  ["C", "Build & engage", "Feb – Mar", "Content, demos, speakers", "2027-02-01", "2027-03-31"],
  ["D", "Go public", "Feb – Apr", "Invitations, publicity, rehearsals", "2027-02-01", "2027-04-21"],
  ["S", "The Summit", "22–23 Apr", "Two days in Abuja", "2027-04-22", "2027-04-23"],
  ["E", "Legacy", "To Jul 2027", "Insights, actions, 2028", "2027-04-24", "2027-07-31"],
] as const;

export function countdown(today = startOfToday()) {
  const summit = parseDate("2027-04-22")!;
  const left = daysUntil(summit, today);
  const days = left > 0 ? String(left) : left > -2 ? "Live" : "Done";
  const current = PHASES.filter((phase) => {
    const start = parseDate(phase[4])!;
    const end = parseDate(phase[5])!;
    return today >= start && today <= end;
  });
  const phaseCode = current.map((phase) => phase[0]).join("/") || "A";
  const phaseName = current.map((phase) => phase[1]).join(" + ") || "Set up";
  const gate = GATES.find((item) => parseDate(item[1])! >= today);
  let gateValue = "–";
  let gateName = "All gates passed";
  if (gate) {
    const gateDays = daysUntil(parseDate(gate[1])!, today);
    gateValue = gateDays === 0 ? "Today" : `${gateDays}d`;
    gateName = `${gate[0]} · ${formatDate(gate[1], today)}`;
  }
  return { days, phaseCode, phaseName, gateValue, gateName };
}

export function isOverdue(due: string, status: string, today = startOfToday()) {
  if (status === "Done" || !due) return false;
  const date = parseDate(due);
  return !!date && date < today;
}

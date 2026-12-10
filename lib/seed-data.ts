import { ALL_DEPARTMENTS, DEPARTMENT_ASKS } from "./constants";
import type { Action, Decision, Partner, Risk, Solution } from "./types";

type SeedAction = Omit<Action, "id">;
type SeedDecision = Omit<Decision, "id">;
type SeedRisk = Omit<Risk, "id">;
type SeedSolution = Omit<Solution, "id">;
type SeedPartner = Omit<Partner, "id">;

export const seedActions: SeedAction[] = [
  ["Strategy and delivery plan drafted", "The Summit story, roadmap and gates are written down in one place.", "ITSPMO", "2026-11-28", "This week", "Done", "The plan tab matches the approved narrative.", "Drafted before Gate 1."],
  ["Record the six Gate 1 decisions", "Write the decision taken, not only the proposal, for dates, venue, partner, sponsorship, experiences and governance.", "ITSPMO", "2026-12-12", "This week", "Not started", "Each Gate 1 row is Decided, Escalated, or still Open with a reason.", ""],
  ["Confirm who has edit and view access", "Named people only. No shared or public link while the register holds contact details.", "ITSPMO", "2026-12-12", "This week", "Not started", "Every Organising Committee editor and every viewer is named on the access list.", ""],
  ["Run the weekly committee from the portal", "The Monday review uses this tracker, not a separate status pack.", "ITSPMO", "2026-12-12", "This week", "In progress", "The committee meeting opens on the live tracker and overdue items have an owner.", ""],
  ["Confirm sponsorship and open-call rules", "Technology firms join through a published call. No vendor gets a private route in.", "ED Technology & Innovation", "2026-12-17", "This week", "Not started", "Gate 1 sponsorship row records the rule the committee will apply.", ""],
  ["Publish the criteria for the technology-partner call", "The call has to be open and written down before any firm is approached.", "Corporate Communications & Stakeholder Engagement", "2026-12-17", "This week", "Not started", "Criteria are approved by ED Technology and ready to publish.", ""],
  ["Schedule one-to-ones with Group Directors", "Twenty minutes each. Lead with what their team gets to show.", "ED Technology & Innovation", "2026-12-18", "Next week", "Not started", "Every Group Director has a date, or a recorded reason it slipped.", ""],
  ["Draft the mandate note", "The Executive Chairman’s office names RevTech an all-of-NRS priority.", "Office of the Chief of Staff", "2026-12-19", "Next week", "Not started", "A draft note is with the Chief of Staff for issue.", ""],
  ["DPO sign-off on contact details", "Business contacts only, used for Summit planning, removed after the day-90 review.", "Legal", "2026-12-23", "Next week", "Not started", "The DPO has signed off the register, or set conditions we are meeting.", ""],
  ["Directors confirm the maturity matrix", "Only Rev360 and e-invoicing are verified. Every other level is a placeholder until a director confirms it.", "ITSPMO", "2026-12-23", "Next week", "Not started", "Each solution has an evidence flag of Verified or a named director still to confirm.", ""],
  ["Shortlist external Abuja venues", "The Summit is not held in an NRS office. Keep 29–30 April as the fallback date.", "ITSPMO", "2026-12-23", "Next week", "Not started", "At least two venues are costed against the draft programme.", ""],
  ["Name a nominee and alternate per showcasing department", "One person, one alternate, able to update their own rows.", "Organising Committee", "2026-12-23", "Next week", "Not started", "Every department in the ask list has both names, or a director’s reason.", ""],
  ["Complete content inventory cards", "What is live, what is piloting, and what must not go on stage.", "Department nominees", "2027-01-16", "Later", "Not started", "Each showcasing department has returned its card.", ""],
  ["Contract the event partner", "Selection is underway. The contract is the Gate 2 test.", "Procurement", "2027-01-29", "Later", "In progress", "A signed contract is in place, or Gate 2 records why it is not.", "Selection is underway. Contracting closes at Gate 2."],
  ["Lock the date, budget and brand", "22–23 April 2027, with 29–30 April held only as fallback.", "ED Technology & Innovation", "2027-01-29", "Later", "Not started", "ED Technology has approved date, budget envelope and the RevTech lockup.", ""],
  ["Agree the staged budget release", "Finance releases against gates, not as one lump.", "Finance", "2027-01-29", "Later", "Not started", "Finance has written the release points through Gate 4.", ""],
  ["Run the co-creation workshop", "Each department picks its zone, demo or session.", "ITSPMO", "2027-02-13", "Later", "Not started", "Every showcasing department leaves with a named session or a decision not to show.", ""],
  ["Pair a technical lead with each department", "Technology builds the demo. The department brings the story and the people.", "Enterprise Applications (EAD)", "2027-02-20", "Later", "Not started", "Each live demo has a technology lead and a department lead.", ""],
  ["Approve test-data demos with the DPO", "No live taxpayer data on stage. A recorded fallback for every demo.", "Information Security & Risk Management", "2027-02-27", "Later", "Not started", "The DPO has approved the demo data and the fallback pack.", ""],
  ["Decide the e-invoicing announcement", "Whether the next rollout phase is announced at the Summit.", "Tax Automation", "2027-02-27", "Later", "Not started", "ED Technology has a yes or no, and the words to use.", ""],
  ["Name priority MDAs and banks for a live connection", "Only name organisations we can actually connect, or honestly show as a plan.", "Government Business Group", "2027-03-06", "Later", "Not started", "A short list is agreed with Technology and the organisations themselves.", ""],
  ["Invite market associations into the Challenge", "The informal sector cannot only be a topic. Traders need a seat.", "Emerging Taxpayers Group", "2027-03-06", "Later", "Not started", "Associations are invited, or the gap is closed another way and recorded.", ""],
  ["Commit to CRM before 22 April, or show the plan", "Do not put a tool on stage that will not be real.", "Customer Service", "2027-03-13", "Later", "Not started", "CRM is scheduled live before the Summit, or the session shows the plan instead.", ""],
  ["Release headline Rev360 numbers", "Three to five figures the Summit can stand behind.", "Tax Automation", "2027-03-20", "Later", "Not started", "ED Technology has cleared the numbers for public use.", ""],
  ["Run the staff digital-confidence baseline", "The post-Summit score needs a pre-Summit number.", "Human Resources", "2027-03-20", "Later", "Not started", "The baseline survey is closed and the score is recorded.", ""],
  ["Internal launch: town hall and intranet", "Staff hear it from NRS before the public does.", "Corporate Communications & Stakeholder Engagement", "2027-03-27", "Later", "Not started", "Town hall held and the intranet story is published.", ""],
  ["Finish rehearsals (Gate 3)", "Built and registered by the end of March. Recognition for departments that are ready.", "ITSPMO", "2027-03-31", "Later", "Not started", "Every on-stage demo has been rehearsed with its fallback.", ""],
  ["Invitations out and go / no-go (Gate 4)", "ED Technology confirms the Summit goes ahead.", "ED Technology & Innovation", "2027-04-09", "Later", "Not started", "Gate 4 is recorded as go or no-go, with the conditions.", ""],
  ["Design the day-30 and day-90 reviews", "The backlog needs owners before the Summit, not after.", "ITSPMO", "2027-04-16", "Later", "Not started", "The review dates, owners and report shape are agreed.", ""],
].map((row, index) => ({
  title: row[0],
  detail: row[1],
  owner: row[2],
  due: row[3],
  group: row[4] as SeedAction["group"],
  status: row[5] as SeedAction["status"],
  doneWhen: row[6],
  notes: row[7],
  seq: index + 1,
}));

export const seedDecisions: SeedDecision[] = [
  ["Summit dates", "22–23 April 2027, with 29–30 April held as the fallback.", "", "Open"],
  ["Venue", "An external venue in Abuja, not an NRS office.", "", "Open"],
  ["Event partner", "Select one delivery partner. The contract is signed by Gate 2 (29 January 2027).", "", "Open"],
  ["Sponsorship and vendor access", "Sponsorship stays undecided until this gate. Technology firms are invited through an open call, with no preferential access.", "", "Open"],
  ["Experience scope", "Eight signature experiences, hands-on, using test data only.", "", "Open"],
  ["Governance", "Owned by ED Technology, managed by ITSPMO, with a weekly Organising Committee. Reserved decisions go to the Executive Chairman.", "", "Open"],
].map((row, index) => ({
  title: row[0],
  proposed: row[1],
  decision: row[2],
  status: row[3] as SeedDecision["status"],
  seq: index + 1,
}));

export const seedRisks: SeedRisk[] = [
  ["Contact details exposed on a shared link", "Keep access to named people. Review the invite list every week.", "ITSPMO", "Open"],
  ["Committee members cannot sign in", "Invite the email they will actually use, and test with one person first.", "ITSPMO", "Open"],
  ["Low adoption by busy directors", "The mandate note names this portal as the record. The weekly committee runs from it.", "ED Technology & Innovation", "Open"],
  ["Wrong or duplicate status", "Activity log, named owners, and a weekly review of anything overdue more than 7 days.", "ITSPMO", "Open"],
  ["Perceived vendor conflict", "Technology firms join through an open, published call. No private demonstrations arranged as access.", "Corporate Communications & Stakeholder Engagement", "Open"],
  ["A live demo fails in public", "Test data, a sandbox, and a recorded fallback for every demo.", "Information Security & Risk Management", "Open"],
  ["The Summit reads as publicity in a transition year", "Lead with the 90-day commitments and “You Said, We Did”.", "Corporate Communications & Stakeholder Engagement", "Watching"],
  ["The informal sector is discussed but not in the room", "Invite market associations and trader groups, not only innovators.", "Emerging Taxpayers Group", "Open"],
].map((row, index) => ({
  risk: row[0],
  mitigation: row[1],
  owner: row[2],
  status: row[3] as SeedRisk["status"],
  seq: index + 1,
}));

export const seedSolutions: SeedSolution[] = [
  ["Rev360 tax administration platform", "Simpler", 3, "Verified", "Tax Automation", "One view of every taxpayer, and the system the Summit will run live.", "Easier filing, payment and a single picture of the taxpayer.", "Rev360 Live: real scenarios, end to end.", "Release 3–5 headline Rev360 numbers cleared for the Summit."],
  ["E-invoicing (Merchant-Buyer Solution)", "Simpler", 3, "Verified", "Tax Automation", "Real-time visibility of B2B trade.", "Closes a leakage gap taxpayers and the state can both see.", "A live invoice journey, on test data.", "Decide whether to announce the next rollout phase."],
  ["Tax intelligence and AI risk scoring", "Smarter", 2, "To confirm", "Tax Intelligence & Analytics", "Puts audit effort where the revenue is.", "Officers spend time on the cases that matter.", "Sanitised dashboards in the Smarter zone.", "DPO approval for test-data demos."],
  ["AI taxpayer assistant and CRM", "Simpler", 2, "To confirm", "Customer Service", "Plain-language help for taxpayers and a case record for officers.", "Faster service without matching headcount.", "Ask NRS AI and the Live Resolution Centre.", "Commit to CRM before 22 April, or show the plan instead."],
  ["MDA, bank and fintech integration", "Sustain", 2, "To confirm", "Government Business Group", "Connects the money flows NRS needs to see.", "Less chasing, more automatic remittance visibility.", "One live connection, or an honest integration plan.", "Name the priority MDAs and banks."],
  ["Cybersecurity and resilience", "Enabling", 2, "To confirm", "Information Security & Risk Management", "Protects every other gain on stage.", "Guests see that taxpayer data is looked after.", "Cyber Response Experience, with test data only.", "Name one owner for demo readiness and DPO sign-off."],
  ["Self-service filing and payment", "Simpler", 2, "To confirm", "Tax Operations", "The journey most taxpayers actually touch.", "Shorter time to file and pay, fewer counters.", "Taxpayer Journey Lab.", "Confirm what is live by April and what is still a plan."],
  ["Automated assessments", "Simpler", 2, "To confirm", "Tax Operations", "Assessments prepared by the system, checked by an officer.", "Faster and more consistent processing.", "A before-and-after on processing time.", "Publish the before-and-after only if the numbers are cleared."],
  ["Officer virtual workspace", "Smarter", 2, "To confirm", "IT Service Management", "The working day of an officer, with AI and automation beside them.", "Time back on the work that needs judgement.", "NRS Officer of the Future.", "Confirm which tools are real enough to rehearse."],
  ["Digital payments, budgeting and reporting", "Sustain", 1, "To confirm", "Finance", "How the Summit and the Service move money in the open.", "A budget the committee can follow gate by gate.", "A short Finance story, only if a tool is live.", "Agree staged releases through Gate 4."],
  ["E-HR and digital learning", "Enabling", 1, "To confirm", "Human Resources", "The route from a Summit clinic to a trained champion.", "A measurable lift in digital confidence.", "Staff clinics, not a public demo unless HR wants one.", "Run the pre-Summit confidence baseline."],
  ["Data protection for every demo", "Enabling", 2, "To confirm", "Legal", "The rule underneath the stage: test data, no live taxpayer records.", "Guests can trust what they are shown.", "A public line in every demo introduction.", "DPO conditions recorded and met before Gate 3."],
].map((row, index): SeedSolution => ({
  name: String(row[0]),
  pillar: row[1] as SeedSolution["pillar"],
  level: Number(row[2]),
  evidence: row[3] as SeedSolution["evidence"],
  owner: String(row[4]),
  summary: String(row[5]),
  value: String(row[6]),
  showcase: String(row[7]),
  next: String(row[8]),
  seq: index + 1,
}));

const askByOrg = new Map(DEPARTMENT_ASKS.map((row) => [row[0], row]));

const tier1 = new Set([
  "Executive Chairman’s Office",
  "ED Technology & Innovation",
  "ITSPMO",
  "Large Taxpayers Group",
  "Tax Operations",
  "Tax Automation",
]);

function internalPartners(): SeedPartner[] {
  return ALL_DEPARTMENTS.map((org, index) => {
    const ask = askByOrg.get(org);
    const organiser = ["ITSPMO", "Protocol", "Corporate Communications & Stakeholder Engagement", "ED Technology & Innovation"].includes(org);
    return {
      org,
      category: "NRS internal",
      contact: "",
      role: "",
      email: "",
      phone: "",
      tier: tier1.has(org) ? "Tier 1" : ask ? "Tier 2" : "Tier 3",
      owner: "ITSPMO",
      status: "Identified",
      ask: organiser ? "Organiser role" : ask ? "Exhibitor or demo" : "To decide",
      why: ask ? ask[1] : "Confirm the nominee and what, if anything, this office shows.",
      notes: ask ? ask[3] : "Name a nominee and alternate.",
      recommended: false,
      seq: index + 1,
    };
  });
}

const external: SeedPartner[] = [
  ["Nigeria Customs Service", "Government and MDAs", "Tier 1", "Peer on the World Bank ARMOR technical-assistance programme.", "Confirm the current contact, then agree an MDA exhibition role.", "Exhibitor or demo"],
  ["Federal Ministry of Finance", "Government and MDAs", "Tier 1", "Policy audience for the revenue-technology story.", "Ask the Chief of Staff who should carry the invitation.", "Delegate"],
  ["Central Bank of Nigeria", "Government and MDAs", "Tier 1", "Payments and data flows sit beside the bank and fintech integration story.", "Confirm whether a live connection is realistic before promising one.", "To decide"],
  ["Direction générale des Finances publiques (France)", "Peer revenue authorities", "Tier 1", "Existing memorandum on digital transformation and information exchange.", "Invite for the peer exchange. Confirm the current liaison.", "Peer exchange"],
  ["Kenya Revenue Authority", "Peer revenue authorities", "Tier 1", "A peer that has already taken digital filing and compliance into daily operations.", "Invite for the peer exchange.", "Peer exchange"],
  ["Rwanda Revenue Authority", "Peer revenue authorities", "Tier 1", "Host of the ICTD digital tax administration conference and a peer on digital services.", "Invite for the peer exchange.", "Peer exchange"],
  ["South African Revenue Service", "Peer revenue authorities", "Tier 1", "Published modernisation programme through 2029/30.", "Invite for the peer exchange.", "Peer exchange"],
  ["African Tax Administration Forum (ATAF)", "Regional and multilateral bodies", "Tier 1", "Regional body for tax administrations, with an AfDB partnership on African tax systems.", "Invite as a regional voice, not a sponsor.", "Peer exchange"],
  ["West African Tax Administration Forum (WATAF)", "Regional and multilateral bodies", "Tier 2", "AfDB-backed work on West African tax administration.", "Confirm the right forum representative.", "Delegate"],
  ["OECD Forum on Tax Administration", "Regional and multilateral bodies", "Tier 2", "Publisher of the Digital Transformation Maturity Model the matrix can be read against.", "Use the model as a reference. An invitation is optional.", "To decide"],
  ["World Bank", "DFIs and development partners", "Tier 1", "ARMOR technical assistance and the Nigeria country partnership framework.", "One named NRS owner before any approach.", "Pilot or MoU partner"],
  ["African Development Bank", "DFIs and development partners", "Tier 1", "Grant support to WATAF and a partnership with ATAF.", "One named NRS owner before any approach.", "Pilot or MoU partner"],
  ["UNDP", "DFIs and development partners", "Tier 2", "Memorandum with ATAF on tax systems across Africa.", "Decide if UNDP is in the first invitation wave.", "To decide"],
  ["GIZ", "DFIs and development partners", "Tier 2", "Germany–Nigeria development cooperation negotiations in 2026.", "Confirm whether digital revenue is in the current programme.", "To decide"],
  ["Interswitch", "Technology partners", "Tier 2", "Accredited e-invoicing access point provider. Approach only through the open call, not a private invitation.", "Hold until the open-call criteria are published.", "Exhibitor or demo"],
].map((row, index) => ({
  org: row[0],
  category: row[1] as SeedPartner["category"],
  contact: "",
  role: "",
  email: "",
  phone: "",
  tier: row[2] as SeedPartner["tier"],
  owner: "ITSPMO",
  status: "Identified" as const,
  ask: row[5] as SeedPartner["ask"],
  why: row[3],
  notes: row[4],
  recommended: true,
  seq: 100 + index,
}));

export const seedPartners: SeedPartner[] = [...internalPartners(), ...external];

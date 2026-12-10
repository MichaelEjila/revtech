export const DEPARTMENTS: [string, string[]][] = [
  ["Executive and leadership", ["Executive Chairman’s Office", "Office of the Chief of Staff", "ED Technology & Innovation", "ITSPMO"]],
  [
    "Technology directorates",
    [
      "Tax Automation",
      "Tax Intelligence & Analytics",
      "Network & Infrastructure",
      "IT Service Management",
      "Enterprise Applications (EAD)",
      "G2G Operations & Services",
      "Technology Policy & Governance",
      "Innovation & Research Secretariat",
      "Information Security & Risk Management",
    ],
  ],
  ["Strategy, communications and protocol", ["Transformation & Strategy", "Corporate Communications & Stakeholder Engagement", "Protocol"]],
  ["Taxpayer groups", ["Large Taxpayers Group", "Medium Taxpayers Group", "Emerging Taxpayers Group", "Government Business Group"]],
  [
    "Operations and support",
    ["Tax Operations", "Tax Policy", "Customer Service", "Support Services Group", "Human Resources", "Finance", "Legal", "Procurement", "Fleet"],
  ],
];

export const ALL_DEPARTMENTS = DEPARTMENTS.flatMap((group) => group[1]);
export const OTHER_DEPARTMENT = "Other (type the name)";

export const OVERVIEW: [string, string][] = [
  ["Why", "Revenue administration now runs on technology. RevTech shows Nigeria how NRS technology delivers on Simpler, Smarter and Sustain."],
  ["What", "An annual flagship summit led by NRS Technology: 2 days, an innovation expo, 8 live technology experiences."],
  ["When and where", "22–23 April 2027 (29–30 April as fallback), at an external Abuja venue."],
  ["Who", "Owned by ED Technology & Innovation, managed by ITSPMO, delivered with an event partner."],
  ["Success", "Insights turned into an owned technology improvement backlog, actioned within 90 days."],
  ["Progress", "Strategy and delivery plan drafted; event partner selection is underway. Technology leadership now needed."],
];

export const EXPERIENCES: [string, string, string][] = [
  ["Rev360 Live", "Real taxpayer scenarios, run end to end on Rev360", "Simpler"],
  ["Taxpayer Journey Lab", "Guests try a real journey and flag where it slows down", "Simpler"],
  ["Ask NRS AI", "Live AI help for taxpayers and staff, in plain language", "Simpler · Smarter"],
  ["NRS Officer of the Future", "How AI and automation change an officer’s working day", "Smarter"],
  ["Taxpayers Speak, NRS Listens", "A reverse panel: taxpayers talk, NRS leadership listens", "Simpler"],
  ["Live Resolution Centre", "Real tax issues fixed on the spot by NRS officers", "Simpler"],
  ["Cyber Response Experience", "An interactive scenario: how NRS protects its systems", "Sustain"],
  ["RevTech Challenge", "Innovators pitch ways to bring the informal sector into the tax net (theme to be confirmed)", "Sustain"],
];

export const GOVERNANCE: [string, string, string][] = [
  ["Executive Sponsors", "Executive Chairman (Convener) · Chief of Staff", "Mandate, direction and reserved decisions"],
  ["Programme Owner", "ED Technology", "Approves budget, dates, venue, scope and designs"],
  ["Programme Manager", "ITSPMO", "Runs the plan day to day: schedule, tracker, risks, reporting"],
  ["Organising Committee", "ITSPMO · Transformation & Strategy · Technology leads · Protocol · Corporate Comms · Event partner", "Plans the work and prepares decisions; meets weekly"],
  ["Extended Working Group", "A nominee and alternate per showcasing function, plus Customer Service and Cybersecurity", "Content, demos and expertise, as needed"],
];

export const KPIS: [string, string, string][] = [
  ["Experience", "All 8 audience groups represented", "8 of 8"],
  ["Experience", "Registration-to-attendance rate", "≥75%"],
  ["Experience", "Attendees in at least one interactive experience", "≥60%"],
  ["Experience", "Overall satisfaction", "≥4.0 / 5"],
  ["Insights", "Friction points captured and prioritised", "Top 10 validated"],
  ["Insights", "Resolution Centre cases fixed on the day", "≥70%"],
  ["Insights", "Remaining cases closed", "≥90% in 30 days"],
  ["Insights", "Backlog items with a named owner", "100% in 30 days"],
  ["Insights", "Backlog items actioned or in progress", "≥50% in 90 days"],
  ["Partnerships", "Structured follow-up meetings", "≥10 in 30 days"],
  ["Partnerships", "Pilots, MoUs or letters of intent", "≥3 in 6 months"],
  ["Adoption", "Staff digital-confidence score, pre vs post", "Measurable uplift"],
  ["Positioning", "Positive or neutral media coverage", "≥80%"],
];

export const AUDIENCES: [string, string, string][] = [
  ["SMEs and individual taxpayers", "Fix a real issue at the Live Resolution Centre; learn e-invoicing and Rev360 with an officer beside them; be heard at Taxpayers Speak", "A resolved case (70% on the day, 90% in 30 days) and a “You Said, We Did” update"],
  ["Large taxpayers and tax professionals", "See where compliance is heading: e-invoicing, AI risk scoring, data sharing; Build-level technical sessions", "Clarity to plan their own systems and advise clients"],
  ["Banks, fintechs and payment providers", "Live integration demos; API and data-sharing conversations; ecosystem panels", "A booked follow-up and a route to an integration pilot"],
  ["MDAs and revenue-generating agencies", "Show their integration with NRS; join the MDA exhibition", "Visibility and faster integration with the revenue backbone"],
  ["Innovators, hubs and universities", "Compete in the RevTech Challenge", "A pilot opportunity (under normal procurement) and a trophy"],
  ["Development partners and peer authorities", "Exchange lessons at the Peer Authority Exchange", "Regional collaboration and evidence for programme support"],
  ["The general public", "Livestream, quiz show and comedy sets; see the system working", "Better understanding of tax and its link to national development"],
];

export const INTERNAL_VALUE: [string, string[]][] = [
  [
    "Leadership and the institution",
    [
      "Positions NRS as the reference model for digital revenue administration in Africa.",
      "Shows policymakers, in a transition year, that technology sits in the path of every naira collected.",
      "Turns taxpayer friction into an owned backlog, reviewed at 30 and 90 days.",
      "Builds a partnership pipeline: at least 3 pilots, MoUs or letters of intent within 6 months.",
    ],
  ],
  [
    "Staff",
    [
      "Hands-on time with AI, automation, the virtual workspace and tax intelligence dashboards.",
      "Practical clinics that save time immediately.",
      "First access to pilots and a route to becoming the office trainer or champion.",
      "Their function’s transformation shown on a national stage.",
    ],
  ],
  [
    "The Technology directorate",
    [
      "Moves from being seen as a support function to being seen as a revenue enabler.",
      "Delivery discipline: clear gates and readiness checkpoints that move tools from pilot to live.",
      "Direct contact with the banks, fintechs and MDAs it needs to integrate with.",
    ],
  ],
];

export const GAPS: [string, string][] = [
  ["No clear taxpayer promise yet", "Lead public messaging with “Bring your tax problem, leave with it solved.”"],
  ["Thin reasons for the wider public to attend", "Add regional watch points, or virtual access to Ask NRS AI and the Resolution Centre."],
  ["The informal sector is the Challenge topic but not in the room", "Invite market associations and trader groups as guests."],
  ["Risk of looking like PR in an election and handover year", "Lead with the 90-day commitments and “You Said, We Did”."],
  ["Trust in live demos", "State publicly that demos use test data and taxpayer data is protected."],
];

export const DEPARTMENT_ASKS: [string, string, string, string][] = [
  ["Tax Operations", "Proof operations are faster and more accurate", "Rev360 end-to-end journeys; automated assessments; processing times before and after", "Live demo owner; staff at the Live Resolution Centre"],
  ["Large Taxpayers Group", "Earlier buy-in for e-invoicing and data sharing; fewer disputes", "Integration and e-invoicing for large firms; account-management tools", "Invite key accounts; speak on compliance panels"],
  ["Medium Taxpayers Group", "Tackle common SME friction points in public", "Self-service filing; Journey Lab sessions", "Bring real cases; staff the Journey Lab"],
  ["Emerging Taxpayers Group", "Fresh ideas for the informal sector, without in-house cost", "Simplified schemes; mobile and USSD channels", "Co-own the RevTech Challenge brief; mentor finalists"],
  ["Government Business Group", "Stronger MDA integration and remittance visibility", "MDA and treasury integration demos", "Invite MDAs; co-host the MDA exhibition"],
  ["Tax Policy", "Policy shown as practical and workable", "How policy changes reach systems quickly", "A session on what the reforms mean for taxpayers"],
  ["Customer Service", "Visible service progress; launchpad for the CRM tool", "CRM tool; AI-enabled support; complaint resolution", "Run Taxpayers Speak and the Resolution Centre with Technology"],
  ["Enterprise Applications (EAD)", "Recognition as the platform behind most showcases", "Core business applications; secure API integration", "Confirm live applications; pair a technical lead with each department; run the integration deep dive"],
  ["Tax Intelligence & Analytics", "Recognition as the brain of the service", "Tax intelligence dashboards; data and AI demos", "Lead the Smarter zone data demos"],
  ["Information Security & Risk Management", "Confidence that taxpayer data is protected", "Cyber Response Experience", "Own demo data protection with the DPO"],
  ["Human Resources", "Employer of digital talent; upskilling", "E-HR, learning platforms, digital skills", "Run the staff digital-confidence survey"],
  ["Finance", "Sound, transparent financial management", "Digital payments, budgeting and reporting tools", "Staged budget releases; showcase if live"],
  ["Fleet", "Efficiency gains beyond tax collection", "Fleet tracking; smart workplace and facilities", "Short showcase in the Smarter zone"],
  ["Support Services Group", "Efficiency gains beyond tax collection", "Smart workplace and facilities", "Short showcase in the Smarter zone"],
  ["Corporate Communications & Stakeholder Engagement", "A flagship story and months of content", "Livestream, films, “You Said, We Did” updates", "Own the narrative, media and public messaging"],
  ["Transformation & Strategy", "Evidence the strategy is delivering", "The unification journey and KPIs", "Align Summit KPIs with corporate strategy"],
  ["Legal", "Clean governance; lower reputational risk", "–", "Partnership principles; fast contract review"],
  ["Procurement", "Clean governance; lower reputational risk", "–", "Partnership principles; fast contract review"],
];

export const EXECUTIVE_SOLUTIONS: [string, string, string, string][] = [
  ["Rev360 tax administration platform", "Simpler", "The core of Tax Administration 3.0: one view of every taxpayer.", "Release 3–5 headline Rev360 numbers to show at the Summit."],
  ["E-invoicing (Merchant-Buyer Solution)", "Simpler · Sustain", "Real-time visibility of B2B trade, closing revenue leakage.", "Decide whether to announce the next rollout phase at the Summit."],
  ["Tax intelligence and AI risk scoring", "Smarter", "Puts audit and enforcement effort where the revenue is.", "Approve sanitised dashboards and test-data demos with the DPO."],
  ["AI taxpayer assistant and CRM", "Simpler", "Faster service for millions, without matching headcount.", "Commit to the CRM going live before 22 April 2027."],
  ["MDA, bank and fintech integration", "Sustain", "Connects the money flows NRS needs to see, automatically.", "Name the priority MDAs and banks to connect live on stage."],
  ["Cybersecurity and resilience", "Enabling", "Protects the trust every other gain depends on.", "Name one owner for demo readiness and data-protection sign-off."],
];

export const PRINCIPLES: [string, string][] = [
  ["Lead with their win, not our ask", "Open with what their team gets to show and who will see it, then ask for a nominee."],
  ["Co-create, don’t inform", "Invite each director to shape their zone or session."],
  ["Make the lift light", "Technology and the event partner build demos, sandboxes and fallbacks; departments bring the story, people and cases."],
  ["Use the mandate", "An ED-level message from the Executive Chairman’s office makes participation a priority."],
  ["Show the after", "The 90-day backlog means problems raised get fixed with Technology’s help."],
];

export const SEQUENCE = [
  "Executive Chairman’s office issues a mandate note naming RevTech an all-of-NRS priority.",
  "ED Technology holds 20-minute one-to-ones with each Group Director and Director.",
  "Each department names a nominee and alternate, and completes its content inventory card.",
  "ITSPMO runs a co-creation workshop: each department picks its zone, demo or session.",
  "Technology pairs a technical lead with each department to build its demo.",
  "Internal launch: staff town hall and intranet campaign, with a call for champions.",
  "Rehearsals by Gate 3 (end March), with recognition for departments that are ready.",
  "After the Summit: share each department’s results and credit them in the Insights Report.",
];

export const OBJECTIONS: [string, string][] = [
  ["“This is a Technology event.”", "Technology hosts it, but the stories are yours. Every zone is built around what departments deliver."],
  ["“We don’t have the time or staff.”", "One nominee, one alternate and a few hours for rehearsal. Technology and the event partner build the demos."],
  ["“Our systems aren’t ready.”", "Only live or piloting tools go on stage. Otherwise show the journey and the plan, or the problem to solve."],
  ["“We’ll be exposed if a demo fails.”", "Test data, a sandbox and a recorded fallback for every demo. Raised problems get owners and support, not blame."],
  ["“What’s the benefit after April?”", "Pilots, partnerships, training, budget justification and evidence for performance reviews."],
  ["“It’s an election year.”", "The Summit shows continuity and delivery, which protects the service through the transition."],
];

export const AUDIENCE_OPTIONS = [
  "SME or individual taxpayer",
  "Large taxpayer or tax professional",
  "Bank, fintech or payment provider",
  "MDA or revenue agency",
  "Innovator, hub or university",
  "Development partner or peer authority",
  "NRS staff",
  "General public",
] as const;

export const PILLARS_COPY: [string, string, string][] = [
  ["Simpler", "for Taxpayers", "Easier filing, payment and issue resolution through Rev360, e-invoicing, self-service and AI support."],
  ["Smarter", "for NRS", "Staff work faster and better with AI, automation, data and analytics."],
  ["Sustain", "for Nigeria", "Banks, MDAs, fintechs and peer authorities connected into one revenue ecosystem."],
];

export const SOURCES: [string, string][] = [
  ["World Bank ARMOR programme: technical assistance for FIRS and Customs (Nairametrics)", "https://nairametrics.com/2024/06/17/firs-ncs-to-get-10-million-for-technical-assistance-from-750-million-world-bank-loan"],
  ["World Bank CPF 2026–2032 and NAIJA DPF (bne IntelliNews)", "https://www.intellinews.com/world-bank-approves-nigeria-strategy-1-25bn-financing-package-centred-on-private-sector-led-job-creation-452097/"],
  ["AfDB grant to WATAF for tax administration (Nairametrics)", "https://nairametrics.com/2026/03/16/afdb-backs-nigeria-west-africa-tax-reforms-with-5-5m-grant/"],
  ["FIRS–DGFiP memorandum of understanding (TheCable)", "https://www.thecable.ng/firs-french-tax-authority-sign-mou-on-digital-transformation-information-exchange"],
  ["KRA digital transformation (Deloitte)", "https://www.deloitte.com/ke/en/services/tax/analysis/the-future-of-tax-compliance-how-technology-is-reshaping-revenue-collection-in-kenya-and-beyond.html"],
  ["RRA and ICTD digital tax administration conference (RRA)", "https://www.rra.gov.rw/fileadmin/user_upload/Press_Release_about_ICTD_conference_2024_at_Kigali.pdf"],
  ["SARS Modernisation White Paper 2025/26–2029/30 (SARS)", "https://tools.sars.gov.za/SARSMarketPlace/Resources/SARS%20Modernisation%20Programme%20-%20flat%20file.pdf"],
  ["ATAF and AfDB partnership (ATAF)", "https://ataftax.org/news/ataf-and-afdb-deepen-strategic-partnership-to-strengthen-africas-tax-systems/"],
  ["UNDP–ATAF memorandum (UNDP)", "https://www.undp.org/africa/press-releases/undp-and-ataf-sign-memorandum-understanding-enhance-tax-systems-across-africa"],
  ["FIRS e-invoicing accredited service providers (TheCable)", "https://www.thecable.ng/e-invoicing-tech-firms-back-firs-move-to-monitor-transactions"],
  ["Interswitch accredited as access point provider (Interswitch)", "https://interswitchgroup.com/news/interswitch-named-firs-access-point-provider-for-mandatory-e-invoicing"],
  ["Nigeria–Germany 2026 development cooperation negotiations (GIZ)", "https://www.giz.de/en/regions/africa/nigeria/news/nigeria-germany-2026-government-negotiations-set-course-stronger"],
  ["OECD Digital Transformation Maturity Model (OECD)", "https://oecd.org/content/dam/oecd/en/topics/policy-issues/tax-administration/digital-transformation-maturity-model.pdf"],
];

export const TABS: [string, string][] = [
  ["tracker", "Live tracker"],
  ["partners", "Stakeholders & partners"],
  ["plan", "Plan"],
  ["value", "Value proposition"],
  ["departments", "Departments"],
  ["solutions", "Solutions"],
  ["engagement", "Engagement"],
];

// ─────────────────────────────────────────────────────────────────────────────
//  ALL SITE CONTENT LIVES HERE.
//  Edit text below and the site updates.
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: "Alexander Villagomez",
  firstName: "Alexander",
  handle: "alexander",
  tagline: "I build AI systems that take the busywork off people's plates.",
  subtitle:
    "I'm a computer science junior at the University of Michigan. I make web apps, AI workflows, and Roblox games.",
  status: "Open to SWE internships, Summer 2027",
  /** Small label at the top center of every page. */
  roleLabel: "Summer 2027 SWE internship",
  location: "Ann Arbor, MI",
  graduation: "May 2028",
  resume: "/resume.pdf",
};

export const links = {
  email: "vailla@umich.edu",
  github: "https://github.com/vaillax",
  linkedin: "https://www.linkedin.com/in/alexander-villagomez",
};

export const nav = [
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Leadership", href: "/#leadership" },
  { label: "Contact", href: "/#contact" },
];

/** Highlights block after the hero. Each number must match a project below. */
export const highlights = [
  {
    value: "20%",
    text: "less admin and prep time for gift officers using my AI workflow, measured with before-and-after time-use surveys",
    href: "/projects/ross-ai-agent/",
  },
  {
    value: "350+",
    text: "automated tests behind the club website I launched",
    href: "/projects/roblox-at-um/",
  },
  {
    value: "300+",
    text: "student users of the resource site I built for oSTEM",
    href: "/#ostem-resource-hub",
  },
];

export const about = {
  paragraphs: [
    "In 2026 I automated prep work for gift officers at the Ross School of Business, launched my club's website, and joined a research team studying AI accountability. I also design Roblox games, and I cofounded the Roblox club at Michigan.",
  ],
  education: {
    school: "University of Michigan, College of Engineering",
    degree: "Computer Science (B.S.E.)",
    dates: "Expected May 2028",
    coursework: [
      "Programming & Data Structures (EECS 280)",
      "Discrete Math (EECS 203)",
      "Math for Machine Learning (EECS 245)",
      "CS Pragmatics (EECS 201)",
      "Statistics (STATS 250)",
      "Mcity TechLab (ENTR 475/485)",
    ],
  },
  skills: [
    { group: "Languages", items: ["C++", "Python", "JavaScript", "TypeScript", "HTML/CSS", "R", "Lua"] },
    {
      group: "Tools",
      items: [
        "React",
        "Next.js",
        "Playwright",
        "GitHub Actions",
        "Git/GitHub",
        "Supabase",
        "Vercel",
        "n8n",
        "AWS Cloud9",
        "Roblox Studio",
        "Onshape",
        "Xcode",
        "AI coding tools",
      ],
    },
  ],
  honors: [
    "Hispanic Scholarship Fund Scholar (2026), 1 of 10,000 from 56,000+ applicants",
    "Honorable Mention, George M. Landes Prize for Technical Communication (2026)",
    "Bowman-UROP Equity Fellow (2026)",
    "Detroit Promise Scholar",
  ],
};

export type Job = {
  company: string;
  role: string;
  location: string;
  dates: string;
  /** Where to read more: a case study page or a project card. */
  more?: { label: string; href: string };
  bullets: string[];
};

// Software and technical roles first, then the rest.
export const experience: Job[] = [
  {
    company: "Ross School of Business",
    role: "Development Summer Intern (D-SIP), Office of Advancement (fundraising)",
    location: "Ann Arbor, MI",
    dates: "May 2026 – Aug 2026",
    more: { label: "Read the case study", href: "/projects/ross-ai-agent/" },
    bullets: [
      "Built an n8n workflow connecting Google Workspace and OpenAI agents, used by 10+ gift officers.",
      "Cut their administrative and prep time by 20%, measured with time-use surveys sent before I started the project and after I finished.",
    ],
  },
  {
    company: "TrubAI",
    role: "Intern",
    location: "Ann Arbor, MI",
    dates: "Jan 2026 – Dec 2026",
    bullets: [
      "Built the foundational ontology for a small language model's behavioral decision-making layer, structuring complex datasets with JSON, spreadsheets, and some Python.",
    ],
  },
  {
    company: "UROP, University of Michigan",
    role: "Research Assistant",
    location: "Ann Arbor, MI",
    dates: "Nov 2026 – Present",
    bullets: ["Research AI contestability on a faculty-led team studying AI accountability."],
  },
  {
    company: "Joy of Coding, University of Michigan",
    role: "Coach",
    location: "Ann Arbor, MI",
    dates: "May 2026 – Aug 2026",
    bullets: [
      "Coached and graded high school students in Python and C++. 700+ students completed the program.",
    ],
  },
  {
    company: "Center for Research on Learning and Teaching (CRLT)",
    role: "Student Assistant, External Communications & Technology Support",
    location: "Remote",
    dates: "Jan 2026 – Aug 2026",
    bullets: [
      "Remediated documents, web content, and course pages for ADA compliance using WCAG-aligned practices.",
    ],
  },
  {
    company: "Foley & Lardner LLP",
    role: "Summer Legal Intern",
    location: "Detroit, MI",
    dates: "Jun 2025 – Aug 2025",
    bullets: ["Prepared 5+ memos attorneys used to evaluate compliance risk."],
  },
];

export type Project = {
  title: string;
  kicker: string;
  /** Featured projects: three short labeled lines. Leave `result` out if there isn't one. */
  summary?: { what: string; did: string; result?: string };
  /** Other work: one short paragraph. */
  description?: string;
  tags: string[];
  /** Anchor id for the project, so other parts of the site can link to it. Featured projects need one. */
  slug?: string;
  /** Short name in the project index. Featured projects need one. */
  indexLabel?: string;
  /** Particle form behind a featured project (see `forms` in public/scripts/field.js). */
  field?: "code" | "paths" | "lattice" | "shards";
  /**
   * Path under /public to a 1200×675 .webp, e.g. "/projects/my-project.webp". A 640px-wide copy
   * named "my-project-640.webp" must sit beside it. Leave null to show the particle form alone.
   */
  image: string | null;
  /** Describes what the screenshot shows, for screen readers. */
  imageAlt?: string;
  /** Path of a case study page (see `caseStudies`). The project title links here first. */
  caseStudy?: string;
  links?: { label: string; href: string }[];
  featured?: boolean;
  /** Set true to keep the project in this file but not show it on the site. */
  hidden?: boolean;
};

export const projects: Project[] = [
  {
    title: "Roblox at UM Club Website",
    kicker: "Roblox at UM · Nov 2026 – Present",
    summary: {
      what: "Events, RSVPs, and QR-code check-in for the club, built to replace the Google Form.",
      did: "I made the product, architecture, and security decisions and built it with AI coding tools.",
      result:
        "It opened publicly on November 29, 2026. Check-in ran at its first event on December 10, and the full switch is planned for Winter 2027. 350+ automated tests run behind it.",
    },
    tags: ["Next.js", "TypeScript", "Supabase", "Playwright", "GitHub Actions"],
    slug: "roblox-at-um",
    indexLabel: "Club Website",
    field: "code",
    image: "/projects/roblox-at-um.webp",
    imageAlt:
      "Home page of the Roblox at UM club website, signed out, with Join and View Events buttons above a Latest Event section.",
    caseStudy: "/projects/roblox-at-um/",
    links: [{ label: "Live site", href: "https://robloxatum.vercel.app" }],
    featured: true,
  },
  {
    title: "AI Admin Agent for Gift Officers",
    kicker: "Ross · May 2026 – Aug 2026",
    summary: {
      what: "An n8n workflow with OpenAI agents that handles research briefs, contact reports, event prep, follow-up emails, and discovery outreach.",
      did: "As a Development Summer Intern (D-SIP) in the Office of Advancement (fundraising), I turned staff needs into requirements, built it, and documented it.",
      result:
        "10+ gift officers used it, and it cut their admin and prep time by 20%, measured with before-and-after time-use surveys.",
    },
    tags: ["n8n", "OpenAI agents", "Google Workspace"],
    slug: "ross-ai-agent",
    indexLabel: "AI Admin Agent",
    field: "paths",
    image: "/projects/ross-ai-agent.webp",
    imageAlt:
      "n8n workflow canvas: a Switch node routes each request down one of five paths: Research, Interactions, Event Brief, Follow-up, or Discovery. The first four lead to document and email steps, and the Discovery path continues out of frame.",
    caseStudy: "/projects/ross-ai-agent/",
    links: [
      {
        label: "Watch my showcase video",
        href: "https://umdsipshowcase.wordpress.com/2026/07/07/ross-school-of-business-office-of-advancement/",
      },
    ],
    featured: true,
  },
  {
    title: "Behavioral Ontology for a Small Language Model",
    kicker: "TrubAI · Jan 2026 – Dec 2026",
    summary: {
      what: "TrubAI is building a small language model for decision-making in urban systems. The ontology defines the behavior concepts it works with.",
      did: "I built the ontology and translated behavioral science research into taxonomies a machine can read.",
    },
    tags: ["Ontology", "JSON", "Python"],
    slug: "trubai-ontology",
    indexLabel: "Ontology",
    field: "lattice",
    image: "/projects/trubai-ontology.webp",
    imageAlt:
      "TrubAI web app screen titled Locate the issue: an address form and analysis-area controls beside a blurred street map.",
    featured: true,
  },
  {
    title: "Shattered Reach",
    kicker: "Roblox game · In development",
    summary: {
      what: "An elemental PvP game on Roblox for PC and mobile. Attack warnings match hitboxes, and there is a low-effects mode.",
      did: "I design it, write the specs, direct AI coding agents, and playtest.",
    },
    tags: ["Roblox Studio", "Lua", "Game design"],
    slug: "shattered-reach",
    indexLabel: "Shattered Reach",
    field: "shards",
    image: "/projects/shattered-reach.webp",
    imageAlt:
      "Shattered Reach lobby island in Roblox Studio: a broken stone arch with a glowing crystal, between the Rewards and Elements stations, with a floating island in the sky behind it.",
    featured: true,
  },
  {
    title: "SignalSentinel",
    kicker: "TAP capstone · Jan 2026 – Aug 2026",
    description:
      "A prototype AI agent for broadcast quality control, built with my team in a technology apprenticeship program. It watches live video feeds for freezes and signal loss, and escalates alerts from an ops channel message to a text to a spoken intercom warning. I designed the UI and gave the pitch. Our team won 1st place.",
    tags: [],
    image: null,
  },
  {
    title: "Out in STEM Resource Hub",
    kicker: "Web · Aug 2025 – Jul 2026",
    description:
      "A WCAG-aligned resource site I built in HTML, CSS, and JavaScript for 300+ student users. It cut the average time to find key resources by 30% and raised resource page visits by 45% in the first month.",
    tags: [],
    slug: "ostem-resource-hub",
    image: null,
    links: [
      { label: "Live site", href: "https://ostem-resourcehub.com/" },
      { label: "Code", href: "https://github.com/vaillax/ostem-resourcehub" },
    ],
  },
  {
    title: "Global EV Research",
    kicker: "UROP · Sep 2024 – Apr 2025",
    description:
      "A database of 100+ electric vehicle policy cases across 15+ countries. I built it as a student researcher and presented the findings at the 2025 UROP Symposium.",
    tags: [],
    image: null,
  },
  {
    title: "SeaScope Underwater ROV",
    kicker: "ENGR 100 · Jan 2025 – Apr 2025",
    description:
      "An underwater vehicle designed for inspection to 60 m. I modeled four 3D prototypes in Onshape and wrote the team's technical reports. Propulsion efficiency improved 20%, and the project earned a Landes Prize Honorable Mention.",
    tags: [],
    image: null,
  },
  {
    title: "A2RL Autonomous Racing",
    kicker: "High school · 2024",
    description: "I wrote Python prediction logic for a mini autonomous race car. It raced in Abu Dhabi.",
    tags: [],
    image: null,
  },
];

/** The projects that get a full section and a place in the index. */
export const featured = projects.filter((p) => p.featured && !p.hidden);

export type CaseStudy = {
  /** Page address: /projects/<slug>/. Must match a project's `slug`; title and image come from there. */
  slug: string;
  /** Meta description for search results and link previews. */
  description: string;
  facts: { label: string; value: string }[];
  /** Shown as outlined chips. */
  stack: string[];
  caption: string;
  sections: {
    heading: string;
    paragraphs?: string[];
    items?: { title?: string; text: string }[];
  }[];
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "roblox-at-um",
    description:
      "How I designed and launched a site for events, RSVPs, and QR-code check-in, built to replace my club's Google Form.",
    facts: [
      { label: "Role", value: "Developer" },
      { label: "Dates", value: "Nov 2026 – Present" },
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Supabase", "Tailwind CSS"],
    caption: "The home page of the live site.",
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Roblox at UM is the student club I cofounded at the University of Michigan. We were using a Google Form.",
          "This site was built to replace it and puts events, RSVPs, and attendance check-in in one place.",
        ],
      },
      {
        heading: "My role",
        paragraphs: [
          "I made the product, architecture, and security decisions, and I built the site with AI coding tools.",
        ],
      },
      {
        heading: "How it works",
        items: [
          { title: "Sign in.", text: "Members use Google sign-in, limited to U-M accounts." },
          { title: "RSVP.", text: "They browse upcoming events and RSVP on the site." },
          {
            title: "Check in.",
            text: "At the event they check in with a QR code. One database function checks the code and limits wrong attempts.",
          },
          {
            title: "Stay updated.",
            text: "The site can be installed like an app, and push notifications are opt-in.",
          },
        ],
        paragraphs: [
          "The front end is Next.js and React in TypeScript, hosted on Vercel.",
          "Supabase provides the Postgres database, Google sign-in, and realtime updates.",
          "Playwright runs the end-to-end tests, and GitHub Actions starts them on every push.",
        ],
      },
      {
        heading: "Key decisions",
        items: [
          {
            title: "Access rules live in the database.",
            text: "Every table has row-level security. Postgres itself decides which rows a person can read or change, so a mistake in a page does not skip the check.",
          },
          {
            title: "The database draws raffle winners.",
            text: "The page only animates a result that has already been picked, so the browser has no say in who wins.",
          },
          {
            title: "Votes and answers are anonymous to officers.",
            text: "Officers using the site cannot see which member gave which vote or answer.",
          },
        ],
      },
      {
        heading: "Hardest decision",
        paragraphs: [
          "Instead of switching everyone off the Google Form at once, I soft-launched check-in at one event on December 10.",
          "I wanted real members to use it before the whole club depended on it, even though that pushed the full switch to Winter 2027.",
        ],
      },
      {
        heading: "The result",
        paragraphs: [
          "The site opened publicly on November 29, 2026.",
          "Check-in had a soft launch at our December 10 event, and the full launch is planned for the start of Winter 2027.",
          "It has 350+ automated tests across the end-to-end and unit suites.",
        ],
      },
      {
        heading: "What I'd do next",
        paragraphs: [
          "Roll check-in out to every event at the start of Winter 2027 and retire the Google Form for good.",
        ],
      },
    ],
  },
  {
    slug: "ross-ai-agent",
    description:
      "How I built BriefBlue, an AI admin agent for gift officers. This n8n workflow with OpenAI agents cut their admin and prep time by 20% at the Ross School of Business.",
    facts: [
      { label: "Role", value: "Development Summer Intern (D-SIP), Office of Advancement (fundraising)" },
      { label: "Dates", value: "May 2026 – Aug 2026" },
    ],
    stack: ["n8n", "OpenAI agents", "Google Workspace"],
    caption: "Part of the n8n workflow. Each request goes through the switch step on the left.",
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "Gift officers at the Ross School of Business work with donors.",
          "Their administrative and prep work includes research briefs, contact reports, event prep, follow-up emails, and discovery outreach. The workflow I built handles all five.",
        ],
      },
      {
        heading: "My role",
        paragraphs: [
          "I was a summer intern in the Office of Advancement, the school's fundraising office.",
          "I turned what staff needed into technical requirements, built the workflow in n8n, and documented the approach so it can be reused.",
        ],
      },
      {
        heading: "How it works",
        paragraphs: [
          "A switch step reads the type of each request and sends it down one of five paths. Every path has its own OpenAI model step.",
        ],
        items: [
          { title: "Research.", text: "Formats the model's answer and sends it by email." },
          { title: "Interactions.", text: "Creates a Google Doc, updates it, and sends an email." },
          { title: "Event brief.", text: "Follows the same steps as interactions, with its own model step." },
          { title: "Follow-up.", text: "Passes the model's text to an email step." },
          { title: "Discovery.", text: "Researches a person before a first meeting: their background and relevant recent news and updates, so the gift officer is prepared." },
        ],
      },
      {
        heading: "Key decisions",
        items: [
          {
            title: "One workflow, five separate paths.",
            text: "The five kinds of request need different output. Each path has its own model step and its own delivery steps, so one can change without rewriting the others.",
          },
          {
            title: "Results arrive in Google Docs and Gmail.",
            text: "The workflow connects to Google Workspace, so there is no separate app to open to read a brief.",
          },
          {
            title: "Measure before and after.",
            text: "A time-use survey went to the gift officers before I started the project, and another went out after I finished. The time savings below come from comparing the two.",
          },
        ],
      },
      {
        heading: "What went wrong first",
        paragraphs: [
          "The first drafts weren't usable as they were.",
          "Each gift officer wanted a different format, getting n8n, Google Workspace and the AI agents to pass data reliably took the most work, and I had to adjust the design to handle donor information safely.",
          "I standardized the requests and tightened the prompts and templates until officers could use the output.",
        ],
      },
      {
        heading: "The result",
        paragraphs: [
          "10+ gift officers used the workflow. It cut their administrative and prep time by 20%, based on the time-use surveys before and after the project.",
          "The screenshot on this page shows only the structure of the workflow. I have left out donor names and data.",
        ],
      },
      {
        heading: "What I'd change",
        paragraphs: [
          "I'd track quality and time saved continuously, not just with surveys before and after adoption.",
        ],
      },
    ],
  },
];

type Role = { org: string; role: string; dates: string; text?: string };

export const leadership = {
  feature: {
    org: "Roblox at UM",
    role: "Cofounder & VP of Strategy",
    dates: "Oct 2025 – Present",
    description:
      "I cofounded Michigan's Roblox club with three other students. Some members make games, and many come for the social events. The club is independent of Roblox Corporation.",
    stats: [
      { value: "100+", label: "students in first 3 weeks" },
      { value: "15+", label: "events hosted" },
      { value: "4,100+", label: "Instagram followers" },
      { value: "3×", label: "event attendance" },
    ],
    bullets: [
      "Led a 24-hour Game Jam with Roblox: 22 participants, 6 game prototypes. I mentored teams on Roblox Studio and Lua.",
    ],
  },
  roles: [
    {
      org: "Detroit Promise",
      role: "Ambassador",
      dates: "Aug 2025 – Present",
      text: "Guided 65+ Detroit students through FAFSA and college applications, helping lift FAFSA submission rates 28%.",
    },
    {
      org: "Out in STEM (oSTEM)",
      role: "Chair",
      dates: "2025 – 2026",
      text: "Led the chapter and launched its Resource Hub.",
    },
    {
      org: "Cass Community Social Services",
      role: "Community-Based Intern (Ginsberg Center CBI Fellow)",
      dates: "Sep 2026 – Present",
      text: "Deduplicate the donor database so each household gets one thank-you letter.",
    },
    {
      org: "Center for Educational Outreach",
      role: "GEAR UP Guide",
      dates: "Oct 2025 – Present",
      text: "Coach high school seniors on college applications and first-year scholars on the move to college.",
    },
  ] as Role[],
  /** Shown behind a "more roles" toggle. */
  moreRoles: [
    {
      org: "SHPE-UM",
      role: "Member and MentorSHPE Mentor",
      dates: "Sep 2025 – Present",
    },
    {
      org: "OAMI",
      role: "Detroit Promise Leader",
      dates: "Jan 2026 – Present",
      text: "Plan, host, and emcee events for Detroit Promise students.",
    },
    {
      org: "North Quad Hall Council",
      role: "President",
      dates: "2025 – 2026",
      text: "Ran resident events.",
    },
    {
      org: "Global Scholars Program",
      role: "Scholar & Volunteer",
      dates: "2025 – 2026",
      text: "Wrote the annual report for Inkululeko, a South African NGO.",
    },
  ] as Role[],
  mentorship: ["CoE Peer Mentor", "MRADS First-Gen Affinity Leader", "NAB Tech Apprentice"],
};

export const contact = {
  heading: "Let's build something.",
  text: "I'm looking for a Summer 2027 software engineering internship. I'm also interested in games and developer tools.",
};

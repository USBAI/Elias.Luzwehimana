import type { GlobePlace } from "./globe";
/* An agent engine, explained step by step. "split": several agents side by side. "back": work can be returned. "stop": a person decides. */
export type Engine = {
  status: string; title: string; lead: string;
  steps: { who: "AI" | "Code" | "A person"; title: string; text: string; note?: string; shape?: "split" | "back" | "stop" }[];
  why: { title: string; items: [string, string][] };
};

export type Story = {
  engine?: Engine;
  kicker: string;
  title: string;
  body: string[];
  meta?: [string, string][];
  tags?: string[];
  link?: { label: string; href: string };
  sections?: { title: string; items: string[] }[];
  figure?: { src: string; alt: string; label: string; title: string; text: string; href?: string };
};

export const person = {
  name: "Elias",
  surname: "Luzwehimana",
  role: "Senior Software Engineer, Stockholm",
  location: "Stockholm, Sweden",
  email: "eliasnhunzwe@gmail.com",
  phone: "+46 72 775 91 88",
  phoneHref: "tel:+46727759188",
  linkedin: "https://www.linkedin.com/in/elias-luzwehimana-191a66233/",
  github: "https://github.com/USBAI",
  summary:
    "I build AI products and run them in production. Growmark works through AI research agents, Vornify is an AI app builder, and before that I built platform APIs at Symetri and data mediation at Telia.",
  availability: "Open to new roles",
  cv: "/cv/Elias-Luzwehimana-CV.pdf",
  coverLetter: "/cv/Elias-Luzwehimana-Cover-Letter.pdf",
};

/* The opening: a hello, then where I come from. */
export const intro = {
  hello: "Hi, I’m",
  name: "Elias.",
  text: "I’m here to share my experience, my career, my studies, and my interest in technology and innovation.",
};
export const origin = {
  kicker: "My story",
  title: ["Born in Tanzania.", "Raised in Durban, South Africa."],
  lines: [
    "My dad worked at Swedbank as a data engineer, and through him I got access to computer programming.",
    "Curiosity took me from solving maths problems to solving real\u2060-\u2060world computing problems.",
    "I find it so much fun that I do it in my free time, to find and discover joy.",
  ],
  welcome: "Welcome to my work.",
  /* The countries marked on the globe: the ISO number of the country, longitude and latitude of the mark,
     and how far the name moves right to clear the country, as a part of the globe's radius. */
  places: [
    { country: "834", at: [34.8, -6.3], name: "Tanzania", note: "Born", gap: 0.05 },
    { country: "710", at: [31.02, -29.86], name: "South Africa", note: "Raised in Durban" },
    { country: "752", at: [18.07, 59.33], name: "Sweden", note: "Stockholm, now" },
  ] as GlobePlace[],
};

export type Slide = { src: string; alt: string; position?: string; mobilePosition?: string; logos?: { src: string; name: string }[]; label: string; caption: string; story: Story };

export const slides: Slide[] = [
  {
    src: "/images/portrait.webp",
    alt: "Elias Luzwehimana in a black hoodie in a Stockholm office",
    position: "50% 8%",
    mobilePosition: "50% 20%",
    label: "Day to day",
    caption: "Building platform, product and AI software in Stockholm.",
    story: {
      kicker: "About",
      title: "Elias Luzwehimana",
      sections: [
        { title: "What I’m looking for", items: ["Senior, product and AI engineering roles", "Teams that ship fast and give engineers ownership", "Stockholm: hybrid, on-site or remote"] },
        { title: "Where I’ve worked", items: ["Symetri Europe: shared platform APIs in C# and .NET", "Telia: broadband data mediation portals", "Coredination: serverless B2B SaaS, plus a Scania engagement"] },
      ],
      body: [
        "I’m a software engineer with 5+ years across telecom, construction tech and B2B SaaS: Telia, Coredination (including a client engagement with Scania) and Symetri.",
        "Alongside that I build two products of my own: Growmark, a sales assistant with AI research agents, and Vornify, an AI app builder.",
        "I’m looking for a senior, product or AI engineering role.",
      ],
      meta: [["Based in", "Stockholm"], ["Focus", "Product & platform engineering"], ["Open to", "Hybrid, on-site or remote"]],
    },
  },
  {
    src: "/images/scrapathon.webp",
    alt: "Group photo of builders at the Antler × SSE Business Lab Scrapathon",
    position: "50% 50%",
    logos: [{ src: "/logos/antler.svg", name: "Antler" }, { src: "/logos/sse.svg", name: "SSE Business Lab" }],
    label: "Scrapathon",
    caption: "Antler × SSE Business Lab. 40 builders, 24 hours.",
    story: {
      kicker: "Builder community",
      title: "Scrapathon",
      body: [
        "A 24-hour build-and-pitch event in Stockholm with 40 builders, run by Antler and SSE Business Lab with support from Anthropic, Google Cloud and Lovable.",
      ],
      meta: [["Format", "24-hour build"], ["Hosts", "Antler × SSE Business Lab"], ["Partners", "Anthropic, Google Cloud, Lovable"]],
    },
  },
  {
    src: "/images/dais.webp",
    alt: "Elias in conversation at a Data & AI Stockholm community evening",
    position: "50% 62%",
    mobilePosition: "80% 60%",
    logos: [{ src: "/logos/dais.png", name: "Data & AI Stockholm" }],
    label: "Data & AI Stockholm",
    caption: "DAIS Fest with the Stockholm data and AI community.",
    story: {
      kicker: "Community",
      title: "DAIS Fest",
      body: [
        "An evening with the Data & AI Stockholm community: founders, researchers and engineers working with data and AI in the city.",
      ],
      meta: [["Community", "Data & AI Stockholm"], ["Event", "DAIS Fest"]],
    },
  },
];


export type Partner = { logo: string; name: string; note: string };
export type Banner = { src: string; position?: string; credit?: string };
export type Work = { key: string; banner?: Banner; name: string; role?: string; company?: string; highlights?: string[]; facts?: string[]; type: string; logo?: string; mark?: string; partner?: Partner; summary: string; status?: string; href?: string; stack: string[]; featured?: boolean; story: Story };

export const work: Work[] = [
  {
    banner: { src: "/banners/symetri.webp", position: "76% 50%", credit: "Image: Symetri" },
    key: "symetri",
    name: "User information platform",
    role: "Senior Software Engineer",
    company: "Symetri Europe",
    logo: "/logos/symetri-icon.svg",
    type: "Symetri Europe · Aug – Nov 2026",
    summary: "Owned the internal system that manages user information, working directly with the Head of Technology and the CISO.",
    facts: ["Security-critical data", "Worked with the CISO", "C# · .NET"],
    stack: ["C#", ".NET", "ASP.NET Core", "Entity Framework", "Web APIs"],
    story: {
      kicker: "Symetri Europe · Senior Software Engineer",
      title: "User information platform",
      body: [
        "At Symetri I owned the internal system that manages user information: the codebase, its Web APIs and the services around it. Because the system handles sensitive user data, I worked closely with the Head of Technology and the Chief Information Security Officer (CISO) on how it was built, secured and changed.",
        "Symetri, part of Addnode Group, builds and delivers design and engineering software for the construction and manufacturing industries. It is an Autodesk Platinum Partner with its own products, including Naviate for BIM workflows in Revit and Civil 3D, and Sovelia for product lifecycle management.",
      ],
      sections: [
        { title: "What I owned", items: ["The codebase of Symetri’s internal user-information system", "Web APIs and reusable backend services in C#, .NET and ASP.NET Core", "Data access with Entity Framework", "Technical design and decisions on how the system evolves"] },
        { title: "Working with security leadership", items: ["Close collaboration with the Head of Technology", "Changes to user data handled together with the CISO", "Security and access treated as part of the design, not added afterwards"] },
        { title: "The company", items: ["Design and engineering software for construction and manufacturing", "Autodesk Platinum Partner, part of Addnode Group", "Own products: Naviate (BIM) and Sovelia (product lifecycle)"] },
        { title: "The team", items: ["Common Services: 12 people across product, DevOps and engineering", "Full-time, hybrid, Solna"] },
      ],
      meta: [["Role", "Senior Software Engineer"], ["Type", "Full-time · Hybrid"], ["Period", "Aug – Nov 2026 · 4 months"], ["Location", "Solna, Stockholm"]],
      tags: ["C#", ".NET", "ASP.NET Core", "Entity Framework", "Web APIs", "Security"],
    },
  },
  {
    banner: { src: "/banners/telia.webp", position: "50% 22%", credit: "Telia HQ, Solna · Photo: Jopparn, CC BY-SA 3.0" },
    key: "telia",
    name: "Broadband Data Mediation",
    role: "Lead Software Engineer",
    company: "Telia",
    logo: "/logos/telia-icon.png",
    type: "Telia · Jun 2025 – Aug 2026",
    summary: "Led engineering on the portals and services behind Telia’s broadband data mediation: where raw network usage becomes data the business can bill and act on.",
    facts: ["Lead engineer", "Telecom scale", "Kafka · Kubernetes"],
    stack: ["JavaScript", "React", "Node.js", "Elasticsearch", "Kafka", "Kubernetes"],
    story: {
      kicker: "Telia · Lead Software Engineer",
      title: "Broadband Data Mediation",
      body: [
        "Data mediation sits between a telecom network and the systems that run the business. It collects usage records from network equipment, validates and normalises them, and passes them on in a format that billing and other systems can use.",
        "In Telia’s Broadband Data Mediation domain I developed and maintained the customer-facing portals and the services behind them. As lead engineer I drove feature development, improved the existing applications and moved them towards scalable, containerised deployments.",
      ],
      sections: [
        { title: "What I led", items: ["Feature development on the customer-facing portals", "Improvements to existing applications and supporting services", "Scalable, containerised deployments running in production"] },
        { title: "What data mediation does", items: ["Collects usage data from network elements", "Validates, filters and normalises it", "Feeds billing and other downstream systems"] },
        { title: "Stack in production", items: ["JavaScript, React and Node.js across the full stack", "Kafka and Elasticsearch / OpenSearch for data flows and search", "Docker, Kubernetes and Grafana to run and observe it"] },
      ],
      meta: [["Role", "Lead Software Engineer"], ["Type", "Full-time · On-site"], ["Period", "Jun 2025 – Aug 2026 · 1 year 3 months"], ["Location", "Solna, Stockholm"]],
      tags: ["JavaScript", "React", "Node.js", "Kafka", "Elasticsearch", "OpenSearch", "Docker", "Kubernetes", "Grafana"],
    },
  },
  {
    banner: { src: "/banners/coredination.webp", position: "55% 55%", credit: "The Coredination app in the field · Image: Coredination" },
    key: "coredination",
    name: "Field Service SaaS",
    role: "Software Engineer",
    company: "Coredination",
    logo: "/logos/coredination-icon.svg",
    partner: { logo: "/logos/scania.svg", name: "Scania", note: "Client" },
    type: "Coredination · Oct 2021 – May 2025",
    summary: "Built the cloud platform that runs field work for transport and rental companies, from the work order to the invoice, plus backend integrations for Scania.",
    facts: ["3 years 8 months", "Client: Scania", "AWS · GraphQL"],
    stack: ["AWS Serverless", "React", "GraphQL", "TypeScript", "DevOps"],
    story: {
      kicker: "Coredination · Software Engineer",
      title: "Field Service SaaS",
      body: [
        "Coredination is a cloud-based field service platform that connects the office with the people working in the field: work orders, scheduling, time reporting and documentation, all the way to invoicing. Its customers are mainly in transport, machine rental and service.",
        "For three years and eight months I developed and maintained the platform across backend services, frontend applications and cloud infrastructure, and spent about five months building internal tooling and backend integrations for Scania.",
      ],
      sections: [
        { title: "What I built", items: ["Serverless AWS services: Lambda, DynamoDB and S3", "React applications and GraphQL APIs", "API development and DevOps across the platform"] },
        { title: "Scania, about five months", items: ["Internal tooling and backend integrations", "Python and Django services with PostgreSQL and AWS RDS", "REST APIs and Docker-based deployments"] },
        { title: "The product", items: ["Work orders, scheduling and dispatch", "Mobile time reporting and job documentation", "From the field to the invoice in one system"] },
      ],
      meta: [["Role", "Software Engineer"], ["Type", "Contract · On-site"], ["Period", "Oct 2021 – May 2025 · 3 years 8 months"], ["Location", "Sundbyberg, Stockholm"]],
      tags: ["AWS", "Serverless", "React", "TypeScript", "GraphQL", "Node.js", "Python", "Django", "PostgreSQL", "Docker", "DevOps"],
    },
  },
];

export const projects: Work[] = [
  {
    key: "growmark",
    name: "Growmark",
    banner: { src: "/banners/growmark.webp", credit: "Growmark" },
    logo: "/logos/growmark.svg",
    type: "My own product · B2B sales",
    facts: ["AI research agents", "Live product", "Designed, built and run by me"],
    status: "Live",
    href: "https://growmark.se",
    featured: true,
    summary: "A sales assistant for B2B teams. Targeting agents find companies that match what you sell and research each one, so sellers know who to call next.",
    stack: ["AI agents", "Claude Code", "Next.js", "TypeScript", "MongoDB"],
    story: {
      kicker: "Growmark · My own product",
      engine: {
        status: "The next engine · Built and in testing, not live yet",
        title: "From one brief to a client worth calling.",
        lead: "I am moving the research into a graph of agents, built with LangGraph. The AI reads and judges. Plain code checks the evidence and sets the scores. A person has the last word.",
        steps: [
          { who: "AI", title: "Understand", text: "It reads what the customer sells and writes down three things: the struggle the product ends, the event that starts it, and who pays. Every company is tested against them." },
          { who: "AI", title: "Find", text: "It searches the web for companies that match the target and may be in that struggle now." },
          { who: "Code", title: "Screen", text: "Companies already on the board, on the avoid list or found twice are taken out before any research is paid for." },
          { who: "AI", title: "Research", shape: "split", note: "One researcher per company, side by side", text: "Each one looks for dated signs that the company is ready to buy, and just as hard for what holds it back. If one fails, the others carry on." },
          { who: "Code", title: "Check the evidence", shape: "back", note: "Sent back at most twice", text: "Every reason needs a source, and the source must be a page the search really returned. If not, the research goes back with the exact place that is wrong." },
          { who: "Code", title: "Score", text: "Fit and confidence are worked out by written rules. A fresh, strong sign counts more than an old one. The AI never picks the number." },
          { who: "A person", title: "Approve", shape: "stop", note: "The run waits here", text: "Someone sees the best companies with the sum behind each score, and says yes or why not. A no is saved as a lesson for the next brief." },
          { who: "Code", title: "Deliver", text: "Approved clients leave in the format of Growmark’s own API. Never more than the week has room for." },
        ],
        why: { title: "Why a framework", items: [["One shared state", "Every step reads and adds to the same record, so I can see how a result came to be."], ["Side by side", "The graph starts as many researchers as there are companies and waits for all of them."], ["Pause and continue", "A run stops for a person and picks up from the same place."]] },
      },
      title: "Growmark",
      sections: [
        { title: "The problem", items: ["Sales teams spend most of the week finding companies and reading up on them", "That leaves little time for talking to customers", "When a deal is lost, nobody records why, so the team never learns"] },
        { title: "What the product does", items: ["Targeting agents: a standing brief of who to find, where, who decides and what makes them ready to buy", "Every client arrives researched: why it fits, the evidence, how sure the research is, and the person to reach", "A client board from first contact to won or lost, with a required reason", "Dashboards for what the agents found and what the team did with it"] },
        { title: "The agent engine", items: ["An API made for AI agents: Claude Code reads its work list, the target and the customer’s profile from it, and delivers the research back", "A written research method the agent reads at the start of every run, so every company is judged the same way", "Evidence or nothing: a reason without a source is sent back with the place it is missing", "Two scores that are never mixed: how well a company fits, and how sure the research is that it is ready to buy", "What sellers mark as good, bad, won or lost goes into the next run"] },
        { title: "What I built around it", items: ["Public site in five languages: English, Swedish, Norwegian, Danish and Finnish", "The customer app: board, client pages, calendar, dashboard and a company admin console", "Growmark’s own back office: onboarding, plans, demo bookings and an API console", "A keyed API that delivers researched clients to a customer’s board", "Three MongoDB databases behind one server-side data layer, with signed sessions and rate limiting"] },
      ],
      body: [
        "Growmark is a sales assistant for companies that sell to other companies. A sales team describes its target once, as a targeting agent. Growmark finds the companies that match and researches each one, and the result lands on the team’s board.",
        "The people do the selling. Growmark never sends an email or makes a call. It does the finding and the reading, and shows its sources, so a seller can open a client page and start the conversation informed.",
        "I own all of it: the product idea, the design system, the public site, the app, the data layer and the operations. The research runs on Claude Code through my own agent API. The rest is built with Next.js, React, TypeScript, Tailwind CSS and MongoDB, and runs on Vercel.",
      ],
      meta: [["Role", "Creator & engineer"], ["Since", "Dec 2026"], ["Plans", "From 950 kr a month"], ["Status", "Live"]],
      tags: ["AI agents", "Claude Code", "API design", "Next.js", "TypeScript", "MongoDB", "Product"],
      link: { label: "Visit Growmark", href: "https://growmark.se" },
    },
  },
  {
    key: "vornify",
    name: "Vornify",
    banner: { src: "/banners/vornify.webp", credit: "vornify.se" },
    logo: "/logos/vornify.svg",
    type: "My own product · AI app builder",
    facts: ["AI app builder", "Claude & Groq", "Built and run by me"],
    status: "Live",
    href: "https://vornify.se",
    summary: "An AI app builder, in the same family as Lovable. Describe the web app you want, and the AI builds it for you.",
    stack: ["Claude API", "Groq", "React", "Node.js", "MongoDB"],
    story: {
      kicker: "Vornify · My own product",
      engine: {
        status: "The next engine · Built and in testing, not live yet",
        title: "From one sentence to an app that holds together.",
        lead: "I am moving the build into a graph of agents, built with LangGraph. The plan is a contract: the AI writes the pages, and plain code checks that each one holds what was promised.",
        steps: [
          { who: "AI", title: "Check the idea", text: "Can this be built as a small web app? If not, it stops here and says why." },
          { who: "AI", title: "Plan", text: "It plans the data, the pages for users, the pages for the admin and every element on each page. One shared look ties them together." },
          { who: "Code", title: "Check the plan", shape: "back", note: "Sent back at most twice", text: "Is there an admin side? Does every link lead somewhere? Can every page be reached? A mistake is cheap to fix before anything is built." },
          { who: "A person", title: "Approve", shape: "stop", note: "The run waits here", text: "You see the plan and say yes, or write what to change. Nothing is built before that." },
          { who: "AI", title: "Build", shape: "split", note: "One builder per page, side by side", text: "Each builder knows the whole plan but writes one page. The look and the links match, because they all follow the same plan." },
          { who: "Code", title: "Inspect", shape: "back", note: "Sent back at most twice", text: "Every planned element must be there once, every link between pages must lead somewhere, and nothing may load from outside. A page with a fault goes back with the list." },
          { who: "Code", title: "Put it together", text: "The pages that passed become the app. A page that did not is reported, never hidden." },
          { who: "AI", title: "Change one thing", text: "Point at an element and say what you want. The AI rewrites that element, and code puts it back. The rest stays the same, letter for letter." },
        ],
        why: { title: "Why a framework", items: [["One shared state", "The idea, the plan and the pages live in one record that every step can read."], ["Loops with an end", "Work goes back until it is right, but never more than twice, so the cost has a limit."], ["Pause and continue", "The run waits for a yes and goes on from the same place."]] },
      },
      title: "Vornify",
      sections: [
        { title: "What the product does", items: ["You describe the web app you want in plain words", "The AI builds it: user interface, admin panel and the functions behind it", "You get a working web app without writing code"] },
        { title: "How the AI builds it", items: ["It checks the idea first, so only something that can be built moves on", "It plans the app as structured data: the pages for users, the pages for the admin and what each one holds", "It generates every page from that plan", "You change a single element by describing the change, and the rest of the page stays as it is"] },
        { title: "What I own", items: ["Product direction", "Architecture and AI integration", "Infrastructure and operations"] },
      ],
      body: [
        "Vornify is an AI app builder, in the same family as Lovable. You describe your idea, and it generates a working web application.",
        "The work is split into steps, each with its own instructions: check, plan, generate, edit. It runs on Claude and on open models through Groq, with React in front and Node.js and MongoDB behind.",
        "I handle product, architecture, AI integration, infrastructure and operations.",
      ],
      meta: [["Role", "Creator & engineer"], ["Status", "Live at vornify.se"]],
      tags: ["Claude API", "Groq", "React", "Node.js", "MongoDB", "Prompt design", "Architecture"],
      link: { label: "Visit vornify.se", href: "https://vornify.se" },
    },
  },
];

export type Role = { key: string; logo?: string; mark?: string; company: string; title: string; period: string; place: string; text: string; story?: Story };

export const experience: Role[] = [
  { key: "symetri", logo: "/logos/symetri-icon.svg", company: "Symetri Europe", title: "Senior Software Engineer", period: "Aug 2026 – Nov 2026", place: "Full-time · Solna · Hybrid", text: "Owned the internal user-information system and its codebase, working with the Head of Technology and the CISO." },
  { key: "telia", logo: "/logos/telia-icon.png", company: "Telia", title: "Lead Software Engineer", period: "Jun 2025 – Aug 2026", place: "Full-time · Solna · On-site", text: "Led engineering on customer-facing portals and services in Broadband Data Mediation, moving them to scalable, containerised deployments." },
  { key: "coredination", logo: "/logos/coredination-icon.svg", company: "Coredination", title: "Software Engineer", period: "Oct 2021 – May 2025", place: "Contract · Sundbyberg · On-site", text: "B2B field service SaaS on serverless AWS, React and GraphQL, including five months of backend integrations for Scania." },
]

export type Level = "Advanced" | "Intermediate";
/* A tool is named only if it was really used. "testing" means built and tested, not live in a product yet. */
export type AgentLayer = { name: string; text: string; tools: string[]; where: string; testing?: true };
export const agentStack: AgentLayer[] = [
  { name: "Orchestration", text: "Runs the agents as a graph: each has one job, and a run can stop, wait for a person and go on.", tools: ["LangGraph", "LangChain"], where: "New engines for Growmark and Vornify", testing: true },
  { name: "Guardrails", text: "Answers in a fixed shape, claims checked against their source, and a person who approves.", tools: ["Structured outputs", "Zod", "Human approval"], where: "New engines for Growmark and Vornify", testing: true },
  { name: "Models", text: "The part that reads, writes and judges. I pick the model for the task.", tools: ["Claude API", "OpenAI API", "Groq"], where: "Claude and Groq run in Vornify" },
  { name: "Agents at work", text: "Agents that research companies, write code and use a browser.", tools: ["Claude Code", "Playwright"], where: "Growmark and my daily work" },
  { name: "Machine learning", text: "The theory under it all: how models learn, and where they fail.", tools: ["TensorFlow"], where: "AI and machine learning were my focus at KTH" },
];
export type StackGroup = { name: string; text: string; tools: [string, Level][]; where: string };
export const stack: StackGroup[] = [
  { name: "Frontend", text: "What people see and use.", tools: [["React", "Advanced"], ["Next.js", "Advanced"], ["TypeScript", "Advanced"], ["JavaScript", "Advanced"], ["Tailwind CSS", "Advanced"], ["Figma", "Advanced"]], where: "Telia, Coredination, Growmark, Vornify" },
  { name: "Backend", text: "APIs and the rules behind them.", tools: [["Python", "Advanced"], ["Django", "Advanced"], ["FastAPI", "Advanced"], ["Node.js", "Advanced"], ["C# / .NET", "Advanced"], ["GraphQL", "Advanced"], ["REST APIs", "Advanced"], ["Java / Spring Boot", "Intermediate"]], where: "Symetri, Telia, Coredination" },
  { name: "Data", text: "Storing it, moving it and finding it again.", tools: [["PostgreSQL", "Advanced"], ["MongoDB", "Advanced"], ["Firebase", "Advanced"], ["Kafka", "Intermediate"], ["Elasticsearch", "Intermediate"]], where: "Telia, Coredination, Vornify" },
  { name: "Cloud & delivery", text: "Getting it live, and keeping it there.", tools: [["Docker", "Advanced"], ["Kubernetes", "Advanced"], ["CI/CD", "Advanced"], ["Grafana", "Advanced"], ["AWS", "Intermediate"], ["Terraform", "Intermediate"]], where: "Telia, Coredination" },
];

/* AI: how I use it, and why I can be trusted with it. */
export type AiPage = { name: string; kicker: string; title: string; lead: string; stat?: [string, string]; label: string; points: [string, string][] };
export const ai: AiPage[] = [
  {
    name: "Daily work",
    kicker: "AI · In my daily work",
    title: "AI is part of how I\u00a0work, every day.",
    lead: "I know Python, JavaScript and Java in depth. On that base, AI lets me get productive in a new language or stack fast. Put me in a C++ codebase I have never seen, and within a few weeks I am comfortable building and running it.",
    label: "What that means for a team",
    points: [
      ["Three languages in depth", "Python, JavaScript and Java are where I think without help."],
      ["Almost any stack", "The fundamentals carry over. AI closes the gap in syntax and tooling, so the stack is rarely what holds me back."],
      ["Built on it, too", "Growmark is built around AI research agents, Vornify is an AI app builder, and my Computer Science studies at KTH focused on AI and machine learning."],
    ],
  },
  {
    name: "Judgment",
    kicker: "AI · Judgment",
    title: "AI writes fast. I\u00a0decide what ships.",
    lead: "At Telia I managed more than a billion data records from Swedish infrastructure. At that scale a small mistake is expensive, so I look at everything with a second eye, including what AI produces.",
    stat: ["1B+", "data records managed at Telia"],
    label: "What I check before it ships",
    points: [
      ["Does it hold?", "Under real load and real data, not only in the demo."],
      ["Is it safe?", "I am trained in security protection and used to highly sensitive data."],
      ["Can the team run it?", "Readable, tested and documented, so it does not depend on me."],
    ],
  },
];


export type Education = { key: string; banner?: Banner; facts?: string[]; logo?: string; mark: string; school: string; what: string; period: string; text: string; meta: [string, string][]; story: Story };

export const education: Education[] = [
  {
    key: "kth",
    banner: { src: "/banners/kth.webp", position: "50% 45%", credit: "KTH main building · Photo: Oscar Franzén, public domain" },
    logo: "/logos/kth.svg",
    mark: "KTH",
    school: "KTH Royal Institute of Technology",
    what: "Computer Science · AI & ML focus · Online",
    period: "2022\u00a0–\u00a02025",
    facts: ["3 years", "AI & ML focus", "Online"],
    text: "A three-year online Computer Science programme focused on AI, machine learning and software engineering, studied alongside my engineering role at Coredination.",
    meta: [["Field", "Computer Science"], ["Focus", "AI & ML software engineering"], ["Format", "Online · 3 years"], ["Period", "Sep 2022 – Jun 2025"]],
    story: {
      kicker: "Studies · KTH",
      title: "KTH Royal Institute of Technology",
      body: [
        "A three-year online Computer Science programme at KTH, focused on AI, machine learning and software engineering.",
        "I studied alongside my engineering role at Coredination. Coredination gave me the chance to work and study at the same time, so the theory from KTH and real production work fed into each other every week.",
      ],
      sections: [
        { title: "Focus", items: ["AI and machine learning", "Software engineering", "Computer science foundations and algorithmic problem-solving"] },
        { title: "Studying while shipping", items: ["Online studies combined with engineering work at Coredination", "What I learned went straight into production systems", "The base for the products I have built since"] },
      ],
      meta: [["Field", "Computer Science"], ["Focus", "AI & ML"], ["Format", "Online · 3 years"], ["Period", "Sep 2022 – Jun 2025"]],
      tags: ["AI", "Machine learning", "Software engineering", "Algorithms"],
    },
  },
  {
    key: "fhs",
    banner: { src: "/banners/fhs.webp", position: "50% 60%", credit: "Försvarshögskolan, Stockholm · Photo: I99pema, CC BY-SA 3.0" },
    logo: "/logos/fhs.svg",
    mark: "FHS",
    school: "Swedish Defence University",
    what: "Security protection training",
    period: "2025",
    facts: ["Certificate · 20 June 2025", "Försvarshögskolan & MSB"],
    text: "Security protection training, taken so I could work with highly sensitive data at Telia, where the customers included Swedish government agencies.",
    meta: [["Course", "Security protection"], ["Completed", "20 June 2025"], ["Issued by", "Försvarshögskolan & MSB"]],
    story: {
      kicker: "Studies · Swedish Defence University",
      title: "Swedish Defence University",
      body: [
        "On 20 June 2025 I completed Grundläggande säkerhetsskyddsutbildning, the foundational security protection training from Försvarshögskolan and MSB.",
        "I took it to be able to work with highly sensitive data at Telia. Our customers there included Swedish government agencies such as Polismyndigheten, Skatteverket and Migrationsverket.",
      ],
      figure: {
        src: "/credentials/security-protection-training.webp",
        alt: "Participation certificate: Grundläggande säkerhetsskyddsutbildning, Elias Luzwehimana, 20 June 2025, Försvarshögskolan and MSB",
        label: "The certificate",
        title: "Grundläggande säkerhetsskyddsutbildning",
        text: "Participation certificate issued to Elias Luzwehimana on 20 June 2025 by Försvarshögskolan (Swedish Defence University) and MSB.",
        href: "/credentials/security-protection-training.pdf",
      },
      sections: [
        { title: "Why I took it", items: ["To work with highly sensitive data at Telia", "Government customers such as Polismyndigheten, Skatteverket and Migrationsverket", "Completed the same month I started at Telia"] },
        { title: "What the training covers", items: ["The security protection requirements that apply", "Personal responsibility in the work for Sweden’s security", "Responsibility in security protection work", "Practical ways to contribute to and maintain security protection"] },
      ],
      meta: [["Course", "Security protection"], ["Completed", "20 June 2025"], ["Issued by", "Försvarshögskolan & MSB"], ["Taken for", "Telia"]],
    },
  },
];

/* How I work with a team: from understanding the problem to getting it shipped. */
export type Step = { n: string; name: string; title: string; text: string; output: string; me: string; team: string };
export const method: Step[] = [
  { n: "01", name: "Understand", title: "Start with the problem, not the ticket.", text: "I ask a lot of questions. Before I write code I talk to the people who know the system and its users, and write down what we know, what we don’t and what a good result looks like.", output: "A shared picture of the problem", me: "Questions, a read of the codebase and a written summary", team: "Context, history and the right people to talk to" },
  { n: "02", name: "Decide", title: "Decide in the open.", text: "I bring options with their trade-offs, say which one I would pick and why, and then listen. I test each option against load, security and who will maintain it. Once we decide, it is written down with an owner.", output: "A decision everyone can explain", me: "Options, a recommendation and the trade-offs", team: "Priorities, challenge and the final call" },
  { n: "03", name: "Build", title: "Keep the work visible.", text: "I ship in small steps, show working software early and say so when something is off. Nobody should have to ask where things stand.", output: "Working software, shown early", me: "Engineering, reviews and demos", team: "Feedback while it is still cheap to change" },
  { n: "04", name: "Ship", title: "Finish properly.", text: "Done means in production, monitored and documented, so the next person can pick it up without me in the room.", output: "A release the team can run", me: "Release, monitoring and documentation", team: "A review of the outcome and the next priority" },
];

/* About me: what drives me, and what I do outside work. */
export const about = {
  kicker: "About me",
  title: "Curious, and at my best in a team.",
  lead: "Curiosity is what drives me. I like being part of a team that solves problems together, where what I say matters and I listen just as closely to everyone else.",
  label: "Outside work",
  points: [
    ["Running", "With my running club, around Djurgården."],
    ["Cycling", "Out on the bike when the weather is clear."],
    ["Tech events", "I go to the tech events I find interesting."],
  ] as [string, string][],
};

/* The short version, for the person deciding. */
export const pitch: [string, string][] = [
  ["5+ years in production", "Telecom, construction tech and B2B SaaS at Symetri, Telia and Coredination, including client work for Scania."],
  ["Two products of my own", "I build and run Growmark and Vornify, so I own work from the first idea to production."],
  ["Security-trained", "Security protection training from Försvarshögskolan and MSB, taken for work with highly sensitive data at Telia."],
  ["Available now", "Ready to start immediately. Stockholm: hybrid, on\u2060-\u2060site or remote."],
];

/* What I’m looking for next: one page. This is the text of the main portfolio. Each job gets its own words
   for this page in /work → Versions, about that team and how they work. */
export type Next = { title: string; why: string; label: string; points: [string, string][] };
export const next: Next = {
  title: "Where I’ll do my best work",
  why: "Senior Engineer, Product Engineer or AI Engineer, in a team where engineers own outcomes.",
  label: "Where",
  points: [
    ["Fast-growing startups", "Small teams with clear goals, real ownership and short paths from idea to production."],
    ["Big tech", "Teams that care about engineering quality and systems used by a lot of people."],
    ["Stockholm or remote", "Hybrid, on-site or fully remote, from the first week."],
  ],
};

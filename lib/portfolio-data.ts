export type ProjectCategory = "AI & Agents" | "ML & Research" | "Web Platforms";

export interface ProjectScreen {
  label: string;
  src: string;
  alt: string;
  urlPath: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  tier: "flagship" | "featured-duo" | "live-web" | "interactive-grid";
  description: string;
  problem: string;
  solution: string;
  features: string[];
  technologies: string[];
  accent: "indigo" | "cyan" | "amber" | "emerald" | "violet";
  githubUrl?: string;
  liveUrl?: string;
  domainLabel: string;
  highlightLabel: string;
  screens?: ProjectScreen[];
  mockupType?: "aarogrya" | "civicmind" | "friday" | "llm-bench" | "olist";
}

export interface ServiceOffering {
  id: string;
  index: string;
  domain: string;
  headline: string;
  description: string;
  businessValue: string;
  capabilities: {
    title: string;
    detail: string;
  }[];
  tags: string[];
  accent: "indigo" | "cyan";
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  trackLabel: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  credentialId?: string;
  accent: "indigo" | "cyan" | "emerald" | "amber" | "violet";
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  tag: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  index: string;
  subtitle: string;
  items: string[];
  accent: "indigo" | "cyan" | "amber" | "violet" | "emerald" | "slate";
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: "AI & Agents" | "Cloud & Foundations" | "Internships & Practice";
  credentialId?: string;
  highlight: string;
}

export const BRAND = {
  name: "Parijaat Srivastava",
  title: "Independent AI & Web Developer",
  location: "Hyderabad, India",
  headline: "I engineer intelligent systems & full-stack software built for real-world impact.",
  disciplines: ["AI Solutions", "Agentic Systems", "Web Development"],
  subtext:
    "Applied AI, multi-agent orchestration, and end-to-end web products engineered for production clarity.",
  email: "parijaatsrivastav@gmail.com",
  whatsappNumber: "+91 97011 37948",
  whatsappUrl:
    "https://wa.me/919701137948?text=Hi%20Parijaat%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project.",
  linkedinUrl: "https://www.linkedin.com/in/parijaat-srivastava",
  githubUrl: "https://github.com/PARIJAAT-13",
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "crisislens-ai",
    index: "01",
    title: "CrisisLens AI",
    subtitle: "Autonomous Multi-Agent Decision Intelligence Platform",
    category: "AI & Agents",
    tier: "flagship",
    domainLabel: "crisislens.ai / command-center",
    highlightLabel: "5 Live App Views · Multi-Agent Orchestration",
    description:
      "Multi-agent decision platform uniting GIS threat mapping, computer-vision damage appraisal, and Gemini response synthesis across 5 live command views.",
    problem:
      "Response teams lose critical time manually triaging scattered logs without GIS overlays or multimodal inspection.",
    solution:
      "Built a React 19 + FastAPI command platform powered by Gemini orchestration, Leaflet GIS heatmaps, EXIF vision analysis, and PostgreSQL 16.",
    features: [
      "AI Incident Command intake with automated risk scoring (98.4% confidence telemetry) and response planning",
      "Real-time GIS Incident Mapping with heatmap density overlays and interactive coordinate inspection",
      "Intelligence Analytics workspace with severity filters, CSV export, and printable executive briefs",
      "AI Vision Analytics pipeline supporting HEIC/WEBP/PNG hazard appraisal and EXIF metadata extraction",
    ],
    technologies: ["React 19", "TypeScript", "FastAPI", "PostgreSQL 16", "Gemini API", "Leaflet", "Docker", "Cloud Run"],
    accent: "indigo",
    githubUrl: "https://github.com/PARIJAAT-13/Crisislens.AI",
    screens: [
      {
        label: "Intake Command",
        src: "/projects/crisislens-home.png",
        alt: "CrisisLens AI Command Center intake interface showing AI confidence and active incident telemetry",
        urlPath: "crisislens.ai/intake",
      },
      {
        label: "Operations Desk",
        src: "/projects/crisislens-dashboard.png",
        alt: "CrisisLens AI Operations Desk dashboard monitoring total, critical, and resolved incidents",
        urlPath: "crisislens.ai/dashboard",
      },
      {
        label: "GIS Mapping",
        src: "/projects/crisislens-map.png",
        alt: "CrisisLens AI GIS Incident Mapping interface with threat filters and India map",
        urlPath: "crisislens.ai/map",
      },
      {
        label: "Analytics",
        src: "/projects/crisislens-analytics.png",
        alt: "CrisisLens AI Intelligence Analytics interface with risk metrics and CSV export",
        urlPath: "crisislens.ai/analytics",
      },
      {
        label: "AI Vision",
        src: "/projects/crisislens-vision.png",
        alt: "CrisisLens AI Vision Analytics image upload and damage appraisal screen",
        urlPath: "crisislens.ai/vision",
      },
    ],
  },
  {
    id: "disaro",
    index: "02",
    title: "DISARO",
    subtitle: "Luxury Stationery & Corporate Gifting E-Commerce",
    category: "Web Platforms",
    tier: "live-web",
    domainLabel: "disaro.in",
    highlightLabel: "Live Commercial Storefront · Hyderabad",
    description:
      "Full-stack stationery commerce and B2B corporate gifting platform with dynamic UPI/QR verification, cart/wishlist flows, and institutional quoting.",
    problem:
      "An emerging stationery brand needed an editorial storefront with verified UPI checkout and strict tenant security.",
    solution:
      "Engineered a Next.js 16 + Supabase storefront featuring HMAC sessions, tenant RLS isolation, dynamic UPI QR checks, and Motion transitions.",
    features: [
      "Complete product catalogue with category filtering, search, wishlist, and slide-over cart drawer",
      "Dynamic UPI QR generation + verified UTR transaction reference submission",
      "HMAC-signed customer sessions and server-isolated Supabase admin client",
      "Dedicated institutional supplies, student ID card, and corporate gifting quote workflows",
    ],
    technologies: ["Next.js 16", "TypeScript", "Tailwind CSS v4", "Supabase", "Motion", "UPI QR"],
    accent: "amber",
    liveUrl: "https://disaro.in/",
    githubUrl: "https://github.com/PARIJAAT-13/DISARO",
    screens: [
      {
        label: "Storefront Hero",
        src: "/projects/disaro-live.png",
        alt: "Live screenshot of DISARO homepage featuring editorial typography and notebook showcase",
        urlPath: "disaro.in",
      },
      {
        label: "Product Catalogue",
        src: "/projects/disaro-catalog.png",
        alt: "Live screenshot of DISARO curated product catalogue with stationery filters",
        urlPath: "disaro.in/products",
      },
    ],
  },
  {
    id: "womania",
    index: "03",
    title: "WOMANIA",
    subtitle: "Evidence-Based Indian Women's Healthcare Platform",
    category: "Web Platforms",
    tier: "live-web",
    domainLabel: "woman-safety-kohl.vercel.app",
    highlightLabel: "Live Vercel Deployment · Multi-Stage Care",
    description:
      "Women's healthcare platform tailored for India—combining cycle tracking, PCOS/PCOD guidance, Indian nutrition blueprints, and specialist discovery.",
    problem:
      "Standard wellness apps overlook Indian nutritional staples, life-stage transitions, and verified specialist access.",
    solution:
      "Built a responsive Next.js 15 + React 19 platform pairing Recharts cycle analytics with localized nutrition protocols and a doctor directory.",
    features: [
      "Interactive cycle & ovulatory wellness card alongside hydration and iron balance tracking",
      "Personalized life-stage pathways from Adolescence (13–19) through Golden Years (50+)",
      "Culturally attuned Indian nutrition blueprints (palak, ragi, chana, sprouts) & metabolic guidance",
      "Verified specialist consultation discovery, emergency helpline access, and clinical library",
    ],
    technologies: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS", "Recharts", "Lucide"],
    accent: "emerald",
    liveUrl: "https://woman-safety-kohl.vercel.app/",
    screens: [
      {
        label: "Platform Home",
        src: "/projects/womania-live.png",
        alt: "Live screenshot of WOMANIA hero and interactive ovulatory wellness card",
        urlPath: "woman-safety-kohl.vercel.app",
      },
      {
        label: "Indian Nutrition",
        src: "/projects/womania-wellness.png",
        alt: "Live screenshot of WOMANIA Indian Nutrition and Women Fitness page",
        urlPath: "woman-safety-kohl.vercel.app/wellness",
      },
    ],
  },
  {
    id: "flyrank-search-ml",
    index: "04",
    title: "Applied Search Intelligence",
    subtitle: "Ranking Content for Refresh Review with Observable Signals",
    category: "ML & Research",
    tier: "live-web",
    domainLabel: "parijaat-13.github.io/Flyrank-A.I",
    highlightLabel: "Live Research Site · 3.1× Precision@50 Lift",
    description:
      "FlyRank AI internship capstone ranking 30,000 pages across 32 clients via strict client-holdout validation to surface decaying content for refresh.",
    problem:
      "Editorial teams need reliable ranking signals to spot decaying search pages without overfitting to client-specific keywords.",
    solution:
      "Trained a Random Forest ranker across 26 observable engagement signals (79M-row DuckDB context), lifting Precision@50 from 0.240 to 0.740.",
    features: [
      "3.1× Precision@50 improvement (0.740 vs. 0.240 baseline) verified on a 2,325-row client-holdout split",
      "Produces an auditable 30,000-row priority queue highlighting 3,602 high-confidence refresh candidates",
      "Interactive published research showcase documenting methodology, ablation, and limitations",
      "Automated weekly ML workflow with GitHub Actions leak-guard CI checks",
    ],
    technologies: ["Python", "scikit-learn", "DuckDB", "Pandas", "NumPy", "Matplotlib", "GitHub Pages"],
    accent: "indigo",
    liveUrl: "https://parijaat-13.github.io/Flyrank-A.I/",
    githubUrl: "https://github.com/PARIJAAT-13/Flyrank-A.I",
    screens: [
      {
        label: "Published Study",
        src: "/projects/flyrank-live.png",
        alt: "Live screenshot of FlyRank ML-11 published research report showing 0.740 Precision@50 results",
        urlPath: "parijaat-13.github.io/Flyrank-A.I",
      },
    ],
  },
  {
    id: "aarogrya-seva",
    index: "05",
    title: "Aarogrya-Seva",
    subtitle: "Multilingual Rural Healthcare Information System",
    category: "Web Platforms",
    tier: "featured-duo",
    domainLabel: "aarogrya-seva.local / dashboard",
    highlightLabel: "6 Indian Languages · 13 SaaS Views · 3-Role RBAC",
    mockupType: "aarogrya",
    description:
      "Rural healthcare portal uniting 3-role RBAC, inline medical records, Recharts analytics, and live localization across 6 Indian languages.",
    problem:
      "Rural clinics struggle with language barriers and scattered paper prescriptions across primary care workers.",
    solution:
      "Built a React 19 + FastAPI + SQLAlchemy 2.0 clinical platform across 10 relational entities, JWT auth, document vault, and 13 SaaS views.",
    features: [
      "Multilingual localization across English, Hindi, Telugu, Tamil, Kannada, and Bengali",
      "Role-Based Access Control across Patient, Healthcare Worker, and Admin dashboards",
      "Clinical records vault for prescriptions, discharge summaries, lab reports, and notes",
      "Containerized Docker Compose stack with Alembic migrations and automated Pytest suite",
    ],
    technologies: ["React 19", "TypeScript", "FastAPI", "SQLAlchemy 2.0", "PostgreSQL", "Recharts", "Docker"],
    accent: "violet",
    githubUrl: "https://github.com/PARIJAAT-13/Aarogrya-Seva",
  },
  {
    id: "civicmind",
    index: "06",
    title: "CivicMind",
    subtitle: "Autonomous Multi-Agent Civic Operations Platform",
    category: "AI & Agents",
    tier: "featured-duo",
    domainLabel: "civicmind.os / platform",
    highlightLabel: "12 Google ADK Agents · Next.js 15 + FastAPI",
    mockupType: "civicmind",
    description:
      "Civic infrastructure OS deploying 12 specialized Google ADK agents to verify citizen photos, map geo-risk zones, and route municipal dispatches.",
    problem:
      "Municipal teams face duplicate, unverified civic complaints without automated severity triage or spatial routing.",
    solution:
      "Built a Next.js 15 + FastAPI + PostgreSQL/Redis monorepo where Supervisor, Vision, Geo, and Policy agents emit strict Pydantic outputs.",
    features: [
      "Society of 12 specialized AI agents coordinated through a central Supervisor orchestrator",
      "Live AI Operations Center displaying intake stream, risk alerts, and interactive geo-spatial map",
      "Pydantic-enforced structured outputs preventing agent hallucinations in officer queues",
      "Role-based JWT portals for Citizens, City Officers, Managers, and Administrators",
    ],
    technologies: ["Next.js 15", "FastAPI", "Google ADK", "Python", "PostgreSQL", "Redis", "Mapbox", "Docker"],
    accent: "cyan",
    githubUrl: "https://github.com/PARIJAAT-13",
  },
  {
    id: "friday-assistant",
    index: "07",
    title: "F.R.I.D.A.Y. Assistant",
    subtitle: "Native Android & Cloud Multimodal AI Companion",
    category: "AI & Agents",
    tier: "interactive-grid",
    domainLabel: "com.friday.assistant · Cloud Run",
    highlightLabel: "Kotlin Jetpack Compose · 4-State Kinetic Orb",
    mockupType: "friday",
    description:
      "10-screen Kotlin + Jetpack Compose Android AI companion paired with a Cloud Run FastAPI + Gemini backend for SSE streaming and CameraX vision.",
    problem:
      "Mobile assistants rarely combine reactive audio visuals, real-time tool streaming, and on-device OCR inside one cohesive native HUD.",
    solution:
      "Built a custom Stitch HUD with a 4-state sinusoidal Kinetic Orb, Retrofit SSE streaming, Room vault, and ML Kit vision pipeline.",
    features: [
      "4-state animated Kinetic AI Orb (Idle, Listening, Thinking, Speaking) synced with RMS audio & TTS",
      "10 Compose screens: Command Center, Voice HUD, SSE Chat, Vision HUD, Device Telemetry, Memory Vault",
      "CameraX + ML Kit real-time object detection and OCR analysis pipeline",
      "FastAPI intelligence engine with Firebase auth, tool registry, and 9 passing backend test suites",
    ],
    technologies: ["Kotlin", "Jetpack Compose", "FastAPI", "Gemini API", "CameraX", "ML Kit", "Cloud Run"],
    accent: "cyan",
  },
  {
    id: "llm-reliability-ranking",
    index: "08",
    title: "LLM Reliability Ranking",
    subtitle: "54-Model Local Benchmarking Framework & Paper",
    category: "ML & Research",
    tier: "interactive-grid",
    domainLabel: "github.com/PARIJAAT-13/llm-reliability-ranking",
    highlightLabel: "54 Open-Weight LLMs · 920+ Tests · MIT",
    mockupType: "llm-bench",
    description:
      "Open-source benchmarking framework and co-authored paper evaluating 54 local open-weight LLMs across 14 families under hardware memory limits.",
    problem:
      "Single-pass leaderboards conceal prompt fragility, variance across runs, and out-of-memory failures on real hardware.",
    solution:
      "Engineered a Python + Ollama evaluation engine with memory OOM guards, fault-injection suites, bootstrap stats, and 920+ Pytest checks.",
    features: [
      "Evaluates 54 open-weight models across 14 families (Llama, Qwen, Gemma, Phi, Mistral, DeepSeek, etc.)",
      "Multi-dimensional scoring: Success Rate, Consistency, Perturbation Robustness, and Fault Tolerance",
      "Supports GAIA, AgentBoard, SWE-Bench Lite, MMLU, GSM8K, HumanEval, and TruthfulQA",
      "920+ automated Pytest tests with Ruff linting and GitHub Actions CI pipeline",
    ],
    technologies: ["Python", "Ollama", "Pydantic v2", "Pytest", "Pandas", "Matplotlib", "Seaborn", "GitHub Actions"],
    accent: "violet",
    githubUrl: "https://github.com/PARIJAAT-13/llm-reliability-ranking",
  },
  {
    id: "olist-executive-bi",
    index: "09",
    title: "E-Commerce Executive BI",
    subtitle: "99K+ Order Analytics Platform & Flask REST API",
    category: "ML & Research",
    tier: "interactive-grid",
    domainLabel: "streamlit.app / olist-executive-bi",
    highlightLabel: "99,441 Orders · R$16M Revenue · 8 API Endpoints",
    mockupType: "olist",
    description:
      "AICTE | IBM SkillsBuild capstone turning 99,441 Olist orders into an 8-endpoint Flask REST API, 3-page Streamlit BI suite, and DOCX reports.",
    problem:
      "Disconnected multi-table retail logs obscure category margin risks, delivery delays, and cohort churn.",
    solution:
      "Built an automated Pandas pipeline powering a 3-page Streamlit + Plotly suite, Flask REST endpoints, and one-click Word executive briefs.",
    features: [
      "Analyzes 99,441 orders and 95,420 customers across 25 months (R$16M revenue, R$160.99 AOV)",
      "3 interactive Streamlit pages: Executive Overview, Sales & Product Analysis, Customer & Risk",
      "8 Flask REST API endpoints (/api/kpis, /api/revenue/monthly, /api/categories, /api/delivery)",
      "Automated executive brief export generated programmatically via python-docx",
    ],
    technologies: ["Python", "Pandas", "NumPy", "Flask", "Streamlit", "Plotly", "python-docx"],
    accent: "amber",
    githubUrl: "https://github.com/PARIJAAT-13/ecommerce-executive-insights-dashboard",
  },
  {
    id: "cervical-cancer-ai",
    index: "10",
    title: "Cervical Cell Classifier AI",
    subtitle: "Multi-Deep Transfer Learning Diagnostic Web App",
    category: "ML & Research",
    tier: "interactive-grid",
    domainLabel: "flask.local / pap-smear-inference",
    highlightLabel: "Real Flask UI · EfficientNet + ResNet50 + InceptionV3",
    description:
      "Medical deep learning Flask web app classifying Pap smear cytology slides using a ResNet50, InceptionV3, and EfficientNet ensemble.",
    problem:
      "Manual microscopic cytology screening is slow and prone to inter-observer variance across diagnostic classes.",
    solution:
      "Combined transfer-learning ensemble inference using smoothing cross-entropy with a Flask upload UI and MySQL diagnostic persistence.",
    features: [
      "Interactive Flask web interface for Pap smear image upload and instant diagnostic classification",
      "Ensemble inference combining ResNet50, InceptionV3, and EfficientNet with smoothing cross-entropy",
      "Displays predicted cell type, clinical description, cancer status, and confidence percentage (e.g., 85.07%)",
      "MySQL database integration storing patient records and diagnostic history",
    ],
    technologies: ["Python", "Flask", "TensorFlow", "ResNet50", "EfficientNet", "InceptionV3", "MySQL"],
    accent: "indigo",
    screens: [
      {
        label: "Prediction UI",
        src: "/projects/cervical-predict.png",
        alt: "Real Flask web UI screenshot showing uploaded Pap smear cell image and prediction confidence 85.07%",
        urlPath: "cervical-ai/predict",
      },
      {
        label: "Platform Banner",
        src: "/projects/cervical-hero.png",
        alt: "Real header screenshot of the Cervical Cancer Cells Multi-Deep Transfer Learning platform",
        urlPath: "cervical-ai/home",
      },
    ],
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    id: "ai-systems",
    index: "01",
    domain: "AI & Intelligent Systems",
    headline: "Intelligent systems engineered to reason, retrieve, and automate.",
    description:
      "Applied AI systems engineered to remove manual bottlenecks and ground private knowledge in reliable evidence.",
    businessValue: "Replace manual triage and disconnected silos with verifiable AI workflows.",
    accent: "indigo",
    capabilities: [
      {
        title: "AI Agents & Multi-Agent Systems",
        detail: "Autonomous task-routing, tool-calling, and supervised multi-agent orchestration built for deterministic business workflows.",
      },
      {
        title: "RAG & AI Knowledge Systems",
        detail: "Private document ingestion, semantic chunking, FAISS vector retrieval, and grounded generation with verifiable citations.",
      },
      {
        title: "AI Automation & Generative AI Apps",
        detail: "End-to-end LLM pipelines, intelligent chatbots, assistants, and custom generative products wired into your existing tools.",
      },
      {
        title: "Machine Learning & AI Analytics",
        detail: "Custom predictive modeling, search/ranking relevance systems, risk scoring, and decision-intelligence dashboards.",
      },
    ],
    tags: [
      "AI Agents",
      "Multi-Agent Systems",
      "AI Automation",
      "Generative AI Applications",
      "AI Chatbots",
      "Intelligent Assistants",
      "Retrieval-Augmented Generation (RAG)",
      "AI Knowledge Systems",
      "AI Integrations",
      "AI-Powered Analytics",
      "Machine Learning Solutions",
      "Custom AI Applications",
    ],
  },
  {
    id: "web-development",
    index: "02",
    domain: "Web Development",
    headline: "Fast, conversion-focused web platforms built from database to interface.",
    description:
      "Full-stack Next.js, FastAPI, and Supabase web platforms engineered with strict TypeScript and custom interaction.",
    businessValue: "Ship credible, fast digital products with hardened data architecture and zero bloat.",
    accent: "cyan",
    capabilities: [
      {
        title: "Full-Stack & Custom Web Apps",
        detail: "End-to-end Next.js, React, and FastAPI applications tailored around real operational workflows and user journeys.",
      },
      {
        title: "Business Sites & E-Commerce",
        detail: "High-craft brand websites, landing pages, and commerce platforms with payment flows, carts, and lead capture.",
      },
      {
        title: "Admin Dashboards & Backends",
        detail: "Role-based control panels, analytics dashboards, REST APIs, and hardened database integration (PostgreSQL / Supabase).",
      },
      {
        title: "Website Modernization",
        detail: "Rebuilding dated websites into accessible, SEO-ready, mobile-first platforms with purposeful micro-interactions.",
      },
    ],
    tags: [
      "Business Websites",
      "Full-Stack Applications",
      "E-Commerce Websites",
      "Landing Pages",
      "Admin Dashboards",
      "Backend Systems",
      "Database Integration",
      "Website Modernization",
      "Custom Web Applications",
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "flyrank",
    role: "Machine Learning Engineering Intern",
    organization: "FlyRank AI",
    period: "Jul 2026 — Sep 2026",
    trackLabel: "ML · AI Fluency · Backend AI Tracks",
    summary:
      "835+ hour engineering internship spanning Machine Learning, AI Fluency, and Backend AI Engineering, endorsed by Founder & CEO Alen Malkoc.",
    highlights: [
      "Completed 34 engineering assignments across API contracts, prompting, RAG grounding, and eval pipelines",
      "Shipped 3/3 accepted capstones including Search Ranking ML (Precision@50 = 0.740, 3.1× over 0.240 baseline)",
      "Completed 20 verified Anthropic Academy courses, 39 live technical sessions, and 182 engineering resources",
    ],
    technologies: ["Python", "scikit-learn", "DuckDB", "Pandas", "Anthropic API", "MCP", "GitHub Actions"],
    credentialId: "FR-D11-9FFB3-72541",
    accent: "indigo",
  },
  {
    id: "bharatcares-ibm",
    role: "Data Analytics with AI Intern",
    organization: "AICTE – BharatCares – IBM SkillsBuild",
    period: "Aug 2026 — Sep 2026",
    trackLabel: "Cohort ID: IBMUEDA2543",
    summary:
      "6-week virtual internship uniting supervised modeling, EDA, clustering, and decision analytics.",
    highlights: [
      "Engineered the E-Commerce Executive Insights Dashboard analyzing 99,441 Olist orders and 95,420 customers",
      "Built an 8-endpoint Flask REST API paired with a 3-page Streamlit + Plotly dashboard and DOCX reporting",
    ],
    technologies: ["Python", "Pandas", "NumPy", "Flask", "Streamlit", "Plotly", "IBM SkillsBuild"],
    credentialId: "PLAN-D44A9C2C463C",
    accent: "cyan",
  },
  {
    id: "1m1b-ibm",
    role: "AI for Sustainability Virtual Intern",
    organization: "AICTE – 1M1B – IBM SkillsBuild",
    period: "Jul 2026 — Aug 2026",
    trackLabel: "6-Week Virtual Internship",
    summary:
      "6-week sustainability AI track covering LLMs, IBM Granite models, RAG workflows, and agentic systems.",
    highlights: [
      "Completed guided IBM SkillsBuild technical labs on retrieval, prompt workflows, and responsible AI",
      "Prototyped AI-driven sustainability concepts under mentor review",
    ],
    technologies: ["LLMs", "IBM Granite", "RAG Frameworks", "Agentic AI", "IBM SkillsBuild"],
    credentialId: "INTERNSHIP_17828984086a44dee80acf6",
    accent: "emerald",
  },
  {
    id: "edxcellence",
    role: "Artificial Intelligence with Python Intern",
    organization: "EdXcellence",
    period: "Jan 2026 — Apr 2026",
    trackLabel: "AICTE & APSCHE Aligned",
    summary:
      "3-month applied AI & Python internship delivering end-to-end ML models; awarded Outstanding Performance & Senior Manager LOR.",
    highlights: [
      "Awarded Certificate of Outstanding Performance for exceeding project expectations",
      "Completed end-to-end AI with Python capstone (Project ID PRO-1346-A8CC29F7)",
    ],
    technologies: ["Python", "Machine Learning", "Data Analysis", "Problem Solving"],
    credentialId: "INT-1346-2C4579EE",
    accent: "amber",
  },
  {
    id: "servicenow",
    role: "Virtual Internship Program",
    organization: "ServiceNow University × AICTE × SmartBridge",
    period: "Completed Apr 2026",
    trackLabel: "Enterprise Workflow & Micro-Certification",
    summary:
      "Enterprise platform track covering ServiceNow Administration, Agentic AI basics, Flows, ATF testing, and CSA prep.",
    highlights: [
      "Earned ServiceNow Micro-Certification & Virtual Internship completion credential",
      "Built foundational automated record-routing workflows and test scenarios",
    ],
    technologies: ["ServiceNow Platform", "Flows", "Agentic AI Basics", "ATF Essentials", "ITSM"],
    credentialId: "SNU2019692",
    accent: "violet",
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "casequest",
    title: "CASEQUEST National Finalist",
    issuer: "E-Summit '26 · IIT Roorkee",
    year: "2026",
    description:
      "Emerged as a National Finalist in CASEQUEST at IIT Roorkee's E-Summit '26 with Team Binary Brains, competing across national problem-solving rounds.",
    tag: "National Finalist",
  },
  {
    id: "llm-paper",
    title: "LLM Reliability Ranking Research Framework",
    issuer: "Open-Source Research Collaboration",
    year: "2026",
    description:
      "Co-authored the LLM Reliability Ranking Framework evaluating 54 open-weight LLMs across 14 model families under hardware constraints with 920+ automated tests.",
    tag: "Research",
  },
  {
    id: "flyrank-lor",
    title: "FlyRank CEO Recommendation & 3/3 Capstones",
    issuer: "FlyRank Corp.",
    year: "2026",
    description:
      "Earned formal recommendation signed by Founder & CEO Alen Malkoc after completing 835+ documented hours and qualifying across Machine Learning, AI Fluency, and Backend AI tracks.",
    tag: "Internship Excellence",
  },
  {
    id: "edxcellence-award",
    title: "Certificate of Outstanding Performance & LOR",
    issuer: "EdXcellence",
    year: "2026",
    description:
      "Recognized with both Outstanding Performance certification and Senior Manager Letter of Recommendation during the Artificial Intelligence with Python internship.",
    tag: "Recognition",
  },
  {
    id: "ecsoc",
    title: "Elite Coders Summer of Code (ECSoC '26)",
    issuer: "Elite Coders · Unstop",
    year: "2026",
    description:
      "Active open-source contributor to CampusConnect during ECSoC 2026, collaborating on a Vite + TypeScript + Supabase campus management OS.",
    tag: "Open Source",
  },
  {
    id: "gcp-genai",
    title: "Google Cloud Gen AI Academy APAC Hackathon",
    issuer: "Google Cloud × Hack2Skill",
    year: "2026",
    description:
      "Built and submitted an autonomous multi-agent CrisisLens AI prototype for Cohort 2 of the Google Cloud Gen AI Academy APAC Edition.",
    tag: "Hackathon",
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "ai-ml",
    index: "01",
    title: "AI & Machine Learning",
    subtitle: "Core intelligence & evaluation disciplines",
    accent: "indigo",
    items: [
      "Machine Learning",
      "Deep Learning",
      "Natural Language Processing",
      "Generative AI",
      "Retrieval-Augmented Generation (RAG)",
      "Agentic AI",
      "Prompt Engineering",
      "Feature Engineering & Evaluation",
    ],
  },
  {
    id: "programming",
    index: "02",
    title: "Programming",
    subtitle: "Systems, scripting & typed web languages",
    accent: "cyan",
    items: ["Python", "TypeScript", "SQL", "C", "Bash"],
  },
  {
    id: "frameworks",
    index: "03",
    title: "Frameworks & Libraries",
    subtitle: "Modeling, tensor & scientific computing",
    accent: "violet",
    items: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "NumPy",
      "Pandas",
      "Matplotlib",
      "Seaborn",
      "Plotly",
    ],
  },
  {
    id: "ai-infra",
    index: "04",
    title: "AI Tools & Infrastructure",
    subtitle: "Orchestration, vector stores & inference",
    accent: "amber",
    items: [
      "Google ADK",
      "Ollama",
      "LangChain",
      "FAISS",
      "Hugging Face",
      "Gemini API",
      "Claude API",
      "Model Context Protocol (MCP)",
      "DuckDB",
    ],
  },
  {
    id: "web-dev",
    index: "05",
    title: "Web Development",
    subtitle: "Full-stack interfaces, APIs & persistence",
    accent: "emerald",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "FastAPI",
      "Flask",
      "PostgreSQL",
      "Supabase",
      "SQLAlchemy",
      "Alembic",
    ],
  },
  {
    id: "tools",
    index: "06",
    title: "Tools & Platforms",
    subtitle: "Shipping, containerization & BI workflows",
    accent: "slate",
    items: [
      "Git",
      "GitHub",
      "GitHub Actions",
      "Docker",
      "Google Cloud Run",
      "Linux",
      "Jupyter",
      "Google Colab",
      "Streamlit",
      "Power BI",
      "ServiceNow",
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "google-ai-pro",
    title: "Google AI Professional Certificate (7 Courses)",
    issuer: "Google · Coursera",
    date: "Jun 2026",
    category: "AI & Agents",
    credentialId: "WDGU0SN729HQ",
    highlight: "7-course specialization covering AI research, data analysis, prompting, and custom app building.",
  },
  {
    id: "google-agents-5day",
    title: "5-Day AI Agents Intensive Course",
    issuer: "Google × Kaggle",
    date: "Dec 2025",
    category: "AI & Agents",
    highlight: "Multi-agent orchestration, Google ADK, tool calling, and production AgentOps workflows.",
  },
  {
    id: "oracle-agent-studio",
    title: "Oracle Fusion AI Agent Studio Foundations Associate",
    issuer: "Oracle University",
    date: "Nov 2025",
    category: "Cloud & Foundations",
    credentialId: "323594364OFAASOFA",
    highlight: "Certified Foundations Associate (Rel 1) for enterprise AI agent design and deployment.",
  },
  {
    id: "anthropic-academy",
    title: "Anthropic Academy (Claude API & MCP Advanced)",
    issuer: "Anthropic",
    date: "2026",
    category: "AI & Agents",
    highlight: "20 verified certificates including Building with the Claude API, Subagents, Agent Skills, and MCP.",
  },
  {
    id: "ey-ms-passport",
    title: "AI Skills Passport",
    issuer: "EY × Microsoft",
    date: "2026",
    category: "Cloud & Foundations",
    highlight: "Cross-functional AI fluency bridging technical implementation, business strategy, and sustainability.",
  },
  {
    id: "gemini-student",
    title: "Gemini Certified Student (University)",
    issuer: "Google for Education",
    date: "Oct 2025 — Oct 2028",
    category: "Cloud & Foundations",
    highlight: "Verified mastery of Google AI workflows, critical evaluation, and applied productivity.",
  },
  {
    id: "infosys-genai",
    title: "Generative AI Unleashing",
    issuer: "Infosys Springboard",
    date: "Apr 2026",
    category: "AI & Agents",
    highlight: "Deep dive into generative models, NLP, prompt engineering, and enterprise LLM patterns.",
  },
  {
    id: "tata-forage",
    title: "GenAI Powered Data Analytics Job Simulation",
    issuer: "TATA × Forage",
    date: "Dec 2025",
    category: "Internships & Practice",
    highlight: "EDA risk profiling, delinquency prediction with AI, and AI-driven strategy reporting.",
  },
  {
    id: "hackerrank-python",
    title: "Python (Basic) Skill Certification",
    issuer: "HackerRank",
    date: "Aug 2026",
    category: "Internships & Practice",
    credentialId: "1B7849036E96",
    highlight: "Verified algorithmic and core Python programming assessment.",
  },
];

import {type TechKey} from '../components/TechLogo';
import {getResumeExperienceSummary} from '../utils/experienceDuration';

export interface ExperienceItem {
  id: string;
  index: string;
  role: string;
  company: string;
  period: string;
  startYear: number;
  startMonth: number;
  endYear?: number;
  endMonth?: number;
  projectTitle: string;
  projectContext: string;
  summary: string;
  highlights: string[];
  stack: string[];
  techLogos: TechKey[];
  portrait: string;
  portraitAlt: string;
}

export interface SkillDomain {
  id: string;
  group: 'backend' | 'frontend' | 'security' | 'devops';
  icon: TechKey;
  category: string;
  items: string[];
}

export interface ArchitectureNode {
  id: string;
  stepNumber: string;
  shortAction: string;
  summaryLine: string;
  icon: TechKey;
  techLogos: TechKey[];
  label: string;
  layer: string;
  x: number;
  y: number;
  details: string;
  technologies: string[];
}

export interface ArchitectureSystem {
  id: 'layja' | 'dds';
  name: string;
  subtitle: string;
  period: string;
  description: string;
  nodes: ArchitectureNode[];
  edges: Array<{from: string; to: string}>;
}

export interface PortraitItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  framing: string;
  aspectClass: string;
}

const LIVE_EXP = getResumeExperienceSummary();

export const PROFILE = {
  name: 'Pranami Sachin',
  title: 'Full-Stack Software Engineer',
  specialty: '.NET 9 · Angular · Microservices · Healthcare Systems',
  phone: '+91 8758242103',
  email: 'sachinpranami92@gmail.com',
  location: 'Modasa, Aravalli, Gujarat 383315',
  linkedinLabel: 'linkedin.com/in/sachin-pranami-b859b0247',
  linkedinUrl: 'https://www.linkedin.com/in/sachin-pranami-b859b0247',
  portfolioLabel: 'sachinportfolio-two.vercel.app',
  portfolioUrl: 'https://sachinportfolio-two.vercel.app',
  resumePdfUrl: '/assets/aistudio/PranamiSachinResume_c8055e93.pdf',
  summary:
    `Full-Stack .NET & Angular Software Engineer with ${LIVE_EXP.fullTimeDds.yearsMonthsShort} years of full-time production experience and +1 year IT internship since Apr 2022. Specializing in .NET 9, .NET 6, Angular, EF Core, Dapper, CQRS with MediatR, JWT/RBAC security, Microsoft RulesEngine, SQL Server & PostgreSQL tuning, IIS deployments, and GitLab/GitHub CI/CD.`,
};

export const HERO_METRICS = [
  {
    value: `${LIVE_EXP.fullTimeDds.yearsMonthsShort} Years Work`,
    label: '+1 Year Intern Experience',
    context: 'Full-Time Apr 2023 – Present · Intern Apr 2022 – Apr 2023',
  },
  {
    value: `${LIVE_EXP.fullTimeDds.yearsMonthsShort} Years`,
    label: 'Enterprise .NET 6 & SQL Server',
    context: 'Dental Decision Support System · Apr 2023 – Present',
  },
  {
    value: `${LIVE_EXP.layjaStack.yearsMonthsShort} Years`,
    label: '.NET 9, CQRS & Angular',
    context: 'LayJa Platform · Oct 2025 – Present',
  },
  {
    value: '10 Domains',
    label: 'Full-Stack & DevOps Craft',
    context: 'RulesEngine, JWT/RBAC, Tuning & CI/CD',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'layja',
    index: '01',
    role: 'Full-Stack Developer (Angular & .NET)',
    company: 'Pranam IT Solution',
    period: 'Oct 2025 – Present',
    startYear: 2025,
    startMonth: 10,
    projectTitle: 'LayJa Vehicle Sharing Platform',
    projectContext: 'Development Project · GitHub · AI Assistance: Codex',
    summary:
      'End-to-end vehicle-sharing platform powering user onboarding, vehicle owner portals, trip scheduling, booking lifecycles, and payment workflows.',
    highlights: [
      'Build REST APIs using .NET 9, PostgreSQL, EF Core, and MediatR with layered architecture, CQRS, and dependency injection, paired with Angular frontend development.',
      'Implement JWT authentication and authorization alongside FluentValidation for request validation.',
      'Test API endpoints with xUnit, Swagger, and Postman; debug issues and review GitHub pull requests.',
      'Participate in sprint planning and maintain up-to-date project and API documentation.',
    ],
    stack: [
      'Angular',
      'C#',
      '.NET 9',
      'ASP.NET Core Web API',
      'PostgreSQL',
      'EF Core',
      'MediatR',
      'CQRS',
      'FluentValidation',
      'JWT',
      'xUnit',
      'Swagger',
      'GitHub',
    ],
    techLogos: ['angular', 'typescript', 'dotnet', 'csharp', 'postgresql', 'efcore', 'mediatr', 'jwt', 'xunit', 'swagger', 'github'],
    portrait: '/assets/aistudio/22-colonnade-stride-pose-bw_6c8383e1.jpg',
    portraitAlt: 'Pranami Sachin full-length monochrome architectural colonnade portrait',
  },
  {
    id: 'dds',
    index: '02',
    role: 'ASP.NET Core Developer',
    company: 'Pranam IT Solution',
    period: 'Apr 2023 – Present',
    startYear: 2023,
    startMonth: 4,
    projectTitle: 'Dental Decision Support System',
    projectContext: 'GitLab · IIS · AI Assistance: Claude Code',
    summary:
      'Enterprise dental claims platform for union health plans covering claims adjudication, union utilization billing, provider/member check or ACH payments via ZELIS files, Pay Member claims, COB, deductibles, and copays.',
    highlights: [
      'Maintain business rules in Microsoft RulesEngine for denials, pending claims, fee schedules, deductibles, benefit limits, and pre-authorization penalties.',
      'Build APIs and data access layers for eligibility, claim imports, year-to-date usage, and utilization reporting.',
      'Refactor C# code and tune SQL Server queries, indexing strategies, and stored procedures to improve application performance.',
      'Generate EOB and pre-authorization PDFs along with Excel/CSV reports; enforce JWT and role-based access controls (RBAC).',
      'Manage IIS deployments and GitLab source control; leverage Claude Code for development assistance.',
    ],
    stack: [
      'C#',
      '.NET 6',
      'ASP.NET Core Web API',
      'EF Core',
      'Dapper',
      'SQL Server',
      'Microsoft RulesEngine',
      'JWT / RBAC',
      'IIS',
      'GitLab',
    ],
    techLogos: ['csharp', 'dotnet', 'efcore', 'dapper', 'sqlserver', 'rulesengine', 'jwt', 'pdf', 'iis', 'gitlab', 'serilog', 'ai'],
    portrait: '/assets/aistudio/15-buttoning-jacket-pose-bw_880a1c44.jpg',
    portraitAlt: 'Pranami Sachin formal monochrome studio portrait adjusting suit jacket',
  },
  {
    id: 'intern',
    index: '03',
    role: 'IT Intern',
    company: 'Pranam IT Solution',
    period: 'Apr 2022 – Apr 2023',
    startYear: 2022,
    startMonth: 4,
    endYear: 2023,
    endMonth: 4,
    projectTitle: 'Software Development Internship',
    projectContext: 'Visual Studio · SSMS · Git',
    summary:
      'Foundational full-stack apprenticeship centered on C#, ASP.NET, SQL Server database operations, and responsive web interfaces.',
    highlights: [
      'Developed and practiced C# and ASP.NET application logic, debugging, and structured problem solving.',
      'Wrote and tested SQL Server queries, ADO.NET, and LINQ operations using Visual Studio and SSMS.',
      'Built responsive frontend pages with HTML, CSS, JavaScript, jQuery, and Bootstrap while collaborating via Git source control.',
    ],
    stack: [
      'C#',
      'ASP.NET',
      'SQL Server',
      'ADO.NET',
      'LINQ',
      'HTML5',
      'CSS3',
      'JavaScript',
      'jQuery',
      'Bootstrap',
      'Git',
    ],
    techLogos: ['csharp', 'dotnet', 'sqlserver', 'html5', 'bootstrap', 'typescript', 'github'],
    portrait: '/assets/aistudio/14-cufflink-adjustment-pose-bw_db56b00d.jpg',
    portraitAlt: 'Pranami Sachin monochrome portrait adjusting cufflinks beside stone wall',
  },
];

export const ARCHITECTURE_SYSTEMS: Record<'layja' | 'dds', ArchitectureSystem> = {
  layja: {
    id: 'layja',
    name: 'LayJa Vehicle Sharing Platform',
    subtitle: 'Angular 17 · ASP.NET Core .NET 9 · CQRS & MediatR · PostgreSQL',
    period: 'Oct 2025 – Present',
    description:
      'Step-by-step request journey from the Angular browser interface through JWT authentication, FluentValidation, MediatR CQRS handlers, EF Core on PostgreSQL, and automated xUnit/GitHub delivery.',
    nodes: [
      {
        id: 'client',
        stepNumber: 'Step 01',
        shortAction: 'User & Angular UI',
        summaryLine: 'Riders & owners book trips and manage vehicles in the browser.',
        icon: 'angular',
        techLogos: ['angular', 'typescript', 'html5', 'bootstrap'],
        label: 'Angular Frontend UI',
        layer: 'Presentation Layer',
        x: 112,
        y: 170,
        details:
          'Users interact with a responsive Angular single-page application for onboarding, vehicle owner dashboards, trip scheduling, bookings, and payment initiation.',
        technologies: ['Angular 17', 'TypeScript', 'HTML5 & CSS3', 'REST HTTP Client'],
      },
      {
        id: 'gateway',
        stepNumber: 'Step 02',
        shortAction: 'API Gate & Security',
        summaryLine: 'Verifies JWT login token and validates request inputs cleanly.',
        icon: 'jwt',
        techLogos: ['dotnet', 'jwt', 'swagger'],
        label: '.NET 9 API & JWT Auth',
        layer: 'Security & Validation',
        x: 340,
        y: 82,
        details:
          'Every HTTP request enters ASP.NET Core .NET 9 Web API middleware, where JWT Bearer authentication confirms user identity and FluentValidation checks input rules before execution.',
        technologies: ['.NET 9 Web API', 'JWT Bearer Auth', 'FluentValidation', 'Middleware'],
      },
      {
        id: 'cqrs',
        stepNumber: 'Step 03',
        shortAction: 'Business Logic (CQRS)',
        summaryLine: 'Routes reads and writes cleanly through MediatR handlers.',
        icon: 'mediatr',
        techLogos: ['csharp', 'mediatr'],
        label: 'C# & MediatR CQRS',
        layer: 'Application Core',
        x: 568,
        y: 170,
        details:
          'Requests are dispatched via MediatR into separated Command (write) and Query (read) handlers with Dependency Injection, keeping business rules modular and testable.',
        technologies: ['C#', 'MediatR', 'CQRS Pattern', 'Dependency Injection'],
      },
      {
        id: 'data',
        stepNumber: 'Step 04',
        shortAction: 'Database Save & Read',
        summaryLine: 'Persists trips, bookings, and users reliably in PostgreSQL.',
        icon: 'postgresql',
        techLogos: ['efcore', 'postgresql'],
        label: 'EF Core & PostgreSQL',
        layer: 'Persistence Layer',
        x: 816,
        y: 92,
        details:
          'Entity Framework Core translates strongly typed domain queries into optimized SQL statements stored inside relational PostgreSQL tables with Fluent API schema mappings.',
        technologies: ['EF Core', 'Fluent API', 'PostgreSQL', 'Relational Schema'],
      },
      {
        id: 'devops',
        stepNumber: 'Step 05',
        shortAction: 'Testing & Delivery',
        summaryLine: 'Verified with xUnit & Swagger before GitHub PR merge.',
        icon: 'github',
        techLogos: ['xunit', 'swagger', 'github', 'ai'],
        label: 'xUnit, Swagger & GitHub',
        layer: 'Quality & CI/CD',
        x: 816,
        y: 248,
        details:
          'Automated xUnit tests and Postman/Swagger checks verify every endpoint prior to GitHub pull-request code reviews, sprint documentation, and Codex-assisted development.',
        technologies: ['xUnit & Moq', 'Swagger / OpenAPI', 'Postman', 'GitHub & Codex'],
      },
    ],
    edges: [
      {from: 'client', to: 'gateway'},
      {from: 'gateway', to: 'cqrs'},
      {from: 'cqrs', to: 'data'},
      {from: 'cqrs', to: 'devops'},
    ],
  },
  dds: {
    id: 'dds',
    name: 'Dental Decision Support System',
    subtitle: 'ASP.NET Core .NET 6 · Microsoft RulesEngine · Dapper & SQL Server · ZELIS',
    period: 'Apr 2023 – Present',
    description:
      'Step-by-step healthcare claims flow from SFTP/CSV ingestion and RBAC security through RulesEngine dental adjudication, tuned SQL Server procedures, EOB PDF/Excel outputs, and ZELIS payment files.',
    nodes: [
      {
        id: 'ingest',
        stepNumber: 'Step 01',
        shortAction: 'Claim Import & Login',
        summaryLine: 'Imports dental claim files safely with JWT & RBAC role checks.',
        icon: 'jwt',
        techLogos: ['dotnet', 'jwt', 'iis'],
        label: '.NET 6 API & SFTP Ingest',
        layer: 'Ingestion & Security',
        x: 112,
        y: 170,
        details:
          'Fixed-width and CSV dental claims arrive via SFTP (SSH.NET) into staging tables, while portal users and union administrators authenticate through JWT Bearer / Cookie auth and custom RBAC filters.',
        technologies: ['ASP.NET Core .NET 6', 'JWT & RBAC', 'Staging Tables', 'SFTP (SSH.NET)'],
      },
      {
        id: 'rules',
        stepNumber: 'Step 02',
        shortAction: 'Rules Adjudication',
        summaryLine: 'Applies dental plan rules, deductibles, COB & fee schedules.',
        icon: 'rulesengine',
        techLogos: ['rulesengine', 'csharp'],
        label: 'Microsoft RulesEngine',
        layer: 'Adjudication Engine',
        x: 340,
        y: 82,
        details:
          'Microsoft RulesEngine executes JSON workflows to evaluate CDT/ADA procedure codes, benefit limits, coordination of benefits (COB), deductibles, copays, denials, and pre-authorization penalties.',
        technologies: ['Microsoft RulesEngine', 'JSON Workflows', 'CDT / ADA Codes', 'COB & Benefit Limits'],
      },
      {
        id: 'dal',
        stepNumber: 'Step 03',
        shortAction: 'Fast SQL Database',
        summaryLine: 'Combines EF Core bulk writes with tuned Dapper & T-SQL.',
        icon: 'sqlserver',
        techLogos: ['dapper', 'efcore', 'sqlserver'],
        label: 'Dapper, EF Core & SQL Server',
        layer: 'High-Speed Data',
        x: 568,
        y: 170,
        details:
          'Hybrid data access pairs EF Core bulk MERGE imports with ultra-fast Dapper queries, tuned SQL Server stored procedures, views, and strategic database indexes for year-to-date utilization speed.',
        technologies: ['Dapper', 'EF Core Bulk', 'SQL Server', 'Stored Procedures & Indexes'],
      },
      {
        id: 'docs',
        stepNumber: 'Step 04',
        shortAction: 'PDF & Excel Reports',
        summaryLine: 'Generates EOB PDFs, pre-auth letters & union billing sheets.',
        icon: 'pdf',
        techLogos: ['pdf', 'dotnet'],
        label: 'iText 7, Rotativa & EPPlus',
        layer: 'Document Generation',
        x: 816,
        y: 92,
        details:
          'Produces member Explanation of Benefits (EOB) and pre-authorization PDFs via iText 7, PDFsharp, and Rotativa alongside union utilization Excel/CSV reports via EPPlus and ClosedXML.',
        technologies: ['iText 7 & PDFsharp', 'Rotativa', 'EPPlus & ClosedXML', 'Union Billing CSV'],
      },
      {
        id: 'zelis',
        stepNumber: 'Step 05',
        shortAction: 'Payments & Hosting',
        summaryLine: 'Outputs ZELIS ACH/check files on IIS with GitLab CI/CD logs.',
        icon: 'gitlab',
        techLogos: ['gitlab', 'iis', 'serilog', 'ai'],
        label: 'ZELIS, IIS & GitLab CI/CD',
        layer: 'Disbursement & Ops',
        x: 816,
        y: 248,
        details:
          'Generates ZELIS ACH/check disbursement files and Pay Member workflows while running reliably on IIS with Serilog/New Relic monitoring, GitLab CI/CD pipelines, and Claude Code assistance.',
        technologies: ['ZELIS ACH / Check', 'IIS & GitLab CI/CD', 'Serilog & New Relic', 'Claude Code'],
      },
    ],
    edges: [
      {from: 'ingest', to: 'rules'},
      {from: 'rules', to: 'dal'},
      {from: 'dal', to: 'docs'},
      {from: 'dal', to: 'zelis'},
    ],
  },
};

export const SKILL_DOMAINS: SkillDomain[] = [
  {
    id: 'backend',
    group: 'backend',
    icon: 'dotnet',
    category: 'Backend Development',
    items: [
      'C#',
      'ASP.NET',
      'ASP.NET Core Web API / REST',
      '.NET 6',
      '.NET 9',
      '.NET Framework 4.7.2',
      'MVC',
      'Razor Pages',
      'Server-Side Blazor',
    ],
  },
  {
    id: 'data-access',
    group: 'backend',
    icon: 'efcore',
    category: 'Data Access & Formats',
    items: [
      'Entity Framework Core 7',
      'Fluent API',
      'EF 6',
      'Dapper',
      'ADO.NET (System.Data.SqlClient)',
      'LINQ',
      'EFCore.BulkExtensions',
      'XML',
      'JSON',
    ],
  },
  {
    id: 'databases',
    group: 'backend',
    icon: 'sqlserver',
    category: 'Databases & Tuning',
    items: [
      'SQL Server',
      'PostgreSQL',
      'MongoDB',
      'T-SQL',
      'Stored Procedures',
      'Views',
      'Functions',
      'MERGE Imports',
      'Query & Index Optimization',
    ],
  },
  {
    id: 'frontend',
    group: 'frontend',
    icon: 'angular',
    category: 'Frontend Development',
    items: [
      'Angular (14, 17)',
      'AngularJS',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3',
      'Bootstrap',
      'jQuery',
      'Responsive & Component-Based Design',
    ],
  },
  {
    id: 'architecture',
    group: 'frontend',
    icon: 'mediatr',
    category: 'Architecture & Patterns',
    items: [
      'Layered Architecture',
      'Layered Monolith',
      'Repository Pattern',
      'CQRS',
      'MediatR',
      'Dependency Injection',
      'Middleware',
      'In-Memory Caching',
      'Hosted Services',
      'Soft Delete',
      'Microservices Concepts',
    ],
  },
  {
    id: 'security',
    group: 'security',
    icon: 'jwt',
    category: 'Security & Validation',
    items: [
      'JWT Bearer & Cookie Authentication',
      'Role-Based Access Control (RBAC)',
      'Custom Authorization Filters',
      'OTP & Password Reset Flows',
      'FluentValidation',
    ],
  },
  {
    id: 'healthcare',
    group: 'security',
    icon: 'rulesengine',
    category: 'Healthcare & Rules',
    items: [
      'Microsoft RulesEngine (JSON Workflows)',
      'Dental Claims Adjudication',
      'CDT / ADA Codes',
      'EOB',
      'Eligibility',
      'Coordination of Benefits (COB)',
      'Fee Schedules',
      'Pre-Authorization',
    ],
  },
  {
    id: 'documents',
    group: 'security',
    icon: 'pdf',
    category: 'Documents & Integration',
    items: [
      'Rotativa / wkhtmltopdf',
      'iText 7',
      'PDFsharp',
      'EPPlus',
      'ClosedXML',
      'Excel / CSV Export',
      'Fixed-Width & CSV Imports',
      'Staging Tables',
      'SFTP (SSH.NET)',
      'SMTP Email',
    ],
  },
  {
    id: 'devops',
    group: 'devops',
    icon: 'gitlab',
    category: 'Testing, DevOps & Tools',
    items: [
      'xUnit',
      'Moq',
      'Swagger / OpenAPI',
      'Postman',
      'Serilog',
      'Seq',
      'log4net',
      'New Relic',
      'GitLab CI/CD',
      'SonarQube',
      'IIS',
      'Git',
      'GitLab',
      'GitHub',
      'Visual Studio',
      'SSMS',
      'Figma',
      'ClickUp',
      'FileZilla',
      'SOLID Principles',
      'Agile / Scrum',
    ],
  },
  {
    id: 'ai-workflows',
    group: 'devops',
    icon: 'ai',
    category: 'AI-Assisted Workflows',
    items: [
      'Claude Code (DDS)',
      'Codex (LayJa)',
      'GitHub Copilot',
      'Cursor',
      'ChatGPT',
      'Perplexity',
    ],
  },
];

export const PORTRAITS: PortraitItem[] = [
  {
    id: 'colonnade',
    src: '/assets/aistudio/22-colonnade-stride-pose-bw_6c8383e1.jpg',
    title: 'Colonnade Stride',
    caption:
      'Architectural monochrome full-length portrait representing clarity of direction and deliberate engineering craft.',
    framing: 'Full-Length · Natural Daylight · Monochrome',
    aspectClass: 'md:col-span-2 md:row-span-2 aspect-[3/4] md:aspect-auto',
  },
  {
    id: 'jacket',
    src: '/assets/aistudio/15-buttoning-jacket-pose-bw_880a1c44.jpg',
    title: 'Precision & Readiness',
    caption:
      'Tailored studio study symbolizing rigorous validation, clean architecture, and production readiness.',
    framing: 'Upper Body · Key Light · Monochrome',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'cufflink',
    src: '/assets/aistudio/14-cufflink-adjustment-pose-bw_db56b00d.jpg',
    title: 'Attention to Detail',
    caption:
      'Measured focus on fine craftsmanship—mirroring SQL query tuning, indexing strategies, and RulesEngine precision.',
    framing: 'Three-Quarter · Stone Facade · Monochrome',
    aspectClass: 'aspect-[3/4]',
  },
];

export const EDUCATION = {
  degree: 'Bachelor of Computer Applications',
  institution: 'Hemchandracharya North Gujarat University (HNGU)',
  period: 'Apr 2023 – Mar 2026',
  languages: ['Hindi', 'Gujarati', 'English'],
  dateOfBirth: '23 August 2002',
  maritalStatus: 'Married',
};

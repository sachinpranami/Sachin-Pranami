import {type ReactNode} from 'react';

export type TechKey =
  | 'dotnet'
  | 'csharp'
  | 'angular'
  | 'typescript'
  | 'postgresql'
  | 'sqlserver'
  | 'efcore'
  | 'dapper'
  | 'mediatr'
  | 'rulesengine'
  | 'jwt'
  | 'xunit'
  | 'swagger'
  | 'github'
  | 'gitlab'
  | 'iis'
  | 'mongodb'
  | 'bootstrap'
  | 'html5'
  | 'pdf'
  | 'serilog'
  | 'ai';

export interface TechMeta {
  key: TechKey;
  name: string;
  role: string;
  filterQuery: string;
}

export const CORE_TECH_SHOWCASE: TechMeta[] = [
  {key: 'dotnet', name: 'ASP.NET Core (.NET 9 / 6)', role: 'REST APIs & Microservices', filterQuery: '.NET'},
  {key: 'csharp', name: 'C#', role: 'Core Backend Language', filterQuery: 'C#'},
  {key: 'angular', name: 'Angular (14 & 17)', role: 'Component Frontend UI', filterQuery: 'Angular'},
  {key: 'typescript', name: 'TypeScript & JS', role: 'Strongly Typed Client', filterQuery: 'TypeScript'},
  {key: 'postgresql', name: 'PostgreSQL', role: 'LayJa Relational Database', filterQuery: 'PostgreSQL'},
  {key: 'sqlserver', name: 'SQL Server & T-SQL', role: 'Procedures & Index Tuning', filterQuery: 'SQL Server'},
  {key: 'efcore', name: 'Entity Framework Core', role: 'ORM & Bulk Extensions', filterQuery: 'Entity Framework'},
  {key: 'dapper', name: 'Dapper Micro-ORM', role: 'High-Speed SQL Queries', filterQuery: 'Dapper'},
  {key: 'mediatr', name: 'CQRS & MediatR', role: 'Decoupled Request Flow', filterQuery: 'MediatR'},
  {key: 'rulesengine', name: 'Microsoft RulesEngine', role: 'JSON Claims Adjudication', filterQuery: 'RulesEngine'},
  {key: 'jwt', name: 'JWT & RBAC Auth', role: 'Tokens, Roles & Filters', filterQuery: 'JWT'},
  {key: 'xunit', name: 'xUnit & Moq', role: 'Automated API Testing', filterQuery: 'xUnit'},
  {key: 'swagger', name: 'Swagger & Postman', role: 'OpenAPI Docs & QA', filterQuery: 'Swagger'},
  {key: 'pdf', name: 'iText 7, Rotativa & EPPlus', role: 'EOB PDF & Excel Reports', filterQuery: 'iText'},
  {key: 'gitlab', name: 'GitLab CI/CD & GitHub', role: 'Pipelines & Code Review', filterQuery: 'GitLab'},
  {key: 'iis', name: 'IIS, Serilog & AI Tools', role: 'Hosting, Logs & Claude/Codex', filterQuery: 'IIS'},
];

interface TechLogoProps {
  tech: TechKey;
  className?: string;
}

export function TechLogo({tech, className = 'h-5 w-5'}: TechLogoProps) {
  switch (tech) {
    case 'dotnet':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="1.5" y="3.5" width="21" height="17" rx="4" fill="#512BD4" />
          <circle cx="5.4" cy="14.6" r="1.2" fill="#FFFFFF" />
          <path
            d="M8.1 15.6V8.6H9.6L12.6 13.4V8.6H14V15.6H12.5L9.5 10.8V15.6H8.1Z"
            fill="#FFFFFF"
          />
          <path
            d="M15.4 15.6V8.6H19.6V9.9H16.8V11.4H19.2V12.6H16.8V14.3H19.7V15.6H15.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'csharp':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 1.8L20.8 6.9V17.1L12 22.2L3.2 17.1V6.9L12 1.8Z"
            fill="#68217A"
          />
          <path
            d="M20.8 6.9L12 12L3.2 6.9L12 1.8L20.8 6.9Z"
            fill="#9B4F96"
            opacity="0.7"
          />
          <path
            d="M13.2 9.1C12.5 8.4 11.4 8.2 10.4 8.4C8.8 8.8 7.8 10.2 7.8 12C7.8 13.8 8.8 15.2 10.4 15.6C11.4 15.8 12.5 15.5 13.2 14.8"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M14.8 10.5H18.4M14.8 13.3H18.4M16 9.1L15.4 14.7M17.8 9.1L17.2 14.7"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'angular':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 2L20.8 5.1L19.4 16.8L12 21.8L4.6 16.8L3.2 5.1L12 2Z" fill="#DD0031" />
          <path d="M12 2V21.8L19.4 16.8L20.8 5.1L12 2Z" fill="#C3002F" />
          <path
            d="M12 5.2L6.9 16.5H8.9L9.9 13.9H14.1L15.1 16.5H17.1L12 5.2ZM13.3 12.2H10.7L12 8.9L13.3 12.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
          <path
            d="M6.3 11.4H12.1V13H10.1V19.2H8.3V13H6.3V11.4Z"
            fill="#FFFFFF"
          />
          <path
            d="M18.6 13.2C18 12.6 17.1 12.2 16 12.2C14.2 12.2 13 13.2 13 14.5C13 15.9 14.1 16.5 15.8 16.9C17 17.2 17.5 17.5 17.5 18.1C17.5 18.7 16.9 19.1 15.9 19.1C14.9 19.1 14 18.7 13.2 18L12.3 19.2C13.2 20 14.5 20.4 15.9 20.4C18 20.4 19.4 19.4 19.4 17.9C19.4 16.5 18.3 15.8 16.4 15.4C15.2 15.1 14.8 14.8 14.8 14.3C14.8 13.8 15.3 13.5 16.1 13.5C16.9 13.5 17.6 13.8 18.1 14.3L18.6 13.2Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M17.2 6.8C16.2 4.3 13.5 3 11.1 3.7C9.5 3.1 7.3 3.7 6 5.5C4.5 7.5 4.8 11 6.4 13.4C7.2 14.6 8.3 15.1 9.4 15V18.3C9.4 19.7 10.5 20.7 11.9 20.7C13.1 20.7 14 19.9 14.2 18.7L14.5 16.3C15.4 16.4 16.3 16 17 15.2C18.8 13.2 19 9.5 17.2 6.8Z"
            fill="#336791"
          />
          <circle cx="9.6" cy="8.4" r="1" fill="#FFFFFF" />
          <path
            d="M13 11.5C14.2 11.5 15.2 12.6 15.1 14.4C15 16.2 14.5 18.4 13 19"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M7.8 6.4C6.6 7.5 6.3 9.7 7.1 11.6"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );
    case 'sqlserver':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7.5" ry="2.8" fill="#CC2927" />
          <path
            d="M4.5 6V10.5C4.5 12 7.9 13.3 12 13.3C16.1 13.3 19.5 12 19.5 10.5V6"
            fill="#A91D1B"
          />
          <path
            d="M4.5 11.2V15.5C4.5 17 7.9 18.3 12 18.3C16.1 18.3 19.5 17 19.5 15.5V11.2"
            fill="#CC2927"
          />
          <path
            d="M4.5 16.2V19C4.5 20.5 7.9 21.8 12 21.8C16.1 21.8 19.5 20.5 19.5 19V16.2"
            fill="#8F1715"
          />
          <path
            d="M8.5 8.5H15.5"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );
    case 'efcore':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="3.5" width="8.5" height="6.5" rx="1.8" fill="#512BD4" />
          <rect x="13" y="14" width="8.5" height="6.5" rx="1.8" fill="#10B981" />
          <path d="M5 6.8H8.5M15.5 17.2H19" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          <path
            d="M11 6.8H16.2C17.1 6.8 17.8 7.5 17.8 8.4V14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6.8 10V15.6C6.8 16.5 7.5 17.2 8.4 17.2H13"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeDasharray="2.2 2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'dapper':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#0F172A" stroke="#10B981" strokeWidth="1.4" />
          <path
            d="M13.6 4.8L6.8 13.3H11.6L10.4 19.2L17.4 10.6H12.5L13.6 4.8Z"
            fill="#10B981"
          />
        </svg>
      );
    case 'mediatr':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="5.2" cy="12" r="2.8" fill="#0EA5E9" />
          <circle cx="18.8" cy="6.2" r="2.6" fill="#6366F1" />
          <circle cx="18.8" cy="17.8" r="2.6" fill="#14B8A6" />
          <path
            d="M7.9 10.9L16.3 7.2M7.9 13.1L16.3 16.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'rulesengine':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3.5" width="7.5" height="5.2" rx="1.3" fill="#0078D4" />
          <rect x="13.5" y="3.5" width="7.5" height="5.2" rx="1.3" fill="#0EA5E9" />
          <rect x="8.2" y="15.3" width="7.6" height="5.2" rx="1.3" fill="#0078D4" />
          <path
            d="M6.8 8.7V12H17.2V8.7M12 12V15.3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="var(--accent)" />
        </svg>
      );
    case 'jwt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#111827" />
          <path d="M12 4.5V9.3M12 14.7V19.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5.5 8.2L9.7 10.6M14.3 13.4L18.5 15.8" stroke="#00F2E6" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M18.5 8.2L14.3 10.6M9.7 13.4L5.5 15.8" stroke="#FB015B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'xunit':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#15803D" />
          <path
            d="M8.4 8.4L15.6 15.6M15.6 8.4L8.4 15.6"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="17.8" cy="6.2" r="2.5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1" />
        </svg>
      );
    case 'swagger':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="#85EA2D" />
          <path
            d="M9.6 7.8C8.3 7.8 8.3 9.1 8.3 10.3C8.3 11.4 7.1 12 7.1 12C7.1 12 8.3 12.6 8.3 13.7C8.3 14.9 8.3 16.2 9.6 16.2"
            stroke="#173647"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M14.4 7.8C15.7 7.8 15.7 9.1 15.7 10.3C15.7 11.4 16.9 12 16.9 12C16.9 12 15.7 12.6 15.7 13.7C15.7 14.9 15.7 16.2 14.4 16.2"
            stroke="#173647"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="10.5" cy="12" r="0.8" fill="#173647" />
          <circle cx="12" cy="12" r="0.8" fill="#173647" />
          <circle cx="13.5" cy="12" r="0.8" fill="#173647" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017C2 16.442 4.865 20.197 8.839 21.522C9.339 21.615 9.521 21.305 9.521 21.039C9.521 20.801 9.512 20.171 9.508 19.335C6.726 19.941 6.139 17.991 6.139 17.991C5.684 16.834 5.029 16.526 5.029 16.526C4.121 15.905 5.098 15.918 5.098 15.918C6.101 15.988 6.629 16.95 6.629 16.95C7.521 18.479 8.97 18.037 9.541 17.781C9.632 17.134 9.89 16.693 10.176 16.443C7.955 16.191 5.62 15.331 5.62 11.494C5.62 10.401 6.01 9.507 6.649 8.807C6.546 8.554 6.203 7.535 6.747 6.156C6.747 6.156 7.587 5.887 9.497 7.183C10.295 6.961 11.151 6.85 12.001 6.846C12.851 6.85 13.706 6.961 14.505 7.183C16.414 5.887 17.253 6.156 17.253 6.156C17.798 7.535 17.455 8.554 17.353 8.807C17.993 9.507 18.381 10.401 18.381 11.494C18.381 15.341 16.042 16.188 13.814 16.435C14.173 16.744 14.492 17.356 14.492 18.291C14.492 19.631 14.48 20.713 14.48 21.039C14.48 21.307 14.66 21.621 15.168 21.521C19.138 20.193 22 16.44 22 12.017C22 6.484 17.523 2 12 2Z"
          />
        </svg>
      );
    case 'gitlab':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 21L15.4 10.6H8.6L12 21Z" fill="#E24329" />
          <path d="M12 21L8.6 10.6H3.8L12 21Z" fill="#FC6D26" />
          <path d="M3.8 10.6L2.7 13.9C2.6 14.2 2.7 14.6 3 14.8L12 21L3.8 10.6Z" fill="#FCA326" />
          <path d="M3.8 10.6H8.6L6.5 4.2C6.4 3.9 5.9 3.9 5.8 4.2L3.8 10.6Z" fill="#E24329" />
          <path d="M12 21L15.4 10.6H20.2L12 21Z" fill="#FC6D26" />
          <path d="M20.2 10.6L21.3 13.9C21.4 14.2 21.3 14.6 21 14.8L12 21L20.2 10.6Z" fill="#FCA326" />
          <path d="M20.2 10.6H15.4L17.5 4.2C17.6 3.9 18.1 3.9 18.2 4.2L20.2 10.6Z" fill="#E24329" />
        </svg>
      );
    case 'iis':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.2" fill="#0078D4" />
          <ellipse cx="12" cy="12" rx="4.2" ry="9.2" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M3.2 9.2H20.8M3.2 14.8H20.8" stroke="#FFFFFF" strokeWidth="1.4" />
        </svg>
      );
    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8C15.7 6.8 16.8 11.4 16.4 14.7C16.1 17.3 13.9 19.3 12 21.2C10.1 19.3 7.9 17.3 7.6 14.7C7.2 11.4 8.3 6.8 12 2.8Z"
            fill="#47A248"
          />
          <path d="M12 6.5V21.5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'bootstrap':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="3" width="19" height="18" rx="4" fill="#7952B3" />
          <path
            d="M9 17V7H12.8C14.3 7 15.2 7.8 15.2 9.1C15.2 10.1 14.6 10.8 13.8 11.2C14.9 11.5 15.6 12.4 15.6 13.6C15.6 15.1 14.5 16 12.7 16H9V17Z"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 3L5 19.5L12 21.5L19 19.5L20.5 3H3.5Z" fill="#E34F26" />
          <path d="M12 4.5V19.9L17.6 18.3L18.8 4.5H12Z" fill="#EF652A" />
          <path
            d="M7.5 7.5H16.5L16.3 9.5H9.6L9.8 11.5H16.1L15.6 16.5L12 17.5L8.4 16.5L8.2 14H10.1L10.3 15.1L12 15.6L13.7 15.1L13.9 13.4H8L7.5 7.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'pdf':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 3.5H14.5L19 8V20.5H5V3.5Z" fill="#DC2626" />
          <path d="M14.5 3.5V8H19L14.5 3.5Z" fill="#FCA5A5" />
          <path
            d="M7.8 15.5V11.2H9.8C10.8 11.2 11.3 11.7 11.3 12.5C11.3 13.3 10.8 13.8 9.8 13.8H7.8M13.2 15.5V11.2H16.2M13.2 13.3H15.4"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'serilog':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="3.5" width="19" height="17" rx="3.5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <path
            d="M5.5 14L9 10L12.5 13.5L18.5 7.5"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="3.5" fill="#D97706" />
          <path
            d="M12 8.2L13.1 10.9L15.8 12L13.1 13.1L12 15.8L10.9 13.1L8.2 12L10.9 10.9L12 8.2Z"
            fill="#FFFFFF"
          />
          <path
            d="M9 2.5V5M15 2.5V5M9 19V21.5M15 19V21.5M2.5 9H5M2.5 15H5M19 9H21.5M19 15H21.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function BrandMonogram({className = 'h-7 w-7'}: {className?: string}) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="var(--btn-bg)" stroke="var(--card-border)" strokeWidth="1.2" />
      <path
        d="M9 21V11H13.5C15.2 11 16.2 12 16.2 13.6C16.2 15.2 15.2 16.2 13.5 16.2H9"
        stroke="var(--btn-text)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M23 12.2C22.4 11.4 21.4 11 20.3 11C18.8 11 17.8 11.9 17.8 13.1C17.8 14.3 18.8 14.9 20.5 15.4C22.2 15.9 23.2 16.6 23.2 18C23.2 19.6 22 20.8 20.1 20.8C18.9 20.8 17.8 20.3 17.1 19.5"
        stroke="var(--accent)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DomainIconBadge({
  icon,
  label,
}: {
  icon: TechKey;
  label: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--card-border)] bg-[var(--canvas-bg)] text-[var(--card-text)]">
        <TechLogo tech={icon} className="h-4 w-4" />
      </span>
      <span>{label}</span>
    </span>
  );
}

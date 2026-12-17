export interface DurationBreakdown {
  years: number;
  months: number;
  totalMonths: number;
  label: string;
  compact: string;
  yearsMonthsShort: string;
}

/**
 * Calculates calendar years and months from a YYYY-MM start date to an end date (or today).
 */
export function calculateDuration(
  startYear: number,
  startMonth: number,
  endYear?: number,
  endMonth?: number,
  referenceDate: Date = new Date()
): DurationBreakdown {
  const targetYear = endYear ?? referenceDate.getFullYear();
  const targetMonth = endMonth ?? referenceDate.getMonth() + 1;

  let totalMonths = (targetYear - startYear) * 12 + (targetMonth - startMonth);
  if (totalMonths < 1) totalMonths = 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);

  const label = parts.join(' ');
  const compact =
    years > 0 && months > 0
      ? `${years}.${Math.floor((months / 12) * 10)}+ Yrs`
      : years > 0
        ? `${years} ${years === 1 ? 'Year' : 'Years'}`
        : `${months} ${months === 1 ? 'Month' : 'Months'}`;

  const yearsMonthsShort =
    months > 0 ? `${years}.${months}` : `${years}`;

  return {
    years,
    months,
    totalMonths,
    label,
    compact,
    yearsMonthsShort,
  };
}

export function formatCurrentMonthYear(referenceDate: Date = new Date()): string {
  return referenceDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getResumeExperienceSummary(referenceDate: Date = new Date()) {
  // Earliest work start date from resume: IT Intern started April 2022
  const totalCareer = calculateDuration(2022, 4, undefined, undefined, referenceDate);
  // Full-time ASP.NET Core Developer (Dental Decision Support System): April 2023 – Present
  const fullTimeDds = calculateDuration(2023, 4, undefined, undefined, referenceDate);
  // Full-Stack Angular & .NET 9 (LayJa): October 2025 – Present
  const layjaStack = calculateDuration(2025, 10, undefined, undefined, referenceDate);
  // Internship: April 2022 – April 2023
  const internship = calculateDuration(2022, 4, 2023, 4, referenceDate);

  return {
    totalCareer,
    fullTimeDds,
    layjaStack,
    internship,
    asOfDate: formatCurrentMonthYear(referenceDate),
  };
}

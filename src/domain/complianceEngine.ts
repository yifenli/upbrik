import type { Course, Enrollment, User } from './types';

export interface UserComplianceRow {
  user: User;
  completedHours: number;
  statutoryHours: number;
  isCompliant: boolean;
  overdueCount: number;
  expiringSoonCount: number;
}

export interface ComplianceSummary {
  totalUsers: number;
  compliantUserCount: number;
  complianceRatePct: number;
  totalCompletedHours: number;
  overdueEnrollmentsCount: number;
  expiringSoonCount: number;
  avgL1Rating: number;
  avgL2GainPct: number;
  rows: UserComplianceRow[];
}

function diffDays(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00Z`).getTime();
  const to = new Date(`${toIso}T00:00:00Z`).getTime();
  return Math.floor((to - from) / (1000 * 60 * 60 * 24));
}

export function calculateComplianceSummary(
  users: User[],
  courses: Course[],
  enrollments: Enrollment[],
  requiredAnnualHours: number,
  asOfDate: string
): ComplianceSummary {
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const activeUsers = users.filter((u) => u.status === 'active');

  let totalCompletedHours = 0;
  let overdueEnrollmentsCount = 0;
  let expiringSoonCount = 0;

  const rows: UserComplianceRow[] = activeUsers.map((user) => {
    const userEnrollments = enrollments.filter((e) => e.userId === user.id);
    let completedHours = 0;
    let statutoryHours = 0;
    let userOverdue = 0;
    let userExpiring = 0;

    for (const en of userEnrollments) {
      const course = courseMap.get(en.courseId);
      if (!course) continue;
      if (en.status === 'completed') {
        completedHours += course.durationHours;
        if (course.isStatutory) statutoryHours += course.durationHours;
      }
      if (en.status === 'overdue') {
        userOverdue += 1;
      }
      if (en.expiresAt) {
        const daysLeft = diffDays(asOfDate, en.expiresAt);
        if (daysLeft >= 0 && daysLeft <= 30) {
          userExpiring += 1;
        }
      }
    }

    totalCompletedHours += completedHours;
    overdueEnrollmentsCount += userOverdue;
    expiringSoonCount += userExpiring;

    return {
      user,
      completedHours: Math.round(completedHours * 10) / 10,
      statutoryHours: Math.round(statutoryHours * 10) / 10,
      isCompliant: completedHours >= requiredAnnualHours && userOverdue === 0,
      overdueCount: userOverdue,
      expiringSoonCount: userExpiring,
    };
  });

  const compliantUserCount = rows.filter((r) => r.isCompliant).length;
  const complianceRatePct =
    activeUsers.length > 0
      ? Math.round((compliantUserCount / activeUsers.length) * 1000) / 10
      : 0;

  const l1Scores = enrollments
    .map((e) => e.l1Rating)
    .filter((v): v is number => typeof v === 'number');
  const avgL1Rating =
    l1Scores.length > 0
      ? Math.round((l1Scores.reduce((a, b) => a + b, 0) / l1Scores.length) * 10) / 10
      : 0;

  const l2Gains = enrollments
    .filter(
      (e) =>
        typeof e.l2PreScore === 'number' && typeof e.l2PostScore === 'number'
    )
    .map((e) => (e.l2PostScore as number) - (e.l2PreScore as number));
  const avgL2GainPct =
    l2Gains.length > 0
      ? Math.round((l2Gains.reduce((a, b) => a + b, 0) / l2Gains.length) * 10) / 10
      : 0;

  return {
    totalUsers: activeUsers.length,
    compliantUserCount,
    complianceRatePct,
    totalCompletedHours: Math.round(totalCompletedHours * 10) / 10,
    overdueEnrollmentsCount,
    expiringSoonCount,
    avgL1Rating,
    avgL2GainPct,
    rows,
  };
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

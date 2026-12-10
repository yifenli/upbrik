import type { AssignmentRule, Enrollment, OrgUnit, User } from './types';

function collectDescendantOrgUnitIds(rootIds: string[], orgUnits: OrgUnit[]): Set<string> {
  const result = new Set<string>(rootIds);
  let added = true;
  while (added) {
    added = false;
    for (const ou of orgUnits) {
      if (ou.parentId && result.has(ou.parentId) && !result.has(ou.id)) {
        result.add(ou.id);
        added = true;
      }
    }
  }
  return result;
}

function diffDays(fromIsoDate: string, toIsoDate: string): number {
  const from = new Date(`${fromIsoDate}T00:00:00Z`).getTime();
  const to = new Date(`${toIsoDate}T00:00:00Z`).getTime();
  return Math.floor((to - from) / (1000 * 60 * 60 * 24));
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function evaluateDynamicAssignmentRule(
  rule: AssignmentRule,
  users: User[],
  orgUnits: OrgUnit[],
  asOfDate: string
): User[] {
  const { divisionIds, locationIds, gradeIds, roleFilter, maxTenureDays } = rule.criteria;

  const allowedDivisions =
    divisionIds && divisionIds.length > 0
      ? collectDescendantOrgUnitIds(divisionIds, orgUnits)
      : null;

  return users.filter((user) => {
    if (user.status !== 'active') return false;
    if (allowedDivisions && !allowedDivisions.has(user.divisionId)) return false;
    if (locationIds && locationIds.length > 0 && !locationIds.includes(user.locationId)) {
      return false;
    }
    if (gradeIds && gradeIds.length > 0 && !gradeIds.includes(user.gradeId)) {
      return false;
    }
    if (roleFilter && roleFilter.length > 0 && !roleFilter.includes(user.role)) {
      return false;
    }
    if (typeof maxTenureDays === 'number' && maxTenureDays > 0) {
      const tenure = diffDays(user.hireDate, asOfDate);
      if (tenure < 0 || tenure > maxTenureDays) return false;
    }
    return true;
  });
}

export function buildNewEnrollmentsFromRule(
  rule: AssignmentRule,
  users: User[],
  orgUnits: OrgUnit[],
  existingEnrollments: Enrollment[],
  asOfDate: string
): Enrollment[] {
  const matchedUsers = evaluateDynamicAssignmentRule(rule, users, orgUnits, asOfDate);
  const dueDate = addDays(asOfDate, rule.dueInDays);

  const newEnrollments: Enrollment[] = [];
  for (const user of matchedUsers) {
    const alreadyActiveOrDone = existingEnrollments.some(
      (en) =>
        en.userId === user.id &&
        en.courseId === rule.courseId &&
        (en.status === 'assigned' ||
          en.status === 'in_progress' ||
          en.status === 'completed' ||
          en.status === 'exempted')
    );
    if (alreadyActiveOrDone) continue;

    newEnrollments.push({
      id: `en-${rule.id}-${user.id}-${asOfDate}`,
      userId: user.id,
      courseId: rule.courseId,
      ruleId: rule.id,
      status: 'assigned',
      progressPct: 0,
      assignedAt: asOfDate,
      dueDate,
    });
  }

  return newEnrollments;
}

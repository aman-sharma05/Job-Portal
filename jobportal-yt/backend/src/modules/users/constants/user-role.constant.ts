export const userRoles = ["student", "recruiter"] as const;
export type UserRole = typeof userRoles[number];

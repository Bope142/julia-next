export type UserRole = 'admin' | 'manager' | 'member';

export type UserStatus = 'active' | 'inactive' | 'pending';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  title?: string;
  initials: string;
  avatarColor: string;
  crCount: number;
  lastActive: string;
  createdAt: string;
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrateur',
  manager: 'Manager',
  member: 'Membre',
};

import { CURRENT_USER, MOCK_USERS } from '@/lib/mock/users';
import type { User } from '@/lib/types';

export function getCurrentUser(): User {
  return CURRENT_USER;
}

export function getUsers(): User[] {
  return MOCK_USERS;
}

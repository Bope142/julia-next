import {
  MOCK_ADMIN_USERS,
  MOCK_ADMIN_KPIS,
  MOCK_ADMIN_ACTIVITIES,
  MOCK_TOP_USERS,
} from '@/lib/mock/admin';
import type { AdminUser, AdminKpi, AdminActivity } from '@/lib/types';

export function getAdminUsers(): AdminUser[] {
  return MOCK_ADMIN_USERS;
}

export function getAdminKpis(): AdminKpi[] {
  return MOCK_ADMIN_KPIS;
}

export function getAdminActivities(): AdminActivity[] {
  return MOCK_ADMIN_ACTIVITIES;
}

export function getTopUsers(): typeof MOCK_TOP_USERS {
  return MOCK_TOP_USERS;
}

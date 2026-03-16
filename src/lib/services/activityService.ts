import { MOCK_ACTIVITIES } from '@/lib/mock/activity';
import type { Activity } from '@/lib/types';

export function getActivities(): Activity[] {
  return MOCK_ACTIVITIES;
}

export type ActivityType = 'cr_created' | 'cr_validated' | 'cr_shared' | 'comment' | 'task_completed' | 'user_joined';

export interface Activity {
  id: string;
  type: ActivityType;
  user: {
    name: string;
    initials: string;
    color: string;
  };
  description: string;
  target?: string;
  timestamp: string;
}

export type NotificationType = 'validation' | 'generation' | 'deadline' | 'document' | 'mention' | 'recording' | 'invitation';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  read: boolean;
  iconBg: string;
  iconColor: string;
  actionLabel?: string;
  actionHref?: string;
}

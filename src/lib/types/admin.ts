export interface AdminUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  color: string;
  role: 'admin' | 'manager' | 'member' | 'pending';
  status: 'online' | 'offline' | 'pending';
  lastActivity: string;
  crsCreated: number;
}

export interface AdminKpi {
  label: string;
  value: string | number;
  change: string;
  changePositive: boolean;
}

export interface AdminActivity {
  id: string;
  text: string;
  time: string;
  iconBg: string;
  iconColor: string;
  iconType: string;
}

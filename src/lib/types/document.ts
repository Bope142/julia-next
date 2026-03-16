export interface DocFolder {
  id: string;
  name: string;
  count: number;
  iconBg: string;
  iconColor: string;
}

export interface DocFile {
  id: string;
  name: string;
  ext: string;
  extLabel: string;
  subtitle: string;
  size: string;
  modified: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  tagColor: string;
  tagBg: string;
  iconBg: string;
  iconColor: string;
}

export const ROLE_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  admin: { bg: 'var(--accent-glow)', color: 'var(--accent-light)', label: 'Admin' },
  manager: { bg: 'var(--blue-bg)', color: 'var(--blue)', label: 'Manager' },
  member: { bg: 'var(--green-bg)', color: 'var(--green)', label: 'Membre' },
  pending: { bg: 'var(--orange-bg)', color: 'var(--orange)', label: 'En attente' },
};

export const colors = {
  bg: '#0b1120',
  card: '#161f33',
  cardAlt: '#1b2740',
  border: '#2a3954',
  text: '#f1f5f9',
  muted: '#94a3b8',
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  accent: '#22d3ee',
  green: '#22c55e',
  greenDim: '#14532d',
  red: '#f43f5e',
  redDim: '#4c1d24',
  amber: '#f59e0b',
  inputBg: '#0b1220',
};

// Palette for avatar backgrounds, picked deterministically per name.
const AVATAR_COLORS = [
  '#6366f1',
  '#22d3ee',
  '#f59e0b',
  '#22c55e',
  '#f43f5e',
  '#a855f7',
  '#0ea5e9',
  '#ec4899',
];

export function avatarColor(name = '') {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function money(n) {
  const v = Number(n) || 0;
  return '₹' + v.toLocaleString('en-IN', {minimumFractionDigits: 0});
}

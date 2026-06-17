export const colors = {
  bg: '#0f172a',
  card: '#1e293b',
  border: '#334155',
  text: '#f1f5f9',
  muted: '#94a3b8',
  primary: '#3b82f6',
  green: '#22c55e',
  red: '#ef4444',
  inputBg: '#0b1220',
};

export function money(n) {
  const v = Number(n) || 0;
  return '₹' + v.toLocaleString('en-IN', {minimumFractionDigits: 0});
}

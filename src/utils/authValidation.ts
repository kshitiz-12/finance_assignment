export function isValidEmail(s: string): boolean {
  const t = s.trim();
  if (!t) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t);
}

export function validatePassword(p: string, min = 6): boolean {
  return p.length >= min;
}

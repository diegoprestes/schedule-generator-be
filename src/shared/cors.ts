export function parseCorsOrigin(value: string | undefined): string[] {
  const raw = value ?? 'http://localhost:5173';
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

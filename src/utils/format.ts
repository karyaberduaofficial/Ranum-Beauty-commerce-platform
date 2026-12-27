export function formatIDR(value: number): string {
  const abs = Math.abs(Math.round(value));
  const formatted = new Intl.NumberFormat('id-ID').format(abs);
  return `${value < 0 ? '-' : ''}Rp${formatted}`;
}

export function formatShortIDR(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${Math.round(abs / 1_000)} rb`;
  }
  return formatIDR(value);
}

export function daysUntil(isoDate: string): number {
  const target = new Date(isoDate).getTime();
  const now = new Date('2026-12-27T00:00:00+07:00').getTime();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function formatDateID(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function nowTimestampID(): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

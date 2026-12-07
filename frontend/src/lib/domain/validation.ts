export function assertNonNegativeSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer.`);
  }
}

export function assertPositiveSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive safe integer.`);
  }
}

export function assertFiniteNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a finite non-negative number.`);
  }
}

export function assertDate(value: number | Date, label: string): number {
  const timestamp = value instanceof Date ? value.getTime() : value;
  if (!Number.isFinite(timestamp)) {
    throw new RangeError(`${label} must be a valid timestamp.`);
  }
  return timestamp;
}

export function assertDateString(value: string, label: string): void {
  const parsed = Date.parse(`${value}T00:00:00Z`);
  const normalized = Number.isNaN(parsed) ? "" : new Date(parsed).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || normalized !== value) {
    throw new RangeError(`${label} must be a date in YYYY-MM-DD format.`);
  }
}

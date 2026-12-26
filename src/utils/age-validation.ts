const minimumAge = 18;

/** Age eligibility uses the calendar birth year, regardless of month or day. */
export function latestAdultBirthDate(today = new Date()): Date {
  return new Date(today.getFullYear() - minimumAge, 11, 31, 23, 59, 59, 999);
}

export function isAdultBirthDate(birthDate: Date, today = new Date()): boolean {
  return !Number.isNaN(birthDate.getTime()) &&
    birthDate.getFullYear() <= today.getFullYear() - minimumAge;
}

export function parseBirthDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return null;
  const [day, month, year] = value.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() + 1 === month && date.getDate() === day
    ? date
    : null;
}

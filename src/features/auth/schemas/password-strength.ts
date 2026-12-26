export const MIN_STRONG_PASSWORD_LENGTH = 8;

type PasswordStrength = "empty" | "weak" | "medium" | "strong";

export function assessPassword(value: string) {
  const password = value.trim();
  const length = Array.from(password).length;
  const characterGroups = {
    lowercase: /\p{Ll}/u.test(password),
    uppercase: /\p{Lu}/u.test(password),
    digit: /\p{N}/u.test(password),
    symbol: /[\p{P}\p{S}]/u.test(password),
  };
  const meetsLength = length >= MIN_STRONG_PASSWORD_LENGTH;
  const meetsLetterCases = characterGroups.lowercase && characterGroups.uppercase;
  const metCriteria = [
    meetsLength,
    characterGroups.digit,
    meetsLetterCases,
    characterGroups.symbol,
  ].filter(Boolean).length;

  const level: PasswordStrength = !value
    ? "empty"
    : metCriteria === 4
      ? "strong"
      : metCriteria >= 2
        ? "medium"
        : "weak";

  return {
    level,
    characterGroups,
    meetsLength,
    meetsLetterCases,
    metCriteria,
  };
}

export function isStrongPassword(password: string) {
  return assessPassword(password).level === "strong";
}

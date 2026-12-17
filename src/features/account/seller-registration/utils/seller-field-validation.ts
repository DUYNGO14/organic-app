// Registration numbers are printed as compact codes. Spaces and punctuation
// are excluded, while household codes may contain both letters and digits.
const registrationCodePattern = /^[A-Za-z0-9]+$/;

// Vietnamese addresses commonly contain house numbers such as 12/3 or 12-14,
// and commas or periods separating street and ward names.
const addressPattern = /^(?=.*\p{L})[\p{L}\p{M}\p{N}]+(?:[\s/,.-]+[\p{L}\p{M}\p{N}]+)*$/u;

// 10 digits for an independent entity, 10-3 for a dependent unit. A 12-digit
// personal identifier is also accepted for household businesses.
const taxCodePattern = /^(?:\d{10}|\d{12}|\d{13}|\d{10}-\d{3})$/;

export const isRegistrationCode = (value: string) => registrationCodePattern.test(value);
export const isVietnameseAddress = (value: string) => addressPattern.test(value);
export const isVietnamTaxCode = (value: string) => taxCodePattern.test(value);

/**
 * Currency formatting for Bangladeshi Taka (৳ BDT)
 */
export function formatBDT(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return "৳0";
  }
  return `৳${Math.round(amount).toLocaleString("en-BD")}`;
}

/**
 * Format date in Asia/Dhaka timezone with English & Bengali readability
 */
export function formatDhakaDate(dateInput: Date | string | number | null | undefined): string {
  if (!dateInput) return "N/A";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "N/A";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatDhakaDateOnly(dateInput: Date | string | number | null | undefined): string {
  if (!dateInput) return "N/A";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "N/A";

  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

/**
 * Standardize Bangladeshi phone numbers (01XXXXXXXXX)
 */
export function normalizePhone(input: string): string {
  const digitsOnly = input.replace(/\D/g, "");
  if (digitsOnly.startsWith("880")) {
    return digitsOnly.substring(2);
  }
  return digitsOnly;
}

export function isValidBDPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return /^01[3-9]\d{8}$/.test(normalized);
}

/**
 * Clean slug generation
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

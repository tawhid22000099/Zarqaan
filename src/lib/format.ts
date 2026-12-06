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
 * Format phone number for WhatsApp international URL (8801XXXXXXXXX)
 */
export function formatWhatsAppNumber(input: string | null | undefined): string {
  if (!input) return "8801333474848";
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length >= 13) {
    return digits;
  }
  if (digits.startsWith("0")) {
    return `88${digits}`;
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return `880${digits}`;
  }
  return digits.length > 0 ? digits : "8801333474848";
}

export function buildWhatsAppUrl(phone: string | null | undefined, message?: string): string {
  const cleanPhone = formatWhatsAppNumber(phone);
  const textParam = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${cleanPhone}${textParam}`;
}

/**
 * Bengali Day & Month Names for Rokomari-style Estimated Delivery
 */
const BENGALI_DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BENGALI_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"
];

function toBengaliNumerals(input: number | string): string {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(input).replace(/[0-9]/g, (w) => digits[parseInt(w, 10)]);
}

export interface EstimatedDeliveryInfo {
  dhakaDate: string; // e.g. "শুক্রবার, ২১ নভেম্বর"
  outsideDhakaDate: string; // e.g. "রবিবার, ২৩ নভেম্বর"
  rangeText: string; // e.g. "শুক্রবার, ২১ নভেম্বর – রবিবার, ২৩ নভেম্বর"
  daysRemainingText: string; // e.g. "২ থেকে ৪ কার্যদিবসের মধ্যে"
}

export function getEstimatedDeliveryInfo(): EstimatedDeliveryInfo {
  const now = new Date();
  // Dhaka time offset +6
  const dhakaTime = new Date(now.getTime() + (6 * 60 + now.getTimezoneOffset()) * 60000);

  // Delivery Inside Dhaka (typically 2 days)
  const d1 = new Date(dhakaTime);
  d1.setDate(d1.getDate() + 2);

  // Delivery Outside Dhaka (typically 4 days)
  const d2 = new Date(dhakaTime);
  d2.setDate(d2.getDate() + 4);

  const day1Name = BENGALI_DAYS[d1.getDay()];
  const date1Num = toBengaliNumerals(d1.getDate());
  const month1Name = BENGALI_MONTHS[d1.getMonth()];
  const dhakaText = `${day1Name}, ${date1Num} ${month1Name}`;

  const day2Name = BENGALI_DAYS[d2.getDay()];
  const date2Num = toBengaliNumerals(d2.getDate());
  const month2Name = BENGALI_MONTHS[d2.getMonth()];
  const outsideText = `${day2Name}, ${date2Num} ${month2Name}`;

  return {
    dhakaDate: dhakaText,
    outsideDhakaDate: outsideText,
    rangeText: `${dhakaText} থেকে ${outsideText}`,
    daysRemainingText: "২-৪ কার্যদিবসের মধ্যে",
  };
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

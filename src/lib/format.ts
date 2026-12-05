import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats integer price in Uzbek Soums with thin space grouping, e.g. "280 000 сум".
 */
export function formatUzs(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  const grouped = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${grouped} сум`;
}

/**
 * Formats user input into Uzbekistan phone mask: +998 (XX) XXX-XX-XX
 */
export function formatUzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  let body = digits;
  if (body.startsWith("998")) {
    body = body.slice(3);
  }
  body = body.slice(0, 9);

  if (body.length === 0) return "+998 ";
  if (body.length <= 2) return `+998 (${body}`;
  if (body.length <= 5) return `+998 (${body.slice(0, 2)}) ${body.slice(2)}`;
  if (body.length <= 7) {
    return `+998 (${body.slice(0, 2)}) ${body.slice(2, 5)}-${body.slice(5)}`;
  }
  return `+998 (${body.slice(0, 2)}) ${body.slice(2, 5)}-${body.slice(5, 7)}-${body.slice(7, 9)}`;
}

/**
 * Validates strict Uzbekistan mobile/landline number format (+998 + 9 digits).
 */
export function isValidUzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("998");
}

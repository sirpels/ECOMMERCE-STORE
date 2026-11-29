export const WHATSAPP_NUMBER_PATTERN = /^[1-9]\d{7,14}$/;
export const BUSINESS_WHATSAPP_NUMBER = "2347066814272";

export function resolveWhatsAppNumber(): string | null {
  return WHATSAPP_NUMBER_PATTERN.test(BUSINESS_WHATSAPP_NUMBER)
    ? BUSINESS_WHATSAPP_NUMBER
    : null;
}

export function buildWhatsAppUrl(number: string, text: string): string | null {
  if (!WHATSAPP_NUMBER_PATTERN.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function isValidWhatsAppNumber(value: string): boolean {
  return WHATSAPP_NUMBER_PATTERN.test(value);
}
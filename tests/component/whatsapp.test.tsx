import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  isValidWhatsAppNumber,
  resolveWhatsAppNumber,
  WHATSAPP_NUMBER_PATTERN,
} from "../../lib/whatsapp";

describe("whatsapp helper", () => {
  it("resolves the business WhatsApp number", () => {
    const number = resolveWhatsAppNumber();
    expect(number).toBe("2347066814272");
  });

  it("validates the business number against the pattern", () => {
    expect(WHATSAPP_NUMBER_PATTERN.test("2347066814272")).toBe(true);
  });

  it("builds a WhatsApp URL with encoded text", () => {
    const url = buildWhatsAppUrl("2347066814272", "Hello, I'm interested.");
    expect(url).toBe("https://wa.me/2347066814272?text=Hello%2C%20I'm%20interested.");
  });

  it("returns null for an invalid number", () => {
    const url = buildWhatsAppUrl("invalid", "Hello");
    expect(url).toBe(null);
  });

  it("validates number formats", () => {
    expect(isValidWhatsAppNumber("2347066814272")).toBe(true);
    expect(isValidWhatsAppNumber("14155552671")).toBe(true);
    expect(isValidWhatsAppNumber("123")).toBe(false);
    expect(isValidWhatsAppNumber("+2347066814272")).toBe(false);
    expect(isValidWhatsAppNumber("")).toBe(false);
  });
});
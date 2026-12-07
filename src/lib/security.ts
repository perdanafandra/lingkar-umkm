import crypto from "crypto";

const SECRET = process.env.QR_HMAC_SECRET || "dev-secret-key";

export function createSignedQrToken(cardId: string, tenantId: string): string {
  const payload = `${cardId}.${tenantId}`;
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex").slice(0, 16);
  return `LK-${payload}-${sig}`;
}

export function generateManualCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function getLoyaltyCookieName(slug: string): string {
  return `lk_card_${slug}`;
}

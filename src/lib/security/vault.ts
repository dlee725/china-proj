import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

const ALGO = "aes-256-gcm";
const KEY_VERSION = "v1";

function getVaultKey(): Buffer {
  const secret =
    process.env.VAULT_ENCRYPTION_KEY ??
    "dev-only-local-vault-key-change-in-production-32b";
  return createHash("sha256").update(secret).digest();
}

export function encryptVaultField(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGO, getVaultKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${KEY_VERSION}:${iv.toString("base64")}:${authTag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptVaultField(ciphertext: string): string {
  const parts = ciphertext.split(":");
  if (parts.length !== 4) {
    throw new Error("Invalid vault ciphertext format");
  }
  const [, ivB64, tagB64, dataB64] = parts;
  const decipher = createDecipheriv(ALGO, getVaultKey(), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

/**
 * Enforces mandatory 14-day post-trip auto-purge timestamp.
 */
export function computePurgeAfterIso(tripEndDateYmd: string): string {
  const base = new Date(`${tripEndDateYmd}T23:59:59Z`);
  base.setUTCDate(base.getUTCDate() + 14);
  return base.toISOString();
}

export function maskPassport(passportNumber: string): string {
  const clean = passportNumber.trim();
  if (clean.length <= 4) return "****";
  return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
}

export function maskName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts
    .map((p) => {
      const clean = p.replace(/[^A-Za-z\u4e00-\u9fff]/g, "");
      if (clean.length === 0) return "";
      if (clean.length === 1) return "*";
      return `${clean[0]}***`;
    })
    .filter(Boolean)
    .join(" ");
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return "***";
  const prefix = local.length <= 2 ? local[0] : local.slice(0, 2);
  return `${prefix}***@${domain}`;
}

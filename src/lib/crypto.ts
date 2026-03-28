/**
 * PBKDF2-based PIN hashing with random salt.
 * 
 * A 4-digit PIN has only 10,000 possibilities. Without PBKDF2's iteration cost,
 * an attacker could brute-force all hashes in <1ms. With 200,000 iterations,
 * each attempt takes ~50-100ms, making a full brute-force take ~8-17 minutes.
 * 
 * Stored format: `salt_hex:hash_hex`
 */

const PBKDF2_ITERATIONS = 200_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

function bufferToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBuffer(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes;
}

async function deriveKey(pin: string, salt: Uint8Array): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  return crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    HASH_BYTES * 8
  );
}

/**
 * Hash a PIN with a fresh random salt.
 * Returns `salt:hash` (both hex-encoded).
 */
export const hashPIN = async (pin: string): Promise<string> => {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hashBuffer = await deriveKey(pin, salt);
  return `${bufferToHex(salt.buffer as ArrayBuffer)}:${bufferToHex(hashBuffer)}`;
};

/**
 * Verify a PIN against a stored `salt:hash` string.
 * Also supports legacy bare SHA-256 hashes for backward compatibility.
 */
export const verifyPIN = async (pin: string, stored: string): Promise<boolean> => {
  if (!stored) return false;

  // Legacy format: bare SHA-256 hex (64 chars, no colon)
  if (!stored.includes(':')) {
    const encoder = new TextEncoder();
    const data = encoder.encode(pin);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const legacyHash = bufferToHex(hashBuffer);
    return legacyHash === stored;
  }

  // New format: salt:hash
  const [saltHex, expectedHashHex] = stored.split(':');
  const salt = hexToBuffer(saltHex);
  const hashBuffer = await deriveKey(pin, salt);
  const actualHashHex = bufferToHex(hashBuffer);
  return actualHashHex === expectedHashHex;
};

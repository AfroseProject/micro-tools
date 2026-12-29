import type { MicroTool } from './types';

// 61–70: Cryptography & Security
export const CRYPTO_SECURITY_TOOLS: MicroTool[] = [
  { id: 61, slug: 'password-generator', name: 'Client-Side Password Generator', category: 'Cryptography & Security', tech: 'Crypto.getRandomValues', description: 'Cryptographically secure password builder', verticals: ['developer', 'hospital', 'business'], batch: 100 },
  { id: 62, slug: 'sha-hash-generator', name: 'SHA-256 / SHA-512 Hash Generator', category: 'Cryptography & Security', tech: 'SubtleCrypto API', description: 'Compute cryptographic hashes for strings or files', verticals: ['legal', 'developer', 'hospital'], batch: 100 },
  { id: 63, slug: 'md5-sha1-generator', name: 'MD5 / SHA-1 Legacy Checksum Generator', category: 'Cryptography & Security', tech: 'Pure-TS RFC 1321 MD5 + SubtleCrypto SHA-1', description: 'Legacy checksums only — not for cryptographic security or passwords', verticals: ['developer', 'legal'], batch: 100 },
  { id: 64, slug: 'bcrypt-generator-verifier', name: 'Bcrypt Hash Generator & Verifier', category: 'Cryptography & Security', tech: 'bcryptjs', description: 'Generate salted bcrypt password hashes', verticals: ['developer'], batch: 100 },
  { id: 65, slug: 'aes-encryptor-decryptor', name: 'AES Text Encryptor & Decryptor', category: 'Cryptography & Security', tech: 'SubtleCrypto API', description: 'Encrypt text with AES-GCM using custom key', verticals: ['hospital', 'legal', 'developer'], batch: 100 },
  { id: 66, slug: 'rsa-keypair-generator', name: 'RSA Key Pair Generator', category: 'Cryptography & Security', tech: 'SubtleCrypto API', description: 'Generate public/private RSA keypairs in browser', verticals: ['developer', 'legal'], batch: 100 },
  { id: 67, slug: 'hmac-signature-generator', name: 'HMAC Signature Generator', category: 'Cryptography & Security', tech: 'SubtleCrypto API', description: 'Create keyed-hash message authentication codes', verticals: ['developer', 'finance'], batch: 100 },
  { id: 68, slug: 'diceware-passphrase-generator', name: 'Passphrase Generator (Diceware)', category: 'Cryptography & Security', tech: 'Web Crypto API', description: 'Generate easy-to-remember word passphrases', verticals: ['hospital', 'legal', 'business'], batch: 100 },
  { id: 69, slug: 'password-strength-meter', name: 'Password Strength Meter & Audit', category: 'Cryptography & Security', tech: 'Entropy Engine', description: 'Estimate password crack time and strength rating', verticals: ['business', 'hospital', 'education'], batch: 100 },
  { id: 70, slug: 'htpasswd-generator', name: 'HTPASSWD Password Generator', category: 'Cryptography & Security', tech: 'bcryptjs / SHA-1', description: 'Generate Apache htpasswd user authentication lines', verticals: ['developer'], batch: 100 },
];

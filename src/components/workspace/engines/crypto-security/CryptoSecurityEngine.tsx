'use client';

import type { ComponentType } from 'react';
import dynamic from 'next/dynamic';
import ToolLoadingFallback from '../ToolLoadingFallback';

const CRYPTO_TOOL_COMPONENTS: Record<string, ComponentType> = {
  'password-generator': dynamic(() => import('./tools/PasswordGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'sha-hash-generator': dynamic(() => import('./tools/ShaHashGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'md5-sha1-generator': dynamic(() => import('./tools/Md5Sha1Generator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'bcrypt-generator-verifier': dynamic(() => import('./tools/BcryptGeneratorVerifier'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'aes-encryptor-decryptor': dynamic(() => import('./tools/AesEncryptorDecryptor'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'rsa-keypair-generator': dynamic(() => import('./tools/RsaKeypairGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'hmac-signature-generator': dynamic(() => import('./tools/HmacSignatureGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'diceware-passphrase-generator': dynamic(
    () => import('./tools/DicewarePassphraseGenerator'),
    { ssr: false, loading: () => <ToolLoadingFallback /> }
  ),
  'password-strength-meter': dynamic(() => import('./tools/PasswordStrengthMeter'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
  'htpasswd-generator': dynamic(() => import('./tools/HtpasswdGenerator'), { ssr: false, loading: () => <ToolLoadingFallback /> }),
};

export default function CryptoSecurityEngine({ slug }: { slug: string }) {
  const ToolComponent =
    CRYPTO_TOOL_COMPONENTS[slug] ?? CRYPTO_TOOL_COMPONENTS['htpasswd-generator'];
  return <ToolComponent />;
}

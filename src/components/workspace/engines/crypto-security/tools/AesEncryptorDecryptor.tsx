'use client';

import { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { CopyBtn, base64ToBytes, bytesToBase64, toArrayBuffer, useCopyState } from '../shared';

// #65 AES-256-GCM Text Encryptor & Decryptor
export default function AesEncryptorDecryptor() {
  const { copiedKey, copyValue } = useCopyState();
  const [aesMode, setAesMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [aesText, setAesText] = useState('');
  const [aesPassphrase, setAesPassphrase] = useState('');
  const [aesOutput, setAesOutput] = useState('');
  const [aesError, setAesError] = useState<string | null>(null);

  const deriveAesKey = async (pass: string, salt: Uint8Array) => {
    const baseKey = await crypto.subtle.importKey(
      'raw',
      toArrayBuffer(new TextEncoder().encode(pass)),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: toArrayBuffer(salt),
        iterations: 100000,
        hash: 'SHA-256',
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const runAes = async () => {
    setAesError(null);
    setAesOutput('');
    if (!aesText.trim() || !aesPassphrase) {
      setAesError('Enter both text and a secret passphrase.');
      return;
    }

    try {
      if (aesMode === 'encrypt') {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const key = await deriveAesKey(aesPassphrase, salt);
        const cipherBuf = await crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: toArrayBuffer(iv) },
          key,
          toArrayBuffer(new TextEncoder().encode(aesText))
        );
        const cipherBytes = new Uint8Array(cipherBuf);
        const packed = new Uint8Array(salt.length + iv.length + cipherBytes.length);
        packed.set(salt, 0);
        packed.set(iv, 16);
        packed.set(cipherBytes, 28);
        setAesOutput(bytesToBase64(packed));
      } else {
        const packed = base64ToBytes(aesText);
        if (packed.length <= 28) throw new Error('Invalid encrypted payload.');
        const salt = packed.slice(0, 16);
        const iv = packed.slice(16, 28);
        const ciphertext = packed.slice(28);
        const key = await deriveAesKey(aesPassphrase, salt);
        const plainBuf = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: toArrayBuffer(iv) },
          key,
          toArrayBuffer(ciphertext)
        );
        setAesOutput(new TextDecoder().decode(plainBuf));
      }
    } catch {
      setAesError(
        aesMode === 'decrypt'
          ? 'Decryption failed. Verify your passphrase and Base64 ciphertext.'
          : 'Encryption failed in this browser context.'
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => {
            setAesMode('encrypt');
            setAesOutput('');
            setAesError(null);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
            aesMode === 'encrypt'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          <Lock className="w-3.5 h-3.5" /> Encrypt (AES-256-GCM)
        </button>
        <button
          onClick={() => {
            setAesMode('decrypt');
            setAesOutput('');
            setAesError(null);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
            aesMode === 'decrypt'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          <Unlock className="w-3.5 h-3.5" /> Decrypt
        </button>
      </div>

      <input
        type="password"
        value={aesPassphrase}
        onChange={(e) => setAesPassphrase(e.target.value)}
        placeholder="Secret Passphrase (PBKDF2 100k rounds)"
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none"
      />

      <textarea
        rows={5}
        value={aesText}
        onChange={(e) => setAesText(e.target.value)}
        placeholder={
          aesMode === 'encrypt'
            ? 'Enter plaintext message to encrypt...'
            : 'Paste Base64 AES-GCM ciphertext to decrypt...'
        }
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-xs font-mono text-foreground focus:outline-none"
      />

      <button
        onClick={runAes}
        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
      >
        {aesMode === 'encrypt' ? 'Encrypt Message' : 'Decrypt Message'}
      </button>

      {aesError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {aesError}
        </div>
      )}

      {aesOutput && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {aesMode === 'encrypt' ? 'Encrypted Base64 Payload' : 'Decrypted Plaintext'}
            </span>
            <CopyBtn copied={copiedKey === 'aes'} onClick={() => copyValue(aesOutput, 'aes')} />
          </div>
          <textarea
            readOnly
            rows={4}
            value={aesOutput}
            className="w-full bg-surface-subtle border border-emerald-500/30 rounded-2xl p-4 text-xs font-mono text-emerald-400"
          />
        </div>
      )}
    </div>
  );
}

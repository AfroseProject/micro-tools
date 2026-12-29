'use client';

import { useState } from 'react';
import { encryptPDF } from '@pdfsmaller/pdf-encrypt';
import { decryptPDF } from '@pdfsmaller/pdf-decrypt';
import { Lock, Unlock, Loader2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { downloadBytes } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback } from '../shared';

// #28 Standard PDF Password Protect (Acrobat-Compatible AES-256) + Local .qtvault (AES-256-GCM)
export default function PdfPasswordProtector() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [protectFormat, setProtectFormat] = useState<'standard-pdf' | 'qtvault'>('standard-pdf');
  const [lockMode, setLockMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [lockPass, setLockPass] = useState('');
  const [ownerPass, setOwnerPass] = useState('');
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const deriveVaultKey = async (password: string, salt: Uint8Array) => {
    const enc = new TextEncoder().encode(password);
    const keyBuf = new Uint8Array(enc.byteLength);
    keyBuf.set(enc);
    const saltCopy = new Uint8Array(salt.byteLength);
    saltCopy.set(salt);

    const baseKey = await crypto.subtle.importKey('raw', keyBuf.buffer, 'PBKDF2', false, [
      'deriveKey',
    ]);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltCopy.buffer, iterations: 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const runPdfProtection = async () => {
    if (!singleFile || !lockPass) {
      setError('Upload a file and enter a password.');
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);

    try {
      const rawBytes = new Uint8Array(await singleFile.arrayBuffer());

      if (protectFormat === 'standard-pdf') {
        if (lockMode === 'encrypt') {
          const encrypted = await encryptPDF(rawBytes, lockPass, {
            ownerPassword: ownerPass.trim() || lockPass,
            algorithm: 'AES-256',
            allowPrinting,
            allowCopying,
            allowModifying,
          });
          const baseName = singleFile.name.replace(/\.pdf$/i, '');
          downloadBytes(encrypted, `${baseName}-protected.pdf`, 'application/pdf');
          setStatus(
            'Exported standard ISO 32000-2 AES-256 password-protected PDF. Opens natively in Adobe Acrobat, Chrome, Edge, and Preview.'
          );
        } else {
          const decrypted = await decryptPDF(rawBytes, lockPass);
          const baseName = singleFile.name.replace(/-protected\.pdf$/i, '').replace(/\.pdf$/i, '');
          downloadBytes(decrypted, `${baseName}-unlocked.pdf`, 'application/pdf');
          setStatus('Removed PDF password protection and downloaded unlocked PDF.');
        }
      } else {
        if (lockMode === 'encrypt') {
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const key = await deriveVaultKey(lockPass, salt);

          const plainCopy = new Uint8Array(rawBytes.byteLength);
          plainCopy.set(rawBytes);
          const ivCopy = new Uint8Array(iv.byteLength);
          ivCopy.set(iv);

          const cipher = new Uint8Array(
            await crypto.subtle.encrypt(
              { name: 'AES-GCM', iv: ivCopy.buffer },
              key,
              plainCopy.buffer
            )
          );
          const packed = new Uint8Array(28 + cipher.byteLength);
          packed.set(salt, 0);
          packed.set(iv, 16);
          packed.set(cipher, 28);
          downloadBytes(packed, `${singleFile.name}.qtvault`, 'application/octet-stream');
          setStatus(
            'Encrypted into a .qtvault AES-256-GCM archive. Decrypt locally here using the Unlock tab and the same passphrase.'
          );
        } else {
          if (rawBytes.byteLength <= 28) throw new Error('Invalid .qtvault file.');
          const salt = rawBytes.slice(0, 16);
          const iv = rawBytes.slice(16, 28);
          const cipher = rawBytes.slice(28);
          const key = await deriveVaultKey(lockPass, salt);

          const ivCopy = new Uint8Array(iv.byteLength);
          ivCopy.set(iv);
          const cipherCopy = new Uint8Array(cipher.byteLength);
          cipherCopy.set(cipher);

          const plain = new Uint8Array(
            await crypto.subtle.decrypt(
              { name: 'AES-GCM', iv: ivCopy.buffer },
              key,
              cipherCopy.buffer
            )
          );
          const restoredName =
            singleFile.name.replace(/\.(qtvault|locked)$/i, '') || 'unlocked.pdf';
          downloadBytes(plain, restoredName, 'application/pdf');
          setStatus(`Decrypted .qtvault container and restored ${restoredName}.`);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : lockMode === 'decrypt'
          ? 'Decryption failed — check your password and selected format.'
          : 'Encryption failed. Ensure you are running on HTTPS or localhost (Web Crypto required).'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setProtectFormat('standard-pdf');
            setSingleFile(null);
            setError(null);
            setStatus(null);
          }}
          className={`text-left rounded-2xl p-4 border transition ${
            protectFormat === 'standard-pdf'
              ? 'bg-indigo-600/15 border-indigo-500/60 text-foreground'
              : 'bg-surface-subtle border-border text-muted-foreground hover:border-border-strong'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Standard PDF Password (Acrobat Compatible)
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            ISO 32000-2 AES-256 PDF security handler. Opens directly in Adobe Acrobat, Chrome, Edge &amp; Preview.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setProtectFormat('qtvault');
            setSingleFile(null);
            setError(null);
            setStatus(null);
          }}
          className={`text-left rounded-2xl p-4 border transition ${
            protectFormat === 'qtvault'
              ? 'bg-indigo-600/15 border-indigo-500/60 text-foreground'
              : 'bg-surface-subtle border-border text-muted-foreground hover:border-border-strong'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold">
            <Lock className="w-4 h-4 text-amber-400" />
            Encrypted Local Vault (.qtvault AES-256-GCM)
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Authenticated Web Crypto binary container. Will NOT open in Acrobat — decrypt locally here.
          </p>
        </button>
      </div>

      {protectFormat === 'qtvault' && (
        <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <strong>Decrypt Notice:</strong> <code>.qtvault</code> files use authenticated AES-256-GCM
            encryption for archival security and cannot be opened directly in Adobe Acrobat. Use
            <strong> Standard PDF Password</strong> above if recipients need to open the file in a PDF reader.
          </span>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setLockMode('encrypt');
            setSingleFile(null);
            setError(null);
            setStatus(null);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
            lockMode === 'encrypt'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          {protectFormat === 'standard-pdf' ? 'Protect PDF' : 'Encrypt to .qtvault'}
        </button>
        <button
          type="button"
          onClick={() => {
            setLockMode('decrypt');
            setSingleFile(null);
            setError(null);
            setStatus(null);
          }}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
            lockMode === 'decrypt'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          <Unlock className="w-3.5 h-3.5" />
          {protectFormat === 'standard-pdf' ? 'Unlock Protected PDF' : 'Decrypt .qtvault / .locked'}
        </button>
      </div>

      <UploadBox
        label={
          singleFile
            ? singleFile.name
            : lockMode === 'encrypt'
            ? 'Upload PDF to Password-Protect'
            : protectFormat === 'standard-pdf'
            ? 'Upload Password-Protected PDF to Unlock'
            : 'Upload .qtvault (or legacy .locked) File to Decrypt'
        }
        accept={protectFormat === 'standard-pdf' || lockMode === 'encrypt' ? 'application/pdf' : '*/*'}
        onFiles={(list) => setSingleFile(list[0] || null)}
      />

      <div className="grid sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">
            {protectFormat === 'standard-pdf' && lockMode === 'encrypt'
              ? 'User Open Password (Required to Open)'
              : 'Password / Passphrase'}
          </label>
          <input
            type="password"
            value={lockPass}
            onChange={(e) => setLockPass(e.target.value)}
            placeholder="Strong password"
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
        {protectFormat === 'standard-pdf' && lockMode === 'encrypt' && (
          <div>
            <label className="block text-muted-foreground mb-1">
              Owner Permissions Password (Optional)
            </label>
            <input
              type="password"
              value={ownerPass}
              onChange={(e) => setOwnerPass(e.target.value)}
              placeholder="Defaults to user password if blank"
              className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
        )}
      </div>

      {protectFormat === 'standard-pdf' && lockMode === 'encrypt' && (
        <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
          <label className="flex items-center gap-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={allowPrinting}
              onChange={(e) => setAllowPrinting(e.target.checked)}
              className="accent-indigo-500"
            />
            <span className="text-foreground">Allow Printing</span>
          </label>
          <label className="flex items-center gap-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={allowCopying}
              onChange={(e) => setAllowCopying(e.target.checked)}
              className="accent-indigo-500"
            />
            <span className="text-foreground">Allow Text Copying</span>
          </label>
          <label className="flex items-center gap-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={allowModifying}
              onChange={(e) => setAllowModifying(e.target.checked)}
              className="accent-indigo-500"
            />
            <span className="text-foreground">Allow Modifying</span>
          </label>
        </div>
      )}

      <Feedback error={error} status={status} />

      <button
        type="button"
        onClick={runPdfProtection}
        disabled={busy || !singleFile || !lockPass}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : lockMode === 'encrypt' ? (
          <Lock className="w-4 h-4" />
        ) : (
          <Unlock className="w-4 h-4" />
        )}
        {lockMode === 'encrypt'
          ? protectFormat === 'standard-pdf'
            ? 'Protect PDF (AES-256) & Download'
            : 'Encrypt to .qtvault & Download'
          : protectFormat === 'standard-pdf'
          ? 'Unlock PDF & Download'
          : 'Decrypt & Restore PDF'}
      </button>
    </div>
  );
}

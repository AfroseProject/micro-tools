'use client';

import { useState } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { CopyBtn, bytesToBase64, downloadText, formatPem, useCopyState } from '../shared';

// #66 RSA Key Pair Generator
export default function RsaKeypairGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [rsaBits, setRsaBits] = useState<2048 | 4096>(2048);
  const [rsaPublicPem, setRsaPublicPem] = useState('');
  const [rsaPrivatePem, setRsaPrivatePem] = useState('');
  const [rsaBusy, setRsaBusy] = useState(false);

  const generateRsa = async () => {
    setRsaBusy(true);
    try {
      const kp = await crypto.subtle.generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: rsaBits,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true,
        ['encrypt', 'decrypt']
      );
      const spki = await crypto.subtle.exportKey('spki', kp.publicKey);
      const pkcs8 = await crypto.subtle.exportKey('pkcs8', kp.privateKey);
      setRsaPublicPem(formatPem(bytesToBase64(new Uint8Array(spki)), 'PUBLIC KEY'));
      setRsaPrivatePem(formatPem(bytesToBase64(new Uint8Array(pkcs8)), 'PRIVATE KEY'));
    } finally {
      setRsaBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={rsaBits}
          onChange={(e) => setRsaBits(Number(e.target.value) as 2048 | 4096)}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
        >
          <option value={2048}>RSA 2048-bit (Recommended)</option>
          <option value={4096}>RSA 4096-bit (Maximum Strength)</option>
        </select>
        <button
          onClick={generateRsa}
          disabled={rsaBusy}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${rsaBusy ? 'animate-spin' : ''}`} />
          {rsaBusy ? 'Generating Key Pair...' : 'Generate RSA Key Pair'}
        </button>
      </div>

      {(rsaPublicPem || rsaPrivatePem) && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-400">Public Key (SPKI PEM)</span>
              <div className="flex gap-1.5">
                <CopyBtn
                  copied={copiedKey === 'pub'}
                  onClick={() => copyValue(rsaPublicPem, 'pub')}
                />
                <button
                  onClick={() => downloadText(rsaPublicPem, `public_${rsaBits}.pem`)}
                  className="p-2 rounded-xl bg-surface-subtle border border-border-strong text-muted-foreground hover:text-foreground"
                  title="Download Public PEM"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <textarea
              readOnly
              rows={10}
              value={rsaPublicPem}
              className="w-full bg-surface-subtle border border-border rounded-2xl p-3.5 text-[11px] font-mono text-emerald-600 dark:text-emerald-400"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-400">Private Key (PKCS#8 PEM)</span>
              <div className="flex gap-1.5">
                <CopyBtn
                  copied={copiedKey === 'priv'}
                  onClick={() => copyValue(rsaPrivatePem, 'priv')}
                />
                <button
                  onClick={() => downloadText(rsaPrivatePem, `private_${rsaBits}.pem`)}
                  className="p-2 rounded-xl bg-surface-subtle border border-border-strong text-muted-foreground hover:text-foreground"
                  title="Download Private PEM"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <textarea
              readOnly
              rows={10}
              value={rsaPrivatePem}
              className="w-full bg-surface-subtle border border-border rounded-2xl p-3.5 text-[11px] font-mono text-amber-600 dark:text-amber-400"
            />
          </div>
        </div>
      )}
    </div>
  );
}

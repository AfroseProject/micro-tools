'use client';

import { useState, useEffect } from 'react';
import { HashRow, bytesToBase64, bytesToHex, toArrayBuffer, useCopyState } from '../shared';

// #67 HMAC Signature Generator
export default function HmacSignatureGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [hmacMessage, setHmacMessage] = useState('{"event":"order.paid","amount":999}');
  const [hmacSecret, setHmacSecret] = useState('whsec_local_secret_key');
  const [hmacAlgo, setHmacAlgo] = useState<'SHA-256' | 'SHA-384' | 'SHA-512'>('SHA-256');
  const [hmacHex, setHmacHex] = useState('');
  const [hmacB64, setHmacB64] = useState('');

  useEffect(() => {
    if (!hmacSecret) {
      setHmacHex('');
      setHmacB64('');
      return;
    }
    let active = true;
    const enc = new TextEncoder();
    crypto.subtle
      .importKey(
        'raw',
        toArrayBuffer(enc.encode(hmacSecret)),
        { name: 'HMAC', hash: { name: hmacAlgo } },
        false,
        ['sign']
      )
      .then((key) => crypto.subtle.sign('HMAC', key, toArrayBuffer(enc.encode(hmacMessage))))
      .then((sig) => {
        if (!active) return;
        const bytes = new Uint8Array(sig);
        setHmacHex(bytesToHex(bytes));
        setHmacB64(bytesToBase64(bytes));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hmacMessage, hmacSecret, hmacAlgo]);

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs text-muted-foreground mb-1.5">Secret Key</label>
          <input
            value={hmacSecret}
            onChange={(e) => setHmacSecret(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Algorithm</label>
          <select
            value={hmacAlgo}
            onChange={(e) =>
              setHmacAlgo(e.target.value as 'SHA-256' | 'SHA-384' | 'SHA-512')
            }
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          >
            <option value="SHA-256">HMAC-SHA256</option>
            <option value="SHA-384">HMAC-SHA384</option>
            <option value="SHA-512">HMAC-SHA512</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs text-muted-foreground mb-1.5">Message / Webhook Payload</label>
        <textarea
          rows={4}
          value={hmacMessage}
          onChange={(e) => setHmacMessage(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
      </div>

      <div className="space-y-3">
        <HashRow
          label={`HMAC-${hmacAlgo} (Hex)`}
          value={hmacHex}
          copied={copiedKey === 'hmacHex'}
          onCopy={() => copyValue(hmacHex, 'hmacHex')}
        />
        <HashRow
          label={`HMAC-${hmacAlgo} (Base64)`}
          value={hmacB64}
          copied={copiedKey === 'hmacB64'}
          onCopy={() => copyValue(hmacB64, 'hmacB64')}
        />
      </div>
    </div>
  );
}

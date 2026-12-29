'use client';

import { useState, useEffect } from 'react';
import { decodeBase64Url } from '../shared';

// #37 JWT (JSON Web Token) Decoder
export default function JwtDecoder() {
  const [jwtToken, setJwtToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEwMSIsIm5hbWUiOiJRdWlja1Rvb2xzIERldiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczMjM3NzYwMCwiZXhwIjoxODkzNDU2MDAwfQ.signature_placeholder'
  );
  const [jwtCheckedAt, setJwtCheckedAt] = useState<number | null>(null);

  useEffect(() => {
    setJwtCheckedAt(Date.now());
  }, []);

  let headerObj: Record<string, unknown> | null = null;
  let payloadObj: Record<string, unknown> | null = null;
  let decodeErr: string | null = null;

  const parts = jwtToken.trim().split('.');
  if (parts.length !== 3) {
    decodeErr = 'A valid JWT must contain 3 dot-separated segments (header.payload.signature).';
  } else {
    try {
      headerObj = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
      payloadObj = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    } catch {
      decodeErr = 'Unable to Base64URL-decode or parse the JWT header/payload.';
    }
  }

  const expVal = typeof payloadObj?.exp === 'number' ? payloadObj.exp : null;
  const isExpired =
    expVal !== null && jwtCheckedAt !== null ? expVal * 1000 < jwtCheckedAt : null;

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs text-muted-foreground mb-1.5">Encoded JWT</label>
        <textarea
          rows={4}
          value={jwtToken}
          onChange={(e) => {
            setJwtToken(e.target.value);
            setJwtCheckedAt(Date.now());
          }}
          className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-xs font-mono text-amber-600 dark:text-amber-400 break-all focus:outline-none"
        />
      </div>

      {decodeErr ? (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3.5 rounded-xl">
          {decodeErr}
        </div>
      ) : (
        <>
          {expVal !== null && isExpired !== null && (
            <div
              className={`text-xs font-semibold px-3.5 py-2.5 rounded-xl border ${
                isExpired
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              }`}
            >
              {isExpired ? 'Token Expired' : 'Token Active'} • Expires:{' '}
              {new Date(expVal * 1000).toLocaleString()}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2">
              <div className="text-xs font-semibold text-indigo-400">Header</div>
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
                {JSON.stringify(headerObj, null, 2)}
              </pre>
            </div>
            <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2">
              <div className="text-xs font-semibold text-emerald-400">Payload</div>
              <pre className="text-xs font-mono text-foreground overflow-x-auto">
                {JSON.stringify(payloadObj, null, 2)}
              </pre>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

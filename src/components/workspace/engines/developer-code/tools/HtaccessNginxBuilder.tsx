'use client';

import { useState } from 'react';
import { CopyBtn, Toggle, useCopyFlag } from '../shared';

// #48 HTACCESS / NGINX Rule Builder
export default function HtaccessNginxBuilder() {
  const [serverType, setServerType] = useState<'nginx' | 'htaccess'>('nginx');
  const [domain, setDomain] = useState('example.com');
  const [forceHttps, setForceHttps] = useState(true);
  const [removeWww, setRemoveWww] = useState(true);
  const [secHeaders, setSecHeaders] = useState(true);
  const [gzipEnable, setGzipEnable] = useState(true);
  const { copied, copyText } = useCopyFlag();

  const nginxConfig = [
    forceHttps
      ? `server {\n  listen 80;\n  server_name ${domain} www.${domain};\n  return 301 https://${domain}$request_uri;\n}\n`
      : '',
    `server {\n  listen 443 ssl http2;\n  server_name ${domain}${removeWww ? '' : ` www.${domain}`};`,
    secHeaders
      ? `  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;\n  add_header X-Content-Type-Options "nosniff" always;\n  add_header X-Frame-Options "SAMEORIGIN" always;\n  add_header Referrer-Policy "strict-origin-when-cross-origin" always;`
      : '',
    gzipEnable ? `  gzip on;\n  gzip_types text/plain text/css application/json application/javascript;` : '',
    `}`,
  ]
    .filter(Boolean)
    .join('\n');

  const htaccessConfig = [
    `RewriteEngine On`,
    forceHttps ? `RewriteCond %{HTTPS} off\nRewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]` : '',
    removeWww
      ? `RewriteCond %{HTTP_HOST} ^www\\.${domain.replace(/\./g, '\\.')} [NC]\nRewriteRule ^(.*)$ https://${domain}/$1 [L,R=301]`
      : '',
    secHeaders
      ? `<IfModule mod_headers.c>\n  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"\n  Header always set X-Content-Type-Options "nosniff"\n  Header always set X-Frame-Options "SAMEORIGIN"\n</IfModule>`
      : '',
    gzipEnable
      ? `<IfModule mod_deflate.c>\n  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json\n</IfModule>`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const outputRule = serverType === 'nginx' ? nginxConfig : htaccessConfig;

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setServerType('nginx')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold ${
              serverType === 'nginx'
                ? 'bg-indigo-600 text-white'
                : 'bg-surface-subtle text-muted-foreground border border-border'
            }`}
          >
            NGINX
          </button>
          <button
            onClick={() => setServerType('htaccess')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold ${
              serverType === 'htaccess'
                ? 'bg-indigo-600 text-white'
                : 'bg-surface-subtle text-muted-foreground border border-border'
            }`}
          >
            Apache .htaccess
          </button>
        </div>
        <input
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="example.com"
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2 text-sm font-mono text-foreground"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <Toggle label="Force HTTPS (301 Redirect)" checked={forceHttps} onChange={setForceHttps} />
        <Toggle label="Strip www Subdomain" checked={removeWww} onChange={setRemoveWww} />
        <Toggle label="Add Security Headers (HSTS, XFO)" checked={secHeaders} onChange={setSecHeaders} />
        <Toggle label="Enable Gzip Compression" checked={gzipEnable} onChange={setGzipEnable} />
      </div>

      <div className="space-y-2">
        <div className="flex justify-end">
          <CopyBtn copied={copied} onClick={() => copyText(outputRule)} />
        </div>
        <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400 overflow-x-auto">
          {outputRule}
        </pre>
      </div>
    </div>
  );
}

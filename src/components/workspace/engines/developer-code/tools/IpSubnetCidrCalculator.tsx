'use client';

import { useState } from 'react';
import { intToIp, ipToInt, StatCard } from '../shared';

export default function IpSubnetCidrCalculator() {
  const [ipStr, setIpStr] = useState('192.168.1.10');
  const [cidr, setCidr] = useState(24);

  const ipInt = ipToInt(ipStr);
  const mask = cidr === 0 ? 0 : cidr === 32 ? 0xffffffff >>> 0 : (~0 << (32 - cidr)) >>> 0;
  const wildcard = ~mask >>> 0;
  const network = ipInt !== null ? (ipInt & mask) >>> 0 : 0;
  const broadcast = ipInt !== null ? (network | wildcard) >>> 0 : 0;
  const totalAddresses = Math.pow(2, 32 - cidr);
  const usableHosts = cidr === 32 ? 1 : cidr === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstHost = cidr >= 31 ? network : (network + 1) >>> 0;
  const lastHost = cidr >= 31 ? broadcast : (broadcast - 1) >>> 0;

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">IPv4 Address</label>
          <input
            value={ipStr}
            onChange={(e) => setIpStr(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-4 py-2.5 text-sm font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">CIDR Prefix (/{cidr})</label>
          <input
            type="range"
            min={0}
            max={32}
            value={cidr}
            onChange={(e) => setCidr(Number(e.target.value))}
            className="w-full accent-indigo-500 mt-3"
          />
        </div>
      </div>

      {ipInt === null ? (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          Enter a valid IPv4 address (e.g., 192.168.1.10).
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard label="Network Address" value={`${intToIp(network)}/${cidr}`} />
          <StatCard label="Subnet Mask" value={intToIp(mask)} />
          <StatCard label="Broadcast IP" value={intToIp(broadcast)} />
          <StatCard label="First Usable Host" value={intToIp(firstHost)} />
          <StatCard label="Last Usable Host" value={intToIp(lastHost)} />
          <StatCard label="Usable Hosts" value={usableHosts.toLocaleString()} />
        </div>
      )}
    </div>
  );
}

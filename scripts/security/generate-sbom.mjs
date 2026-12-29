import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const outDir = path.join(process.cwd(), 'security');
const outFile = path.join(outDir, 'sbom.cyclonedx.json');

fs.mkdirSync(outDir, { recursive: true });

const raw = execSync('npm sbom --sbom-format cyclonedx --omit dev', {
  encoding: 'utf8',
  maxBuffer: 25 * 1024 * 1024,
});

// Validate JSON output before writing
const parsed = JSON.parse(raw);
fs.writeFileSync(outFile, JSON.stringify(parsed, null, 2), 'utf8');
console.log(
  `[sbom] Generated CycloneDX SBOM (${parsed.components?.length ?? 0} production components) -> security/sbom.cyclonedx.json`
);
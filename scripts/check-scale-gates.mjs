import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const toolsFile = path.join(root, 'src', 'config', 'tools.ts');
const gatesFile = path.join(root, 'config', 'scale-gates.json');

const toolsSrc = fs.readFileSync(toolsFile, 'utf8');
const slugMatches = toolsSrc.match(/slug:\s*['"][^'"]+['"]/g) || [];
const toolCount = slugMatches.length;

const { gates } = JSON.parse(fs.readFileSync(gatesFile, 'utf8'));

console.log(`\n[QuickTools Scale Gate Audit] Registered tools: ${toolCount}`);
console.log('------------------------------------------------------------');

let blocked = false;

for (const gate of gates) {
  let status = 'STANDBY';
  if (gate.unlocked) {
    status = 'OPEN (UNLOCKED)';
  } else if (toolCount >= gate.blockAt) {
    status = 'BLOCKED — UPGRADE REQUIRED';
    blocked = true;
  } else if (toolCount >= gate.warnAt) {
    status = 'WARNING — PREPARE UPGRADE';
  }

  console.log(
    `${gate.id.padEnd(7)} | ${status.padEnd(26)} | Threshold: ${gate.blockAt.toLocaleString()} tools | ${gate.name}`
  );

  if (!gate.unlocked && toolCount >= gate.warnAt) {
    console.log('   Required upgrades to open this gate:');
    gate.requirements.forEach((req, idx) => {
      console.log(`   ${idx + 1}. ${req}`);
    });
  }
}

console.log('------------------------------------------------------------');

if (blocked) {
  console.error(
    '\nBUILD HALTED: Tool count crossed a locked scalability gate. Complete the listed upgrades and set "unlocked": true in config/scale-gates.json.\n'
  );
  process.exit(1);
}

console.log('All active scalability gates passed.\n');
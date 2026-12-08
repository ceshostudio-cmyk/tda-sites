// Copies one agent's config and photos into the template before the build.
// Netlify sets AGENT (e.g. AGENT=joyce-lin) per site. Locally: AGENT=joyce-lin node prepare.mjs
import fs from 'node:fs';
import path from 'node:path';

const agent = process.env.AGENT;
const agentsDir = path.resolve('..', 'agents');
const list = fs.readdirSync(agentsDir).filter((d) => fs.existsSync(path.join(agentsDir, d, 'site.config.mjs')));

if (!agent || !list.includes(agent)) {
  console.error(`Set AGENT to one of: ${list.join(', ')}${agent ? ` (got "${agent}")` : ''}.`);
  process.exit(1);
}

const src = path.join(agentsDir, agent);

// Fresh start: clear last build's output, keep the shared assets.
for (const entry of fs.existsSync('public') ? fs.readdirSync('public') : []) {
  if (entry !== 'assets') fs.rmSync(path.join('public', entry), { recursive: true, force: true });
}

fs.copyFileSync(path.join(src, 'site.config.mjs'), 'site.config.mjs');
if (fs.existsSync(path.join(src, 'img'))) {
  fs.cpSync(path.join(src, 'img'), path.join('public', 'img'), { recursive: true });
}

console.log(`Prepared ${agent}.`);

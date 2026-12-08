// Copies one agent's config and photos into the template before the build.
// The agent comes from AGENT, or from the Netlify site name (see agent.mjs).
// Locally: AGENT=joyce-lin node prepare.mjs
import fs from 'node:fs';
import path from 'node:path';
import { agentsDir, agents, resolveAgent } from './agent.mjs';

const agent = resolveAgent();
if (!agent) {
  console.error(`Can't tell which agent to build. Name the Netlify site after an agent folder (e.g. ${agents[0]}-site), or set AGENT to one of: ${agents.join(', ')}.`
    + ` Got AGENT="${process.env.AGENT || ''}", SITE_NAME="${process.env.SITE_NAME || ''}".`);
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

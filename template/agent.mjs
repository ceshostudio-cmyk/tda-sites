// Works out which agent folder to build.
// 1. AGENT env var, if set (e.g. AGENT=joyce-lin)
// 2. Otherwise the Netlify site name: "joyce-lin-site" or "joyce-lin" -> agents/joyce-lin
import fs from 'node:fs';
import path from 'node:path';

export const agentsDir = path.resolve('..', 'agents');
export const agents = fs.readdirSync(agentsDir).filter((d) => fs.existsSync(path.join(agentsDir, d, 'site.config.mjs')));

export function resolveAgent(env = process.env) {
  if (env.AGENT) return agents.includes(env.AGENT) ? env.AGENT : null;
  const site = (env.SITE_NAME || '').replace(/-site$/, '');
  return agents.includes(site) ? site : null;
}

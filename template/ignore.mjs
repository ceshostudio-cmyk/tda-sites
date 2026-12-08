// Netlify "ignore" step: exit 0 skips the deploy, exit 1 builds.
// Builds only when the template or this agent's own folder changed.
import { execSync } from 'node:child_process';
import { resolveAgent } from './agent.mjs';

const { CACHED_COMMIT_REF: from, COMMIT_REF: to } = process.env;
const agent = resolveAgent();
if (!from || !to || from === to || !agent) process.exit(1); // first build or unknown: build

try {
  execSync(`git diff --quiet ${from} ${to} -- . ../agents/${agent}`, { stdio: 'ignore' });
  console.log(`No changes for ${agent}; skipping deploy.`);
  process.exit(0);
} catch {
  process.exit(1);
}

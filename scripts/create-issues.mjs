import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const manifest = JSON.parse(readFileSync(new URL('../docs/issues/manifest.json', import.meta.url), 'utf8'));
const args = process.argv.slice(2);
const apply = args[0] === '--apply';
if (!apply && args.length === 0) {
  for (const item of manifest) console.log(`${item.title} — ${item.owner}; reviewer ${item.reviewer}`);
  console.log('Preview only. To publish: npm run issues:create -- OWNER/REPO');
  process.exit(0);
}
const repo = args[1];
if (!apply || args.length !== 2 || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
  console.error('Usage: npm run issues:create -- OWNER/REPO'); process.exit(1);
}
function gh(params) {
  const r = spawnSync('gh', params, {encoding:'utf8', maxBuffer: 32*1024*1024});
  if (r.error || r.status !== 0) throw new Error(r.error?.message || r.stderr || `gh exited ${r.status}`);
  return r.stdout.trim();
}
try {
  // Explicit target, not the implicit current working directory or arbitrary default repo.
  const info = JSON.parse(gh(['repo','view',repo,'--json','nameWithOwner,hasIssuesEnabled']));
  if (info.nameWithOwner.toLowerCase() !== repo.toLowerCase() || !info.hasIssuesEnabled) throw new Error('Repository mismatch or Issues disabled.');
  const existing = JSON.parse(gh(['api','--hostname','github.com','--paginate','--slurp',`repos/${repo}/issues?state=all&per_page=100`])).flat().filter(i=>!i.pull_request);
  for (const item of manifest) {
    if (existing.some(i=>i.title.startsWith(`[${item.key}]`))) {console.log(`Skip existing ${item.key}`); continue;}
    console.log(gh(['issue','create','--repo',repo,'--title',item.title,'--body-file',item.bodyFile]));
  }
} catch (error) { console.error(error.message); console.error('Stopped. Fix the error and rerun; existing WB issues will be skipped.'); process.exitCode=1; }

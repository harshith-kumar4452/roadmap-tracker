// Builds web/src/data/weekQueues.json: the Week prep topic queues that come from roadmaps
// already in seed/roadmaps.json (so the links stay the ones the app already uses).
//   Core CS:   Operating Systems, then Computer Networks (takeUforward, by Striver)
//   Fullstack: React (Chai aur Code), then Node.js backend (Chai aur Code)
// Run: node scripts/build-week-queues.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const roadmaps = JSON.parse(fs.readFileSync(path.join(root, 'seed/roadmaps.json'), 'utf8'));

function queue(title, prefix, label) {
  const r = roadmaps.find((x) => x.title === title);
  if (!r) throw new Error(`Roadmap not found: ${title}`);
  let n = 0;
  return r.sections
    .map((s) => ({
      title: `${label} · ${s.title.replace(/^\d+\.\s*/, '')}`,
      items: s.items.filter((it) => it.url).map((it) => ({ id: `${prefix}-${(n += 1)}`, title: it.title, url: it.url })),
    }))
    .filter((g) => g.items.length);
}

const out = {
  corecs: [
    ...queue('Operating Systems Roadmap (takeUforward)', 'corecs-os', 'OS'),
    ...queue('Computer Networks Roadmap (takeUforward)', 'corecs-cn', 'CN'),
  ],
  fullstack: [
    ...queue('React Frontend Roadmap', 'fullstack-react', 'React'),
    ...queue('Node.js Backend Roadmap (Chai aur Code)', 'fullstack-node', 'Node.js'),
  ],
};

const file = path.join(root, 'web/src/data/weekQueues.json');
fs.writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
for (const [k, groups] of Object.entries(out)) console.log(k, groups.length, 'groups', groups.reduce((a, g) => a + g.items.length, 0), 'topics');

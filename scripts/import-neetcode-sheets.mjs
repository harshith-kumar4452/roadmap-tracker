// Adds two DSA sheets: "DSA Sheet: NeetCode 150" and "DSA Sheet: Blind 75".
// Problems come from scripts/data/neetcode-sheets.json, a trimmed copy of NeetCode's public
// problem list (github.com/neetcode-gh/leetcode, .problemSiteData.json). Sections follow the
// NeetCode roadmap's pattern order, problems keep NeetCode's order inside each pattern.
// Every problem links to LeetCode and to NeetCode's solution video.
// Creates a sheet only if it isn't there yet; later runs only add missing problems (by URL),
// so progress is never reset.
// Usage: node --env-file=.env scripts/import-neetcode-sheets.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { MongoClient } from 'mongodb';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const id = () => randomBytes(6).toString('base64url');
const PROBLEMS = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'data', 'neetcode-sheets.json'), 'utf8'));
const LEVEL = { Easy: 'Beginner', Medium: 'Intermediate', Hard: 'Advanced' };
const AFTER = 'DSA Practice: LeetCode, HackerRank & CodeChef';

const HOW_TO = {
  heading: 'How to use this sheet',
  lines: [
    'Go pattern by pattern, in order: later patterns (trees, graphs, DP) build on the earlier ones.',
    'Give each problem 20–30 minutes on your own before opening the video; if you used the video, mark it and solve it again a week later.',
    'Say the time and space complexity out loud for every solution, the way you would in an interview.',
  ],
};

const SHEETS = [
  {
    flag: 'neetcode150',
    title: 'DSA Sheet: NeetCode 150',
    intro: 'The NeetCode 150: the Blind 75 plus 75 more problems, grouped into 18 patterns in the order of the NeetCode roadmap, from arrays and hashing to dynamic programming and bit manipulation. Each problem opens on LeetCode and has NeetCode\'s video solution. Problems marked "Blind 75" are also on the shorter sheet.',
    resources: [
      { title: 'NeetCode 150 on neetcode.io', url: 'https://neetcode.io/practice?tab=neetcode150' },
      { title: 'NeetCode roadmap (pattern order)', url: 'https://neetcode.io/roadmap' },
      { title: 'NeetCode YouTube channel', url: 'https://www.youtube.com/@NeetCode' },
    ],
    notes: [HOW_TO, {
      heading: 'NeetCode 150 or Blind 75?',
      lines: [
        'Short on time (4–6 weeks): do the Blind 75 sheet first.',
        'More time, or the Blind 75 is done: do the whole NeetCode 150. Progress is tracked per sheet, so finished Blind 75 problems need ticking here too.',
      ],
    }],
  },
  {
    flag: 'blind75',
    title: 'DSA Sheet: Blind 75',
    intro: 'The Blind 75: the classic short list of LeetCode problems that covers the patterns asked most in coding interviews. Grouped into the NeetCode roadmap\'s patterns, each problem opens on LeetCode and has NeetCode\'s video solution. When you finish it, move on to the NeetCode 150 for 75 more.',
    resources: [
      { title: 'Blind 75 on neetcode.io', url: 'https://neetcode.io/practice?tab=blind75' },
      { title: 'NeetCode roadmap (pattern order)', url: 'https://neetcode.io/roadmap' },
      { title: 'NeetCode YouTube channel', url: 'https://www.youtube.com/@NeetCode' },
    ],
    notes: [HOW_TO],
  },
];

function build(sheet) {
  const list = PROBLEMS.filter((p) => p[sheet.flag]);
  const patterns = [...new Set(list.map((p) => p.pattern))];
  const sections = patterns.map((pattern, n) => ({
    id: id(),
    title: `${String(n + 1).padStart(2, '0')}. ${pattern}`,
    items: list.filter((p) => p.pattern === pattern).map((p) => {
      const url = `https://leetcode.com/problems/${p.slug}/`;
      const tags = [`LeetCode #${p.number}`, p.difficulty];
      if (sheet.flag === 'neetcode150' && p.blind75) tags.push('Blind 75');
      return {
        id: id(), title: p.problem, url, level: LEVEL[p.difficulty], status: 'not_started', doneAt: null,
        note: tags.join(' · '),
        links: [
          { kind: 'practice', site: 'LeetCode', url },
          { kind: 'video', site: 'YouTube', url: `https://www.youtube.com/watch?v=${p.video}` },
        ],
      };
    }),
  }));
  const { flag, ...rest } = sheet;
  return { ...rest, notionUrl: null, sections, count: list.length };
}

const built = SHEETS.map(build);
for (const r of built) console.log(`${r.title}: ${r.count} problems in ${r.sections.length} patterns`);
if (built[0].count !== 150 || built[1].count !== 75) throw new Error('Expected 150 and 75 problems');
if (DRY) process.exit(0);

function addMissing(target, fresh) {
  let added = 0;
  for (const sec of fresh.sections) {
    const have = target.sections.find((s) => s.title === sec.title);
    if (!have) { target.sections.push(sec); added += sec.items.length; continue; }
    const urls = new Set(have.items.map((i) => i.url));
    for (const it of sec.items) if (!urls.has(it.url)) { have.items.push(it); added++; }
  }
  return added;
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const col = client.db(process.env.MONGODB_DB || 'roadmap_tracker').collection('roadmaps');
const seedFile = path.join(root, 'seed', 'roadmaps.json');
const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
const near = await col.findOne({ title: AFTER });
let seedChanged = false;

for (const [n, { count, ...roadmap }] of built.entries()) {
  let doc = await col.findOne({ title: roadmap.title });
  if (!doc) {
    const position = near ? near.position + 0.3 + n * 0.1 : await col.countDocuments();
    doc = { _id: id(), ...roadmap, position, createdAt: new Date().toISOString() };
    await col.insertOne(doc);
    console.log(`Database: added ${roadmap.title} (${doc._id})`);
  } else {
    const added = addMissing(doc, roadmap);
    if (added) await col.updateOne({ _id: doc._id }, { $set: { sections: doc.sections } });
    console.log(`Database: ${roadmap.title}: ${added} missing problems added`);
  }

  const entry = seed.find((r) => r.title === roadmap.title);
  if (!entry) {
    const { _id, position, createdAt, ...rest } = doc;
    const prev = n === 0 ? AFTER : built[n - 1].title;
    const at = seed.findIndex((r) => r.title === prev);
    seed.splice(at >= 0 ? at + 1 : seed.length, 0, { id: _id, ...rest });
    seedChanged = true;
    console.log(`Seed: added ${roadmap.title}`);
  } else if (addMissing(entry, roadmap)) seedChanged = true;
}
await client.close();
if (seedChanged) fs.writeFileSync(seedFile, `${JSON.stringify(seed, null, 2)}\n`);

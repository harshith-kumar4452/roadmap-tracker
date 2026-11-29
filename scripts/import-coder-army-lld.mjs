// Adds "System Design (LLD) Roadmap (Coder Army)": the 40 videos of Coder Army's System Design
// Full Course playlist (Low Level Design, Hindi), grouped into foundations, the three pattern
// families and build projects. Each topic also links to the same lesson in takeUforward's LLD
// course where one exists, and each section ends with interview questions.
// Creates the roadmap only if it isn't there yet; later runs only add missing items (by URL or
// title), so progress is never reset.
// Usage: node --env-file=.env scripts/import-coder-army-lld.mjs [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { MongoClient } from 'mongodb';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const id = () => randomBytes(6).toString('base64url');

const TITLE = 'System Design (LLD) Roadmap (Coder Army)';
const LIST = 'PLQEaRBV9gAFvzp6XhcNFpk1WdOcyVo9qT';
const B = 'Beginner', I = 'Intermediate', A = 'Advanced';

// takeUforward LLD / OOPS lessons (open inside their course; included in TUF Plus).
const tuf = (slug, category, source = 'low-level-design') => `https://takeuforward.org/learning/design/${slug}?category=${category}&source=${source}`;
const CRE = 'creational-design-patterns', STR = 'structural-design-patterns', BEH = 'behavioural-design-patterns';

// [playlist index, video id, title, level, takeUforward lesson?]
const VIDEOS = [
  [1, 'AK0hu0Zxua4', 'Introduction to System Design', B, tuf('introduction-to-low-level-design', 'introduction-to-lld')],
  [2, 'QbGoqAgP_zg', 'OOP with real-world examples: the pillars and abstraction', B, tuf('abstraction', 'advance-oops-features', 'oops')],
  [3, 'KGOEK0-XBIg', 'Inheritance and polymorphism', B, tuf('inheritance', 'core-principles-of-oops', 'oops')],
  [4, 'nPJyyO9pb5s', 'UML: class and sequence diagrams', B, tuf('class-uml-diagrams', 'uml')],
  [5, 'UsNl8kcU4UA', 'SOLID principles, part 1', B, tuf('single-responsibility-principle', 'solid-principles')],
  [6, 'hU9koy6A2I0', 'SOLID principles, part 2', I, tuf('dependency-inversion-principle', 'solid-principles')],
  [7, 'MT9qZFGQXOU', 'Build Google Docs: document editor', I],
  [8, 'PpKvPrl_gRg', 'Strategy pattern', I, tuf('strategy-pattern', BEH)],
  [9, 'dMK4TbG29fk', 'Factory pattern: simple factory, factory method and abstract factory', I, tuf('factory-method', CRE)],
  [10, 'CD3meit-WDc', 'Singleton pattern: thread-safe, lazy and eager', I, tuf('singleton-design-pattern', CRE)],
  [11, '2SAUqTn3TrU', 'Build Zomato: food delivery app', A],
  [12, 'Jpmp4GY8r3Q', 'Observer pattern', I, tuf('observer-pattern', BEH)],
  [13, 'Z9rFlZClYNI', 'Decorator pattern', I, tuf('decorator-pattern', STR)],
  [14, 't-4r2AsJz_Q', 'Build a notification engine', A, tuf('pubsub-system-design', 'interview-problems-part-2')],
  [15, 'cnQZsN0jxEY', 'Command pattern', I, tuf('command-pattern', BEH)],
  [16, 'FV3x69rpwm0', 'Adapter pattern', I, tuf('adapter-pattern', STR)],
  [17, '0KlnSdvsojc', 'Facade pattern', I, tuf('facade-pattern', STR)],
  [18, 'DkLwFqbCsu8', 'Build Spotify: music player app', A, tuf('music-streaming-platform-design', 'interview-problems-part-3')],
  [19, 'xaaiMGmyDJk', 'Composite pattern: build a file system', I, tuf('composite-pattern', STR)],
  [20, '8-vE_bmEt18', 'Template method pattern', I, tuf('template-method', BEH)],
  [21, 'xuT6OOYVJTQ', 'Proxy pattern: virtual and protection proxy', I, tuf('proxy-pattern', STR)],
  [22, 'LXVKB6deQMo', 'Chain of responsibility: build a cash dispenser', I, tuf('chain-of-responsibility', BEH)],
  [23, '36FDqIRBGRg', 'Build a payment gateway', A, tuf('digital-wallet-design', 'interview-problems-part-3')],
  [24, 'jbVevoGN_pM', 'Build a discount coupon engine', A],
  [25, 'KVf8dwgTbiM', 'Bridge pattern', A, tuf('bridge-pattern', STR)],
  [26, 'FcbsppIX0bg', 'Build Zepto: 10-minute quick commerce and inventory', A],
  [27, 'IcgLSo6--ok', 'Build Tinder: dating app', A],
  [28, 'G4Ntl9KzIxY', 'Builder pattern: classic and step builder', I, tuf('builder-pattern', CRE)],
  [29, '30fveBRLqMw', 'Iterator pattern', I, tuf('iterator-pattern', BEH)],
  [30, 'vNSRcegCO8E', 'Flyweight pattern', A, tuf('flyweight-pattern', STR)],
  [31, 'cWtBZUAQpcc', 'Build Splitwise: expense splitting app', A],
  [32, 'bJPmvie_p4w', 'State pattern: build a vending machine', I, tuf('state-pattern', BEH)],
  [33, 'BGFzYjGtRP4', 'Build Tic Tac Toe', I],
  [34, '1NJB54UB8nE', 'Build Snake and Ladder', I],
  [35, '3lGIICzgyQQ', 'Mediator pattern: build a chat room', A, tuf('mediator-pattern', BEH)],
  [36, 'KMQFNV8LFec', 'Prototype pattern', I, tuf('prototype-pattern', CRE)],
  [37, 'eULHvaMZUks', 'Build Chess', A],
  [38, 'DnmsxnlCyl0', 'Visitor pattern', A, tuf('visitor-pattern', BEH)],
  [39, 'p8-ile_nWnY', 'Memento pattern', A, tuf('memento-pattern', BEH)],
  [40, 'iXHlc_S3Ae4', 'Null object pattern and anti-patterns', A],
];

// Sections and which playlist videos they hold (kept in playlist order inside each section).
const SECTIONS = [
  ['01. Foundations: OOP, UML and SOLID', [1, 2, 3, 4, 5, 6]],
  ['02. Creational Patterns', [9, 10, 28, 36]],
  ['03. Structural Patterns', [13, 16, 17, 19, 21, 25, 30]],
  ['04. Behavioural Patterns', [8, 12, 15, 20, 22, 29, 32, 35, 38, 39, 40]],
  ['05. Build Projects (Machine Coding)', [7, 11, 14, 18, 23, 24, 26, 27, 31, 33, 34, 37]],
];

// Interview questions written for this project: [level, question].
const INTERVIEW = {
  '01. Foundations: OOP, UML and SOLID': [
    [B, 'What is the difference between abstraction and encapsulation? Give a code example of each.'],
    [I, 'Composition or inheritance: which do you prefer and why? Show a case where inheritance breaks Liskov substitution.'],
    [I, 'Explain the dependency inversion principle and how it makes a class easier to unit-test.'],
  ],
  '02. Creational Patterns': [
    [B, 'How do you make a singleton thread-safe in Java, and what are the drawbacks of singletons?'],
    [I, 'Factory method vs abstract factory: when does a simple factory stop being enough?'],
    [I, 'When would you use the builder pattern instead of a constructor with many parameters?'],
  ],
  '03. Structural Patterns': [
    [I, 'Decorator vs inheritance for adding behaviour: what problem does decorator solve?'],
    [I, 'Adapter vs facade vs proxy: what does each one wrap, and why?'],
    [A, 'How does the flyweight pattern save memory? Where is it used in practice (e.g. text editors, game particles)?'],
  ],
  '04. Behavioural Patterns': [
    [I, 'Strategy vs state pattern: they look alike in UML, so what is the actual difference?'],
    [I, 'Design a notification system with the observer pattern. How do you avoid memory leaks from listeners that are never removed?'],
    [A, 'How would you implement undo/redo in a text editor? Which patterns do you combine (command, memento)?'],
  ],
  '05. Build Projects (Machine Coding)': [
    [I, 'Design a parking lot in 45 minutes: list the entities, their relationships and the pricing strategy.'],
    [A, 'Design Splitwise: how do you model expenses, splits and simplify the debts between users?'],
    [A, 'In a machine-coding round, how do you split the time between requirements, class design, code and tests?'],
  ],
};

const byIndex = new Map(VIDEOS.map((v) => [v[0], v]));
function buildSections() {
  return SECTIONS.map(([title, idx]) => ({
    id: id(),
    title,
    items: [
      ...idx.map((n) => {
        const [, vid, name, level, tufUrl] = byIndex.get(n);
        return {
          id: id(), title: `${n}. ${name}`, url: `https://www.youtube.com/watch?v=${vid}&list=${LIST}&index=${n}`,
          level, status: 'not_started', doneAt: null, note: '',
          ...(tufUrl ? { links: [{ kind: 'practice', site: 'TUF', url: tufUrl }] } : {}),
        };
      }),
      ...(INTERVIEW[title] || []).map(([level, q]) => ({
        id: id(), title: q, url: null, level, status: 'not_started', doneAt: null,
        note: 'Interview · question to answer out loud, then check yourself',
      })),
    ],
  }));
}

const roadmap = {
  title: TITLE,
  intro: 'Low level design from zero to machine-coding rounds: OOP, UML and SOLID, then every creational, structural and behavioural design pattern with code, and 12 real build projects (Google Docs, Zomato, Spotify, Splitwise, Chess and more). Covers all 40 videos of Coder Army\'s System Design Full Course (Hindi), grouped by topic; the number on each video is its place in the playlist. Topics with a TUF badge also link to the same lesson in takeUforward\'s LLD course.',
  notionUrl: null,
  resources: [
    { title: 'Coder Army: System Design Full Course playlist (40 videos, Hindi)', url: `https://www.youtube.com/playlist?list=${LIST}` },
    { title: 'takeUforward: Low Level Design course', url: 'https://takeuforward.org/prep-hub/low-level-design' },
    { title: 'Refactoring.Guru: Design Patterns', url: 'https://refactoring.guru/design-patterns' },
  ],
  notes: [
    {
      heading: 'How to use this roadmap',
      lines: [
        'Watch the videos in playlist order (the numbers); the sections group them by topic so you can revise one pattern family at a time.',
        'After each pattern, write the code yourself without the video, then do the matching TUF lesson.',
        'For each build project, give yourself 45 minutes to write the class diagram and core classes before watching the solution.',
      ],
    },
    {
      heading: 'Pair it with',
      lines: [
        'OOPS Roadmap (takeUforward) for the language-level OOP basics.',
        'System Design Roadmap – HLD & LLD for high level design (scaling, caching, databases).',
        'OOPS, LLD & Concurrency Practice for coding problems.',
      ],
    },
  ],
  sections: buildSections(),
};

const videoCount = roadmap.sections.reduce((n, s) => n + s.items.filter((i) => i.url).length, 0);
console.log(`${TITLE}: ${videoCount} videos, ${roadmap.sections.reduce((n, s) => n + s.items.length, 0)} topics in ${roadmap.sections.length} sections`);
if (videoCount !== 40 || new Set(SECTIONS.flatMap(([, i]) => i)).size !== 40) throw new Error('Every playlist video must appear exactly once');
if (DRY) process.exit(0);

// Add anything missing to an existing copy (by URL for videos, by title for questions).
function addMissing(target) {
  let added = 0;
  for (const fresh of roadmap.sections) {
    let sec = target.sections.find((s) => s.title === fresh.title);
    if (!sec) { target.sections.push(fresh); added += fresh.items.length; continue; }
    const have = new Set(sec.items.map((i) => i.url || i.title));
    for (const it of fresh.items) if (!have.has(it.url || it.title)) { sec.items.push(it); added++; }
  }
  return added;
}

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const col = client.db(process.env.MONGODB_DB || 'roadmap_tracker').collection('roadmaps');
let doc = await col.findOne({ title: TITLE });
if (!doc) {
  // Sit with the other system design roadmaps.
  const near = await col.findOne({ title: 'System Design Roadmap – HLD & LLD' });
  const position = near ? near.position + 0.5 : await col.countDocuments();
  doc = { _id: id(), ...roadmap, position, createdAt: new Date().toISOString() };
  await col.insertOne(doc);
  console.log(`Database: added ${TITLE} (${doc._id})`);
} else {
  const n = addMissing(doc);
  if (n) await col.updateOne({ _id: doc._id }, { $set: { sections: doc.sections } });
  console.log(`Database: ${n} missing items added`);
}
await client.close();

const seedFile = path.join(root, 'seed', 'roadmaps.json');
const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
let entry = seed.find((r) => r.title === TITLE);
if (!entry) {
  entry = { id: doc._id, ...(({ _id, position, createdAt, ...r }) => r)(doc) };
  const at = seed.findIndex((r) => r.title === 'System Design Roadmap – HLD & LLD');
  seed.splice(at >= 0 ? at + 1 : seed.length, 0, entry);
  fs.writeFileSync(seedFile, `${JSON.stringify(seed, null, 2)}\n`);
  console.log('Seed: added');
} else {
  const n = addMissing(entry);
  if (n) fs.writeFileSync(seedFile, `${JSON.stringify(seed, null, 2)}\n`);
  console.log(`Seed: ${n} missing items added`);
}

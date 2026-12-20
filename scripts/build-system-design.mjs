// Builds web/src/subjects/system-design.json: ONE System Design subject made from the seven
// overlapping System Design roadmaps in seed/roadmaps.json (so every link is one the app already
// had; nothing here is invented).
//
//   node scripts/build-system-design.mjs          write the file
//   node scripts/build-system-design.mjs --check  exit 1 if the committed file is out of date
//
// How the merge works
//  - Every item from the listed source sections is routed to ONE module: by the section it sits in,
//    or (for mixed sections) by the first matching rule in ROUTES, else the section's fallback.
//  - Duplicates (same YouTube video, same URL, or same question text) appear once. The first
//    position wins; if any copy was "core", the item is core.
//  - tier "core" is the spine you follow in order; "deep" is extra depth and alternate videos,
//    shown folded under each module and not counted in the main progress number.
//  - Item ids hash the dedupe key, so ticks survive a rebuild as long as the item still exists.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'web/src/subjects/system-design.json');

// ---- the shape of the subject -------------------------------------------------------------

const PARTS = [
  { id: 'hld', title: 'High-level design (HLD)', blurb: 'Systems at scale: networks, storage, caches, queues, and how real products are put together.' },
  { id: 'lld', title: 'Low-level design (LLD)', blurb: 'Object-oriented design: SOLID, design patterns, concurrency, and machine-coding problems.' },
  { id: 'build', title: 'Build projects', optional: true, blurb: 'Optional, hands-on builds that turn the concepts into working systems. Not part of the core progress.' },
];

const MODULES = [
  ['hld', 'h-intro', 'Interview approach and scale basics', 'How to run a design interview, estimate capacity, and scale from one server to millions of users.'],
  ['hld', 'h-net', 'Networking and the web', 'What happens on a request: DNS, TCP/UDP, HTTP versions, TLS.'],
  ['hld', 'h-api', 'APIs, rate limiting and real-time communication', 'REST, GraphQL and gRPC, pagination, idempotency, rate limiters, polling vs WebSockets.'],
  ['hld', 'h-lb', 'Load balancing, proxies and gateways', 'Spreading traffic: L4 vs L7, algorithms, reverse proxies and API gateways.'],
  ['hld', 'h-cache', 'Caching and CDNs', 'Cache patterns, eviction, invalidation, thundering herd, Redis and CDNs.'],
  ['hld', 'h-db', 'Databases and storage', 'SQL vs NoSQL, indexes, query planning, sharding and storage engines.'],
  ['hld', 'h-dist', 'Distributed systems: consistency, hashing, replication, consensus', 'CAP, consistent hashing, replication, quorums, distributed transactions, leader election.'],
  ['hld', 'h-avail', 'Availability and fault tolerance', 'Keeping systems up: redundancy, retries, circuit breakers, bulkheads.'],
  ['hld', 'h-msg', 'Messaging, streaming and event-driven design', 'Queues, Kafka, pub/sub, delivery guarantees and event-driven architecture.'],
  ['hld', 'h-micro', 'Microservices and architecture patterns', 'When to split a monolith; saga, CQRS, service mesh, discovery and the dual-write problem.'],
  ['hld', 'h-sec', 'Security and authentication', 'Sessions vs JWT, OAuth 2.0, encryption, and the common web attacks.'],
  ['hld', 'h-ops', 'Cloud, containers and deployment', 'Docker, Kubernetes, CI/CD, deployment strategies and observability.'],
  ['hld', 'h-case', 'HLD case studies', 'Full designs: URL shortener, chat, feed, video, ride sharing, plus how real companies scaled.'],
  ['lld', 'l-found', 'OOP, UML, SOLID and interview approach', 'The vocabulary of low-level design and how to run an LLD interview.'],
  ['lld', 'l-create', 'Creational patterns', 'Factory, Singleton, Builder, Prototype and friends.'],
  ['lld', 'l-struct', 'Structural patterns', 'Decorator, Adapter, Facade, Composite, Proxy, Bridge, Flyweight.'],
  ['lld', 'l-behav', 'Behavioural patterns', 'Strategy, Observer, Command, State, Chain of Responsibility and the rest.'],
  ['lld', 'l-conc', 'Concurrency and multithreading', 'Thread safety, locks and the classic synchronisation problems.'],
  ['lld', 'l-probs', 'LLD interview problems and machine coding', 'Parking lot, elevator, BookMyShow, Splitwise and the other usual rounds.'],
  ['lld', 'l-best', 'Best practices', 'Dependency injection, error handling and MVC.'],
  ['build', 'p-build', 'Build projects', 'Real-time apps, SaaS and AI products, infrastructure, and roadmap.sh projects.'],
].map(([part, id, title, blurb]) => ({ part, id, title, blurb }));

// ---- where each source section goes -------------------------------------------------------
// r: roadmap id in seed/roadmaps.json · s: section title starts with · to: fallback module
// rules: true = try ROUTES first · tier: core|deep · practiceTier: tier for LeetCode-style practice
// coreIf: items whose title matches become core even in a deep section

const R = {
  ARP: 'D26fnyjb', BLD: 'kIc-C0Bl', OCT: 'PCWKQd6r', SD2: 'Z7s4Szoq',
  MS: 'djenGnr4', HL: 'IQsWm99n', CA: 'GA6uVcTC', MISS: 'lpvXJhSC',
};

const SOURCES = [
  // -- the spine (core) --
  { r: R.MISS, s: 'Missing topics to add', to: 'h-dist', rules: true, tier: 'core' },
  { r: R.MISS, s: 'HLD › Interview Strategy', to: 'h-intro', tier: 'core' },
  { r: R.MISS, s: 'HLD › Networking, Load Balancing', to: 'h-net', rules: true, tier: 'core' },
  { r: R.MISS, s: 'HLD › Caching and Databases', to: 'h-cache', rules: true, tier: 'core' },
  { r: R.MISS, s: 'HLD › CAP, Consistency', to: 'h-dist', rules: true, tier: 'core' },
  { r: R.MISS, s: 'HLD › Availability and Fault', to: 'h-avail', tier: 'core' },
  { r: R.MISS, s: 'HLD › Microservices', to: 'h-micro', tier: 'core' },
  { r: R.MISS, s: 'HLD › API Design and Security', to: 'h-api', rules: true, tier: 'core' },
  { r: R.MISS, s: 'HLD › Case Studies', to: 'h-case', tier: 'core' },
  { r: R.MS, s: 'Foundations & crash courses', to: 'h-intro', rules: true, tier: 'core' },
  { r: R.MS, s: 'Core concepts', to: 'h-dist', rules: true, tier: 'core' },
  { r: R.MS, s: 'Case studies', to: 'h-case', rules: true, tier: 'core' },
  { r: R.CA, s: '01.', to: 'l-found', tier: 'core' },
  { r: R.CA, s: '02.', to: 'l-create', tier: 'core' },
  { r: R.CA, s: '03.', to: 'l-struct', tier: 'core' },
  { r: R.CA, s: '04.', to: 'l-behav', tier: 'core' },
  { r: R.CA, s: '05.', to: 'l-probs', tier: 'core' },
  { r: R.MISS, s: 'LLD › SOLID Principles', to: 'l-found', tier: 'core' },
  { r: R.MISS, s: 'LLD › LLD Intro', to: 'l-found', tier: 'core' },
  { r: R.MISS, s: 'LLD › Multithreading', to: 'l-conc', tier: 'core' },
  { r: R.MISS, s: 'LLD › LLD Interview Problems', to: 'l-probs', tier: 'core', practiceTier: 'deep' },
  { r: R.MISS, s: 'LLD › Best Practices', to: 'l-best', tier: 'core' },
  // -- extra depth and alternate videos (deep) --
  { r: R.MISS, s: 'LLD › Creational', to: 'l-create', tier: 'deep' },
  { r: R.MISS, s: 'LLD › Structural', to: 'l-struct', tier: 'deep' },
  { r: R.MISS, s: 'LLD › Behavioural', to: 'l-behav', tier: 'deep' },
  { r: R.OCT, s: 'Beginner', to: 'h-intro', rules: true, tier: 'deep', coreIf: /^Case Study/ },
  { r: R.OCT, s: 'Intermediate', to: 'h-dist', rules: true, tier: 'deep', coreIf: /^Case Study/ },
  { r: R.OCT, s: 'Advanced', to: 'h-case', rules: true, tier: 'deep', coreIf: /^Case Study|Observability/ },
  { r: R.HL, s: 'Beginner Level', to: 'h-intro', rules: true, tier: 'deep' },
  { r: R.HL, s: 'Intermediate Level', to: 'h-dist', rules: true, tier: 'deep' },
  { r: R.HL, s: 'Advanced Level', to: 'h-case', rules: true, tier: 'deep' },
  { r: R.SD2, s: 'System Design Fundamentals', to: 'h-intro', rules: true, tier: 'deep' },
  { r: R.SD2, s: 'Networking & Protocols', to: 'h-net', tier: 'deep', coreIf: /Internet Works|About DNS|HTTP vs HTTPS|HTTP 1 Vs HTTP 2|TCP vs UDP|Latency Numbers/ },
  { r: R.SD2, s: 'APIs & Communication', to: 'h-api', rules: true, tier: 'deep' },
  { r: R.SD2, s: 'Caching & CDNs', to: 'h-cache', tier: 'deep' },
  { r: R.SD2, s: 'Load Balancing & Proxies', to: 'h-lb', tier: 'deep', coreIf: /Load Balancing Algorithms|What is API Gateway|Reverse Proxy vs API Gateway/ },
  { r: R.SD2, s: 'Databases & Storage', to: 'h-db', rules: true, tier: 'deep', coreIf: /ACID Properties|Strategies to Scale Your Database|SQL Execution Order|SQL vs NoSQL/ },
  { r: R.SD2, s: 'Messaging & Streaming', to: 'h-msg', tier: 'deep', coreIf: /Kafka Fundamentals|Kafka vs|Why is Kafka fast|Kafka In 3 Minutes/ },
  { r: R.SD2, s: 'Microservices & Distributed', to: 'h-micro', rules: true, tier: 'deep' },
  { r: R.SD2, s: 'Containers & Cloud', to: 'h-ops', tier: 'deep', coreIf: /Kubernetes Explained|Why Is Docker Important|Cloud Native|Bare Metal/ },
  { r: R.SD2, s: 'DevOps & Deployment', to: 'h-ops', tier: 'deep', coreIf: /CI\/CD In 5|Deployment Strategies/ },
  { r: R.SD2, s: 'Security & Auth', to: 'h-sec', tier: 'deep' },
  { r: R.SD2, s: 'Real-World Architecture', to: 'h-case', rules: true, tier: 'deep' },
  { r: R.ARP, s: 'Networking and Web', to: 'h-net', rules: true, tier: 'deep' },
  { r: R.ARP, s: 'Database Internals', to: 'h-db', tier: 'deep' },
  { r: R.ARP, s: 'Caching', to: 'h-cache', rules: true, tier: 'deep' },
  { r: R.ARP, s: 'Distributed Systems Papers', to: 'h-dist', rules: true, tier: 'deep' },
  { r: R.ARP, s: 'Scaling Case Studies', to: 'h-case', tier: 'deep' },
  { r: R.ARP, s: 'Search and Design Exercises', to: 'h-case', rules: true, tier: 'deep' },
  { r: R.BLD, s: 'Full-stack Warm-ups', to: 'p-build', tier: 'deep' },
  { r: R.BLD, s: 'Real-time and WebSocket', to: 'p-build', tier: 'deep' },
  { r: R.BLD, s: 'SaaS and AI', to: 'p-build', tier: 'deep' },
  { r: R.BLD, s: 'Backend-heavy', to: 'p-build', tier: 'deep' },
  // (not used: SD2 "Dev Tools & Career" is Git, Linux and JVM videos, not System Design)
];

// Dropped wherever they appear: not about System Design.
const SKIP = /Debugging Like A Pro|How to Test Your Code|Mobile Apps Are Released|Python Vs C\+\+/i;

// First match wins. Used only for sections marked rules: true. LLD rules come first so a mixed
// section (the HLD & LLD roadmap) sends parking lots and patterns to LLD.
const ROUTES = [
  [/Dependency Injection|Exceptions and Error|Best Practices in LLD|\bMVC\b/i, 'l-best'],
  [/SOLID|UML|LLD Intro|Approach an Interview|abstraction and encapsulation/i, 'l-found'],
  [/Which design patterns would you use/i, 'l-behav'],
  [/Messaging Queues and Event-Driven/i, 'h-msg'],
  [/CQRS|event sourcing|sidecar|strangler|dual write/i, 'h-micro'],
  [/Design (Instagram|Google Docs|Uber|WhatsApp)|Uber:|Prime Video|Disney|Hotstar|Discord Stores|Stack Overflow/i, 'h-case'],
  [/Creational Design|Calculator with Method Chaining/i, 'l-create'],
  [/Structural Design/i, 'l-struct'],
  [/Behavio(u)?ral Design|Peeking Iterator|Flatten Nested|Binary Search Tree Iterator|Event Emitter/i, 'l-behav'],
  [/optimistic|pessimistic|2PC|3PC|saga\b|two phase|distributed transaction|distributed lock|consensus|leader election|raft|paxos|consistent hashing|\bCAP\b|BASE vs ACID|quorum|replication|leader-follower|strong vs eventual|Google File System|DynamoDB|CockroachDB|Key-Value/i, 'h-dist-pre'],
  [/Multithreading|Print in Order|Print FooBar|Print Zero|Fizz Buzz|Building H2O|Dining Philosophers|thread-safe|thread safe|volatile|Concurrency Vs Parallelism/i, 'l-conc'],
  [/LLD Interview Problems|parking|vending|elevator|tic.?tac|snake|splitwise|bookmyshow|\bATM\b|chess|hashmap|car rental|cricbuzz|inventory|coupon|payment gateway|logging framework|traffic signal|task management|pub-sub system|hotel management|digital wallet|ride booking|music streaming|underground system|browser history/i, 'l-probs'],
  [/Scale to millions|from zero to a million|zero to a million|Back-of-the-envelope|\bQPS\b|estimate (the )?storage|first in a system design|Interview Strategy|BIGGEST Mistakes|Latency vs throughput|scalability, availability and reliability|Big-O|Scalability Simply|System Design Concepts|Trade-Offs|Complete System Design|1000\+ hours|Roadmap to crack|Concepts You|Everything You NEED to KNOW About Web|Burger|1 Year Of YouTube/i, 'h-intro'],
  [/\bDNS\b/, 'h-net'],
  [/shard|partition/i, 'h-db'],
  [/Design (Pastebin|Twitter|Web crawler|Social network|Key-value cache|Amazon|Mint)|TinyURL|URL shortener/i, 'h-case'],
  [/^Build: /, 'p-build'],
  [/OAuth|JWT|Session v|encrypt|CSRF|XSS|CORS|SQL injection|Authentication|Security|\bAuth\b|passwords?\b|Attacks/i, 'h-sec'],
  [/rate limit|throttl|idempot|Number of Recent Calls|\bREST\b|GraphQL|gRPC|\bRPC\b|webhook|pagination|\bAPI\b.*(design|version|style|protocol|performance)|polling|WebSocket|Server-Sent|\bSSE\b/i, 'h-api'],
  [/service mesh|sidecar/i, 'h-micro'],
  [/gateway|proxy|load balanc|\bL4\b|layer 4|layer 7|round robin|Process Tasks Using Servers|Find Servers That Handled/i, 'h-lb'],
  [/microservice|monolith|CQRS|strangler|dual write|service discovery|event sourcing|decomposition|Distributed System Patterns|Client Architecture/i, 'h-micro'],
  [/Build Kafka|kafka|rabbitmq|message queue|messaging|event-driven|data pipeline|pub.?sub|\bqueue\b/i, 'h-msg'],
  [/Build Redis|cach|CDN|redis|\bLRU\b|\bLFU\b|thundering herd|memcach|DragonflyDB|invalidat/i, 'h-cache'],
  [/circuit breaker|bulkhead|retry|retries|high availability|resilien|fault.?toleran|availability|backoff|outage/i, 'h-avail'],
  [/index|\bSQL\b|NoSQL|\bACID\b|database|PostgreSQL|MVCC|storage|B-tree|LSM|Bitcask|inverted index|Aurora|lakehouse|isolation|\bjoin/i, 'h-db'],
  [/\bDNS\b|HTTP|\bTCP\b|\bUDP\b|\bOSI\b|network|latency numbers|internet works|\bSSH\b|URL into your browser/i, 'h-net'],
  [/Docker|Kubernetes|container|cloud|CI\/CD|deploy|DevOps|bare metal|serverless|observab|logging|metrics|tracing|GitHub Actions|Blue-Green|\bAWS\b/i, 'h-ops'],
  [/^Design |Case Study|Uber|WhatsApp|Twitter|Instagram|YouTube|Netflix|Discord|Google Docs|Stack Overflow|Hotstar|Prime Video|Pastebin|crawler|leaderboard|SOS service|Yelp|search/i, 'h-case'],
];
const REROUTE = { 'h-dist-pre': 'h-dist' };

// Course hubs: one generic page that nine different rows linked to. Shown once as a resource.
const HUBS = [
  { re: /^https:\/\/takeuforward\.org\/prep-hub\/low-level-design\/?$/, part: 'lld', label: 'takeUforward: Low Level Design course (all lessons)' },
];

// A topic that has no video in any source. Gets a real, canonical reference instead of a blank row.
const FIXUPS = [
  { re: /^Consensus and Leader Election/i, title: 'Consensus and leader election (Raft, Paxos)', links: [{ label: 'Raft visualisation', url: 'https://raft.github.io/' }], kind: 'read' },
];

// ---- helpers --------------------------------------------------------------------------------

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').replace(/^m\./, ''); } catch { return ''; } };

export function keyOf(it) {
  if (!it.url) return `q:${norm(it.title)}`;
  let u;
  try { u = new URL(it.url); } catch { return `u:${it.url}`; }
  const host = hostOf(it.url);
  if (host === 'youtube.com') {
    const v = u.searchParams.get('v');
    if (v) return `yt:${v}`;
    const index = u.searchParams.get('index');
    // watch?list=X&index=N points at one video; a bare playlist link is shared by every item that uses it
    return index ? `ytl:${u.searchParams.get('list')}:${index}` : `ytp:${u.searchParams.get('list')}:${norm(it.title)}`;
  }
  if (host === 'youtu.be') return `yt:${u.pathname.slice(1)}`;
  return `u:${host}${u.pathname.replace(/\/+$/, '')}${host === 'github.com' ? u.hash : ''}`;
}

function kindOf(it) {
  if (!it.url) return 'question';
  const host = hostOf(it.url);
  if (host === 'youtube.com' || host === 'youtu.be') return 'video';
  if (host === 'roadmap.sh' || host === 'app.codecrafters.io' || /^Build[: ]/.test(it.title)) return 'project';
  if (host === 'leetcode.com' || host === 'exercism.org' || host === 'github.com') return 'practice';
  if (host === 'takeuforward.org') return /^Design /.test(it.title) ? 'practice' : 'lesson';
  return 'read';
}

const siteLabel = { TUF: 'TUF' };
function extraLinks(it) {
  return (it.links || []).filter((l) => l.url).map((l) => ({
    label: `${siteLabel[l.site] || l.site || 'Link'} ${l.kind === 'article' ? 'notes' : l.kind || ''}`.trim(),
    url: l.url,
  }));
}

function cleanTitle(raw) {
  let t = String(raw).replace(/\s+/g, ' ').trim();
  const members = /\bmembers\)/i.test(t);
  t = t.replace(/\s*\(members\)/gi, '').replace(/\(([^)]*?),\s*members\)/gi, '($1)').replace(/^\d+\.\s+/, '').trim();
  return { title: t, members };
}

const idOf = (key) => crypto.createHash('sha1').update(key).digest('base64url').slice(0, 8);

// ---- build ----------------------------------------------------------------------------------

export function build(roadmaps) {
  const byId = new Map(roadmaps.map((r) => [r.id, r]));
  const moduleIds = new Set(MODULES.map((m) => m.id));
  const items = new Map(); // key -> item (first position wins)
  const order = []; // keys in discovery order
  const stats = { seen: 0, skipped: 0, duplicates: 0 };
  const hubs = {};
  let primer = null; // base of the system-design-primer repo, taken from the items that link into it

  for (const src of SOURCES) {
    const road = byId.get(src.r);
    if (!road) throw new Error(`Roadmap ${src.r} not found in seed/roadmaps.json`);
    const sec = road.sections.find((x) => x.title.startsWith(src.s));
    if (!sec) throw new Error(`Section "${src.s}" not found in "${road.title}"`);
    for (const raw of sec.items) {
      stats.seen += 1;
      if (SKIP.test(raw.title)) { stats.skipped += 1; continue; }
      const fix = FIXUPS.find((f) => f.re.test(raw.title));
      const { title: cleaned, members } = cleanTitle(raw.title);
      const it = fix ? { ...raw, title: fix.title, url: '' } : { ...raw, title: cleaned };
      const hub = HUBS.find((h) => h.re.test(it.url || ''));
      if (hub) { (hubs[hub.part] ??= new Map()).set(it.url, hub.label); continue; }
      const key = keyOf(it);

      let module = src.to;
      if (src.rules) {
        const hit = ROUTES.find(([re]) => re.test(it.title));
        if (hit) module = REROUTE[hit[1]] || hit[1];
      }
      if (!moduleIds.has(module)) throw new Error(`Unknown module "${module}" for "${it.title}"`);

      let kind = fix?.kind || kindOf(it);
      let tier = src.tier;
      if (src.coreIf?.test(it.title)) tier = 'core';
      if (src.practiceTier && (kind === 'practice' || kind === 'project') && !/takeuforward/.test(it.url || '')) tier = src.practiceTier;

      if (!primer) primer = (it.url || '').match(/^https:\/\/github\.com\/donnemartin\/system-design-primer/)?.[0] || null;
      const links = [...extraLinks(it), ...(fix?.links || [])];
      const prev = items.get(key);
      if (prev) {
        stats.duplicates += 1;
        if (!key.startsWith('yt:') && !key.startsWith('q:') && norm(prev.title) !== norm(it.title)) (stats.odd ??= []).push(`${key}  kept "${prev.title.slice(0, 40)}"  dropped "${it.title.slice(0, 40)}"`);
        if (tier === 'core') prev.tier = 'core';
        for (const l of links) if (!prev.links.some((x) => x.url === l.url) && l.url !== prev.url) prev.links.push(l);
        if (members) prev.members = true;
        continue;
      }
      const item = {
        id: idOf(key), module, title: it.title, kind, tier,
        ...(it.url ? { url: it.url } : {}),
        ...(links.length ? { links } : {}),
        ...(it.level ? { level: it.level } : {}),
        ...(members ? { members: true } : {}),
      };
      item.links ??= [];
      items.set(key, item);
      order.push(key);
    }
  }

  const modules = MODULES.map((m) => ({
    id: m.id, title: m.title, blurb: m.blurb,
    items: order.map((k) => items.get(k)).filter((x) => x.module === m.id).map(({ module, links, ...rest }) => ({ ...rest, ...(links.length ? { links } : {}) })),
  }));

  const subject = {
    id: 'system-design',
    title: 'System Design',
    summary: 'High-level and low-level design in one path. Follow the core topics in order; open "More depth" in any module for alternate videos, papers, extra practice and projects.',
    sources: SOURCES.reduce((acc, s) => { const t = byId.get(s.r).title; if (!acc.includes(t)) acc.push(t); return acc; }, []),
    parts: PARTS.map((p) => {
      const resources = [...(hubs[p.id] || new Map())].map(([url, label]) => ({ label, url }));
      if (p.id === 'hld' && primer) resources.push({ label: 'System Design Primer (GitHub): the exercises linked below come from here', url: primer });
      return { ...p, ...(resources.length ? { resources } : {}), modules: modules.filter((m) => MODULES.find((x) => x.id === m.id).part === p.id) };
    }),
  };
  return { subject, stats };
}

// ---- run ------------------------------------------------------------------------------------

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const roadmaps = JSON.parse(fs.readFileSync(path.join(root, 'seed/roadmaps.json'), 'utf8'));
  const { subject, stats } = build(roadmaps);
  const text = `${JSON.stringify(subject, null, 1)}\n`;
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
    if (current !== text) { console.error('web/src/subjects/system-design.json is out of date. Run: node scripts/build-system-design.mjs'); process.exit(1); }
    console.log('system-design.json is up to date');
  } else {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, text);
    const all = subject.parts.flatMap((p) => p.modules);
    const count = (f) => all.flatMap((m) => m.items).filter(f).length;
    console.log(`read ${stats.seen} items from ${subject.sources.length} roadmaps; ${stats.duplicates} duplicates merged, ${stats.skipped} skipped`);
    if (stats.odd?.length) console.log(`merged under different titles (non-video URL), please eyeball:\n  ${stats.odd.join('\n  ')}`);
    console.log(`wrote ${count(() => true)} items (${count((i) => i.tier === 'core')} core, ${count((i) => i.tier === 'deep')} deep) in ${all.length} modules`);
    for (const m of all) {
      const c = m.items.filter((i) => i.tier === 'core').length;
      console.log(`  ${m.id.padEnd(9)} core ${String(c).padStart(3)}  deep ${String(m.items.length - c).padStart(3)}  ${m.title}`);
    }
  }
}

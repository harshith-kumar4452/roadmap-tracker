// The System Design guide (stages, priorities, checklist, design problems) and the mind map. No database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import guide from '../web/src/subjects/system-design-guide.js';
import {
  EMPTY, allItems, parseExport, subjectStats, toggleDone,
} from '../web/src/subjects/progress.js';
import {
  LEVEL_ORDER, MAP, PLAN_MODES, PRIORITY, SECTIONS, buildMindMap, checklistIds, checklistStats, clearIds, findModule, guideIds,
  neighbours, orderedModules, partCore, planTotals, prepPlan, problemStats, problemsForTopic, problemsOf, questionStats, questionsOf,
  searchItems, solutionsFor, stagesOf, topicInfo, topicTitle, trackParts,
} from '../web/src/subjects/guide.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subject = JSON.parse(fs.readFileSync(path.join(root, 'web/src/subjects/system-design.json'), 'utf8'));
const itemIds = new Set(allItems(subject).map((i) => i.id));
const tracks = trackParts(subject);
const tickId = /^[\w-]{1,20}$/;

// ---- the written guidance ----------------------------------------------------------------------

test('the System Design subject has an HLD track and an LLD track, and an optional build part', () => {
  assert.deepEqual(tracks.map((p) => p.id), ['hld', 'lld']);
  assert.ok(subject.parts.some((p) => p.optional && p.id === 'build'));
  for (const t of tracks) {
    assert.ok(guide.tracks[t.id].title && guide.tracks[t.id].tagline && guide.tracks[t.id].format);
  }
});

test('every module has a priority, a time, a reason and things you should be able to explain', () => {
  for (const part of tracks) {
    for (const m of part.modules) {
      const info = topicInfo(guide, m.id);
      assert.ok(info, `no guide entry for ${m.id}`);
      assert.ok(PRIORITY[info.priority], `bad priority on ${m.id}`);
      assert.ok(Number.isInteger(info.hours) && info.hours >= 1 && info.hours <= 40, `bad hours on ${m.id}`);
      assert.ok(info.short.length >= 5 && info.short.length <= 34, `"${info.short}" does not fit on the mind map`);
      assert.ok(info.why.length > 30, `${m.id} needs a reason`);
      assert.ok(info.know.length >= 4 && info.know.every((k) => k.length > 15), `${m.id} needs real "explain" points`);
      assert.equal(new Set(info.know).size, info.know.length, `duplicate point in ${m.id}`);
    }
  }
  const known = new Set(tracks.flatMap((p) => p.modules.map((m) => m.id)));
  for (const id of Object.keys(guide.topics)) assert.ok(known.has(id), `the guide describes ${id}, which is not in the data`);
});

test('the must-prepare set is a real subset: some topics are must, some are not', () => {
  for (const t of tracks) {
    const levels = t.modules.map((m) => topicInfo(guide, m.id).priority);
    assert.ok(levels.includes('must') && levels.some((l) => l !== 'must'), `${t.id} should rank its topics`);
  }
  assert.ok(topicInfo(guide, 'h-case').priority === 'must' && topicInfo(guide, 'l-probs').priority === 'must');
});

test('every module is in exactly one stage of its own track, in data order', () => {
  for (const t of tracks) {
    const staged = guide.stages[t.id].flatMap((s) => s.modules);
    assert.deepEqual(staged, t.modules.map((m) => m.id), `${t.id} stages must list every module once, in data order`);
    assert.equal(new Set(guide.stages[t.id].map((s) => s.id)).size, guide.stages[t.id].length, 'duplicate stage id');
    for (const s of guide.stages[t.id]) assert.ok(s.title && s.blurb, `stage ${s.id} needs a title and blurb`);
  }
});

test('stagesOf puts a module the guide forgot into a last "More" stage instead of dropping it', () => {
  const trimmed = { ...guide, stages: { ...guide.stages, hld: guide.stages.hld.map((s) => ({ ...s, modules: s.modules.filter((id) => id !== 'h-ops') })) } };
  const stages = stagesOf(subject, trimmed, 'hld');
  assert.equal(stages.at(-1).title, 'More');
  assert.deepEqual(stages.at(-1).modules.map((m) => m.id), ['h-ops']);
  assert.equal(orderedModules(subject, trimmed, 'hld').length, subject.parts[0].modules.length);
  // A subject with no guide still gets one stage with everything.
  const plain = stagesOf(subject, null, 'lld');
  assert.equal(plain.length, 1);
  assert.equal(plain[0].modules.length, subject.parts.find((p) => p.id === 'lld').modules.length);
});

// ---- ticks: the checklist and the design problems -------------------------------------------------

test('checklist and problem ids are valid, unique, and never collide with learning items', () => {
  const ids = guideIds(guide);
  assert.ok(ids.length >= 50);
  assert.equal(new Set(ids).size, ids.length, 'duplicate checklist or problem id');
  for (const id of ids) {
    assert.match(id, tickId, `${id} would be dropped on import`);
    assert.ok(!itemIds.has(id), `${id} collides with a learning item`);
  }
  assert.equal(new Set(guide.checklist.map((g) => g.id)).size, guide.checklist.length);
});

test('the checklist covers before, the day before, an HLD round, an LLD round and after practice', () => {
  const titles = guide.checklist.map((g) => g.title).join('|');
  for (const word of ['Weeks before', 'day before', 'HLD', 'LLD', 'practice problem']) assert.ok(titles.includes(word), `missing the "${word}" group`);
  assert.ok(checklistIds(guide).length >= 35);
  for (const g of guide.checklist) assert.ok(g.items.length >= 3 && g.items.every((i) => i.text.length > 10));
});

test('there are enough design problems on both tracks, each with a full brief', () => {
  assert.ok(problemsOf(guide, 'hld').length >= 12);
  assert.ok(problemsOf(guide, 'lld').length >= 10);
  for (const p of problemsOf(guide)) {
    assert.ok(['hld', 'lld'].includes(p.track), `${p.id} has an unknown track`);
    assert.ok(LEVEL_ORDER.length && ['Easy', 'Medium', 'Hard'].includes(p.level), `${p.id} has an unknown level`);
    assert.ok(p.id.startsWith(`pb-${p.track[0]}-`), `${p.id} should be named for its track`);
    for (const field of ['title', 'brief', 'assume', 'start']) assert.ok(p[field].length > 10, `${p.id} needs ${field}`);
    assert.ok(p.cover.length >= 4 && p.cover.every((c) => c.length > 10), `${p.id} needs at least four points`);
    assert.ok(p.topics.length >= 2, `${p.id} should name the topics to revise`);
    for (const id of p.topics) assert.ok(findModule(subject, id), `${p.id} names ${id}, which is not a topic`);
    assert.equal(new Set(p.topics).size, p.topics.length, `${p.id} repeats a topic`);
  }
});

test('a problem links only to solutions that exist in the data, and most problems find one', () => {
  let linked = 0;
  for (const p of problemsOf(guide)) {
    const sols = solutionsFor(p, subject);
    for (const s of sols) {
      assert.ok(itemIds.has(s.id), `${p.id} links to an unknown item`);
      assert.match(s.url, /^https?:\/\//, `${p.id} has a bad link`);
      assert.ok(['video', 'practice'].includes(s.kind));
    }
    if (p.find.length) assert.ok(sols.length > 0, `${p.id} lists find text (${p.find.join(', ')}) that matches nothing`);
    for (const f of p.find) assert.ok(f.trim().length >= 3, `${p.id} has a find text that is too short`);
    if (sols.length) linked += 1;
    assert.equal(new Set(sols.map((s) => s.id)).size, sols.length, 'a solution is listed twice');
  }
  assert.ok(linked >= 20, `only ${linked} problems link to a solution`);
});

test('problemsForTopic finds the problems that use a topic', () => {
  assert.ok(problemsForTopic(guide, 'h-cache').length >= 3);
  assert.ok(problemsForTopic(guide, 'l-conc').length >= 3);
  assert.deepEqual(problemsForTopic(guide, 'h-ops').map((p) => p.id), ['pb-h-video']);
  assert.deepEqual(problemsForTopic(guide, 'nope'), []);
  assert.ok(problemsForTopic(guide, 'h-cache').some((p) => p.track === 'lld'), 'the LRU cache problem also needs the caching topic');
});

test('guide ticks are counted and cleared on their own and survive an export and import', () => {
  const total = guideIds(guide).length;
  let s = EMPTY;
  const some = ['ck-p01', 'ck-h01', 'pb-h-url', 'pb-l-lru'];
  for (const id of some) s = toggleDone(s, id);
  s = toggleDone(s, subject.parts[0].modules[0].items[0].id);
  assert.deepEqual(checklistStats(guide, s), { done: 2, total: checklistIds(guide).length });
  assert.deepEqual(problemStats(guide, s), { done: 2, total: problemsOf(guide).length });
  assert.deepEqual(problemStats(guide, s, 'lld').done, 1);
  assert.ok(total > some.length);
  // the main subject number is not moved by the checklist or the problems
  assert.equal(subjectStats(subject, toggleDone(EMPTY, 'ck-p01')).core.done, 0);
  // import keeps these ids
  const back = parseExport(JSON.stringify({ subject: 'system-design', done: s.done }), 'system-design');
  for (const id of some) assert.equal(back.done[id], 1, `${id} was lost on import`);
  // clearing the checklist leaves everything else alone
  const cleared = clearIds(s, checklistIds(guide));
  assert.equal(checklistStats(guide, cleared).done, 0);
  assert.equal(problemStats(guide, cleared).done, 2);
  assert.equal(Object.keys(cleared.done).length, 3);
});

// ---- questions, the prep plan, navigation --------------------------------------------------------

test('questions per track match the subject numbers: core questions are the "most asked"', () => {
  const all = tracks.flatMap((t) => questionsOf(subject, t.id, { extra: false }));
  assert.equal(all.length, subjectStats(subject, EMPTY).questions.total);
  for (const t of tracks) {
    const core = questionsOf(subject, t.id, { extra: false });
    const every = questionsOf(subject, t.id);
    assert.ok(core.length >= 15, `${t.id} needs sample questions`);
    assert.ok(every.length > core.length);
    assert.ok(every.every((q) => q.kind === 'question' && !q.url));
    assert.equal(questionStats(subject, EMPTY, t.id).total, core.length);
    assert.equal(questionStats(subject, EMPTY, t.id, { extra: true }).total, every.length);
  }
});

test('the prep plan grows from must to everything and counts the hours', () => {
  for (const t of tracks) {
    const t3 = planTotals(subject, guide, t.id);
    assert.ok(t3.must > 0 && t3.must < t3.should && t3.should <= t3.all, `${t.id} totals ${JSON.stringify(t3)}`);
    const mustRows = prepPlan(subject, guide, t.id, 'must').rows;
    assert.ok(mustRows.every((r) => r.info.priority === 'must'));
    assert.equal(t3.all, t.modules.reduce((n, m) => n + topicInfo(guide, m.id).hours, 0));
  }
  assert.deepEqual(PLAN_MODES.map((m) => m.id), ['must', 'should', 'all']);
});

test('previous and next topic follow the study order, and the ends have one side', () => {
  const list = orderedModules(subject, guide, 'hld');
  const first = neighbours(subject, guide, 'hld', list[0].id);
  assert.equal(first.prev, null);
  assert.equal(first.next.id, list[1].id);
  assert.equal(first.index, 0);
  assert.equal(first.total, list.length);
  assert.equal(neighbours(subject, guide, 'hld', list.at(-1).id).next, null);
  assert.equal(neighbours(subject, guide, 'hld', 'nope').index, -1);
  assert.equal(partCore(subject, guide, 'hld', EMPTY).total + partCore(subject, guide, 'lld', EMPTY).total, subjectStats(subject, EMPTY).core.total);
});

test('findModule and search find real things', () => {
  assert.equal(findModule(subject, 'h-db').part.id, 'hld');
  assert.equal(findModule(subject, 'l-conc').part.id, 'lld');
  assert.equal(findModule(subject, 'p-build').part.id, 'build');
  assert.equal(findModule(subject, 'zzz'), null);
  assert.deepEqual(searchItems(subject, 'a'), []);
  assert.ok(searchItems(subject, 'consistent hashing').length > 0);
  assert.ok(searchItems(subject, 'parking').length > 0);
  assert.ok(searchItems(subject, 'e', 5).length <= 5);
  assert.equal(topicTitle(guide, { id: 'h-db', title: 'long' }), topicInfo(guide, 'h-db').short);
  assert.equal(topicTitle(guide, { id: 'zz', title: 'long' }), 'long');
  assert.equal(SECTIONS.length, 4);
});

// ---- the mind map ---------------------------------------------------------------------------------

const rect = (n) => ({ l: n.x, r: n.x + n.w, t: n.y - MAP.nodeH / 2, b: n.y + MAP.nodeH / 2 });
const overlap = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

test('the mind map has every topic, links to real pages, and its boxes stay inside the picture without overlapping', () => {
  const base = '/subjects/system-design';
  const map = buildMindMap(subject, guide, EMPTY, base);
  const ids = map.nodes.map((n) => n.id);
  assert.equal(new Set(ids).size, ids.length, 'duplicate node id');

  for (const t of tracks) for (const m of t.modules) assert.ok(ids.includes(m.id), `${m.id} is missing from the map`);
  for (const s of SECTIONS) assert.ok(ids.includes(s.id), `${s.id} is missing from the map`);
  assert.ok(ids.includes('build') && ids.includes('hld') && ids.includes('lld') && ids.includes('prep'));

  for (const n of map.nodes) {
    assert.ok(n.to.startsWith(base), `${n.id} links outside the subject`);
    assert.ok(n.label.length > 0 && n.label.length <= 34, `label too long: ${n.label}`);
    const r = rect(n);
    assert.ok(r.l >= 0 && r.t >= 0 && r.r <= map.width - MAP.pad * 2 && r.b <= map.height - MAP.pad * 2 + 0.01, `${n.id} sticks out`);
  }
  for (let i = 0; i < map.nodes.length; i += 1) {
    for (let j = i + 1; j < map.nodes.length; j += 1) {
      assert.ok(!overlap(rect(map.nodes[i]), rect(map.nodes[j])), `${map.nodes[i].id} overlaps ${map.nodes[j].id}`);
    }
  }
  // columns do not overlap each other horizontally, so text never runs under a neighbour
  for (let c = 1; c < MAP.cols.length; c += 1) assert.ok(MAP.cols[c].x >= MAP.cols[c - 1].x + MAP.cols[c - 1].w + 20, 'columns too close for the curves');
});

test('every parent sits between its children, and each edge joins a parent to the next column', () => {
  const map = buildMindMap(subject, guide, EMPTY, '/subjects/system-design');
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  const walk = (node) => {
    const kids = node.children || [];
    if (!kids.length) return;
    const ys = kids.map((k) => byId.get(k.id).y);
    assert.ok(byId.get(node.id).y >= Math.min(...ys) && byId.get(node.id).y <= Math.max(...ys), `${node.id} is not centred on its children`);
    kids.forEach(walk);
  };
  walk(map.root);
  assert.equal(map.paths.length, map.nodes.length - 1, 'a tree has one edge fewer than it has nodes');
  for (const p of map.paths) assert.equal(p.b.depth, p.a.depth + 1);
});

test('topics are numbered in study order within their track, and carry priority and progress', () => {
  const done = toggleDone(toggleDone(EMPTY, subject.parts[0].modules[0].items.find((i) => i.tier === 'core' && i.kind !== 'question').id), 'ck-p01');
  const map = buildMindMap(subject, guide, done, '/subjects/system-design');
  for (const t of tracks) {
    const topics = map.nodes.filter((n) => n.kind === 'topic' && n.to.includes(`/${t.id}/`));
    assert.deepEqual(topics.map((n) => n.order), topics.map((_, i) => i + 1));
    assert.deepEqual(topics.map((n) => n.id), orderedModules(subject, guide, t.id).map((m) => m.id));
    assert.ok(topics.every((n) => n.priority && n.count.total > 0));
  }
  const first = map.nodes.find((n) => n.id === 'h-intro');
  assert.equal(first.count.done, 1);
  assert.equal(map.nodes.find((n) => n.id === 'hld').count.done, 1);
  assert.equal(map.nodes.find((n) => n.id === 'checklist').count.done, 1);
  // tracks get their own colour index, topics inherit it
  assert.notEqual(map.nodes.find((n) => n.id === 'hld').tone, map.nodes.find((n) => n.id === 'lld').tone);
  assert.equal(map.nodes.find((n) => n.id === 'h-db').tone, map.nodes.find((n) => n.id === 'hld').tone);
});

test('a subject without a guide still draws a map of its tracks and topics', () => {
  const map = buildMindMap(subject, null, EMPTY, '/subjects/x');
  assert.ok(map.nodes.some((n) => n.id === 'h-db'));
  assert.ok(!map.nodes.some((n) => n.id === 'prep'));
  assert.ok(map.height > 0 && map.width > 0);
});

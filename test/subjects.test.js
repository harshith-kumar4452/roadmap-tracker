// Subject data and progress logic. No database needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build-system-design.mjs';
import {
  EMPTY, allItems, firstOpenModuleId, grouped, mergeProgress, moduleStats, nextUp, parseExport, setNote, siteOf, subjectStats,
  toggleDone, visibleItems,
} from '../web/src/subjects/progress.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const subject = read('web/src/subjects/system-design.json');
const items = allItems(subject);

const KINDS = new Set(['video', 'lesson', 'read', 'practice', 'project', 'question']);
const isHttp = (u) => { try { return ['http:', 'https:'].includes(new URL(u).protocol); } catch { return false; } };

// ---- the data ----------------------------------------------------------------------------------

test('system-design.json is what the builder makes from seed/roadmaps.json (not stale)', () => {
  const fresh = build(read('seed/roadmaps.json')).subject;
  assert.deepEqual(subject, fresh, 'run: node scripts/build-system-design.mjs');
});

test('every item has a stable id, a known kind and tier, and a title', () => {
  assert.ok(items.length > 300, 'the subject should be substantial');
  const seen = new Set();
  for (const it of items) {
    assert.match(it.id, /^[\w-]{8}$/, `bad id on "${it.title}"`);
    assert.ok(!seen.has(it.id), `duplicate id ${it.id} ("${it.title}")`);
    seen.add(it.id);
    assert.ok(KINDS.has(it.kind), `unknown kind ${it.kind} on "${it.title}"`);
    assert.ok(['core', 'deep'].includes(it.tier), `bad tier on "${it.title}"`);
    assert.ok(it.title.trim().length >= 2, 'empty title');
  }
});

test('links are real http(s) links: questions have none, everything else has one', () => {
  for (const it of items) {
    if (it.kind === 'question') { assert.equal(it.url, undefined, `question "${it.title}" should not have a link`); continue; }
    if (it.kind === 'read' && !it.url) { assert.ok(it.links?.length, `"${it.title}" needs a link`); }
    else assert.ok(isHttp(it.url), `"${it.title}" has no usable url`);
    for (const l of it.links || []) assert.ok(isHttp(l.url) && l.label, `bad extra link on "${it.title}"`);
  }
  for (const part of subject.parts) for (const r of part.resources || []) assert.ok(isHttp(r.url) && r.label);
});

test('nothing is listed twice: no repeated video, URL or question', () => {
  const keys = new Map();
  for (const it of items) {
    const key = it.url ? it.url.replace(/[#?].*$/, '') + (/youtube/.test(it.url) ? new URL(it.url).search : '') : `q:${it.title.toLowerCase()}`;
    assert.ok(!keys.has(key) || /playlist/.test(key), `"${it.title}" repeats "${keys.get(key)}"`);
    keys.set(key, it.title);
  }
});

test('every module is worth opening, and the main path has no empty module', () => {
  for (const part of subject.parts) {
    assert.ok(part.modules.length, `${part.id} has no modules`);
    for (const m of part.modules) {
      assert.ok(m.items.length >= 3, `${m.id} has only ${m.items.length} items`);
      if (!part.optional) assert.ok(m.items.some((i) => i.tier === 'core' && i.kind !== 'question'), `${m.id} has no core topic`);
    }
  }
});

test('the hubs and gaps are handled: no generic course-hub row, and the Raft gap has a real link', () => {
  assert.ok(!items.some((i) => /prep-hub\/low-level-design\/?$/.test(i.url || '')), 'the course hub is a resource, not a topic');
  const raft = items.find((i) => /Raft, Paxos/.test(i.title));
  assert.ok(raft && raft.links?.some((l) => l.url === 'https://raft.github.io/'));
  assert.ok(!items.some((i) => /no video in either playlist/i.test(i.title)));
});

test('the build projects keep their playlist-linked videos (they share one URL, so they must not be merged)', () => {
  const build = subject.parts.find((p) => p.id === 'build').modules[0].items;
  assert.ok(build.filter((i) => i.kind === 'video').length >= 15);
});

// ---- progress ----------------------------------------------------------------------------------

test('core progress counts only core topics; questions, deep dives and optional builds are tallied apart', () => {
  const core = items.filter((i) => !i.optional && i.tier === 'core' && i.kind !== 'question');
  const q = items.filter((i) => !i.optional && i.tier === 'core' && i.kind === 'question');
  const deep = items.filter((i) => !i.optional && i.tier === 'deep');
  const opt = items.filter((i) => i.optional);

  let s = subjectStats(subject, EMPTY);
  assert.deepEqual([s.core.total, s.questions.total, s.deep.total, s.optional.total], [core.length, q.length, deep.length, opt.length]);
  assert.equal(s.percent, 0);

  let state = EMPTY;
  for (const it of core.slice(0, 10)) state = toggleDone(state, it.id);
  state = toggleDone(state, q[0].id);
  state = toggleDone(state, deep[0].id);
  state = toggleDone(state, opt[0].id);
  s = subjectStats(subject, state);
  assert.deepEqual([s.core.done, s.questions.done, s.deep.done, s.optional.done], [10, 1, 1, 1]);
  assert.equal(s.percent, Math.round((10 / core.length) * 100));

  for (const it of core) state = toggleDone(state, it.id).done[it.id] ? state : toggleDone(state, it.id);
  assert.equal(subjectStats(subject, { done: Object.fromEntries(core.map((c) => [c.id, 1])) }).percent, 100);
});

test('ticks for items that no longer exist are ignored', () => {
  const s = subjectStats(subject, { done: { gone0001: 1, gone0002: 1 } });
  assert.equal(s.core.done, 0);
});

test('next up is the first unfinished core topics in order, never questions or optional builds', () => {
  const [a, b, c] = nextUp(subject, EMPTY, 3);
  const order = items.filter((i) => !i.optional && i.tier === 'core' && i.kind !== 'question');
  assert.deepEqual([a.id, b.id, c.id], order.slice(0, 3).map((i) => i.id));
  const after = nextUp(subject, toggleDone(EMPTY, a.id), 1)[0];
  assert.equal(after.id, b.id);
  assert.ok(nextUp(subject, EMPTY, 500).every((i) => i.kind !== 'question' && !i.optional));
});

test('the open module moves on once a module has no core topics left', () => {
  const first = subject.parts[0].modules[0];
  assert.equal(firstOpenModuleId(subject, EMPTY), first.id);
  const done = Object.fromEntries(first.items.filter((i) => i.tier === 'core' && i.kind !== 'question').map((i) => [i.id, 1]));
  assert.equal(firstOpenModuleId(subject, { done }), subject.parts[0].modules[1].id);
});

test('module stats and grouping', () => {
  const m = subject.parts[0].modules[0];
  const st = moduleStats(m, EMPTY);
  assert.equal(st.core.total + st.questions.total + st.deep.total, m.items.length);
  const groups = grouped(m.items);
  assert.deepEqual(groups.flatMap((g) => g.items).map((i) => i.id).sort(), m.items.map((i) => i.id).sort());
});

test('search and hide-finished filter the visible items', () => {
  const m = subject.parts[0].modules.find((x) => x.id === 'h-cache');
  const hit = visibleItems(m.items, EMPTY, { query: 'thundering' });
  assert.ok(hit.length >= 1 && hit.every((i) => /thundering/i.test(i.title)));
  const first = m.items[0];
  const rest = visibleItems(m.items, toggleDone(EMPTY, first.id), { hideDone: true });
  assert.equal(rest.length, m.items.length - 1);
});

test('notes: saved, trimmed to length, and removed when emptied', () => {
  let s = setNote(EMPTY, 'abc12345', 'hello');
  assert.equal(s.notes.abc12345, 'hello');
  assert.equal(setNote(s, 'abc12345', 'x'.repeat(5000)).notes.abc12345.length, 2000);
  s = setNote(s, 'abc12345', '   ');
  assert.equal(s.notes.abc12345, undefined);
});

test('importing: accepts our export, merges without losing ticks, refuses anything else', () => {
  const id = items[0].id;
  const exported = JSON.stringify({ subject: 'system-design', version: 1, done: { [id]: 1, 'bad id!': 1 }, notes: { [id]: 'n', zzzzzzzz: 42 } });
  const incoming = parseExport(exported, 'system-design');
  assert.deepEqual(incoming, { done: { [id]: 1 }, notes: { [id]: 'n' } });
  const merged = mergeProgress({ done: { other001: 1 }, notes: {} }, incoming);
  assert.deepEqual(Object.keys(merged.done).sort(), [id, 'other001'].sort());
  assert.throws(() => parseExport('not json', 'system-design'), /valid JSON/);
  assert.throws(() => parseExport(JSON.stringify({ subject: 'iitm', done: {} }), 'system-design'), /not a system-design/);
});

test('site labels', () => {
  assert.equal(siteOf('https://www.youtube.com/watch?v=abc'), 'YouTube');
  assert.equal(siteOf('https://www.youtube.com/playlist?list=PL1'), 'YouTube playlist');
  assert.equal(siteOf('https://leetcode.com/problems/lru-cache/'), 'LeetCode');
  assert.equal(siteOf('not a url'), '');
});

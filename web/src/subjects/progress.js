// Pure helpers for a subject's progress (no React, no storage), so they can be unit tested.
//
// subject  = { id, title, parts: [{ id, title, optional?, resources?, modules: [{ id, title, items }] }] }
// item     = { id, title, kind, tier: 'core' | 'deep', url?, links?, level?, members? }
// state    = { done: { [itemId]: 1 }, notes: { [itemId]: 'text' } }   (what the browser saves)
//
// Counting rules
//  - "core" progress = core items that are not interview questions, in parts that are not optional.
//  - questions are counted on their own ("can I answer this?"), and so are the deep dives.
//  - an optional part (build projects) is counted separately and never moves the main number.
//  - ticks for items that no longer exist (after a rebuild of the data) are ignored.

export const EMPTY = { done: {}, notes: {} };

export const GROUPS = [
  { id: 'learn', title: 'Watch and read', kinds: ['video', 'lesson', 'read'] },
  { id: 'practice', title: 'Practise and build', kinds: ['practice', 'project'] },
  { id: 'questions', title: 'Interview questions', kinds: ['question'] },
];

export const KIND_LABEL = {
  video: 'Video', lesson: 'Lesson', read: 'Reading', practice: 'Practice', project: 'Project', question: 'Question',
};

const isQuestion = (it) => it.kind === 'question';
const tally = (items, done) => ({ done: items.filter((i) => done[i.id]).length, total: items.length });
const doneOf = (state) => state?.done || {};

export function allItems(subject) {
  const out = [];
  for (const part of subject.parts) {
    for (const module of part.modules) {
      for (const item of module.items) out.push({ ...item, partId: part.id, moduleId: module.id, moduleTitle: module.title, optional: Boolean(part.optional) });
    }
  }
  return out;
}

export function moduleStats(module, state) {
  const done = doneOf(state);
  return {
    core: tally(module.items.filter((i) => i.tier === 'core' && !isQuestion(i)), done),
    questions: tally(module.items.filter((i) => i.tier === 'core' && isQuestion(i)), done),
    deep: tally(module.items.filter((i) => i.tier === 'deep'), done),
  };
}

export function subjectStats(subject, state) {
  const done = doneOf(state);
  const items = allItems(subject);
  const main = items.filter((i) => !i.optional);
  const core = tally(main.filter((i) => i.tier === 'core' && !isQuestion(i)), done);
  return {
    core,
    questions: tally(main.filter((i) => i.tier === 'core' && isQuestion(i)), done),
    deep: tally(main.filter((i) => i.tier === 'deep'), done),
    optional: tally(items.filter((i) => i.optional), done),
    percent: core.total ? Math.round((core.done / core.total) * 100) : 0,
  };
}

// The next unfinished core topics, in syllabus order (questions are not "next up").
export function nextUp(subject, state, n = 3) {
  const done = doneOf(state);
  return allItems(subject).filter((i) => !i.optional && i.tier === 'core' && !isQuestion(i) && !done[i.id]).slice(0, n);
}

// The first module that still has core topics left (where to start or carry on).
export function firstOpenModuleId(subject, state) {
  const done = doneOf(state);
  for (const part of subject.parts) {
    if (part.optional) continue;
    for (const module of part.modules) {
      if (module.items.some((i) => i.tier === 'core' && !isQuestion(i) && !done[i.id])) return module.id;
    }
  }
  return null;
}

export const matches = (item, query) => !query || item.title.toLowerCase().includes(query.trim().toLowerCase());

// Which items of a module to show: optionally filtered by text and by "hide finished".
export function visibleItems(items, state, { query = '', hideDone = false } = {}) {
  const done = doneOf(state);
  return items.filter((i) => matches(i, query) && !(hideDone && done[i.id]));
}

// Split a module's items into the three groups shown on the page, keeping source order.
export function grouped(items) {
  return GROUPS.map((g) => ({ ...g, items: items.filter((i) => g.kinds.includes(i.kind)) })).filter((g) => g.items.length);
}

export function siteOf(url) {
  let u;
  try { u = new URL(url); } catch { return ''; }
  const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
  if (host === 'youtube.com' || host === 'youtu.be') return u.pathname.startsWith('/playlist') ? 'YouTube playlist' : 'YouTube';
  const names = { 'leetcode.com': 'LeetCode', 'takeuforward.org': 'takeUforward', 'github.com': 'GitHub', 'roadmap.sh': 'roadmap.sh', 'app.codecrafters.io': 'CodeCrafters', 'exercism.org': 'Exercism' };
  return names[host] || host;
}

// ---- saving and restoring --------------------------------------------------------------------

export function toggleDone(state, id) {
  const done = { ...doneOf(state) };
  if (done[id]) delete done[id]; else done[id] = 1;
  return { ...EMPTY, ...state, done };
}

export function setNote(state, id, text) {
  const notes = { ...(state?.notes || {}) };
  const t = String(text).slice(0, 2000);
  if (t.trim()) notes[id] = t; else delete notes[id];
  return { ...EMPTY, ...state, notes };
}

// Checks a file the user picked before it is merged in. Returns { done, notes } or throws.
export function parseExport(text, subjectId) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  if (!data || typeof data !== 'object' || data.subject !== subjectId) throw new Error(`This file is not a ${subjectId} progress export.`);
  const done = {};
  for (const [k, v] of Object.entries(data.done && typeof data.done === 'object' ? data.done : {})) if (v && /^[\w-]{1,20}$/.test(k)) done[k] = 1;
  const notes = {};
  for (const [k, v] of Object.entries(data.notes && typeof data.notes === 'object' ? data.notes : {})) {
    if (typeof v === 'string' && v.trim() && /^[\w-]{1,20}$/.test(k)) notes[k] = v.slice(0, 2000);
  }
  return { done, notes };
}

export const mergeProgress = (state, incoming) => ({ done: { ...doneOf(state), ...incoming.done }, notes: { ...(state?.notes || {}), ...incoming.notes } });

export const exportProgress = (subjectId, state) => JSON.stringify({ subject: subjectId, version: 1, exportedAt: new Date().toISOString(), done: doneOf(state), notes: state?.notes || {} }, null, 1);

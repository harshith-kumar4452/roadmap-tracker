// Pure helpers that turn a subject (the data file) plus its guide (the hand-written file) into what the
// pages show: tracks, stages, priorities, prep plans, question lists, problem solutions and the mind map.
// No React and no storage, so all of it is unit tested.

import { allItems, moduleStats } from './progress.js';

export const SECTIONS = [
  { id: 'prepare', short: 'Must-prepare topics', title: 'Prepare before the interview', blurb: 'Which topics are must-know, which are worth knowing, and roughly how long each takes.' },
  { id: 'checklist', short: 'Interview checklist', title: 'Interview checklist', blurb: 'What to have done weeks before, the day before, and what to do during an HLD or LLD round.' },
  { id: 'questions', short: 'Sample questions', title: 'Sample interview questions', blurb: 'The questions interviewers ask, grouped by topic. Tick the ones you can answer.' },
  { id: 'problems', short: 'Design problems', title: 'Design problems to solve', blurb: 'Project-style problems with what a good answer must cover. Solve them before the interview.' },
];

export const PRIORITY = {
  must: { label: 'Must prepare', color: 'primary', rank: 0 },
  should: { label: 'Should prepare', color: 'warning', rank: 1 },
  nice: { label: 'Good to know', color: 'default', rank: 2 },
};
export const PLAN_MODES = [
  { id: 'must', label: 'Must prepare only', includes: ['must'] },
  { id: 'should', label: 'Must + should', includes: ['must', 'should'] },
  { id: 'all', label: 'Everything', includes: ['must', 'should', 'nice'] },
];
export const LEVEL_ORDER = ['Beginner', 'Intermediate', 'Advanced'];

const tally = (ids, done) => ({ done: ids.filter((id) => done[id]).length, total: ids.length });
const doneOf = (state) => state?.done || {};

// ---- tracks, stages, modules --------------------------------------------------------------------

export const trackParts = (subject) => subject.parts.filter((p) => !p.optional);
export const findPart = (subject, partId) => subject.parts.find((p) => p.id === partId) || null;

export function findModule(subject, moduleId) {
  for (const part of subject.parts) {
    const module = part.modules.find((m) => m.id === moduleId);
    if (module) return { part, module };
  }
  return null;
}

// The stages of a track, each with its module objects. A module the guide forgot is appended to a last
// "More" stage so that nothing in the data file can go missing from the pages.
export function stagesOf(subject, guide, partId) {
  const part = findPart(subject, partId);
  if (!part) return [];
  const staged = guide?.stages?.[partId];
  if (!staged) return [{ id: `${partId}-all`, title: 'Topics', blurb: part.blurb, modules: part.modules }];
  const byId = new Map(part.modules.map((m) => [m.id, m]));
  const used = new Set();
  const out = staged.map((s) => ({
    ...s,
    modules: s.modules.map((id) => byId.get(id)).filter(Boolean).map((m) => { used.add(m.id); return m; }),
  })).filter((s) => s.modules.length);
  const rest = part.modules.filter((m) => !used.has(m.id));
  if (rest.length) out.push({ id: `${partId}-more`, title: 'More', blurb: '', modules: rest });
  return out;
}

export const orderedModules = (subject, guide, partId) => stagesOf(subject, guide, partId).flatMap((s) => s.modules);
export const topicInfo = (guide, moduleId) => guide?.topics?.[moduleId] || null;
export const topicTitle = (guide, module) => topicInfo(guide, module.id)?.short || module.title;
export const priorityOf = (guide, moduleId) => topicInfo(guide, moduleId)?.priority || null;

// Neighbours of a topic inside its track, for "previous / next" links.
export function neighbours(subject, guide, partId, moduleId) {
  const list = orderedModules(subject, guide, partId);
  const i = list.findIndex((m) => m.id === moduleId);
  return { index: i, total: list.length, prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null };
}

export const coreOf = (module, state) => moduleStats(module, state).core;

export function modulesCore(modules, state) {
  let done = 0;
  let total = 0;
  for (const m of modules) { const c = coreOf(m, state); done += c.done; total += c.total; }
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export const partCore = (subject, guide, partId, state) => modulesCore(orderedModules(subject, guide, partId), state);

// ---- questions ----------------------------------------------------------------------------------

// Interview questions of a track (the questions in the data file). "Most asked" are the core ones; the
// rest are extra practice from the deeper reading.
export function questionsOf(subject, partId, { extra = true } = {}) {
  const part = findPart(subject, partId);
  if (!part) return [];
  const out = [];
  for (const module of part.modules) {
    for (const item of module.items) {
      if (item.kind !== 'question') continue;
      if (!extra && item.tier !== 'core') continue;
      out.push({ ...item, moduleId: module.id, moduleTitle: module.title });
    }
  }
  return out;
}

// Counts the most asked (core) questions, the same number the subject's own progress shows.
export function questionStats(subject, state, partId, { extra = false } = {}) {
  const done = doneOf(state);
  const parts = partId ? [findPart(subject, partId)].filter(Boolean) : trackParts(subject);
  const ids = parts.flatMap((p) => questionsOf(subject, p.id, { extra }).map((q) => q.id));
  return tally(ids, done);
}

// ---- guide ticks: checklist and problems ---------------------------------------------------------

export const checklistIds = (guide) => (guide?.checklist || []).flatMap((g) => g.items.map((i) => i.id));
export const checklistStats = (guide, state) => tally(checklistIds(guide), doneOf(state));
export const groupStats = (group, state) => tally(group.items.map((i) => i.id), doneOf(state));
export const problemsOf = (guide, track) => (guide?.problems || []).filter((p) => !track || p.track === track);
export const problemStats = (guide, state, track) => tally(problemsOf(guide, track).map((p) => p.id), doneOf(state));
export const problemsForTopic = (guide, moduleId) => (guide?.problems || []).filter((p) => p.topics.includes(moduleId));

// Every id the guide can tick, so a reset or an import knows which ticks belong to it.
export const guideIds = (guide) => [...checklistIds(guide), ...problemsOf(guide).map((p) => p.id)];

// Links for learning a problem: practice or video items whose title contains one of the problem's "find"
// texts, looked for in its case-study topic and the topics it names. Only links already in the data file are
// offered, so a problem with no match simply shows none.
export function solutionsFor(problem, subject, limit = 5) {
  if (!problem.find?.length) return [];
  const pool = new Set([problem.track === 'lld' ? 'l-probs' : 'h-case', ...problem.topics]);
  const needles = problem.find.map((s) => s.toLowerCase());
  const out = [];
  for (const part of subject.parts) {
    for (const module of part.modules) {
      if (!pool.has(module.id)) continue;
      for (const i of module.items) {
        if (i.url && (i.kind === 'video' || i.kind === 'practice') && needles.some((n) => i.title.toLowerCase().includes(n))) out.push({ id: i.id, title: i.title, url: i.url, kind: i.kind });
      }
    }
  }
  return out.slice(0, limit);
}

// Remove ticks for a list of ids (used by "clear this list").
export function clearIds(state, ids) {
  const done = { ...doneOf(state) };
  for (const id of ids) delete done[id];
  return { ...state, done };
}

// ---- the preparation plan ------------------------------------------------------------------------

export function prepPlan(subject, guide, partId, modeId) {
  const mode = PLAN_MODES.find((m) => m.id === modeId) || PLAN_MODES[0];
  const rows = orderedModules(subject, guide, partId)
    .map((module) => ({ module, info: topicInfo(guide, module.id) }))
    .filter((r) => r.info && mode.includes.includes(r.info.priority));
  const hours = rows.reduce((n, r) => n + (r.info.hours || 0), 0);
  return { rows, hours };
}

export function planTotals(subject, guide, partId) {
  return Object.fromEntries(PLAN_MODES.map((m) => [m.id, prepPlan(subject, guide, partId, m.id).hours]));
}

// ---- the mind map --------------------------------------------------------------------------------

export const MAP = {
  cols: [{ x: 0, w: 130 }, { x: 165, w: 130 }, { x: 330, w: 180 }, { x: 545, w: 290 }],
  row: 38, nodeH: 30, branchGap: 22, stageGap: 8, pad: 10,
};

// A left-to-right tree: the subject, its tracks, the stages of each track and the topics inside them,
// plus the interview-prep pages. Leaves are numbered in study order within their track.
export function buildMindMap(subject, guide, state, base) {
  const root = { id: 'root', kind: 'root', label: subject.title, to: base, depth: 0, children: [] };

  for (const part of trackParts(subject)) {
    const meta = guide?.tracks?.[part.id];
    const track = { id: part.id, kind: 'track', label: meta?.title || part.title, to: `${base}/${part.id}`, depth: 1, children: [] };
    let order = 0;
    for (const stage of stagesOf(subject, guide, part.id)) {
      const node = { id: stage.id, kind: 'stage', label: stage.title, to: `${base}/${part.id}`, depth: 2, children: [] };
      for (const module of stage.modules) {
        order += 1;
        node.children.push({
          id: module.id, kind: 'topic', label: topicTitle(guide, module), to: `${base}/${part.id}/${module.id}`, depth: 3,
          order, priority: priorityOf(guide, module.id), count: coreOf(module, state),
        });
      }
      node.count = modulesCore(stage.modules, state);
      track.children.push(node);
    }
    track.count = partCore(subject, guide, part.id, state);
    root.children.push(track);
  }

  if (guide) {
    const sectionCount = {
      prepare: null,
      checklist: checklistStats(guide, state),
      questions: questionStats(subject, state),
      problems: problemStats(guide, state),
    };
    root.children.push({
      id: 'prep', kind: 'track', label: 'Interview prep', to: base, depth: 1,
      children: SECTIONS.map((s) => ({ id: s.id, kind: 'section', label: s.short, to: `${base}/${s.id}`, depth: 2, count: sectionCount[s.id] })),
    });
  }

  const build = subject.parts.find((p) => p.optional);
  if (build) root.children.push({ id: build.id, kind: 'section', label: 'Optional builds', to: `${base}/${build.id}`, depth: 1, count: null });

  // Place leaves top to bottom; a parent sits at the middle of its children.
  let y = 0;
  const nodes = [];
  const edges = [];
  const place = (node, tone) => {
    const col = MAP.cols[Math.min(node.depth, MAP.cols.length - 1)];
    node.tone = tone;
    node.x = col.x;
    node.w = col.w;
    nodes.push(node);
    if (!node.children?.length) {
      node.y = y + MAP.row / 2;
      y += MAP.row;
      return;
    }
    node.children.forEach((child, i) => {
      if (i > 0) y += node.depth === 0 ? MAP.branchGap : node.depth === 1 ? MAP.stageGap : 0;
      place(child, node.depth === 0 ? i : tone);
      edges.push({ from: node.id, to: child.id });
    });
    node.y = (node.children[0].y + node.children[node.children.length - 1].y) / 2;
  };
  place(root, -1);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const paths = edges.map((e) => ({ id: `${e.from}>${e.to}`, a: byId.get(e.from), b: byId.get(e.to) }));
  const last = MAP.cols[MAP.cols.length - 1];
  return { root, nodes, paths, width: last.x + last.w + MAP.pad * 2, height: y + MAP.pad * 2 };
}

// ---- search --------------------------------------------------------------------------------------

export function searchItems(subject, query, limit = 40) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const out = [];
  for (const item of allItems(subject)) {
    if (item.title.toLowerCase().includes(q)) out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

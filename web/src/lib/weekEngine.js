// Week engine: turns a syllabus (every track's full topic queue) into weekly sheets.
// Pure functions, no React or storage, so they can be unit tested.
//
// syllabus = { tracks: [{ id, title, subtitle, source: { label, url }, perWeek, groups: [{ title, items: [{ id, title, url, total? }] }] }] }
// week     = { id, start, end, potd, contests, tracks: [{ id, title, subtitle, source, groups }] }
// progress = what the sheet saves per week: { done: { [itemId]: true }, counts: { [itemId]: '12' }, ... }

const DAY = 86400000;
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (d) => d.toISOString().slice(0, 10);
export const addDaysIso = (iso, n) => toIso(new Date(toDate(iso).getTime() + n * DAY));
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dm = (iso) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export const POTD = {
  leetcode: 'https://leetcode.com/problemset/',
  gfg: 'https://www.geeksforgeeks.org/problem-of-the-day',
};

// The days of a week as { iso, label } ("Tue 15/12").
export function weekDays(week) {
  const out = [];
  for (let d = week.start; d <= week.end; d = addDaysIso(d, 1)) out.push({ iso: d, label: `${WD[toDate(d).getUTCDay()]} ${dm(d)}` });
  return out;
}

// A new week starts the day after the last one ends and runs to the next Sunday.
export function nextWeekRange(lastWeek, today) {
  const start = lastWeek ? addDaysIso(lastWeek.end, 1) : today;
  const dow = toDate(start).getUTCDay();
  return { start, end: addDaysIso(start, (7 - dow) % 7 || 6) };
}

// Recurring contests (times in IST). LeetCode Biweekly runs every other Saturday;
// 19 Dec 2026 is a known Biweekly date, so the others are 14-day steps from it.
const BIWEEKLY_ANCHOR = '2026-12-19';
export function contestsFor(start, end) {
  const out = [];
  for (let d = start; d <= end; d = addDaysIso(d, 1)) {
    const dow = toDate(d).getUTCDay();
    const when = (t) => `${WD[dow]} ${dm(d)}, ${t}`;
    if (dow === 3) out.push({ id: `cc-starters-${d}`, name: 'CodeChef Starters', when: when('8 PM'), url: 'https://www.codechef.com/contests' });
    if (dow === 6 && (((toDate(d) - toDate(BIWEEKLY_ANCHOR)) / DAY) % 14 + 14) % 14 === 0) out.push({ id: `lc-biweekly-${d}`, name: 'LeetCode Biweekly', when: when('8 PM'), url: 'https://leetcode.com/contest/' });
    if (dow === 0) out.push({ id: `lc-weekly-${d}`, name: 'LeetCode Weekly', when: when('8 AM'), url: 'https://leetcode.com/contest/' });
  }
  out.push({ id: 'cf', name: 'Codeforces', when: 'Check schedule', url: 'https://codeforces.com/contests' });
  return out;
}

// An item is finished when it was ticked in any week, or (for counted items such as
// DSA sheet steps) when the solved count reached the total.
export function isDone(item, progress) {
  if (progress?.done?.[item.id]) return true;
  if (item.total != null) return Number(progress?.counts?.[item.id]) >= item.total;
  return false;
}

export function finishedIds(weeks, progressFor) {
  const done = new Set();
  for (const w of weeks) {
    const p = progressFor(w.id);
    for (const t of w.tracks) for (const g of t.groups) for (const it of g.items) if (isDone(it, p)) done.add(it.id);
  }
  return done;
}

// Build the next week's sheet.
// - Unfinished topics from the previous week are carried over first (options.carryOver).
// - Then the next topics in syllabus order that no week has had yet, until the track
//   reaches its perWeek load (carry-overs count toward it).
export function buildWeek({ syllabus, weeks, progressFor, start, end, carryOver = true, only }) {
  const sorted = [...weeks].sort((a, b) => a.start.localeCompare(b.start));
  const prev = sorted.filter((w) => w.start < start).at(-1);
  const prevProgress = prev ? progressFor(prev.id) : {};
  const done = finishedIds(sorted, progressFor);
  const seen = new Set(sorted.flatMap((w) => w.tracks.flatMap((t) => t.groups.flatMap((g) => g.items.map((it) => it.id)))));

  const tracks = [];
  for (const t of syllabus.tracks) {
    if (only && !only.includes(t.id)) continue;
    const load = Math.max(0, Number(t.perWeek) || 0);
    const prevTrack = prev?.tracks.find((x) => x.id === t.id);
    const carried = carryOver && prevTrack
      ? prevTrack.groups.flatMap((g) => g.items).filter((it) => !isDone(it, prevProgress) && !done.has(it.id)).map((it) => ({ ...strip(it), carried: true }))
      : [];
    let room = Math.max(0, load - carried.length);
    const groups = carried.length ? [{ title: 'Carried over from last week', items: carried }] : [];
    for (const g of t.groups) {
      if (!room) break;
      const fresh = g.items.filter((it) => !seen.has(it.id) && !done.has(it.id)).slice(0, room).map(strip);
      if (fresh.length) { groups.push({ title: g.title || '', items: fresh }); room -= fresh.length; }
    }
    if (!groups.length) continue;
    tracks.push({ id: t.id, title: t.title, subtitle: t.subtitle || '', source: t.source, groups });
  }
  return { id: start, start, end, potd: POTD, contests: contestsFor(start, end), tracks };
}

// How many topics each track still has queued (never scheduled and not done).
export function remaining(syllabus, weeks, progressFor) {
  const done = finishedIds(weeks, progressFor);
  const seen = new Set(weeks.flatMap((w) => w.tracks.flatMap((t) => t.groups.flatMap((g) => g.items.map((it) => it.id)))));
  return Object.fromEntries(syllabus.tracks.map((t) => [t.id, t.groups.flatMap((g) => g.items).filter((it) => !seen.has(it.id) && !done.has(it.id)).length]));
}

function strip(it) {
  const out = { id: it.id, title: it.title, url: it.url || '' };
  if (it.total != null) out.total = it.total;
  return out;
}

// ---- Topic list text format (used by the editor) -------------------------------------
//   ## Group title
//   Topic title | https://link | 32        <- the last part is optional: a problem count
export function formatTopics(groups) {
  return groups.map((g) => [
    ...(g.title ? [`## ${g.title}`] : []),
    ...g.items.map((it) => [it.title, it.url, it.total].filter((x) => x != null && x !== '').join(' | ')),
  ].join('\n')).join('\n\n');
}

// Parse the text back into groups. Ids of existing topics are kept (matched by title),
// so ticks and schedules survive edits; new topics get fresh ids.
export function parseTopics(text, trackId, oldGroups = []) {
  const byTitle = new Map(oldGroups.flatMap((g) => g.items).map((it) => [norm(it.title), it.id]));
  const used = new Set();
  const groups = [];
  let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#')) { cur = { title: line.replace(/^#+\s*/, ''), items: [] }; groups.push(cur); continue; }
    if (!cur) { cur = { title: '', items: [] }; groups.push(cur); }
    const [title, url = '', total = ''] = line.split('|').map((s) => s.trim());
    if (!title) continue;
    let id = byTitle.get(norm(title));
    if (!id || used.has(id)) id = `${trackId}-${uid()}`;
    used.add(id);
    const it = { id, title, url };
    if (/^\d+$/.test(total)) it.total = Number(total);
    cur.items.push(it);
  }
  return groups.filter((g) => g.items.length);
}

const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
export const uid = () => Math.random().toString(36).slice(2, 8);
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || uid();

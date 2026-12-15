import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWeek, contestsFor, formatTopics, nextWeekRange, parseTopics, remaining, weekDays } from '../web/src/lib/weekEngine.js';
import { defaultSyllabus, firstWeek } from '../web/src/data/weekPlan.js';

const ids = (track) => track.groups.flatMap((g) => g.items.map((it) => it.id));

test('next week starts after the last one and runs to Sunday', () => {
  assert.deepEqual(nextWeekRange(firstWeek(), '2026-12-15'), { start: '2026-12-21', end: '2026-12-27' });
  assert.deepEqual(nextWeekRange(null, '2026-12-16'), { start: '2026-12-16', end: '2026-12-20' });
  assert.equal(weekDays({ start: '2026-12-15', end: '2026-12-20' })[0].label, 'Tue 15/12');
});

test('contests land on the right days, Biweekly every other Saturday', () => {
  const a = contestsFor('2026-12-15', '2026-12-20').map((c) => `${c.name} ${c.when}`);
  assert.deepEqual(a, ['CodeChef Starters Wed 16/12, 8 PM', 'LeetCode Biweekly Sat 19/12, 8 PM', 'LeetCode Weekly Sun 20/12, 8 AM', 'Codeforces Check schedule']);
  const b = contestsFor('2026-12-21', '2026-12-27').map((c) => c.name);
  assert.ok(!b.includes('LeetCode Biweekly'));
  assert.ok(contestsFor('2027-01-01', '2027-01-03').some((c) => c.when === 'Sat 02/01, 8 PM'));
});

test('unfinished topics carry over and the rest of the load comes from the queue', () => {
  const syllabus = defaultSyllabus();
  const w1 = firstWeek();
  const progress = {
    [w1.id]: {
      done: Object.fromEntries(ids(w1.tracks.find((t) => t.id === 'fullstack')).slice(0, 15).map((id) => [id, true])),
      counts: { 'dsa-1': '83', 'dsa-2': '7', 'dsa-3': '10' },
    },
  };
  const w2 = buildWeek({ syllabus, weeks: [w1], progressFor: (id) => progress[id] || {}, start: '2026-12-21', end: '2026-12-27' });

  const fs = w2.tracks.find((t) => t.id === 'fullstack');
  assert.equal(fs.groups[0].title, 'Carried over from last week');
  assert.deepEqual(ids(fs).slice(0, 4), ['fullstack-16', 'fullstack-17', 'fullstack-18', 'fullstack-19']);
  assert.equal(ids(fs)[4], 'fullstack-njs2-1'); // then the next topics fill the load of 19
  assert.equal(ids(fs).length, 19);
  assert.ok(fs.groups[0].items.every((it) => it.carried));

  // DSA: steps 1 and 2 reached their totals, 3 to 6 carry over, then 2 new steps fill the load of 6.
  const dsa = w2.tracks.find((t) => t.id === 'dsa');
  assert.deepEqual(ids(dsa), ['dsa-3', 'dsa-4', 'dsa-5', 'dsa-6', 'dsa-next-1', 'dsa-next-2']);
  assert.equal(dsa.groups[1].title, 'Next steps');

  assert.equal(w2.id, '2026-12-21');
  assert.equal(w2.contests.at(-1).name, 'Codeforces');
});

test('a higher load pulls new topics after the carry-overs, in queue order', () => {
  const syllabus = defaultSyllabus();
  syllabus.tracks.find((t) => t.id === 'dsa').perWeek = 10;
  const w1 = firstWeek();
  const all = {};
  for (const t of w1.tracks) for (const id of ids(t)) all[id] = true;
  const w2 = buildWeek({ syllabus, weeks: [w1], progressFor: () => ({ done: all }), start: '2026-12-21', end: '2026-12-27' });
  // Every track has a queue after week 1, so every track gets a fresh set of topics.
  assert.deepEqual(w2.tracks.map((t) => t.id), ['aiml', 'fullstack', 'clg', 'iitm', 'corecs', 'dsa', 'gate']);
  const get = (id) => w2.tracks.find((t) => t.id === id);
  assert.equal(ids(get('dsa')).length, 10);
  assert.equal(remaining(syllabus, [w1, w2], () => ({})).dsa, 17 - 10);
  // CLG moves on from EMFE Unit I to the next subject's Unit I (Hazardous Waste Mgmt, the OE).
  assert.match(get('clg').groups[0].title, /^Hazardous Waste Mgmt \(OE\) · Unit I/);
  assert.equal(ids(get('clg'))[0], 'clg-hwm-u1-1');
  // Fullstack goes to Namaste JS Season 2, Core CS to OS, GATE DA to the next section, IITM to MLF week 5.
  assert.equal(ids(get('fullstack'))[0], 'fullstack-njs2-1');
  assert.match(get('corecs').groups[0].title, /^OS · /);
  assert.equal(get('gate').groups[0].title, 'Week 2: Probability and Statistics');
  assert.match(get('iitm').groups[0].items[0].title, /^Week 5 /);
});

test('every topic in the default syllabus has a unique id and a link', () => {
  const items = defaultSyllabus().tracks.flatMap((t) => t.groups.flatMap((g) => g.items));
  assert.equal(new Set(items.map((it) => it.id)).size, items.length);
  assert.deepEqual(items.filter((it) => !it.url.startsWith('https://')).map((it) => it.title), []);
});

test('carry-over can be switched off and tracks can be left out', () => {
  const w2 = buildWeek({ syllabus: defaultSyllabus(), weeks: [firstWeek()], progressFor: () => ({}), start: '2026-12-21', end: '2026-12-27', carryOver: false, only: ['dsa'] });
  assert.deepEqual(w2.tracks.map((t) => t.id), ['dsa']);
  assert.deepEqual(ids(w2.tracks[0]), ['dsa-next-1', 'dsa-next-2', 'dsa-next-3', 'dsa-next-4', 'dsa-next-5', 'dsa-next-6']);
});

test('topic text round-trips and keeps ids of existing topics', () => {
  const groups = defaultSyllabus().tracks.find((t) => t.id === 'aiml').groups;
  const text = formatTopics(groups);
  assert.match(text, /^## Basic syntax & tools\nBasic syntax: variables, input \/ output, operators \| https:/);
  const back = parseTopics(`${text}\n\n## OOP\nClasses | https://docs.python.org/3/tutorial/classes.html\nPractice set | | 12`, 'aiml', groups);
  const n = groups.length;
  assert.deepEqual(back.slice(0, n), groups);
  assert.equal(back[n].title, 'OOP');
  assert.match(back[n].items[0].id, /^aiml-/);
  assert.equal(back[n].items[1].total, 12);
  assert.equal(back[n].items[1].url, '');
});

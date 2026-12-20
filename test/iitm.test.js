// IITM BS programme data and CGPA logic. No database needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COURSES, GOALS, GRADE_TABLE, LEVELS, REQUIRED, TERM_LABELS, byCode, coursePage, coursesOf, courseLevelNumber,
} from '../web/src/iitm/programme.js';
import {
  EMPTY, analyse, degreeRules, exportState, fmt, gradeFromScore, gradePoints, neededAverage, nearestGrade, normalize, parseState,
  planCourses, setDsOption, setGrade, summarize, toggleElective,
} from '../web/src/iitm/calc.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const syllabus = JSON.parse(fs.readFileSync(path.join(root, 'web/src/iitm/syllabus.json'), 'utf8'));
const sum = (list) => list.reduce((n, x) => n + x.cr, 0);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} !== ${b}`);

// ---- the data ----------------------------------------------------------------------------------

test('credit totals match the programme: 32 foundation, 27 per diploma, 28 compulsory-or-elective degree credits', () => {
  assert.equal(sum(coursesOf('F')), 32);
  assert.equal(coursesOf('F').length, 8);
  assert.equal(sum(coursesOf('DP')), 27);
  const ddCore = coursesOf('DD').filter((x) => x.group === 'core');
  assert.equal(sum(ddCore), 21, 'mandatory part of the Diploma in Data Science');
  for (const opt of ['opt1', 'opt2']) assert.equal(sum(coursesOf('DD').filter((x) => x.group === opt)), 6, `${opt} is 6 credits`);
  assert.equal(sum(coursesOf('PG').filter((x) => x.group === 'core')), 12);
  assert.equal(sum(coursesOf('MT')), 20);
  assert.equal(32 + 27 * 2, 86, 'Foundation plus both diplomas');
  assert.equal(REQUIRED.bsc, 86 + 28);
  assert.equal(REQUIRED.bs, REQUIRED.bsc + 28);
  assert.deepEqual(GOALS.map((g) => g.credits), [32, 59, 86, 114, 142, 162, 182]);
});

test('levels are consistent and every course belongs to one', () => {
  const ids = new Set(LEVELS.map((l) => l.id));
  for (const x of COURSES) assert.ok(ids.has(x.level), `${x.code} has unknown level ${x.level}`);
  for (const l of LEVELS) assert.ok(coursesOf(l.id).length > 0, `${l.id} is empty`);
});

test('codes look right, credits are sensible and codes are unique within a level', () => {
  const seen = new Set();
  for (const x of COURSES) {
    assert.match(x.code, /^BS[A-Z]{2}\d{4}P?$/, `bad code ${x.code}`);
    assert.ok([2, 3, 4, 20].includes(x.cr), `${x.code}: odd credit value ${x.cr}`);
    assert.ok(x.name.trim().length > 3, `${x.code}: empty name`);
    const key = `${x.level}:${x.code}`;
    assert.ok(!seen.has(key), `duplicate ${key}`);
    seen.add(key);
    if (x.kind === 'project') assert.equal(x.cr, 2, `${x.code}: projects are 2 credits`);
  }
});

test('prerequisites and corequisites point at real courses of the same or an earlier level, with no cycles', () => {
  const order = LEVELS.map((l) => l.id);
  for (const x of COURSES) {
    for (const code of [...x.pre, ...x.co]) {
      const dep = byCode(code);
      assert.ok(dep, `${x.code} depends on unknown ${code}`);
      assert.ok(order.indexOf(dep.level) <= order.indexOf(x.level) || (dep.level === 'DD' && x.level === 'D') || (dep.level === 'DP' && x.level === 'DD'), `${x.code} depends on a later level (${code})`);
    }
  }
  const visit = (code, path = []) => {
    assert.ok(!path.includes(code), `cycle: ${[...path, code].join(' -> ')}`);
    for (const d of byCode(code).pre) visit(d, [...path, code]);
  };
  for (const x of COURSES) visit(x.code);
});

test('degree-level offerings are a 4-letter Y/N pattern for the four terms and every elective has a stream', () => {
  assert.equal(TERM_LABELS.length, 4);
  for (const x of coursesOf('D')) {
    assert.match(x.terms, /^[YN]{4}$/, `${x.code}: bad terms ${x.terms}`);
    assert.match(x.cat, /^(BP|BD|HM|SE)(\/(BP|BD|HM|SE))?$/, `${x.code}: bad category ${x.cat}`);
  }
  assert.equal(coursesOf('D').filter((x) => x.group === 'core').length, 4);
  assert.equal(coursesOf('D').filter((x) => x.group === 'mandatory').length, 1);
});

test('the grade table is the handbook scale', () => {
  assert.deepEqual(GRADE_TABLE.map((g) => [g.grade, g.points]), [['S', 10], ['A', 9], ['B', 8], ['C', 7], ['D', 6], ['E', 4], ['U', 0]]);
});

test('syllabus.json: every key is a real course and every entry is a list of non-empty weekly topics', () => {
  const codes = new Set(COURSES.map((x) => x.code));
  for (const [code, weeks] of Object.entries(syllabus)) {
    assert.ok(codes.has(code), `syllabus has unknown course ${code}`);
    assert.ok(Array.isArray(weeks) && weeks.length >= 3 && weeks.length <= 12, `${code}: ${weeks?.length} weeks`);
    for (const w of weeks) assert.ok(typeof w === 'string' && w.trim().length >= 3, `${code}: empty topic`);
  }
  assert.ok(Object.keys(syllabus).length >= 50, 'most courses have weekly topics');
});

test('every non-project course that is open has a syllabus or is knowingly missing one', () => {
  const missing = COURSES.filter((x) => x.kind === 'theory' && !x.soon && !syllabus[x.code]).map((x) => x.code);
  // These course pages published no week-by-week list when the data was read; the page says so instead of guessing.
  const known = new Set(['BSSE2002', 'BSMA3001', 'BSDA4001', 'BSDA6004', 'BSDA4002', 'BSCS4009']);
  for (const code of missing) assert.ok(known.has(code), `${code} has no weekly topics and is not in the known-gaps list`);
});

test('course page links are official', () => {
  assert.equal(coursePage('BSCS2001'), 'https://study.iitm.ac.in/ds/course_pages/BSCS2001.html');
});

test('course level is the first digit of the number', () => {
  assert.equal(courseLevelNumber('BSCS3001'), 3);
  assert.equal(courseLevelNumber('BSDA5013'), 5);
  assert.equal(courseLevelNumber('BSCS4021'), 4);
});

// ---- grades ------------------------------------------------------------------------------------

test('gradeFromScore uses the handbook bands, including the edges', () => {
  const cases = [[100, 'S'], [90, 'S'], [89.99, 'A'], [80, 'A'], [79, 'B'], [70, 'B'], [69, 'C'], [60, 'C'], [59, 'D'], [50, 'D'], [49, 'E'], [40, 'E'], [39.9, 'U'], [0, 'U']];
  for (const [score, grade] of cases) assert.equal(gradeFromScore(score), grade, String(score));
  for (const bad of [-1, 101, NaN, 'abc', undefined]) assert.equal(gradeFromScore(bad), null, String(bad));
});

test('gradePoints: U, blank and junk are not counted', () => {
  assert.equal(gradePoints('S'), 10);
  assert.equal(gradePoints('E'), 4);
  for (const g of ['U', '', undefined, null, 'WA', 'I', 'Z']) assert.equal(gradePoints(g), null, String(g));
});

// ---- CGPA --------------------------------------------------------------------------------------

test('CGPA is credit-weighted: a 2-credit project counts for half a 4-credit course', () => {
  const four = { code: 'X1', cr: 4 };
  const two = { code: 'X2', cr: 2 };
  const r = summarize([four, two], { X1: 'S', X2: 'C' }); // (4*10 + 2*7) / 6 = 9
  near(r.cgpa, 9);
  assert.equal(r.credits, 6);
  assert.equal(r.graded, 2);
});

test('an empty record has no CGPA (null), never NaN', () => {
  const r = summarize([{ code: 'X1', cr: 4 }], {});
  assert.equal(r.cgpa, null);
  assert.equal(fmt(r.cgpa), '-');
  assert.equal(fmt(NaN), '-');
  const a = analyse(EMPTY);
  assert.equal(a.overall.cgpa, null);
  assert.equal(a.earned, 0);
  assert.equal(a.checks.gate.ok, null);
});

test('a failed course (U) is not counted until it is passed', () => {
  const r = summarize([{ code: 'X1', cr: 4 }, { code: 'X2', cr: 4 }], { X1: 'S', X2: 'U' });
  near(r.cgpa, 10);
  assert.equal(r.credits, 4);
});

test('the whole Foundation at grade B is CGPA 8.00 with 32 credits', () => {
  let s = EMPTY;
  for (const x of coursesOf('F')) s = setGrade(s, x.code, 'B');
  const a = analyse(s);
  near(a.foundation.cgpa, 8);
  assert.equal(a.foundation.credits, 32);
  assert.equal(a.earned, 32);
});

test('mixed grades give the expected weighted result', () => {
  let s = EMPTY;
  const grades = { BSMA1001: 'S', BSMA1002: 'A', BSCS1001: 'B', BSHS1001: 'C' }; // 10, 9, 8, 7 on 4 credits each
  for (const [code, g] of Object.entries(grades)) s = setGrade(s, code, g);
  near(analyse(s).overall.cgpa, 8.5);
});

test('transfer credits add credits but never move the CGPA', () => {
  let s = setGrade(EMPTY, 'BSMA1001', 'A');
  const before = analyse(s).overall.cgpa;
  s = { ...s, transfer: 3 };
  const a = analyse(s);
  near(a.overall.cgpa, before);
  assert.equal(a.earned, 4 + 3);
});

test('transfer credits are clamped to a sane range', () => {
  assert.equal(normalize({ transfer: -5 }).transfer, 0);
  assert.equal(normalize({ transfer: 999 }).transfer, 40);
  assert.equal(normalize({ transfer: 'abc' }).transfer, 0);
  assert.equal(normalize({ transfer: 2.7 }).transfer, 2);
});

// ---- the diploma gate and the plan -------------------------------------------------------------

test('the Diploma gate needs 6.0 overall and 7.0 on the four projects, judged separately', () => {
  let s = setDsOption(EMPTY, 1);
  for (const x of planCourses(s).filter((c) => c.level === 'DP' || c.level === 'DD')) s = setGrade(s, x.code, x.kind === 'project' ? 'C' : 'A'); // projects at 7.0
  let a = analyse(s);
  assert.equal(a.projects.count, 4);
  near(a.projects.cgpa, 7);
  assert.equal(a.checks.gate.ok, true);
  assert.equal(a.checks.gate.projectsOk, true);
  assert.equal(a.checks.gate.final, true);
  for (const x of planCourses(s).filter((c) => c.kind === 'project')) s = setGrade(s, x.code, 'D'); // 6.0 on projects
  a = analyse(s);
  assert.equal(a.checks.gate.ok, true, 'theory is still strong');
  assert.equal(a.checks.gate.projectsOk, false, 'projects fall short');
});

test('Diploma in Data Science: only the chosen option is in the plan, and switching drops the other grades', () => {
  const codes = (s) => planCourses(s).map((x) => x.code);
  assert.ok(!codes(EMPTY).includes('BSMS2002') && !codes(EMPTY).includes('BSDA2001'));
  let s = setDsOption(EMPTY, 1);
  assert.ok(codes(s).includes('BSMS2002') && !codes(s).includes('BSDA2001'));
  s = setGrade(s, 'BSMS2002', 'A');
  s = setDsOption(s, 2);
  assert.ok(codes(s).includes('BSDA2001') && !codes(s).includes('BSMS2002'));
  assert.equal(s.grades.BSMS2002, undefined, 'grade of the dropped option is cleared');
  assert.equal(setDsOption(s, 7).dsOption, null);
});

test('electives can be added and removed, and removing one clears its grade', () => {
  let s = toggleElective(EMPTY, 'BSDA5004');
  s = setGrade(s, 'BSDA5004', 'A');
  assert.ok(planCourses(s).some((x) => x.code === 'BSDA5004'));
  s = toggleElective(s, 'BSDA5004');
  assert.ok(!planCourses(s).some((x) => x.code === 'BSDA5004'));
  assert.equal(s.grades.BSDA5004, undefined);
  assert.deepEqual(normalize(toggleElective(EMPTY, 'BSMA1001')).electives, [], 'only degree electives are accepted');
});

test('BS rules: 4 HM credits and two level-4+ courses in each stream', () => {
  let s = EMPTY;
  for (const code of ['BSMS3033', 'BSDA5006', 'BSDA5004', 'BSCS4021', 'BSCS4024']) { s = toggleElective(s, code); s = setGrade(s, code, 'B'); }
  let r = degreeRules(s);
  assert.equal(r.hm.have, 4);
  assert.ok(r.hm.ok);
  assert.equal(r.streams.bd, 2, 'DLCV and LLM are BD at level 5');
  assert.equal(r.streams.bp, 2, 'Advanced Algorithms and Computer Networks are BP at level 4');
  assert.ok(r.streams.ok);
  s = toggleElective(s, 'BSCS4024');
  r = degreeRules(s);
  assert.equal(r.streams.bp, 1);
  assert.ok(!r.streams.ok);
  s = toggleElective(EMPTY, 'BSMS3033'); // an elective that is added but not yet graded does not count
  assert.equal(degreeRules(s).hm.have, 0);
});

test('courses that are in both streams can fill either gap', () => {
  let s = EMPTY;
  for (const code of ['BSBT4001', 'BSBT4002', 'BSDA5001', 'BSDA5013']) { s = toggleElective(s, code); s = setGrade(s, code, 'A'); } // all BD/BP
  const r = degreeRules(s);
  assert.equal(r.streams.flexible, 4);
  assert.ok(r.streams.ok);
});

// ---- planner -----------------------------------------------------------------------------------

test('neededAverage solves for the grade points you must average', () => {
  // 8.0 target, 40 graded credits at 7.0 so far, 60 credits left: (8*100 - 280)/60 = 8.666...
  const r = neededAverage({ points: 280, credits: 40 }, 8, 60);
  near(r.need, 520 / 60);
  assert.ok(r.possible && !r.already);
  assert.equal(nearestGrade(r.need), 'A');
});

test('neededAverage flags the impossible and the already-safe cases', () => {
  assert.equal(neededAverage({ points: 240, credits: 40 }, 9.9, 4).possible, false);
  // 40 credits at 10.0 so far: even 4 more credits at 0 points leave 400/44 = 9.09, above 8
  assert.equal(neededAverage({ points: 400, credits: 40 }, 8, 4).already, true);
  assert.equal(neededAverage({ points: 400, credits: 40 }, 8, 60).already, false, 'with 60 credits left it still takes a 6.7 average');
  assert.equal(neededAverage({ points: 0, credits: 0 }, 8, 100).need, 8);
  for (const bad of [[8, 0], [8, -3], [11, 10], [-1, 10], ['x', 10], [8, NaN]]) assert.equal(neededAverage({ points: 0, credits: 0 }, bad[0], bad[1]), null, JSON.stringify(bad));
});

// ---- save and restore ---------------------------------------------------------------------------

test('export then import returns the same state', () => {
  let s = setDsOption(EMPTY, 2);
  s = setGrade(s, 'BSMA1001', 'S');
  s = toggleElective(s, 'BSDA5004');
  s = setGrade(s, 'BSDA5004', 'B');
  s = { ...s, transfer: 3 };
  assert.deepEqual(parseState(exportState(s)), normalize(s));
});

test('import rejects other files and drops anything unknown', () => {
  assert.throws(() => parseState('not json'), /valid JSON/);
  assert.throws(() => parseState(JSON.stringify({ app: 'something-else', state: {} })), /not an IITM BS export/);
  const dirty = JSON.stringify({ app: 'rt-iitm-bs', version: 1, state: { grades: { BSMA1001: 'A', NOPE1234: 'S', BSMA1002: 'Z', BSCS1001: 'U' }, electives: ['BSDA5004', 'BSMA1001', 'NOPE'], dsOption: 9, transfer: 1000 } });
  const clean = parseState(dirty);
  assert.deepEqual(clean.grades, { BSMA1001: 'A', BSCS1001: 'U' });
  assert.deepEqual(clean.electives, ['BSDA5004']);
  assert.equal(clean.dsOption, null);
  assert.equal(clean.transfer, 40);
});

test('normalize survives garbage from localStorage', () => {
  for (const junk of [null, undefined, 5, 'x', [], { grades: 'oops', electives: 'oops' }, { grades: null, electives: [null, 3, {}] }]) {
    const s = normalize(junk);
    assert.deepEqual(s, { grades: {}, electives: [], dsOption: null, transfer: 0 });
    assert.doesNotThrow(() => analyse(junk));
  }
});

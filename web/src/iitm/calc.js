// CGPA and progress arithmetic for the IITM BS calculator. Pure functions: no React, no storage.
//
//   CGPA = sum(credits x grade point) / sum(credits), over the courses you have passed (grades S to E).
//   A course with no grade, or with U, is not counted: you repeat it and the best result is used.
//   NPTEL and apprenticeship credits are pass/fail, so they add credits but never touch the CGPA.

import { COURSES, GRADE_TABLE, REQUIRED, byCode, coursesOf, courseLevelNumber, isStream } from './programme.js';

export const GRADES = GRADE_TABLE.filter((g) => g.points > 0).map((g) => g.grade); // S A B C D E
const POINTS = Object.fromEntries(GRADE_TABLE.map((g) => [g.grade, g.points]));

export const STORAGE_KEY = 'rt:iitm-bs';
export const EMPTY = { grades: {}, dsOption: null, electives: [], transfer: 0 };

// Coerce anything read from storage into a safe state (a hand-edited or older value must not crash the page).
export function normalize(state) {
  const raw = state && typeof state === 'object' ? state : {};
  const known = new Set(COURSES.map((x) => x.code));
  const grades = {};
  if (raw.grades && typeof raw.grades === 'object') {
    for (const [code, grade] of Object.entries(raw.grades)) if (known.has(code) && (GRADES.includes(grade) || grade === 'U')) grades[code] = grade;
  }
  const electives = [...new Set((Array.isArray(raw.electives) ? raw.electives : []).filter((code) => ['elective', 'gate'].includes(byCode(code, 'D')?.group)))];
  const transfer = Math.max(0, Math.min(40, Math.floor(Number(raw.transfer) || 0)));
  return { grades, electives, dsOption: raw.dsOption === 1 || raw.dsOption === 2 ? raw.dsOption : null, transfer };
}

export const gradePoints = (grade) => (GRADES.includes(grade) ? POINTS[grade] : null);
export const passed = (grade) => gradePoints(grade) !== null;

// Total course score out of 100 -> letter grade (S 90+, A 80+, B 70+, C 60+, D 50+, E 40+, else U).
export function gradeFromScore(score) {
  const t = Number(score);
  if (!Number.isFinite(t) || t < 0 || t > 100) return null;
  if (t >= 90) return 'S';
  if (t >= 80) return 'A';
  if (t >= 70) return 'B';
  if (t >= 60) return 'C';
  if (t >= 50) return 'D';
  if (t >= 40) return 'E';
  return 'U';
}

// The courses that make up the learner's plan right now.
export function planCourses(state) {
  const s = normalize(state);
  const out = [
    ...coursesOf('F'),
    ...coursesOf('DP'),
    ...coursesOf('DD').filter((x) => x.group === 'core' || (s.dsOption && x.group === `opt${s.dsOption}`)),
    ...coursesOf('D').filter((x) => x.group === 'core' || x.group === 'mandatory'),
  ];
  for (const code of s.electives) {
    const course = byCode(code, 'D');
    if (course && !out.includes(course)) out.push(course);
  }
  return out;
}

// Credit-weighted average over passed courses.
export function summarize(courses, grades) {
  let points = 0;
  let credits = 0;
  let planned = 0;
  let graded = 0;
  for (const course of courses) {
    planned += course.cr;
    const gp = gradePoints(grades[course.code]);
    if (gp === null) continue;
    points += gp * course.cr;
    credits += course.cr;
    graded += 1;
  }
  return { points, credits, planned, graded, count: courses.length, cgpa: credits ? points / credits : null };
}

export const fmt = (x, digits = 2) => (x === null || x === undefined || Number.isNaN(x) ? '-' : x.toFixed(digits));

// Everything the calculator shows, from the saved state.
export function analyse(state) {
  const s = normalize(state);
  const plan = planCourses(s);
  const levelOf = (...ids) => plan.filter((x) => ids.includes(x.level));
  const transfer = s.transfer;

  const foundation = summarize(levelOf('F'), s.grades);
  const diplomaCourses = levelOf('DP', 'DD');
  const diploma = summarize(diplomaCourses, s.grades);
  const degree = summarize(levelOf('D'), s.grades);
  const toDiploma = summarize([...levelOf('F'), ...diplomaCourses], s.grades);
  const projects = summarize(diplomaCourses.filter((x) => x.kind === 'project'), s.grades);
  const overall = summarize(plan, s.grades);

  const earned = overall.credits + transfer;
  const diplomaDone = diploma.graded === diploma.count && s.dsOption !== null;
  const diplomaCredits = 54;
  const checks = {
    gate: {
      cgpa: diploma.cgpa,
      ok: diploma.cgpa === null ? null : diploma.cgpa >= 6,
      projects: projects.cgpa,
      projectsOk: projects.cgpa === null ? null : projects.cgpa >= 7,
      final: diplomaDone,
    },
    pg: { ok: overall.cgpa === null ? null : overall.cgpa >= 8 },
  };

  return {
    plan, foundation, diploma, degree, toDiploma, projects, overall, transfer, earned,
    bsc: { have: earned, need: REQUIRED.bsc, left: Math.max(0, REQUIRED.bsc - earned) },
    bs: { have: earned, need: REQUIRED.bs, left: Math.max(0, REQUIRED.bs - earned) },
    diplomaCredits, checks, prize: prize(overall.cgpa), degreeRules: degreeRules(s),
  };
}

// Certificate bands the handbook sets at the end of Foundation + both Diplomas, or on graduating with the BS.
export function prize(cgpa) {
  if (cgpa === null || cgpa === undefined) return null;
  if (cgpa >= 9.5) return 'Certificate of Academic Distinction range (9.50 or more)';
  if (cgpa >= 9) return 'Certificate of Merit range (9.00 to 9.50)';
  return null;
}

// Rules that apply to the BS level. Counts only passed courses, and only the electives you chose.
export function degreeRules(state) {
  const s = normalize(state);
  const chosen = s.electives.map((code) => byCode(code, 'D')).filter(Boolean).filter((x) => passed(s.grades[x.code]));
  const hmCredits = chosen.filter((x) => isStream(x, 'HM')).reduce((sum, x) => sum + x.cr, 0);
  const high = chosen.filter((x) => courseLevelNumber(x.code) >= 4);
  const bpOnly = high.filter((x) => isStream(x, 'BP') && !isStream(x, 'BD')).length;
  const bdOnly = high.filter((x) => isStream(x, 'BD') && !isStream(x, 'BP')).length;
  const both = high.filter((x) => isStream(x, 'BP') && isStream(x, 'BD')).length;
  const needBp = Math.max(0, 2 - bpOnly);
  const needBd = Math.max(0, 2 - bdOnly);
  return {
    hm: { have: hmCredits, need: 4, ok: hmCredits >= 4 },
    streams: { bp: bpOnly, bd: bdOnly, flexible: both, ok: both >= needBp + needBd },
  };
}

// Average grade point you must score on the credits still to do to reach a target CGPA.
export function neededAverage({ points, credits }, target, remaining) {
  const t = Number(target);
  const r = Number(remaining);
  if (!Number.isFinite(t) || !Number.isFinite(r) || r <= 0 || t < 0 || t > 10) return null;
  const need = (t * (credits + r) - points) / r;
  return { need, possible: need <= 10 + 1e-9, already: need <= 0 };
}

// "About a B" for a grade point average.
export function nearestGrade(gp) {
  if (gp === null || gp === undefined) return null;
  const pool = GRADE_TABLE.filter((g) => g.points > 0);
  return pool.reduce((best, g) => (Math.abs(g.points - gp) < Math.abs(best.points - gp) ? g : best), pool[0]).grade;
}

// ---- Save / restore ---------------------------------------------------------------------------

export function exportState(state) {
  return JSON.stringify({ app: 'rt-iitm-bs', version: 1, state: normalize(state) }, null, 1);
}

// Returns a clean state or throws a message you can show.
export function parseState(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That file is not valid JSON.'); }
  const raw = data?.app === 'rt-iitm-bs' ? data.state : null;
  if (!raw || typeof raw !== 'object') throw new Error('That is not an IITM BS export from this tracker.');
  return normalize(raw);
}

// Changing the Diploma track drops grades that belong to the track you left.
export function setDsOption(state, option) {
  const s = normalize(state);
  const next = option === 1 || option === 2 ? option : null;
  const drop = coursesOf('DD').filter((x) => x.group.startsWith('opt') && x.group !== `opt${next}`).map((x) => x.code);
  const grades = { ...s.grades };
  for (const code of drop) delete grades[code];
  return { ...s, dsOption: next, grades };
}

export function setGrade(state, code, grade) {
  const s = normalize(state);
  const grades = { ...s.grades };
  if (!grade) delete grades[code]; else grades[code] = grade;
  return { ...s, grades };
}

export function toggleElective(state, code) {
  const s = normalize(state);
  const has = s.electives.includes(code);
  const electives = has ? s.electives.filter((x) => x !== code) : [...s.electives, code];
  const grades = { ...s.grades };
  if (has) delete grades[code];
  return { ...s, electives, grades };
}

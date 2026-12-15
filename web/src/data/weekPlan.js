import { CLG_NEXT, CLG_SUBTITLE } from './clgSem6.js';
import { NEXT } from './nextTopics.js';

// Week preparation sheet: one week of the 7-track study plan, every row linked to its source.
// To plan a new week, copy WEEK, change the dates and the items; progress is saved per week id.

const yt = (id, list, index) => `https://www.youtube.com/watch?v=${id}${list ? `&list=${list}` : ''}${index ? `&index=${index}` : ''}`;
const NJS = 'PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP';
const DBMS = 'PLDzeHZWIZsTpukecmA2p5rhHM14bl2dHU';
const MLF = 'PLZ2ps__7DhBammhVmBE9f5eezTj2kDfTN';
const PY = 'https://docs.python.org/3/tutorial';
const SK = 'https://scikit-learn.org/stable/modules';
const WIKI = 'https://en.wikipedia.org/wiki';
const GFG = 'https://www.geeksforgeeks.org/dsa';
const A2Z = 'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet?page=sheet&open=';

export const AFFIRMATIONS = ['I am the best', 'I can do anything', 'I am a winner', 'Today is my day', 'I am alright'];

export const WEEK = {
  id: '2026-12-15',
  start: '2026-12-15',
  end: '2026-12-20',
  potd: {
    leetcode: 'https://leetcode.com/problemset/',
    gfg: 'https://www.geeksforgeeks.org/problem-of-the-day',
  },
  contests: [
    { id: 'cc-starters', name: 'CodeChef Starters', when: 'Wed 16/12, 8 PM', url: 'https://www.codechef.com/contests' },
    { id: 'lc-weekly', name: 'LeetCode Weekly', when: 'Sun 20/12, 8 AM', url: 'https://leetcode.com/contest/' },
    { id: 'lc-biweekly', name: 'LeetCode Biweekly', when: 'Sat 19/12, 8 PM', url: 'https://leetcode.com/contest/' },
    { id: 'cf', name: 'Codeforces', when: 'Check schedule', url: 'https://codeforces.com/contests' },
  ],
  tracks: [
    {
      id: 'aiml', title: 'AIML', subtitle: 'Python foundations',
      source: { label: 'Python tutorial (docs.python.org)', url: `${PY}/` },
      groups: [
        { title: 'Basic syntax & tools', items: [
          { title: 'Basic syntax: variables, input / output, operators', url: `${PY}/introduction.html` },
          { title: 'Tools: Python setup, VS Code / Jupyter, pip', url: 'https://code.visualstudio.com/docs/python/python-tutorial' },
        ] },
        { title: 'Built-in data structures', items: [
          { title: 'Strings', url: `${PY}/introduction.html#text` },
          { title: 'Lists', url: `${PY}/datastructures.html#more-on-lists` },
          { title: 'Boolean variables', url: 'https://docs.python.org/3/library/stdtypes.html#truth-value-testing' },
          { title: 'Sets', url: `${PY}/datastructures.html#sets` },
          { title: 'Dictionaries', url: `${PY}/datastructures.html#dictionaries` },
          { title: 'Tuples', url: `${PY}/datastructures.html#tuples-and-sequences` },
        ] },
        { title: 'Functions & exceptions', items: [
          { title: 'Functions', url: `${PY}/controlflow.html#defining-functions` },
          { title: 'Lambda functions', url: `${PY}/controlflow.html#lambda-expressions` },
          { title: 'Iterators & generators', url: `${PY}/classes.html#iterators` },
          { title: 'Exception handling', url: `${PY}/errors.html` },
          { title: 'Importing libraries', url: `${PY}/modules.html` },
        ] },
      ],
    },
    {
      id: 'fullstack', title: 'Fullstack', subtitle: 'Namaste JavaScript, Season 1',
      source: { label: 'Namaste JavaScript playlist', url: `https://www.youtube.com/playlist?list=${NJS}` },
      groups: [{ items: [
        ['EP-01 How JavaScript Works & Execution Context', 'ZvbzSrg0afE'],
        ['EP-02 How JavaScript Code is Executed & Call Stack', 'iLWTnMzWtj4'],
        ['EP-03 Hoisting in JavaScript (variables & functions)', 'Fnlnw8uY6jo'],
        ['EP-04 How Functions Work in JS & Variable Environment', 'gSDncyuGw0s'],
        ['EP-05 Shortest JS Program, window & this Keyword', 'QCRpVw2KXf8'],
        ['EP-06 undefined vs not defined in JS', 'B7iF6G3EyIk'],
        ['EP-07 The Scope Chain, Scope & Lexical Environment', 'uH-tVP8MUs8'],
        ['EP-08 let & const in JS & Temporal Dead Zone', 'BNC6slYCj50'],
        ['EP-09 Block Scope & Shadowing in JS', 'lW_erSjyMeM'],
        ['EP-10 Closures in JS', 'qikxEIxsXco'],
        ['EP-11 setTimeout + Closures Interview Question', 'eBTBG4nda2A'],
        ['EP-12 Crazy JS Interview ft. Closures', 't1nFAMws5FI'],
        ['EP-13 First Class Functions ft. Anonymous Functions', 'SHINoHxvTso'],
        ['EP-14 Callback Functions in JS ft. Event Listeners', 'btj35dh3_U8'],
        ['EP-15 Asynchronous JavaScript & Event Loop from Scratch', '8zKuNo4ay8E'],
        ["EP-16 JS Engine Exposed: Google's V8 Architecture", '2WJL19wDH68'],
        ['EP-17 Trust Issues with setTimeout()', 'nqsPmuicJJc'],
        ['EP-18 Higher-Order Functions ft. Functional Programming', 'HkWxvB1RJq0'],
        ['EP-19 map, filter & reduce', 'zdp0zrpKzIE'],
      ].map(([title, id], i) => ({ title, url: yt(id, NJS, i + 2) })) }],
    },
    {
      id: 'clg', title: 'CLG', subtitle: 'Unit I: Ensembles',
      source: { label: 'scikit-learn: Ensemble methods', url: `${SK}/ensemble.html` },
      groups: [{ items: [
        { title: 'What are ensembles', url: `${WIKI}/Ensemble_learning` },
        { title: 'Bootstrapped Aggregation (Bagging) intuition', url: `${WIKI}/Bootstrap_aggregating` },
        { title: 'Random Forest and their construction', url: `${WIKI}/Random_forest` },
        { title: 'Bias-Variance tradeoff', url: `${WIKI}/Bias%E2%80%93variance_tradeoff` },
        { title: 'Bagging train and run time complexity', url: `${SK}/ensemble.html#bagging-meta-estimator` },
        { title: 'Bagging code sample', url: `${SK}/generated/sklearn.ensemble.BaggingClassifier.html` },
        { title: 'Extremely randomized trees', url: `${SK}/generated/sklearn.ensemble.ExtraTreesClassifier.html` },
        { title: 'Random Forest cases', url: 'https://scikit-learn.org/stable/auto_examples/ensemble/plot_bias_variance.html' },
        { title: 'Boosting intuition', url: `${WIKI}/Boosting_(machine_learning)` },
        { title: 'Residuals', url: `${WIKI}/Gradient_boosting` },
        { title: 'Loss functions', url: `${WIKI}/Loss_function` },
      ] }],
    },
    {
      id: 'iitm', title: 'IITM BS', subtitle: 'MLF, weeks 1 to 4',
      source: { label: 'Machine Learning Foundations (BSCS2004)', url: 'https://study.iitm.ac.in/ds/course_pages/BSCS2004.html' },
      groups: [{ items: [
        { title: 'Week 1 Introduction to machine learning', url: yt('zuS1WZQGhAs', MLF, 1) },
        { title: 'Week 2 Calculus', url: yt('Gi9nUcrZAJs', MLF, 10) },
        { title: 'Week 3 Linear Algebra: least squares regression', url: yt('9Ynm5oJRjxY', MLF, 17) },
        { title: 'Week 4 Linear Algebra: eigenvalues & eigenvectors', url: yt('x7UJYkGHVJw', MLF, 25) },
        { title: 'Graded assignments, weeks 1 to 4', url: 'https://seek.onlinedegree.iitm.ac.in/' },
      ] }],
    },
    {
      id: 'corecs', title: 'Core CS', subtitle: 'DBMS Placements Series, CodeHelp',
      source: { label: 'DBMS Placements Series playlist', url: `https://www.youtube.com/playlist?list=${DBMS}` },
      groups: [{ items: [
        ['Intro Course introduction', 'eYpXCdvKwEQ'],
        ['L1 What the heck is a DBMS?', 'TYo_CUnIWP8'],
        ['L2 DBMS Architecture: Role of DBA', 'mYI2nopkQJE'],
        ['L3 ER Model Explained: ER Diagram Notations', 'kMHJhhIx5k4'],
        ['L4 Extended ER Features: Abstraction in ER Model', '8_dMPX6_qiY'],
        ['L5 How to formulate an ER Diagram (Banking System)', 'w-VfTUvxETQ'],
        ['L6 Designing the ER Model of FACEBOOK Database', 'sQ1AcVYP18c'],
        ['L7 Relational Model Explained', 'kUk8PgORTzo'],
        ['L8 Transform ER Model to Relational Model', '_xHl2gpoXqI'],
        ['L9 Complete SQL in 1 Video', 'D_wNQR3LeeM'],
        ['L10 Common SQL Queries for Interviews', 'vIq9zkpGWc8'],
        ['L11 Why We Need Normalisation?', 'nweGaymEwGM'],
        ['L12 ACID Properties & Transactions in DBMS', 'sS4gadQw5iM'],
        ['L13 How to Implement Atomicity and Durability?', 'iNAaZNC7prE'],
        ['L14 Why Indexing is Important in Database Systems', 'Fr-0rNhIECw'],
        ['L15 What are NoSQL Databases: SQL vs NoSQL', 'hl65apHxp64'],
        ['L16 Types of Databases', 'ItjrKq7c-h4'],
        ['L17 What is Clustering / Replication in DBMS', 'Xt3HWe8W67Q'],
        ['L18 What is Partitioning and Sharding in DBMS', 'TlIX427wKDg'],
        ['L19 Database Scaling Patterns', 'SOrhyETsz6w'],
        ['L20 CAP Theorem in DBMS', 'EIl02n-FxTg'],
        ['Last Master-Slave Architecture', '_RS78xr2Dc4'],
      ].map(([title, id], i) => ({ title, url: yt(id, DBMS, i + 1) })) }],
    },
    {
      id: 'dsa', title: 'DSA', subtitle: "Striver's A2Z sheet (takeUforward)",
      source: { label: "Striver's A2Z DSA sheet", url: 'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet' },
      groups: [{ items: [
        { title: 'Beginner Problems', total: 83, url: `${A2Z}1995` },
        { title: 'Sorting', total: 7, url: `${A2Z}1996` },
        { title: 'Arrays', total: 32, url: `${A2Z}1997` },
        { title: 'Hashing', total: 6, url: `${A2Z}1998` },
        { title: 'Binary Search', total: 32, url: `${A2Z}1999` },
        { title: 'Strings, Basic and Medium', total: 7, url: `${A2Z}17176` },
      ] }],
    },
    {
      id: 'gate', title: 'GATE DA', subtitle: 'Roadmap week 1 of 8: Section 4',
      source: { label: 'GATE DA syllabus (PDF)', url: 'https://gate2026.iitg.ac.in/doc/GATE2026_Syllabus/DA_2026_Syllabus.pdf' },
      groups: [
        { title: 'Programming & data structures', items: [
          { title: 'Programming in Python', url: 'https://www.geeksforgeeks.org/python/python-programming-language-tutorial/' },
          { title: 'Stacks', url: `${GFG}/stack-data-structure/` },
          { title: 'Queues', url: `${GFG}/queue-data-structure/` },
          { title: 'Linked lists', url: `${GFG}/linked-list-data-structure/` },
          { title: 'Trees', url: `${GFG}/tree-data-structure/` },
          { title: 'Hash tables', url: `${GFG}/hashing-data-structure/` },
        ] },
        { title: 'Searching & sorting', items: [
          { title: 'Linear search', url: `${GFG}/linear-search/` },
          { title: 'Binary search', url: `${GFG}/binary-search/` },
          { title: 'Selection sort', url: `${GFG}/selection-sort-algorithm-2/` },
          { title: 'Bubble sort', url: `${GFG}/bubble-sort-algorithm/` },
          { title: 'Insertion sort', url: `${GFG}/insertion-sort-algorithm/` },
          { title: 'Divide & conquer: merge sort', url: `${GFG}/merge-sort/` },
          { title: 'Divide & conquer: quick sort', url: `${GFG}/quick-sort-algorithm/` },
        ] },
        { title: 'Graphs', items: [
          { title: 'Introduction to graph theory', url: `${GFG}/graph-data-structure-and-algorithms/` },
          { title: 'Graph traversals (BFS / DFS)', url: `${GFG}/breadth-first-search-or-bfs-for-a-graph/` },
          { title: 'Shortest path algorithms', url: `${GFG}/shortest-path-algorithms-a-complete-guide/` },
        ] },
        { title: 'Practice', items: [
          { title: 'Previous year questions on Section 4', url: 'https://gate2026.iitg.ac.in/exam-papers-and-syllabus.html' },
        ] },
      ],
    },
  ],
};

// Stable ids for each row (track id + running number), so saved ticks survive small title edits.
for (const t of WEEK.tracks) {
  let n = 0;
  for (const g of t.groups) for (const it of g.items) { n += 1; it.n = n; it.id = `${t.id}-${n}`; }
  t.count = n;
}

// Default syllabus: this week's topics plus what comes next, in order. The week engine
// pulls each track's next topics from here; edit it on the page ("Edit topics").
const DSA_NEXT = [
  ['Recursion', 22, 2000], ['Linked List: Singly, Doubly & Basics', 25, 2001], ['Linked List: Medium & Hard', 24, 2001],
  ['Bit Manipulation', 14, 2002], ['Greedy Algorithms', 14, 2003], ['Sliding Window & Two Pointer', 13, 2004],
  ['Stack & Queues', 31, 2005], ['Binary Trees', 32, 2006], ['Binary Search Trees', 15, 2007], ['Heaps', 20, 2008],
  ['Graphs: Traversals & Topological Sort', 23, 2009], ['Graphs: Shortest Path & MST', 23, 2009],
  ['Dynamic Programming: 1D & 2D', 27, 2010], ['Dynamic Programming: Subsequences, Strings & Stocks', 26, 2010],
  ['Tries', 7, 2011], ['Strings: Advanced Algorithms', 9, 2012], ['Maths & Number Theory', 3, 2013],
];

export function defaultSyllabus() {
  const tracks = WEEK.tracks.map((t) => ({
    id: t.id, title: t.title, subtitle: t.subtitle, source: t.source, perWeek: t.count,
    groups: t.groups.map((g) => ({ title: g.title || '', items: g.items.map(({ id, title, url, total }) => (total != null ? { id, title, url, total } : { id, title, url })) })),
  }));
  for (const t of tracks) {
    const next = NEXT[t.id];
    if (!next) continue;
    t.groups.push(...next.groups);
    if (next.subtitle) t.subtitle = next.subtitle;
  }
  const clg = tracks.find((t) => t.id === 'clg');
  clg.subtitle = CLG_SUBTITLE;
  clg.source = { label: '', url: '' }; // the semester spans several subjects; each topic links on its own
  clg.groups[0].title = 'EMFE (PE) · Unit I: Ensembles';
  clg.groups.push(...CLG_NEXT);
  const dsa = tracks.find((t) => t.id === 'dsa');
  dsa.groups.push({ title: 'Next steps', items: DSA_NEXT.map(([title, total, open], i) => ({ id: `dsa-next-${i + 1}`, title, url: `${A2Z}${open}`, total })) });
  return { tracks };
}

// The first week as the engine stores weeks (plain data, no row numbers).
export function firstWeek() {
  return {
    id: WEEK.id, start: WEEK.start, end: WEEK.end, potd: WEEK.potd, contests: WEEK.contests,
    tracks: WEEK.tracks.map((t) => ({ id: t.id, title: t.title, subtitle: t.subtitle, source: t.source, groups: t.groups.map((g) => ({ title: g.title || '', items: g.items.map(({ id, title, url, total }) => (total != null ? { id, title, url, total } : { id, title, url })) })) })),
  };
}

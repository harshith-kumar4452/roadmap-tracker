// IIT Madras BS in Data Science and Applications: programme facts.
//
// Source: the official Academics page (study.iitm.ac.in/ds/academics.html) and the programme's Student
// Handbook (published Google Doc, "Updated 02072026", with notes dated up to Nov 2026), read on 20 Dec 2026.
// Rules and course lists change from term to term: the handbook and the academic calendar are the
// authority, this file is a study aid. Weekly topics live in syllabus.json (loaded on demand).

export const SITE = 'https://study.iitm.ac.in/ds';
export const SOURCES = [
  { label: 'Academics page (levels, courses, credits, fees)', url: `${SITE}/academics.html` },
  { label: 'Admissions page (qualifier, dates)', url: `${SITE}/admissions.html` },
  { label: 'Academic calendar', url: `${SITE}/academic_calendar.html` },
  { label: 'Important documents (grading, ordinances, syllabus PDF)', url: `${SITE}/archive.html` },
  { label: 'Student Handbook (Google Doc, updated by the programme)', url: 'https://docs.google.com/document/u/2/d/e/2PACX-1vRxGnnDCVAO3KX2CGtMIcJQuDrAasVk2JHbDxkjsGrTP5ShhZK8N6ZSPX89lexKx86QPAUswSzGLsOA/pub' },
  { label: 'FAQ', url: `${SITE}/faq.html` },
];
export const coursePage = (code) => `${SITE}/course_pages/${code}.html`;

// ---- Levels ------------------------------------------------------------------------------------

export const LEVELS = [
  { id: 'F', name: 'Foundation', short: 'Foundation', credits: 32, summary: '8 courses: Maths, Statistics, Computational Thinking, Python and English.', exit: 'Foundation Certificate (from CODE, IIT Madras)' },
  { id: 'DP', name: 'Diploma in Programming', short: 'Diploma (Programming)', credits: 27, summary: '6 courses + 2 projects: databases, DSA, Java, app development, system commands.', exit: 'Diploma in Programming' },
  { id: 'DD', name: 'Diploma in Data Science', short: 'Diploma (Data Science)', credits: 27, summary: '5 mandatory courses + 1 project, then one of two 6-credit tracks.', exit: 'Diploma in Data Science' },
  { id: 'D', name: 'Degree level (BSc, then BS)', short: 'Degree', credits: 56, summary: '28 credits for the BSc and 28 more for the BS: five compulsory courses and electives.', exit: 'BSc in Programming and Data Science (114 credits) / BS in Data Science and Applications (142 credits)' },
  { id: 'PG', name: 'PG Diploma in AI & ML', short: 'PG Diploma', credits: 20, summary: '3 core courses + 2 electives, after the BS.', exit: 'PG Diploma in AI & ML (162 credits in total)' },
  { id: 'MT', name: 'MTech in AI & ML', short: 'MTech', credits: 20, summary: 'A 20-credit MTech project after the PG Diploma.', exit: 'MTech in AI & ML (182 credits in total)' },
];

// Credits you need in total to leave with each qualification.
export const GOALS = [
  { id: 'found', name: 'Foundation Certificate', credits: 32, fee: '₹48,000' },
  { id: 'dip1', name: 'Foundation + one Diploma', credits: 59, fee: '₹1,29,000' },
  { id: 'dip2', name: 'Foundation + both Diplomas', credits: 86, fee: '₹2,10,000' },
  { id: 'bsc', name: 'BSc in Programming and Data Science', credits: 114, fee: '₹2,86,000 – ₹3,10,000' },
  { id: 'bs', name: 'BS in Data Science and Applications', credits: 142, fee: '₹3,86,000 – ₹4,50,000' },
  { id: 'pgd', name: 'PG Diploma in AI & ML', credits: 162, fee: '₹4,86,000 – ₹5,90,000' },
  { id: 'mtech', name: 'MTech in AI & ML', credits: 182, fee: '₹6,86,000 – ₹7,90,000' },
];

export const REQUIRED = { bsc: 114, bs: 142, foundation: 32, diploma: 54 };

// ---- Courses -----------------------------------------------------------------------------------
// cat: BP = programming stream, BD = data science stream, HM = humanities / management, SE = science and
// engineering electives. terms: offered in Sep 2026, Jan 2027, May 2027, Sep 2027 (Y/N), from the handbook's
// course table updated 18 Nov 2026. "Course offering is subject to registration numbers."

export const TERM_LABELS = ['Sep 2026', 'Jan 2027', 'May 2027', 'Sep 2027'];

const c = (code, name, cr, level, group, extra = {}) => ({ code, name, cr, level, group, kind: /P$/.test(code) ? 'project' : 'theory', pre: [], co: [], ...extra });

export const COURSES = [
  // Foundation
  c('BSMA1001', 'Mathematics for Data Science I', 4, 'F', 'maths'),
  c('BSMA1002', 'Statistics for Data Science I', 4, 'F', 'stats'),
  c('BSCS1001', 'Computational Thinking', 4, 'F', 'cs'),
  c('BSHS1001', 'English I', 4, 'F', 'english'),
  c('BSMA1003', 'Mathematics for Data Science II', 4, 'F', 'maths', { pre: ['BSMA1001'] }),
  c('BSMA1004', 'Statistics for Data Science II', 4, 'F', 'stats', { pre: ['BSMA1002', 'BSMA1001'], co: ['BSMA1003'] }),
  c('BSCS1002', 'Programming in Python', 4, 'F', 'cs', { pre: ['BSCS1001'] }),
  c('BSHS1002', 'English II', 4, 'F', 'english', { pre: ['BSHS1001'] }),

  // Diploma in Programming (all 8 compulsory)
  c('BSCS2001', 'Database Management Systems', 4, 'DP', 'core'),
  c('BSCS2002', 'Programming, Data Structures and Algorithms using Python', 4, 'DP', 'core'),
  c('BSCS2003', 'Modern Application Development I', 4, 'DP', 'core', { co: ['BSCS2001'] }),
  c('BSCS2003P', 'Modern Application Development I - Project', 2, 'DP', 'core', { co: ['BSCS2003'] }),
  c('BSCS2005', 'Programming Concepts using Java', 4, 'DP', 'core'),
  c('BSCS2006', 'Modern Application Development II', 4, 'DP', 'core', { pre: ['BSCS2003'] }),
  c('BSCS2006P', 'Modern Application Development II - Project', 2, 'DP', 'core', { pre: ['BSCS2003P'], co: ['BSCS2006'] }),
  c('BSSE2001', 'System Commands', 3, 'DP', 'core'),

  // Diploma in Data Science: mandatory 21 credits, then Option 1 or Option 2 (6 credits)
  c('BSCS2004', 'Machine Learning Foundations', 4, 'DD', 'core'),
  c('BSMS2001', 'Business Data Management', 4, 'DD', 'core'),
  c('BSCS2007', 'Machine Learning Techniques', 4, 'DD', 'core', { co: ['BSCS2004'] }),
  c('BSCS2008', 'Machine Learning Practice', 4, 'DD', 'core', { pre: ['BSCS2004', 'BSCS2007'] }),
  c('BSCS2008P', 'Machine Learning Practice - Project', 2, 'DD', 'core', { co: ['BSCS2008'] }),
  c('BSSE2002', 'Tools in Data Science', 3, 'DD', 'core', { co: ['BSCS2008'] }),
  c('BSMS2001P', 'Business Data Management - Project', 2, 'DD', 'opt1', { co: ['BSMS2001'] }),
  c('BSMS2002', 'Business Analytics', 4, 'DD', 'opt1', { pre: ['BSMS2001'] }),
  c('BSDA2001', 'Introduction to Deep Learning and Generative AI', 4, 'DD', 'opt2', { co: ['BSCS2008'] }),
  c('BSDA2001P', 'Deep Learning and Generative AI - Project', 2, 'DD', 'opt2', { pre: ['BSCS2007'], co: ['BSCS2008', 'BSDA2001'] }),

  // Degree level: compulsory
  c('BSCS3001', 'Software Engineering', 4, 'D', 'core', { cat: 'BP', terms: 'YYYY', pair: 1 }),
  c('BSCS3002', 'Software Testing', 4, 'D', 'core', { cat: 'BP', terms: 'YYYY', pair: 1 }),
  c('BSCS3003', 'AI: Search Methods for Problem Solving', 4, 'D', 'core', { cat: 'BD', terms: 'YYYY', pair: 2 }),
  c('BSCS3004', 'Deep Learning', 4, 'D', 'core', { cat: 'BD', terms: 'YYYY', pair: 2 }),
  c('BSGN3001', 'Strategies for Professional Growth', 4, 'D', 'mandatory', { cat: 'HM', terms: 'YYYY' }),
  // Degree level: electives
  c('BSBT4001', 'Algorithmic Thinking in Bioinformatics', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'NYYN' }),
  c('BSBT4002', 'Big Data and Biological Networks', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'YYNY' }),
  c('BSCS4001', 'Data Visualization Design', 4, 'D', 'elective', { cat: 'BD', terms: 'NYNY' }),
  c('BSEE4001', 'Speech Technology', 4, 'D', 'elective', { cat: 'BD', terms: 'YYNY' }),
  c('BSMS4002', 'Design Thinking for Data-Driven App Development', 4, 'D', 'elective', { cat: 'HM/BP', terms: 'YNYY' }),
  c('BSMS4001', 'Industry 4.0', 4, 'D', 'elective', { cat: 'HM/BD', terms: 'YYNY' }),
  c('BSMS4003', 'Financial Forensics', 4, 'D', 'elective', { cat: 'HM/BD', terms: 'YYNY' }),
  c('BSMS3002', 'Market Research', 4, 'D', 'elective', { cat: 'HM', terms: 'NYYN' }),
  c('BSDA5001', 'Introduction to Big Data', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'YNYN' }),
  c('BSCS4003', 'Privacy & Security in Online Social Media', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'NNYN' }),
  c('BSMA2001', 'Mathematical Thinking', 4, 'D', 'elective', { cat: 'SE', terms: 'YNNY' }),
  c('BSMA3012', 'Linear Statistical Models', 4, 'D', 'elective', { cat: 'SE', terms: 'NNYN' }),
  c('BSMA3014', 'Statistical Computing', 4, 'D', 'elective', { cat: 'SE', terms: 'NNYN' }),
  c('BSMA3015', 'Linear Models with Applications', 4, 'D', 'elective', { cat: 'SE', terms: 'YNNY' }),
  c('BSCS4021', 'Advanced Algorithms', 4, 'D', 'elective', { cat: 'BP', terms: 'NYNN' }),
  c('BSCS3005', 'Programming in C', 4, 'D', 'elective', { cat: 'BP', terms: 'YYYY' }),
  c('BSCS3031', 'Computer Systems Design', 4, 'D', 'elective', { cat: 'BP', terms: 'YNYY', pre: ['BSCS3005'] }),
  c('BSCS4022', 'Operating Systems', 4, 'D', 'elective', { cat: 'BP', terms: 'YYNN', pre: ['BSCS3031'] }),
  c('BSCS4024', 'Computer Networks', 4, 'D', 'elective', { cat: 'BP', terms: 'YYNY', pre: ['BSCS3005'] }),
  c('BSCS4032', 'Compiler Design', 4, 'D', 'elective', { cat: 'BP', terms: 'YNYY', pre: ['BSCS3005'] }),
  c('BSCS3021', 'Theory of Computation', 4, 'D', 'elective', { cat: 'BP', terms: 'NYNY' }),
  c('BSMA3001', 'Discrete Mathematics', 4, 'D', 'elective', { cat: 'BP', terms: 'YNYY' }),
  c('BSDA5014', 'Machine Learning Operations (MLOps)', 4, 'D', 'elective', { cat: 'BP', terms: 'YYYY' }),
  c('BSDA5002', 'Mathematical Foundations of Generative AI', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'YYYY' }),
  c('BSDA5003', 'Algorithms for Data Science', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'YYYY' }),
  c('BSDA5013', 'Deep Learning Practice', 4, 'D', 'elective', { cat: 'BD/BP', terms: 'YYYY', pre: ['BSCS3004'] }),
  c('BSDA5004', 'Large Language Models', 4, 'D', 'elective', { cat: 'BD', terms: 'YYYY', pre: ['BSCS3004'] }),
  c('BSDA5005', 'Introduction to Natural Language Processing (i-NLP)', 4, 'D', 'elective', { cat: 'BD', terms: 'NNNN' }),
  c('BSDA5006', 'Deep Learning for Computer Vision', 4, 'D', 'elective', { cat: 'BD', terms: 'YYYY' }),
  c('BSDA5007', 'Reinforcement Learning', 4, 'D', 'elective', { cat: 'BD', terms: 'YNYN', pre: ['BSCS3004'] }),
  c('BSDA6004', 'Sequential Decision Making', 4, 'D', 'elective', { cat: 'BD', terms: 'YNYN' }),
  c('BSDA4001', 'Data Science and AI Lab', 4, 'D', 'elective', { cat: 'BD', terms: 'YYYY', pre: ['BSCS3004'], hands: true }),
  c('BSCS4010', 'Application Development Lab', 4, 'D', 'elective', { cat: 'BP', terms: 'YYYY', preNote: 'Diploma in Programming', hands: true }),
  c('BSMS3033', 'Managerial Economics', 4, 'D', 'elective', { cat: 'HM', terms: 'NYYN' }),
  c('BSMS3034', 'Corporate Finance', 4, 'D', 'elective', { cat: 'HM', terms: 'YYNY' }),
  c('BSMS4023', 'Game Theory and Strategy', 4, 'D', 'elective', { cat: 'HM/BD', terms: 'YNYY' }),
  c('BSDA4002', 'Comprehensive Exam - Data Science & AI (GATE-DA)', 2, 'D', 'gate', { cat: 'BD', terms: 'YYYY', note: 'Credit by showing a GATE-DA rank in the top 1% that year; valid for 2 years.' }),
  c('BSCS4009', 'Comprehensive Exam - Computer Science & IT (GATE-CS)', 2, 'D', 'gate', { cat: 'BP', terms: 'YYYY', note: 'Credit by showing a GATE-CS rank in the top 1% that year; valid for 2 years.' }),

  // PG Diploma in AI & ML
  c('BSDA5014', 'ML Ops', 4, 'PG', 'core'),
  c('BSDA5002', 'Generative AI', 4, 'PG', 'core'),
  c('BSDA5003', 'Algorithms for Data Science', 4, 'PG', 'core'),
  c('BSDA5004', 'Large Language Models', 4, 'PG', 'elective'),
  c('BSDA5005', 'Introduction to Natural Language Processing (i-NLP)', 4, 'PG', 'elective'),
  c('BSDA5006', 'Deep Learning for Computer Vision', 4, 'PG', 'elective'),
  c('BSDA5007', 'Reinforcement Learning', 4, 'PG', 'elective'),
  c('BSDA6001', 'Responsible AI', 4, 'PG', 'elective', { soon: true }),
  c('BSDA6002', 'Statistical Learning Theory', 4, 'PG', 'elective', { soon: true }),
  c('BSDA6003', 'Deployability Aspects of AI', 4, 'PG', 'elective', { soon: true }),
  c('BSDA6004', 'Sequential Decision Making', 4, 'PG', 'elective'),
  c('BSDA6005', 'Information Theory and Learning', 4, 'PG', 'elective', { soon: true }),
  c('BSEE4001', 'Speech Technology', 4, 'PG', 'elective'),
  c('BSDA6006', 'Research Project', 4, 'PG', 'elective', { soon: true }),

  // MTech
  c('BSDA6901', 'MTech Project in AI & ML', 20, 'MT', 'core', { soon: true }),
];

export const coursesOf = (level) => COURSES.filter((x) => x.level === level);
export const byCode = (code, level) => COURSES.find((x) => x.code === code && (!level || x.level === level));
export const courseLevelNumber = (code) => Number(code.slice(4, 5)) || 0; // 4xxx and above = "level 4+" in the BS-level rules
export const isStream = (course, stream) => (course.cat || '').split('/').includes(stream);

// ---- Grades ------------------------------------------------------------------------------------

export const GRADE_TABLE = [
  { grade: 'S', points: 10, band: '90 and above' },
  { grade: 'A', points: 9, band: '80 to under 90' },
  { grade: 'B', points: 8, band: '70 to under 80' },
  { grade: 'C', points: 7, band: '60 to under 70' },
  { grade: 'D', points: 6, band: '50 to under 60' },
  { grade: 'E', points: 4, band: '40 to under 50' },
  { grade: 'U', points: 0, band: 'under 40 (fail: repeat the course)' },
];

// ---- Text for the pages ------------------------------------------------------------------------

export const AT_A_GLANCE = [
  ['Degree', 'BS in Data Science and Applications, IIT Madras. Online lectures, in-person invigilated quizzes and exams.'],
  ['Levels', 'Six in all. Four give the BS: Foundation, Diploma, BSc degree level, BS degree level. Two more (PG Diploma, MTech) are optional.'],
  ['Credits', 'Foundation 32, two Diplomas 54, BSc 114 in total, BS 142 in total. 1 credit here = about 14 hours of learner time.'],
  ['Time', 'Up to 8 years (24 terms) in total. Three terms a year: January, May and September.'],
  ['Pace', 'Up to 4 courses a term, each running for 12 weeks of coursework. You can take fewer, or skip a term.'],
  ['Entry', 'Pass the qualifier (4 weeks of study plus an exam), or enter through JEE Advanced eligibility, or directly into the Diploma if you qualify.'],
  ['Exit points', 'Foundation Certificate, Diploma(s), BSc, BS. You can stop at any of them and still keep what you earned.'],
];

export const JOURNEY = [
  { title: 'Qualifier', body: '4 weeks of lessons and weekly assignments in four Foundation courses, then an in-person exam. Pass it to be allowed into the Foundation level.', exit: null },
  { title: 'Foundation (32 credits)', body: '8 courses. You need all 8 before you can take any Diploma course.', exit: 'Foundation Certificate' },
  { title: 'Diploma level (54 credits)', body: 'Diploma in Programming and Diploma in Data Science: 12 courses and 4 projects. All of it before any degree-level course.', exit: 'Diploma(s)' },
  { title: 'BSc level (28 credits, 114 in total)', body: 'Software Engineering, Software Testing, AI Search Methods, Deep Learning and Strategies for Professional Growth, then electives.', exit: 'BSc in Programming and Data Science' },
  { title: 'BS level (28 credits, 142 in total)', body: 'More electives. At least 4 credits from the humanities/management side, 2 level-4+ courses in each of the programming and data science streams.', exit: 'BS in Data Science and Applications' },
  { title: 'PG Diploma (20 credits, 162 in total)', body: '3 core courses and 2 electives. Needs all degree-level core courses. CGPA of 8.0 or more to be eligible.', exit: 'PG Diploma in AI & ML' },
  { title: 'MTech (20 credits, 182 in total)', body: 'A project. Finish within 8 years of starting the programme.', exit: 'MTech in AI & ML' },
];

export const ENTRY = {
  eligibility: [
    'You must have studied Mathematics and English in Class 10.',
    'You must have passed Class 12 (or equivalent).',
    'If you have taken your Class 11 final exams you can apply too, and join after passing Class 12.',
  ],
  steps: [
    'Fill in the qualifier form on the programme site and pay the qualifier fee: ₹4,000 for the General category (from the Jan 2026 term), with waivers for SC/ST and for PwD with 40% disability or more. It is not refunded.',
    'Weeks 1 to 4: lessons and weekly graded assignments in English I, Maths I, Statistics I and Computational Thinking.',
    'To sit the exam you need an average of at least 40 out of 100 in the weekly assignments of each of the four courses (the cut-off is lower for reserved categories; the handbook has the table).',
    'In-person qualifier exam at the end of week 4. There are two attempts a term (end of week 4 and end of week 8). The re-attempt fee is ₹2,000 (General/OBC), ₹1,000 (SC/ST/PwD) or ₹500 (SC/ST who are also PwD).',
    'To pass you must clear the cut-off in each of the four courses and the cut-off on the average. General: 40 in every course and 50 on average. OBC-NCL/EWS: 35 and 45. SC/ST/PwD with 40% disability: 30 and 40.',
    'A qualifier score is valid for the next 3 terms. After that you must do the whole qualifier again. There is no limit on how many times you can try.',
  ],
  other: [
    'JEE Advanced qualified: you can join the Foundation level directly, without the qualifier. The eligibility is valid for 3 terms.',
    'Direct entry to the Diploma: for people who have completed 2 years of any UG degree. A qualifying process applies and this route leads to the Diploma only (35 credits: 8 courses and 2 projects). Check the handbook for the current rules.',
    'Outside India: in-person exams are held in Bahrain, Kuwait, Oman, the UAE and Sri Lanka. In other countries the exams are remote-proctored, with an extra fee.',
  ],
};

export const TERM_LIFE = [
  ['Every course runs 12 weeks', 'Weekly lessons and a graded online assignment each week.'],
  ['Two in-person quizzes', 'At the end of week 4 and week 8. You must attend at least one to be allowed into the end term exam. There are no make-up quizzes.'],
  ['End term exam', '1.5 hours per course, in person. It is 50% of your total score T.'],
  ['Programming exams (OPPE), projects and vivas', 'Some courses add these. The course page and that term\'s grading document say which.'],
  ['Registration', 'Choose your courses in the registration window. You may take up to 4 a term, and only courses whose prerequisites you have passed, within your current level.'],
  ['Fees', 'You pay each term only for the courses you register for.'],
];

export const FEE_NOTES = [
  'The table is the fee structure for people who join Foundation from the January 2026 term. Those who joined up to September 2025 follow the older structure (Foundation ₹32,000; each Diploma ₹62,500; degree courses ₹2,500 a credit at level 3 and ₹5,000 a credit at level 4 and above). The Academics page has both.',
  'IIT Madras supports part of the fee, depending on category and family income: 50% for SC/ST and PwD at any income, and 50% or 75% for lower-income General, EWS and OBC-NCL students. The income brackets are on the Academics page.',
  'Repeating just the end term exam costs ₹1,000 (Foundation) or ₹2,000 (Diploma and degree) a course. Repeating a course for a better grade costs double the course fee.',
  'NPTEL credit transfer costs ₹1,000 a credit, paid to the BS programme.',
];

export const RULES = {
  assessment: [
    'Online graded assignments every week. To be allowed into the end term exam your average of the best 5 assignments must be 40 out of 100 or more (the Academics page says best 5 of the first 9; the handbook says best 5 of the first 7. The term\'s grading document for each course has the exact rule).',
    'Two invigilated quizzes, at the end of weeks 4 and 8. You must attend at least one of them.',
    'End term exam: 1.5 hours per course.',
    'The end term exam is 50% of your total score T. The weights of the quizzes, assignments, OPPE, project and viva are set course by course in that term\'s grading document.',
    'Your qualifier score counts as Quiz 1 for the Foundation courses you register for in the term right after the qualifier (Foundation only).',
  ],
  passNote: 'Pass mark: the Student Handbook says a course is passed with T of 40 or more, and gives grade E (4 points) for 40 to 49. The Academics page\'s assessment box says 50. Treat 40 as the pass mark used for grades, and check the current grading document before relying on a score near the line.',
  repeat: [
    'Fail (grade U), or not eligible for the end term exam (WA or WQ): you repeat the course by registering for it again.',
    'Incomplete (grade I) because you missed only the end term exam: you can write a make-up end term exam, once per course, for ₹1,000 (Foundation) or ₹2,000 (Diploma and degree).',
    'Improve a grade: allowed only while you are still in the same level, before you move up (policy effective January 2026). It costs double the course fee and the best grade counts. Your CGPA is frozen when you move to the next level.',
    'Make-up exams do not use up one of your 4 course slots, but you can write at most 4 end term exams in a term.',
  ],
  ccc: [
    'CCC (credit clearing capability) is how many courses you may register for in a term. It is 4 for everyone at the Diploma and degree levels.',
    'At Foundation it is now only a recommendation, not a limit (it was enforced earlier).',
  ],
  checkpoints: [
    ['Foundation (joined May 2024 or later)', 'Pass at least 4 courses within 4 terms, 6 within 6 terms, and all 8 within 9 terms, or you are removed from the programme. Warnings start from term 3. Terms you skip still count.'],
    ['Diploma (started May 2024 or later)', 'After 3 terms: at least 3 courses and 1 project (a warning if not). After 6 terms: 6 courses and 2 projects. After 9 terms: 9 courses and 3 projects. All 12 courses and 4 projects within 12 terms (that limit applies to every learner). The Diploma section of the handbook says what happens at each checkpoint.'],
    ['Entering the degree level', 'CGPA at the end of the Diploma level 6.0 or more, and CGPA of the four diploma projects 7.0 or more. If you joined from May 2026 you must also finish Foundation plus Diploma within 15 terms (5 years). If you do not meet this you finish with the Diploma(s).'],
    ['Overall limit', 'Eight years (24 terms) to finish the BSc/BS/PG Diploma/MTech you are aiming at. The BSc and the BS levels each have a limit of 9 terms. The separate 6-year deadline for the BSc was removed in an update dated 25 September 2026.'],
  ],
  degree: [
    'BSc level: 28 credits. Compulsory: Software Engineering, Software Testing, AI: Search Methods for Problem Solving, Deep Learning (the two core pairs) and Strategies for Professional Growth. Electives fill the rest. At most 4 credits of NPTEL at this level.',
    'BS level: 28 credits. You need at least 4 credits from the humanities/management side (HM), either from NPTEL or program electives. You also need 2 courses at level 4 or higher in the programming stream and 2 at level 4 or higher in the data science stream.',
    'Apprenticeship is optional and can give 0, 4, 8 or 12 credits at the BS level. NPTEL credit across the BSc and BS levels is capped (8 credits).',
    'If you chose Business Analytics at the Diploma level, you cannot take the Deep Learning and Gen AI courses again as degree electives. If you chose the Deep Learning option, Business Analytics can be an elective later.',
    'A course\'s level is the first digit of its number: 3xxx is level 3, 4xxx and above is level 4 or higher. The 5xxx courses are harder than the 4xxx ones but have the same credits and fee.',
  ],
  transfer: [
    'NPTEL: a 4, 8 or 12 week course earns 1, 2 or 3 credits. You pay ₹1,000 a credit to the BS programme. It is counted as pass/fail, so it adds credits but is not in your CGPA. A course can be transferred only once.',
    'GATE comprehensive-exam courses (2 credits each): a GATE rank in the top 1% gets you the credits. The rank is valid for 2 years.',
  ],
  minors: [
    ['Computer Systems', 'Computer Systems Design, Operating Systems, Computer Networks (needs Programming in C first)'],
    ['Generative AI', 'Large Language Models, Deep Learning Practice, Mathematical Foundations of Generative AI'],
    ['Cloud Computing for AI', 'Deep Learning Practice, Introduction to Big Data, MLOps'],
    ['Algorithmic Decision Making', 'Reinforcement Learning, Algorithms for Data Science, Sequential Decision Making'],
    ['Multimodal AI Systems', 'Deep Learning for Computer Vision, Speech Technology, Large Language Models (needs Deep Learning Practice first)'],
    ['Economics and Finance', 'Corporate Finance, Managerial Economics, Game Theory and Strategy'],
  ],
  minorsNote: 'Minors are for the BS level only and are completed within the 142 credits. There are also Electronic Systems minors (VLSI, IoT, Digital Design) built on electrical-engineering courses.',
  prizes: [
    ['Certificate of Merit', 'CGPA from 9.00 to 9.50 at the end of Foundation plus both Diplomas, or when you graduate with the BS.'],
    ['Certificate of Academic Distinction', 'CGPA of 9.50 or more at the same two points.'],
    ['Certificate of Academic Excellence', 'The highest CGPAs at the same two points. The number of awards is decided by the steering committee.'],
  ],
  after: [
    'GATE: a GATE score is one route into postgraduate study on campus.',
    'With a CGPA of 8.0 or more you can go to the PG Diploma, or take the CFTI route to the on-campus MS in the DSAI or MS departments.',
    'PG Diploma then MTech online, within IIT Madras\'s online programme (CGPA 8.0 or more for the PG Diploma).',
    'MS as project staff: take two approved IITM courses with a CGPA of 7.5 or more and at least a C in each. You can also upgrade to the on-campus MS.',
  ],
};

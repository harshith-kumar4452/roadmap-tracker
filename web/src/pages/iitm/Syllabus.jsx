import { useEffect, useMemo, useState } from 'react';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Chip, FormControlLabel, InputAdornment, Stack, Switch,
  TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import { Loading } from '../../components/common.jsx';
import { useLocalStorage } from '../../lib/hooks.js';
import { EMPTY, STORAGE_KEY, normalize } from '../../iitm/calc.js';
import { LEVELS, TERM_LABELS, byCode, coursePage, courseLevelNumber, coursesOf } from '../../iitm/programme.js';
import { Bullets, Ext } from './parts.jsx';

const FILTERS = [
  { id: 'all', label: 'All levels' },
  { id: 'F', label: 'Foundation' },
  { id: 'DP', label: 'Diploma: Programming' },
  { id: 'DD', label: 'Diploma: Data Science' },
  { id: 'D', label: 'Degree' },
  { id: 'PG', label: 'PG Diploma' },
  { id: 'MT', label: 'MTech' },
];
const STREAMS = ['all', 'BP', 'BD', 'HM', 'SE'];
const STREAM_LABEL = { all: 'Any stream', BP: 'Programming (BP)', BD: 'Data science (BD)', HM: 'Humanities / mgmt (HM)', SE: 'Science / maths (SE)' };
const GROUP_LABEL = {
  core: 'Compulsory', mandatory: 'Compulsory', elective: 'Electives', gate: 'GATE comprehensive-exam courses',
  maths: 'Compulsory', stats: 'Compulsory', cs: 'Compulsory', english: 'Compulsory',
  opt1: 'Option 1', opt2: 'Option 2',
};

function useSyllabus() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let live = true;
    import('../../iitm/syllabus.json').then((m) => live && setData(m.default || m)).catch((e) => live && setError(e));
    return () => { live = false; };
  }, []);
  return { data, error };
}

const matches = (course, q) => !q || `${course.code} ${course.name} ${course.cat || ''}`.toLowerCase().includes(q);

export default function Syllabus() {
  const { data, error } = useSyllabus();
  const [saved] = useLocalStorage(STORAGE_KEY, EMPTY);
  const grades = useMemo(() => normalize(saved).grades, [saved]);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [stream, setStream] = useState('all');
  const [janOnly, setJanOnly] = useState(false);
  const q = query.trim().toLowerCase();

  const levels = useMemo(() => LEVELS.map((level) => {
    let list = coursesOf(level.id);
    if (level.id === 'D') {
      if (stream !== 'all') list = list.filter((x) => (x.cat || '').split('/').includes(stream));
      if (janOnly) list = list.filter((x) => x.terms?.[1] === 'Y');
    }
    list = list.filter((x) => matches(x, q));
    return { level, list };
  }).filter(({ level, list }) => (filter === 'all' || filter === level.id) && list.length), [filter, q, stream, janOnly]);

  return (
    <Stack spacing={2}>
      <Alert severity="info" icon={false}>
        Credits, prerequisites and week-by-week topics for every course, from the programme's course pages. Grades you enter in the CGPA tab show beside each course. Electives and the terms they run in change, so confirm on the course page before you register.
      </Alert>

      <Stack spacing={1.5}>
        <TextField
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by course name, code or stream"
          size="small"
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search courses' } }}
        />
        <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} aria-label="Show one level" sx={{ flexWrap: 'wrap', gap: 0.5, '& .MuiToggleButton-root': { borderRadius: '999px !important', border: 1, borderColor: 'divider', px: 1.5 } }}>
          {FILTERS.map((f) => <ToggleButton key={f.id} value={f.id}>{f.label}</ToggleButton>)}
        </ToggleButtonGroup>
        {(filter === 'all' || filter === 'D') && (
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            <Typography variant="body2" color="text.secondary">Degree level:</Typography>
            <ToggleButtonGroup exclusive size="small" value={stream} onChange={(_, v) => v && setStream(v)} aria-label="Filter degree courses by stream" sx={{ flexWrap: 'wrap' }}>
              {STREAMS.map((s) => <ToggleButton key={s} value={s} sx={{ px: 1.25 }}>{STREAM_LABEL[s]}</ToggleButton>)}
            </ToggleButtonGroup>
            <FormControlLabel control={<Switch size="small" checked={janOnly} onChange={(e) => setJanOnly(e.target.checked)} />} label="Running in Jan 2027" />
          </Stack>
        )}
      </Stack>

      {!data && !error && <Loading label="Loading the syllabus" rows={3} />}
      {error && <Alert severity="error">The week-by-week topics could not be loaded. The course list below still works.</Alert>}
      {levels.length === 0 && <Typography color="text.secondary">No course matches that. Clear the search or the filters.</Typography>}

      {levels.map(({ level, list }, i) => (
        <LevelBlock key={level.id} level={level} list={list} weeks={data || {}} grades={grades} defaultOpen={Boolean(q) || filter !== 'all' || i === 0} />
      ))}
    </Stack>
  );
}

function LevelBlock({ level, list, weeks, grades, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => { setOpen(defaultOpen); }, [defaultOpen]);
  const groups = [];
  for (const course of list) {
    const label = GROUP_LABEL[course.group] || 'Courses';
    let g = groups.find((x) => x.label === label);
    if (!g) { g = { label, items: [] }; groups.push(g); }
    g.items.push(course);
  }
  const order = ['Compulsory', 'Option 1', 'Option 2', 'Electives', 'GATE comprehensive-exam courses', 'Courses'];
  groups.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
  const all = coursesOf(level.id);
  const credits = level.id === 'DD' ? '27 credits' : level.id === 'D' ? '56 credits (28 BSc + 28 BS)' : `${level.credits} credits`;

  return (
    <Accordion expanded={open} onChange={(_, v) => setOpen(v)} variant="outlined" disableGutters sx={{ '&:before': { display: 'none' }, borderRadius: 2, overflow: 'hidden' }}>
      <AccordionSummary expandIcon={<ExpandMore />} aria-controls={`level-${level.id}-body`} id={`level-${level.id}-head`}>
        <Stack direction="row" spacing={1.5} alignItems="baseline" sx={{ flexWrap: 'wrap', rowGap: 0.25, pr: 1 }}>
          <Typography variant="h3" component="h2">{level.name}</Typography>
          <Typography color="text.secondary" variant="body2">{credits} · {all.length} {all.length === 1 ? 'course' : 'courses'}</Typography>
        </Stack>
      </AccordionSummary>
      <AccordionDetails id={`level-${level.id}-body`} sx={{ pt: 0 }}>
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>{level.summary}</Typography>
        <LevelNote id={level.id} />
        <Stack spacing={2}>
          {groups.map((g) => (
            <Box key={g.label}>
              {(groups.length > 1) && <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>{g.label}{g.label === 'Electives' ? ` (${g.items.length})` : ''}</Typography>}
              <Stack spacing={0.75}>
                {g.items.map((course) => <CourseRow key={`${course.level}-${course.code}`} course={course} weeks={weeks[course.code]} grade={grades[course.code]} />)}
              </Stack>
            </Box>
          ))}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

const NOTES = {
  F: 'All 8 must be passed before any Diploma course. Maths II needs Maths I; Python needs Computational Thinking; English II needs English I; Statistics II needs both Maths I and Statistics I, with Maths II taken together.',
  DP: 'All 8 (6 courses and 2 projects) are compulsory. Each project goes with its theory course.',
  DD: 'Pass the compulsory courses and the MLP project (21 credits), then finish one of the two 6-credit options below (the rule applies from the Sep 2025 term). If you take Option 1 you cannot take the Deep Learning and Gen AI courses later as degree electives; if you take Option 2, the Option 1 courses can still be degree electives.',
  D: 'Compulsory: the four core courses (two pairs) plus Strategies for Professional Growth. The BSc needs 28 of these credits, the BS another 28. Offering columns come from the handbook table updated 18 Nov 2026 and depend on enrolment.',
  PG: 'After the BS with every degree-level core course done and a CGPA of 8.0 or more. 3 core courses plus any 2 electives (20 credits). Some electives are announced but not yet open.',
  MT: 'A 20-credit project after the PG Diploma. Finish within 8 years of starting the programme.',
};
function LevelNote({ id }) {
  return NOTES[id] ? <Alert severity="info" variant="outlined" icon={false} sx={{ mb: 2 }}>{NOTES[id]}</Alert> : null;
}

function CourseRow({ course, weeks, grade }) {
  const [open, setOpen] = useState(false);
  const level = courseLevelNumber(course.code);
  const pre = course.pre.map((code) => byCode(code)?.name ? `${byCode(code).name} (${code})` : code);
  const co = course.co.map((code) => byCode(code)?.name ? `${byCode(code).name} (${code})` : code);
  const topics = weeks && weeks.length ? weeks : null;

  return (
    <Accordion expanded={open} onChange={(_, v) => setOpen(v)} disableGutters variant="outlined" slotProps={{ transition: { unmountOnExit: true } }} sx={{ '&:before': { display: 'none' }, borderRadius: 1.5 }}>
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ minHeight: 0, '& .MuiAccordionSummary-content': { my: 1, flexWrap: 'wrap', gap: 0.75, alignItems: 'center' } }}>
        <Typography sx={{ fontWeight: 600, mr: 0.5 }}>{course.name}</Typography>
        <Chip size="small" variant="outlined" label={course.code} />
        <Chip size="small" label={`${course.cr} ${course.cr === 1 ? 'credit' : 'credits'}`} />
        {course.kind === 'project' && <Chip size="small" color="secondary" variant="outlined" label="Project" />}
        {course.cat && <Chip size="small" variant="outlined" label={course.cat} />}
        {course.level === 'D' && level >= 4 && <Chip size="small" variant="outlined" label={`Level ${level}`} />}
        {course.soon && <Chip size="small" color="warning" variant="outlined" label="Not open yet" />}
        {grade && <Chip size="small" color={grade === 'U' ? 'error' : 'success'} label={`Your grade: ${grade}`} />}
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        <Stack spacing={1}>
          <Typography variant="body2"><strong>Prerequisites:</strong> {pre.length ? pre.join('; ') : (course.preNote || 'None')}</Typography>
          {co.length > 0 && <Typography variant="body2"><strong>Take together with:</strong> {co.join('; ')}</Typography>}
          {course.terms && (
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
              <Typography variant="body2"><strong>Planned terms:</strong></Typography>
              {TERM_LABELS.map((label, i) => <Chip key={label} size="small" label={label} color={course.terms[i] === 'Y' ? 'primary' : 'default'} variant={course.terms[i] === 'Y' ? 'filled' : 'outlined'} sx={{ opacity: course.terms[i] === 'Y' ? 1 : 0.6 }} />)}
            </Stack>
          )}
          {course.note && <Typography variant="body2" color="text.secondary">{course.note}</Typography>}
          {topics ? (
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Week by week</Typography>
              <Bullets ordered items={topics} sx={{ '& li': { mb: 0.4, fontSize: '0.9rem' } }} />
            </Box>
          ) : (
            <Typography variant="body2" color="text.secondary">{course.kind === 'project' ? 'Projects have no weekly lessons: the course page and the term announcement give the brief and dates.' : 'The week-by-week topics are not published on the course page yet.'}</Typography>
          )}
          {!course.soon && <Ext href={coursePage(course.code)}>Official course page</Ext>}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}


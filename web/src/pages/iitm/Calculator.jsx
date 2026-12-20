import { useMemo, useRef, useState } from 'react';
import {
  Alert, Autocomplete, Box, Button, IconButton, LinearProgress, MenuItem, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import ErrorOutline from '@mui/icons-material/ErrorOutline';
import RadioButtonUnchecked from '@mui/icons-material/RadioButtonUnchecked';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import {
  EMPTY, analyse, exportState, fmt, gradeFromScore, gradePoints, neededAverage, nearestGrade, normalize, parseState,
  planCourses, setDsOption, setGrade, toggleElective,
} from '../../iitm/calc.js';
import { GRADE_TABLE, REQUIRED, byCode, coursesOf } from '../../iitm/programme.js';
import { Bullets, Section } from './parts.jsx';

const GRADE_OPTIONS = ['S', 'A', 'B', 'C', 'D', 'E', 'U'];

export default function Calculator({ state, setState }) {
  const s = useMemo(() => normalize(state), [state]);
  const a = useMemo(() => analyse(s), [s]);
  const fileRef = useRef(null);
  const [notice, setNotice] = useState(null);

  const update = (next) => setState(next);
  const anyData = Object.keys(s.grades).length > 0 || s.electives.length > 0 || s.transfer > 0 || s.dsOption !== null;

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportState(s)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'iitm-bs-grades.json';
    link.click();
    URL.revokeObjectURL(url);
  };
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const incoming = parseState(await file.text());
      if (anyData && !window.confirm('Replace the grades on this page with the ones in that file?')) return;
      update(incoming);
      setNotice({ severity: 'success', text: `Loaded ${Object.keys(incoming.grades).length} grades from ${file.name}.` });
    } catch (err) {
      setNotice({ severity: 'error', text: err.message });
    }
  };
  const reset = () => {
    if (!window.confirm('Clear every grade, elective and transfer credit on this page? Export first if you want a backup.')) return;
    update(EMPTY);
    setNotice({ severity: 'info', text: 'Cleared.' });
  };

  return (
    <Stack spacing={2.5}>
      <Alert severity="info" icon={false}>
        Enter the grade for each course you have finished. Nothing is guessed: courses without a grade are ignored. Your grades stay in this browser (they are not sent anywhere); use Export to back them up or move them to another device.
      </Alert>
      {notice && <Alert severity={notice.severity} onClose={() => setNotice(null)}>{notice.text}</Alert>}

      <Results a={a} s={s} />

      <Section id="rows" title="Your grades" subtitle="Pick the letter grade the portal shows. Leave it blank for courses you have not finished. A failed course (U) does not count until you pass it.">
        <Stack spacing={3}>
          <CourseGroup title="Foundation" note="8 courses, 32 credits" courses={coursesOf('F')} s={s} update={update} />
          <CourseGroup title="Diploma in Programming" note="6 courses and 2 projects, 27 credits" courses={coursesOf('DP')} s={s} update={update} />
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Diploma in Data Science</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>5 compulsory courses and the MLP project (21 credits), then one 6-credit option.</Typography>
            <Stack spacing={0.75} sx={{ mb: 1.5 }}>
              {coursesOf('DD').filter((x) => x.group === 'core').map((x) => <GradeRow key={x.code} course={x} s={s} update={update} />)}
            </Stack>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Your 6-credit option</Typography>
            <ToggleButtonGroup exclusive size="small" value={s.dsOption ?? 'none'} onChange={(_, v) => v && update(setDsOption(s, v === 'none' ? null : Number(v)))} aria-label="Diploma in Data Science option" sx={{ flexWrap: 'wrap', mb: 1.5 }}>
              <ToggleButton value="none">Not chosen yet</ToggleButton>
              <ToggleButton value="1">Option 1: Business Analytics</ToggleButton>
              <ToggleButton value="2">Option 2: Deep Learning and Gen AI</ToggleButton>
            </ToggleButtonGroup>
            <Stack spacing={0.75}>
              {s.dsOption && coursesOf('DD').filter((x) => x.group === `opt${s.dsOption}`).map((x) => <GradeRow key={x.code} course={x} s={s} update={update} />)}
            </Stack>
          </Box>
          <CourseGroup title="Degree level: compulsory" note="Software Engineering, Software Testing, AI Search Methods, Deep Learning and Strategies for Professional Growth" courses={coursesOf('D').filter((x) => x.group === 'core' || x.group === 'mandatory')} s={s} update={update} />
          <Electives s={s} update={update} />
        </Stack>
      </Section>

      <Section id="transfer" title="Credits that are not graded" subtitle="NPTEL courses, apprenticeship credits and GATE comprehensive-exam courses are pass/fail. They add credits towards the 114 and 142 but do not change the CGPA.">
        <Stack direction="row" spacing={2} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 1.5 }}>
          <TextField
            label="Transfer credits earned"
            type="number"
            size="small"
            value={s.transfer || ''}
            onChange={(e) => update({ ...s, transfer: Math.max(0, Math.min(40, Math.floor(Number(e.target.value) || 0))) })}
            slotProps={{ htmlInput: { min: 0, max: 40, step: 1, inputMode: 'numeric' } }}
            sx={{ width: 220 }}
          />
          <Typography variant="body2" color="text.secondary">A 4, 8 or 12 week NPTEL course gives 1, 2 or 3 credits.</Typography>
        </Stack>
      </Section>

      <Planner a={a} />
      <ScoreHelper />

      <Section id="data" title="Back up or move your grades">
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
          <Tooltip title="Save your grades to a file"><span><Button variant="outlined" startIcon={<DownloadOutlined />} onClick={download} disabled={!anyData}>Export</Button></span></Tooltip>
          <Tooltip title="Load grades from an exported file"><Button variant="outlined" startIcon={<UploadFileOutlined />} onClick={() => fileRef.current?.click()}>Import</Button></Tooltip>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} aria-label="Import grades file" />
          <Button color="error" variant="text" startIcon={<DeleteOutline />} onClick={reset} disabled={!anyData}>Clear all</Button>
        </Stack>
      </Section>
    </Stack>
  );
}

// ---- Results ------------------------------------------------------------------------------------

function Stat({ label, value, hint }) {
  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 1.75, minWidth: 0 }}>
      <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.3, display: 'block' }}>{label}</Typography>
      <Typography variant="h2" component="p" sx={{ fontWeight: 700, fontSize: '1.9rem', lineHeight: 1.2 }}>{value}</Typography>
      {hint && <Typography variant="body2" color="text.secondary">{hint}</Typography>}
    </Box>
  );
}

// final=false means the result can still change (courses are missing), so say "so far" instead of "met".
function Check({ ok, label, detail, final = true }) {
  const state = ok === null ? 'pending' : ok ? 'met' : 'short';
  const Icon = state === 'met' ? CheckCircleOutline : state === 'short' ? ErrorOutline : RadioButtonUnchecked;
  const color = state === 'met' ? 'success.main' : state === 'short' ? 'warning.main' : 'text.disabled';
  const word = state === 'met' ? (final ? 'Met' : 'On track so far') : state === 'short' ? (final ? 'Not met' : 'Below so far') : 'No grades yet';
  return (
    <Stack direction="row" spacing={1.25} alignItems="flex-start">
      <Icon sx={{ color, mt: 0.2 }} fontSize="small" aria-hidden="true" />
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{label} <Typography component="span" variant="body2" color="text.secondary">({word})</Typography></Typography>
        <Typography variant="body2" color="text.secondary">{detail}</Typography>
      </Box>
    </Stack>
  );
}

function Results({ a, s }) {
  const { overall, foundation, diploma, degree, toDiploma, projects, earned } = a;
  const pctBsc = Math.min(100, Math.round((earned / REQUIRED.bsc) * 100));
  const pctBs = Math.min(100, Math.round((earned / REQUIRED.bs) * 100));
  const rules = a.degreeRules;
  return (
    <Section id="results" title="Where you stand" subtitle="CGPA is the credit-weighted average of grade points over the courses you have passed, on a scale of 10.">
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
        <Stat label="Overall CGPA" value={fmt(overall.cgpa)} hint={overall.credits ? `${overall.credits} graded credits` : 'Add a grade to begin'} />
        <Stat label="Foundation" value={fmt(foundation.cgpa)} hint={`${foundation.graded} of ${foundation.count} courses`} />
        <Stat label="Diploma" value={fmt(diploma.cgpa)} hint={`${diploma.graded} of ${diploma.count} courses${s.dsOption ? '' : ', option not chosen'}`} />
        <Stat label="Degree" value={fmt(degree.cgpa)} hint={`${degree.graded} of ${degree.count} courses`} />
      </Box>

      <Stack spacing={1.5} sx={{ mt: 2.5 }}>
        <Box>
          <Stack direction="row" justifyContent="space-between"><Typography variant="body2">Towards the BSc (114 credits)</Typography><Typography variant="body2" color="text.secondary">{earned} of {REQUIRED.bsc}</Typography></Stack>
          <LinearProgress variant="determinate" value={pctBsc} aria-label="Credits towards the BSc" sx={{ height: 8, borderRadius: 4 }} />
        </Box>
        <Box>
          <Stack direction="row" justifyContent="space-between"><Typography variant="body2">Towards the BS (142 credits)</Typography><Typography variant="body2" color="text.secondary">{earned} of {REQUIRED.bs}</Typography></Stack>
          <LinearProgress variant="determinate" value={pctBs} color="secondary" aria-label="Credits towards the BS" sx={{ height: 8, borderRadius: 4 }} />
        </Box>
      </Stack>

      <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 3, mb: 1.25 }}>Checks that matter</Typography>
      <Stack spacing={1.75}>
        <Check
          ok={a.checks.gate.ok}
          final={a.checks.gate.final}
          label="To enter the degree level: Diploma-level CGPA of 6.0 or more"
          detail={`Diploma CGPA so far ${fmt(diploma.cgpa)}. Foundation plus Diploma together: ${fmt(toDiploma.cgpa)}.${a.checks.gate.final ? '' : ' Final once every diploma course is graded.'}`}
        />
        <Check
          ok={a.checks.gate.projectsOk}
          final={projects.graded === projects.count}
          label="…and CGPA of the diploma projects of 7.0 or more"
          detail={`Projects so far ${fmt(projects.cgpa)} over ${projects.graded} of 4.`}
        />
        <Check
          ok={rules.hm.have === 0 && !s.electives.length ? null : rules.hm.ok}
          final={rules.hm.ok || earned >= REQUIRED.bs}
          label="BS level: at least 4 credits from humanities/management"
          detail={`${rules.hm.have} HM credits from your passed electives. HM credits from NPTEL can count too, but this tool cannot tell which NPTEL courses you took.`}
        />
        <Check
          ok={s.electives.length === 0 ? null : rules.streams.ok}
          final={rules.streams.ok || earned >= REQUIRED.bs}
          label="BS level: two level-4+ courses in each stream (programming and data science)"
          detail={`Passed level-4+ electives: ${rules.streams.bp} programming only, ${rules.streams.bd} data science only, ${rules.streams.flexible} that fit either. Courses marked BD/BP can fill either gap.`}
        />
        <Check
          ok={a.checks.pg.ok}
          final={earned >= REQUIRED.bs}
          label="PG Diploma and on-campus MS routes: overall CGPA of 8.0 or more"
          detail={`The handbook asks for 8.0 at the BS level. Your overall CGPA right now is ${fmt(overall.cgpa)}.`}
        />
      </Stack>
      {a.prize && overall.credits >= 86 && <Alert severity="success" icon={false} sx={{ mt: 2 }}>{a.prize}. Merit and distinction are judged at the end of Foundation plus both Diplomas, and again when you graduate.</Alert>}
    </Section>
  );
}

// ---- Grade entry ---------------------------------------------------------------------------------

function GradeSelect({ course, value, onChange }) {
  return (
    <TextField
      select
      size="small"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{ htmlInput: { 'aria-label': `Grade for ${course.name}` }, select: { displayEmpty: true, renderValue: (v) => (v ? `${v} (${gradePoints(v) ?? 0})` : 'No grade yet') } }}
      sx={{ minWidth: 150 }}
    >
      <MenuItem value="">No grade yet</MenuItem>
      {GRADE_OPTIONS.map((g) => <MenuItem key={g} value={g}>{g === 'U' ? 'U (failed, 0)' : `${g} (${gradePoints(g)})`}</MenuItem>)}
    </TextField>
  );
}

function GradeRow({ course, s, update, onRemove, hint }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, px: 1.5, py: 1 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{course.name}</Typography>
        <Typography variant="body2" color="text.secondary">{course.code} · {course.cr} {course.cr === 1 ? 'credit' : 'credits'}{course.kind === 'project' ? ' · project' : ''}</Typography>
        {hint && <Typography variant="body2" color="warning.main">{hint}</Typography>}
      </Box>
      <Stack direction="row" spacing={0.5} alignItems="center">
        <GradeSelect course={course} value={s.grades[course.code]} onChange={(g) => update(setGrade(s, course.code, g))} />
        {onRemove && <Tooltip title="Remove this elective"><IconButton aria-label={`Remove ${course.name}`} onClick={onRemove}><DeleteOutline fontSize="small" /></IconButton></Tooltip>}
      </Stack>
    </Stack>
  );
}

function CourseGroup({ title, note, courses, s, update }) {
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
      {note && <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{note}</Typography>}
      <Stack spacing={0.75}>{courses.map((x) => <GradeRow key={x.code} course={x} s={s} update={update} />)}</Stack>
    </Box>
  );
}

function Electives({ s, update }) {
  const all = coursesOf('D').filter((x) => x.group === 'elective' || x.group === 'gate');
  const chosen = s.electives.map((code) => all.find((x) => x.code === code)).filter(Boolean);
  const available = all.filter((x) => !s.electives.includes(x.code));
  const planned = new Set(planCourses(s).map((x) => x.code));
  const [key, setKey] = useState(0);
  return (
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Degree level: electives</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>Add each elective you have taken or are planning, then grade it.</Typography>
      <Autocomplete
        key={key}
        options={available}
        value={null}
        blurOnSelect
        onChange={(_, course) => { if (course) { update(toggleElective(s, course.code)); setKey((k) => k + 1); } }}
        getOptionLabel={(x) => `${x.code}  ${x.name}`}
        renderOption={(props, x) => <li {...props} key={x.code}>{x.name}&nbsp;<Typography component="span" variant="body2" color="text.secondary">({x.code}, {x.cr} cr{x.cat ? `, ${x.cat}` : ''})</Typography></li>}
        renderInput={(params) => <TextField {...params} size="small" label="Add an elective" placeholder="Search by name or code" />}
        sx={{ mb: 1.5, maxWidth: 520 }}
      />
      <Stack spacing={0.75}>
        {chosen.map((x) => {
          const missing = x.pre.filter((code) => !s.electives.includes(code) && !planned.has(code)).map((code) => `${byCode(code)?.name || code} (${code})`);
          return <GradeRow key={x.code} course={x} s={s} update={update} onRemove={() => update(toggleElective(s, x.code))} hint={missing.length ? `Needs first: ${missing.join(', ')}` : null} />;
        })}
        {!chosen.length && <Typography variant="body2" color="text.secondary">No electives added yet.</Typography>}
      </Stack>
    </Box>
  );
}

// ---- Planner ------------------------------------------------------------------------------------

function Planner({ a }) {
  const [target, setTarget] = useState('8');
  const [remaining, setRemaining] = useState('');
  const left = Math.max(0, REQUIRED.bs - a.earned);
  const rem = remaining === '' ? left : Number(remaining);
  const result = neededAverage(a.overall, Number(target), rem);
  let message = 'Enter a target between 0 and 10 and the credits you still have to take.';
  let severity = 'info';
  if (result) {
    if (result.already) { message = `You are already above ${target}. Any passing grade on the next ${rem} credits keeps you there.`; severity = 'success'; }
    else if (!result.possible) { message = `Even straight S grades (10 points) on the next ${rem} credits would not reach ${target}.`; severity = 'warning'; }
    else if (result.need <= 4) { message = `Any passing grade on the next ${rem} credits keeps you at or above ${target}.`; severity = 'success'; }
    else { message = `You need an average of ${fmt(result.need)} grade points on the next ${rem} credits to finish at ${target}. That is about a ${nearestGrade(result.need)} in every course.`; }
  }
  return (
    <Section id="planner" title="What do I need to score?" subtitle="Say where you want your CGPA to end and how many credits are left. This does the arithmetic for the average grade you must hold.">
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField label="Target CGPA" type="number" size="small" value={target} onChange={(e) => setTarget(e.target.value)} slotProps={{ htmlInput: { min: 0, max: 10, step: 0.1, inputMode: 'decimal' } }} sx={{ width: 180 }} />
        <TextField label="Credits still to take" type="number" size="small" value={remaining} placeholder={String(left)} onChange={(e) => setRemaining(e.target.value)} helperText={`Blank means the ${left} left to reach 142`} slotProps={{ htmlInput: { min: 1, max: 142, step: 1, inputMode: 'numeric' } }} sx={{ width: 220 }} />
      </Stack>
      <Alert severity={severity} icon={false}>{message}</Alert>
    </Section>
  );
}

// ---- Score -> grade -----------------------------------------------------------------------------

function ScoreHelper() {
  const [score, setScore] = useState('');
  const grade = score === '' ? null : gradeFromScore(score);
  return (
    <Section id="scale" title="Grade scale and score converter" subtitle="Absolute grading on the total score T out of 100, from the Student Handbook.">
      <TextField label="Your total score T" type="number" size="small" value={score} onChange={(e) => setScore(e.target.value)} slotProps={{ htmlInput: { min: 0, max: 100, step: 0.5, inputMode: 'decimal' } }} sx={{ width: 200, mb: 2 }} helperText={score === '' ? ' ' : grade ? `Grade ${grade}, ${gradePoints(grade) ?? 0} points` : 'Enter a number from 0 to 100'} />
      <TableContainer>
        <Table size="small" aria-label="Grade scale">
          <TableHead><TableRow><TableCell>Total score T</TableCell><TableCell>Grade</TableCell><TableCell align="right">Grade points</TableCell></TableRow></TableHead>
          <TableBody>
            {GRADE_TABLE.map((g) => (
              <TableRow key={g.grade} selected={grade === g.grade}>
                <TableCell>{g.band}</TableCell><TableCell>{g.grade}</TableCell><TableCell align="right">{g.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Bullets sx={{ mt: 2 }} items={[
        'CGPA = (sum of credits × grade points) ÷ (sum of credits), over passed courses only. A project counts by its own credits (2).',
        'A course you repeat uses the best grade. Pass/fail credits (NPTEL, apprenticeship, GATE-credit courses) are left out of the CGPA.',
        'WA, WQ and I (not eligible for the end term, or exam missed) carry no grade points: leave those blank until you have a real grade.',
      ]} />
    </Section>
  );
}

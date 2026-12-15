import { useMemo, useRef, useState } from 'react';
import {
  Alert, Box, Button, Checkbox, Chip, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, IconButton,
  LinearProgress, Link, MenuItem, Paper, Select, Stack, Switch, Tab, Tabs, TextField, Tooltip, Typography, useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import OpenInNew from '@mui/icons-material/OpenInNew';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import DeleteOutline from '@mui/icons-material/DeleteOutline';
import Add from '@mui/icons-material/Add';
import { PageHeader } from '../components/common.jsx';
import { isoDay, useLocalStorage } from '../lib/hooks.js';
import { AFFIRMATIONS, defaultSyllabus, firstWeek } from '../data/weekPlan.js';
import { POTD, buildWeek, formatTopics, nextWeekRange, parseTopics, remaining, slug, weekDays } from '../lib/weekEngine.js';

// Everything lives in this browser: the syllabus (topic queue per track), the generated
// weeks, and one progress entry per week (rt:week:<start date>).
const SYLLABUS_KEY = 'rt:weekplan:syllabus';
const WEEKS_KEY = 'rt:weekplan:weeks';
const progressKey = (id) => `rt:week:${id}`;
const readProgress = (id) => { try { return JSON.parse(localStorage.getItem(progressKey(id)) || '{}') || {}; } catch { return {}; } };
const EMPTY = { done: {}, notes: {}, counts: {}, potd: {}, contests: {}, review: {}, projects: '', carry: '' };

export default function WeekPrep() {
  const [storedSyllabus, setSyllabus] = useLocalStorage(SYLLABUS_KEY, null);
  const [storedWeeks, setWeeks] = useLocalStorage(WEEKS_KEY, null);
  const syllabus = storedSyllabus || defaultSyllabus();
  const weeks = useMemo(() => [...(storedWeeks || [firstWeek()])].sort((a, b) => a.start.localeCompare(b.start)), [storedWeeks]);
  const today = isoDay();
  const [selected, setSelected] = useState(() => (weeks.find((w) => w.start <= today && today <= w.end) || weeks.filter((w) => w.start <= today).at(-1) || weeks[0]).id);
  const idx = Math.max(0, weeks.findIndex((w) => w.id === selected));
  const week = weeks[idx];
  const [dialog, setDialog] = useState(null);

  const deleteWeek = () => {
    if (!window.confirm(`Delete the week ${fmt(week.start)} to ${fmt(week.end)} and its ticks and notes? This can't be undone.`)) return;
    try { localStorage.removeItem(progressKey(week.id)); } catch { /* storage unavailable */ }
    const rest = weeks.filter((w) => w.id !== week.id);
    setWeeks(rest);
    setSelected(rest[Math.max(0, idx - 1)].id);
  };

  return (
    <>
      <Paper variant="outlined" sx={{ px: 2, py: 1.25, mb: 2.5, textAlign: 'center', bgcolor: 'action.hover', borderStyle: 'dashed' }}>
        <Typography sx={{ fontWeight: 600, letterSpacing: '0.01em' }}>{AFFIRMATIONS.join('  ·  ')}</Typography>
      </Paper>

      <PageHeader
        title="Week prep"
        icon={EventNoteOutlined}
        subtitle="Your weekly study sheet. Every row opens its video, lesson or problem page. Plan next week to carry over what's unfinished and pull the next topics from your list."
        actions={(
          <>
            <Button variant="contained" startIcon={<AutoAwesomeOutlined />} onClick={() => setDialog('new')}>Plan next week</Button>
            <Button variant="outlined" startIcon={<EditNoteOutlined />} onClick={() => setDialog('topics')}>Edit topics</Button>
          </>
        )}
      >
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 2, flexWrap: 'wrap', rowGap: 1 }}>
          <IconButton aria-label="Previous week" disabled={idx === 0} onClick={() => setSelected(weeks[idx - 1].id)}><ChevronLeft /></IconButton>
          <Select size="small" value={week.id} onChange={(e) => setSelected(e.target.value)} inputProps={{ 'aria-label': 'Week' }} sx={{ minWidth: 200 }}>
            {weeks.map((w) => <MenuItem key={w.id} value={w.id}>{fmt(w.start)} to {fmt(w.end)}{w.start <= today && today <= w.end ? ' (this week)' : ''}</MenuItem>)}
          </Select>
          <IconButton aria-label="Next week" disabled={idx === weeks.length - 1} onClick={() => setSelected(weeks[idx + 1].id)}><ChevronRight /></IconButton>
          <Tooltip title="Print this week"><IconButton aria-label="Print this week" onClick={() => window.print()}><PrintOutlined /></IconButton></Tooltip>
          {weeks.length > 1 && <Tooltip title="Delete this week"><IconButton aria-label="Delete this week" onClick={deleteWeek}><DeleteOutline /></IconButton></Tooltip>}
        </Stack>
      </PageHeader>

      {/* key: a fresh sheet (and storage key) per week */}
      <WeekSheet key={week.id} week={week} today={today} />

      {dialog === 'new' && (
        <NewWeekDialog
          syllabus={syllabus} weeks={weeks} today={today}
          onClose={() => setDialog(null)}
          onSaveLoads={setSyllabus}
          onCreate={(w) => { setWeeks([...weeks, w]); setSelected(w.id); setDialog(null); }}
        />
      )}
      {dialog === 'topics' && (
        <TopicsDialog
          syllabus={syllabus} weeks={weeks}
          onClose={() => setDialog(null)}
          onSave={(s) => { setSyllabus(s); setDialog(null); }}
          onImport={(data) => {
            if (data.syllabus) setSyllabus(data.syllabus);
            if (Array.isArray(data.weeks) && data.weeks.length) { setWeeks(data.weeks); setSelected(data.weeks.at(-1).id); }
            for (const [id, p] of Object.entries(data.progress || {})) { try { localStorage.setItem(progressKey(id), JSON.stringify(p)); } catch { /* storage unavailable */ } }
            setDialog(null);
            if (data.progress) window.location.reload(); // remount the open sheet with the imported ticks
          }}
        />
      )}
    </>
  );
}

// ---- One week's sheet ------------------------------------------------------------------

function WeekSheet({ week, today }) {
  const [saved, setSaved] = useLocalStorage(progressKey(week.id), EMPTY);
  const s = { ...EMPTY, ...saved };
  const set = (part, key, value) => setSaved((prev) => {
    const p = { ...EMPTY, ...prev };
    return key === null ? { ...p, [part]: value } : { ...p, [part]: { ...p[part], [key]: value } };
  });

  const days = useMemo(() => weekDays(week), [week]);
  const potd = week.potd || POTD;
  const tracks = week.tracks;
  const allItems = tracks.flatMap((t) => t.groups.flatMap((g) => g.items));
  const done = allItems.filter((it) => s.done[it.id]).length;
  const potdDone = days.reduce((n, d) => n + (s.potd[`${d.iso}:lc`] ? 1 : 0) + (s.potd[`${d.iso}:gfg`] ? 1 : 0), 0);
  const sections = [{ id: 'potd', title: 'Daily POTDs' }, { id: 'contests', title: 'Contests' }, ...tracks.map((t, i) => ({ id: t.id, title: `${i + 1}. ${t.title}` }))];

  return (
    <>
      <Box sx={{ mb: 2.5, maxWidth: 520 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5, gap: 1 }}>
          <Typography variant="body2" color="text.secondary">Week {fmt(week.start)} to {fmt(week.end)}</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>Topics {done} / {allItems.length} · POTDs {potdDone} / {days.length * 2}</Typography>
        </Stack>
        <LinearProgress variant="determinate" value={allItems.length ? (done / allItems.length) * 100 : 0} sx={{ height: 8, borderRadius: 4 }} />
      </Box>

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }} component="nav" aria-label="Jump to a section">
        {[...sections, { id: 'projects', title: 'Projects' }, { id: 'review', title: 'Week review' }].map((c) => (
          <Chip key={c.id} label={c.title} onClick={() => jump(c.id)} clickable variant="outlined" />
        ))}
      </Stack>

      <Stack spacing={3}>
        <Section id="potd" title="Daily POTDs" subtitle="LeetCode + GeeksforGeeks problem of the day" links={[{ label: 'LeetCode POTD', url: potd.leetcode }, { label: 'GFG POTD', url: potd.gfg }]}>
          {days.map((d) => (
            <Row key={d.iso} highlight={d.iso === today}>
              <Typography sx={{ width: 84, flexShrink: 0, fontWeight: 600 }}>{d.label}</Typography>
              <PotdCell site="LeetCode" url={potd.leetcode} day={d} k={`${d.iso}:lc`} s={s} set={set} />
              <PotdCell site="GFG" url={potd.gfg} day={d} k={`${d.iso}:gfg`} s={s} set={set} />
            </Row>
          ))}
        </Section>

        <Section id="contests" title="Contests" subtitle="Times in IST">
          {(week.contests || []).map((c) => {
            const v = s.contests[c.id] || {};
            const put = (field, value) => set('contests', c.id, { ...v, [field]: value });
            return (
              <Row key={c.id}>
                <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
                  <ExtLink url={c.url} sx={{ fontWeight: 600 }}>{c.name}</ExtLink>
                  <Typography variant="body2" color="text.secondary">{c.when}</Typography>
                </Box>
                <Stack direction="row" alignItems="center" sx={{ flexWrap: 'wrap', gap: 1.5 }}>
                  <Tick label="Attempt" checked={!!v.attempt} onChange={(x) => put('attempt', x)} />
                  <TextField size="small" label="Solved" type="number" value={v.solved ?? ''} onChange={(e) => put('solved', e.target.value)} sx={{ width: 92 }} inputProps={{ min: 0 }} />
                  <TextField size="small" label="Upsolved" type="number" value={v.upsolved ?? ''} onChange={(e) => put('upsolved', e.target.value)} sx={{ width: 104 }} inputProps={{ min: 0 }} />
                  <Tick label="Not done" checked={!!v.skipped} onChange={(x) => put('skipped', x)} />
                </Stack>
              </Row>
            );
          })}
        </Section>

        {tracks.map((t, i) => {
          const items = t.groups.flatMap((g) => g.items);
          const n = items.filter((it) => s.done[it.id]).length;
          let row = 0;
          return (
            <Section key={t.id} id={t.id} title={`${i + 1}. ${t.title}`} subtitle={t.subtitle} links={t.source?.url ? [t.source] : []} progress={[n, items.length]}>
              {t.groups.map((g, gi) => (
                <Box key={gi}>
                  {g.title && <Typography variant="overline" component="h3" sx={{ display: 'block', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 0.25, color: 'text.secondary', fontWeight: 700, lineHeight: 1.6 }}>{g.title}</Typography>}
                  {g.items.map((it) => { row += 1; return <TopicRow key={it.id} it={it} n={row} s={s} set={set} />; })}
                </Box>
              ))}
            </Section>
          );
        })}

        <Section id="projects" title="Projects" subtitle="What you build or ship this week" links={[{ label: 'Project ideas in the library', url: '#/projects', internal: true }]}>
          <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
            <TextField multiline minRows={5} fullWidth placeholder="Project, goal for the week, repo or demo link…" value={s.projects} onChange={(e) => set('projects', null, e.target.value)} />
          </Box>
        </Section>

        <Section id="review" title="Week review" subtitle="Tick each topic fully covered this week">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, px: { xs: 0.5, sm: 1 }, py: 1 }}>
            {[sections[0], ...sections.slice(2)].map((r) => (
              <Stack key={r.id} direction="row" alignItems="center" spacing={0.5}>
                <Checkbox checked={!!s.review[r.id]} onChange={(e) => set('review', r.id, e.target.checked)} inputProps={{ 'aria-label': `Covered this week: ${r.title}` }} />
                <Link component="button" type="button" onClick={() => jump(r.id)} underline="hover" color="inherit" sx={{ textAlign: 'left' }}>{r.title}</Link>
              </Stack>
            ))}
          </Box>
          <Box sx={{ px: { xs: 1.5, sm: 2 }, pb: 2 }}>
            <TextField multiline minRows={3} fullWidth label="Carry-over to next week" value={s.carry} onChange={(e) => set('carry', null, e.target.value)} helperText="Unticked topics carry over on their own when you plan next week." />
          </Box>
        </Section>
      </Stack>
    </>
  );
}

// ---- Plan next week --------------------------------------------------------------------

function NewWeekDialog({ syllabus, weeks, today, onClose, onCreate, onSaveLoads }) {
  const full = useMediaQuery(useTheme().breakpoints.down('sm'));
  const range = nextWeekRange(weeks.at(-1), today);
  const [start, setStart] = useState(range.start);
  const [end, setEnd] = useState(range.end);
  const [carryOver, setCarryOver] = useState(true);
  const [loads, setLoads] = useState(() => Object.fromEntries(syllabus.tracks.map((t) => [t.id, t.perWeek ?? 5])));
  const [on, setOn] = useState(() => Object.fromEntries(syllabus.tracks.map((t) => [t.id, true])));

  const sized = { ...syllabus, tracks: syllabus.tracks.map((t) => ({ ...t, perWeek: Number(loads[t.id]) || 0 })) };
  const clash = weeks.some((w) => w.id === start);
  const bad = !start || !end || end < start || clash;
  const preview = useMemo(() => (bad ? null : buildWeek({
    syllabus: sized, weeks, progressFor: readProgress, start, end, carryOver, only: syllabus.tracks.filter((t) => on[t.id]).map((t) => t.id),
  })), [bad, JSON.stringify(sized), weeks, start, end, carryOver, JSON.stringify(on)]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = useMemo(() => remaining(syllabus, weeks, readProgress), [syllabus, weeks]);
  const count = (t) => {
    const items = preview?.tracks.find((x) => x.id === t.id)?.groups.flatMap((g) => g.items) || [];
    const c = items.filter((it) => it.carried).length;
    return { carried: c, fresh: items.length - c };
  };
  const total = preview ? preview.tracks.reduce((n, t) => n + t.groups.reduce((m, g) => m + g.items.length, 0), 0) : 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" fullScreen={full}>
      <DialogTitle>Plan next week</DialogTitle>
      <DialogContent dividers>
        <Stack direction="row" spacing={1.5} sx={{ mb: 2, pt: 0.5 }}>
          <TextField label="Starts" type="date" size="small" value={start} onChange={(e) => setStart(e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
          <TextField label="Ends" type="date" size="small" value={end} onChange={(e) => setEnd(e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
        </Stack>
        {clash && <Alert severity="warning" sx={{ mb: 2 }}>There's already a week starting {fmt(start)}. Pick another start date or delete that week first.</Alert>}
        {!clash && end < start && <Alert severity="warning" sx={{ mb: 2 }}>The end date is before the start date.</Alert>}
        <FormControlLabel control={<Switch checked={carryOver} onChange={(e) => setCarryOver(e.target.checked)} />} label="Carry over unticked topics from last week" sx={{ mb: 1 }} />
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Topics per week is each track's total load, carry-overs included. The rest comes from the next topics in your list (Edit topics).
        </Typography>
        <Stack divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}>
          {syllabus.tracks.map((t) => {
            const c = count(t);
            return (
              <Stack key={t.id} direction="row" alignItems="center" spacing={1} sx={{ py: 1 }}>
                <Checkbox checked={!!on[t.id]} onChange={(e) => setOn({ ...on, [t.id]: e.target.checked })} inputProps={{ 'aria-label': `Include ${t.title}` }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{t.title}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {on[t.id] ? `${c.carried} carried + ${c.fresh} new` : 'Left out this week'} · {left[t.id] ?? 0} queued
                  </Typography>
                </Box>
                <TextField size="small" type="number" label="Per week" value={loads[t.id]} onChange={(e) => setLoads({ ...loads, [t.id]: e.target.value })} inputProps={{ min: 0 }} sx={{ width: 96 }} disabled={!on[t.id]} />
              </Stack>
            );
          })}
        </Stack>
        {preview && !total && <Alert severity="info" sx={{ mt: 2 }}>Nothing to schedule: every queue is empty. Add topics with Edit topics.</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={bad || !total} onClick={() => { onSaveLoads(sized); onCreate(preview); }}>
          Create week ({total} topics)
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ---- Edit the syllabus (each track's topic queue) ----------------------------------------

function TopicsDialog({ syllabus, weeks, onClose, onSave, onImport }) {
  const full = useMediaQuery(useTheme().breakpoints.down('md'));
  const [draft, setDraft] = useState(() => syllabus.tracks.map((t) => ({ ...t, text: formatTopics(t.groups) })));
  const [tab, setTab] = useState(0);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const t = draft[tab];
  const upd = (patch) => setDraft(draft.map((x, i) => (i === tab ? { ...x, ...patch } : x)));

  const addTrack = () => {
    const title = window.prompt('Track name (for example "OS" or "System design")');
    if (!title?.trim()) return;
    let id = slug(title);
    while (draft.some((x) => x.id === id)) id = `${id}-2`;
    setDraft([...draft, { id, title: title.trim(), subtitle: '', source: { label: '', url: '' }, perWeek: 5, groups: [], text: '' }]);
    setTab(draft.length);
  };
  const removeTrack = () => {
    if (!window.confirm(`Remove the ${t.title} track from your topics? Weeks you already made keep it.`)) return;
    setDraft(draft.filter((_, i) => i !== tab));
    setTab(Math.max(0, tab - 1));
  };
  const save = () => {
    const tracks = draft.map(({ text, ...rest }) => ({ ...rest, title: rest.title.trim() || rest.id, groups: parseTopics(text, rest.id, rest.groups) }));
    onSave({ tracks });
  };
  const exportAll = () => {
    const progress = Object.fromEntries(weeks.map((w) => [w.id, readProgress(w.id)]));
    const blob = new Blob([JSON.stringify({ syllabus, weeks, progress }, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `week-prep-backup-${isoDay()}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importAll = async (file) => {
    try {
      const data = JSON.parse(await file.text());
      if (!data?.syllabus?.tracks && !Array.isArray(data?.weeks)) throw new Error('This file has no topics or weeks in it.');
      if (window.confirm('Replace your topics, weeks and ticks with the ones in this file?')) onImport(data);
    } catch (e) { setError(`Couldn't import: ${e.message}`); }
  };
  const count = t ? t.text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length : 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" fullScreen={full}>
      <DialogTitle>Edit topics</DialogTitle>
      <DialogContent dividers sx={{ pt: 0 }}>
        <Stack direction="row" alignItems="center" sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={Math.min(tab, draft.length - 1)} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" allowScrollButtonsMobile sx={{ flex: 1, minWidth: 0 }}>
            {draft.map((x) => <Tab key={x.id} label={x.title || x.id} />)}
          </Tabs>
          <Tooltip title="Add a track"><IconButton aria-label="Add a track" onClick={addTrack}><Add /></IconButton></Tooltip>
        </Stack>
        {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}
        {t ? (
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField label="Track name" size="small" value={t.title} onChange={(e) => upd({ title: e.target.value })} fullWidth />
              <TextField label="Subtitle (course, unit…)" size="small" value={t.subtitle || ''} onChange={(e) => upd({ subtitle: e.target.value })} fullWidth />
              <TextField label="Topics per week" size="small" type="number" value={t.perWeek ?? 5} onChange={(e) => upd({ perWeek: Number(e.target.value) })} inputProps={{ min: 0 }} sx={{ minWidth: 140 }} />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <TextField label="Main source name" size="small" value={t.source?.label || ''} onChange={(e) => upd({ source: { ...t.source, label: e.target.value } })} fullWidth />
              <TextField label="Main source link" size="small" value={t.source?.url || ''} onChange={(e) => upd({ source: { ...t.source, url: e.target.value } })} fullWidth />
            </Stack>
            <TextField
              label={`Topics, in study order (${count})`} multiline minRows={12} maxRows={24} fullWidth value={t.text}
              onChange={(e) => upd({ text: e.target.value })}
              helperText="One topic per line: Title | link | problem count (link and count optional). Start a line with ## to begin a group. The engine schedules them top to bottom."
              inputProps={{ spellCheck: false, style: { fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace', fontSize: 13, lineHeight: 1.6 } }}
            />
            <Box><Button color="error" startIcon={<DeleteOutline />} onClick={removeTrack}>Remove this track</Button></Box>
          </Stack>
        ) : <Typography color="text.secondary">No tracks yet. Add one with the + button.</Typography>}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={exportAll}>Export backup</Button>
        <Button onClick={() => fileRef.current?.click()}>Import backup</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) importAll(f); }} />
        <Box sx={{ flex: 1 }} />
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save}>Save topics</Button>
      </DialogActions>
    </Dialog>
  );
}

// ---- Small pieces ------------------------------------------------------------------------

function Section({ id, title, subtitle, links = [], progress, children }) {
  return (
    <Paper variant="outlined" component="section" id={id} aria-labelledby={`${id}-h`} sx={{ scrollMarginTop: 80, overflow: 'hidden', breakInside: 'avoid' }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ px: { xs: 1.5, sm: 2 }, py: 1.5, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover' }}>
        <Box sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="h3" component="h2" id={`${id}-h`}>{title}</Typography>
            {progress && <Chip size="small" label={`${progress[0]} / ${progress[1]}`} color={progress[0] === progress[1] ? 'success' : 'default'} />}
          </Stack>
          {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
        </Box>
        {links.length > 0 && (
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {links.map((l) => (
              <Button key={l.url} size="small" variant="text" href={l.url} target={l.internal ? undefined : '_blank'} rel={l.internal ? undefined : 'noopener noreferrer'} endIcon={l.internal ? null : <OpenInNew sx={{ fontSize: 14 }} />} sx={{ textAlign: 'left' }}>{l.label || host(l.url)}</Button>
            ))}
          </Stack>
        )}
      </Stack>
      <Box>{children}</Box>
    </Paper>
  );
}

function Row({ children, highlight }) {
  return (
    <Stack direction="row" alignItems="center" sx={{ flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, px: { xs: 1.5, sm: 2 }, py: 1.25, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 }, ...(highlight && { bgcolor: 'action.selected' }) }}>
      {children}
    </Stack>
  );
}

function TopicRow({ it, n, s, set }) {
  const checked = !!s.done[it.id];
  const titleSx = { textDecoration: checked ? 'line-through' : 'none', color: checked ? 'text.secondary' : 'text.primary' };
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'auto 28px 1fr', md: 'auto 28px minmax(0, 1fr) 260px' }, alignItems: 'center', columnGap: 1, px: { xs: 0.5, sm: 1 }, py: 0.25, borderBottom: 1, borderColor: 'divider' }}>
      <Checkbox checked={checked} onChange={(e) => set('done', it.id, e.target.checked)} inputProps={{ 'aria-label': `Done: ${it.title}` }} />
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right' }}>{n}</Typography>
      <Box sx={{ minWidth: 0, py: 0.75 }}>
        {it.url ? <ExtLink url={it.url} sx={titleSx}>{it.title}</ExtLink> : <Typography component="span" sx={{ fontWeight: 500, ...titleSx }}>{it.title}</Typography>}
        {it.carried && <Chip size="small" label="carried over" variant="outlined" color="warning" sx={{ ml: 1, height: 20, fontSize: 11 }} />}
        {it.total != null && (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.75 }}>
            <TextField size="small" type="number" label="Solved" value={s.counts[it.id] ?? ''} onChange={(e) => set('counts', it.id, e.target.value)} sx={{ width: 96 }} inputProps={{ min: 0, max: it.total }} />
            <Typography variant="body2" color="text.secondary">/ {it.total}</Typography>
          </Stack>
        )}
      </Box>
      <TextField
        size="small" placeholder="Notes" value={s.notes[it.id] || ''} onChange={(e) => set('notes', it.id, e.target.value)}
        inputProps={{ 'aria-label': `Notes: ${it.title}` }}
        sx={{ gridColumn: { xs: '3 / 4', md: 'auto' }, mb: { xs: 1, md: 0 } }}
      />
    </Box>
  );
}

function PotdCell({ site, url, day, k, s, set }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: '1 1 260px', minWidth: 0 }}>
      <Checkbox checked={!!s.potd[k]} onChange={(e) => set('potd', k, e.target.checked)} inputProps={{ 'aria-label': `${site} POTD solved, ${day.label}` }} sx={{ p: 0.5 }} />
      <ExtLink url={url} sx={{ fontWeight: 600, width: 72, flexShrink: 0 }}>{site}</ExtLink>
      <TextField size="small" fullWidth placeholder="Problem / pattern" value={s.potd[`${k}:name`] || ''} onChange={(e) => set('potd', `${k}:name`, e.target.value)} inputProps={{ 'aria-label': `${site} problem / pattern, ${day.label}` }} />
    </Stack>
  );
}

function Tick({ label, checked, onChange }) {
  return (
    <Stack direction="row" alignItems="center" component="label" sx={{ cursor: 'pointer' }}>
      <Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} sx={{ p: 0.5 }} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}

function ExtLink({ url, children, sx }) {
  return (
    <Tooltip title={host(url)} placement="top-start" enterDelay={600}>
      <Link href={url} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ fontWeight: 500, overflowWrap: 'anywhere', ...sx }}>
        {children}<OpenInNew sx={{ fontSize: 13, opacity: 0.55, ml: 0.5, verticalAlign: '-1px' }} />
      </Link>
    </Tooltip>
  );
}

// The app uses hash routing, so in-page #anchors would change the route; scroll instead.
function jump(id) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function host(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } }
function fmt(iso) { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }

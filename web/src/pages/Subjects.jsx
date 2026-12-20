import { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Card, CardActionArea, CardContent, Checkbox, Chip,
  Collapse, FormControlLabel, IconButton, InputAdornment, LinearProgress, Link, Paper, Stack, Switch, Tab, Tabs, TextField,
  Tooltip, Typography,
} from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import SearchIcon from '@mui/icons-material/Search';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import CodeOutlined from '@mui/icons-material/CodeOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import HelpOutline from '@mui/icons-material/HelpOutline';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined';
import OpenInNew from '@mui/icons-material/OpenInNew';
import { EmptyState, ErrorState, Loading, PageHeader } from '../components/common.jsx';
import { useLocalStorage } from '../lib/hooks.js';
import { safeUrl } from '../lib/roadmaps.js';
import { SUBJECTS, findSubject, storageKey } from '../subjects/registry.js';
import {
  EMPTY, KIND_LABEL, exportProgress, firstOpenModuleId, grouped, mergeProgress, moduleStats, nextUp, parseExport, setNote,
  siteOf, subjectStats, toggleDone, visibleItems,
} from '../subjects/progress.js';

const KIND_ICON = { video: PlayCircleOutline, lesson: ArticleOutlined, read: MenuBookOutlined, practice: CodeOutlined, project: BuildOutlined, question: HelpOutline };

// Loads a subject's data file once its page opens.
function useSubject(id) {
  const meta = findSubject(id);
  const [state, setState] = useState({ subject: null, error: null });
  useEffect(() => {
    if (!meta) return undefined;
    let live = true;
    meta.load().then((subject) => live && setState({ subject, error: null })).catch((error) => live && setState({ subject: null, error }));
    return () => { live = false; };
  }, [meta]);
  return { meta, ...state };
}

const readSaved = (id) => { try { return { ...EMPTY, ...(JSON.parse(localStorage.getItem(storageKey(id)) || 'null') || {}) }; } catch { return EMPTY; } };

// ---- /subjects --------------------------------------------------------------------------------

export default function Subjects() {
  return (
    <>
      <PageHeader
        title="Subjects"
        icon={SchoolOutlined}
        subtitle="One complete, ordered path per subject. Follow the core topics top to bottom; everything else is folded under 'More depth'. Your ticks and notes are saved in this browser."
      />
      <Stack spacing={2}>
        {SUBJECTS.map((s) => <SubjectCard key={s.id} id={s.id} />)}
      </Stack>
    </>
  );
}

function SubjectCard({ id }) {
  const { meta, subject, error } = useSubject(id);
  const saved = useMemo(() => readSaved(id), [id]);
  if (error) return <ErrorState error={error} />;
  const stats = subject ? subjectStats(subject, saved) : null;
  const next = subject ? nextUp(subject, saved, 1)[0] : null;
  return (
    <Card variant="outlined">
      <CardActionArea component={RouterLink} to={`/subjects/${id}`} aria-label={`Open ${meta.title}`}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="h3" component="h2">{meta.title}</Typography>
            {stats && <Typography sx={{ fontWeight: 600 }}>{stats.core.done} / {stats.core.total} core topics · {stats.percent}%</Typography>}
          </Stack>
          {subject && <Typography color="text.secondary" sx={{ mt: 0.75 }}>{subject.summary}</Typography>}
          <LinearProgress variant="determinate" value={stats?.percent || 0} sx={{ height: 8, borderRadius: 4, mt: 2 }} aria-label={`${meta.title} progress`} />
          {next && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>Next up: <strong>{next.title}</strong> ({next.moduleTitle})</Typography>}
          {stats && !next && <Typography variant="body2" color="success.main" sx={{ mt: 1.5, fontWeight: 600 }}>Every core topic is done.</Typography>}
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

// ---- /subjects/:id ----------------------------------------------------------------------------

export function Subject() {
  const { id } = useParams();
  const { meta, subject, error } = useSubject(id);
  if (!meta) return <EmptyState icon={SchoolOutlined} title="No such subject" text="That subject is not in the tracker." action={<Button component={RouterLink} to="/subjects" variant="contained">All subjects</Button>} />;
  if (error) return <ErrorState error={error} />;
  if (!subject) return <Loading label={`Loading ${meta.title}`} />;
  return <SubjectView subject={subject} />;
}

function SubjectView({ subject }) {
  const [saved, setSaved] = useLocalStorage(storageKey(subject.id), EMPTY);
  const state = useMemo(() => ({ ...EMPTY, ...saved }), [saved]);
  const [partId, setPartId] = useState(subject.parts[0].id);
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [open, setOpen] = useState(() => new Set([firstOpenModuleId(subject, state)].filter(Boolean)));
  const [message, setMessage] = useState(null);
  const fileRef = useRef(null);

  const stats = useMemo(() => subjectStats(subject, state), [subject, state]);
  const upNext = useMemo(() => nextUp(subject, state, 3), [subject, state]);
  const part = subject.parts.find((p) => p.id === partId) || subject.parts[0];
  const searching = query.trim().length > 0;

  const toggle = (itemId) => setSaved((prev) => toggleDone({ ...EMPTY, ...prev }, itemId));
  const note = (itemId, text) => setSaved((prev) => setNote({ ...EMPTY, ...prev }, itemId, text));
  const toggleOpen = (moduleId) => setOpen((prev) => { const next = new Set(prev); if (next.has(moduleId)) next.delete(moduleId); else next.add(moduleId); return next; });

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportProgress(subject.id, state)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${subject.id}-progress.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const incoming = parseExport(await file.text(), subject.id);
      const n = Object.keys(incoming.done).length;
      if (!window.confirm(`Add ${n} finished topic${n === 1 ? '' : 's'} and ${Object.keys(incoming.notes).length} note(s) from this file to your progress? Nothing you have already ticked is removed.`)) return;
      setSaved((prev) => mergeProgress({ ...EMPTY, ...prev }, incoming));
      setMessage({ severity: 'success', text: 'Progress imported.' });
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    }
  };
  const reset = () => {
    if (!window.confirm(`Clear every tick and note for ${subject.title}? This cannot be undone. Export first if you want a backup.`)) return;
    setSaved(EMPTY);
    setMessage({ severity: 'info', text: 'Progress cleared.' });
  };

  return (
    <>
      <PageHeader
        title={subject.title}
        icon={SchoolOutlined}
        subtitle={subject.summary}
        actions={(
          <>
            <Tooltip title="Save your ticks and notes to a file"><Button variant="outlined" startIcon={<DownloadOutlined />} onClick={download}>Export</Button></Tooltip>
            <Tooltip title="Add ticks and notes from an exported file"><Button variant="outlined" startIcon={<UploadFileOutlined />} onClick={() => fileRef.current?.click()}>Import</Button></Tooltip>
            <Tooltip title="Clear all ticks and notes"><IconButton aria-label="Reset progress" onClick={reset}><RestartAltOutlined /></IconButton></Tooltip>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} aria-label="Import progress file" />
          </>
        )}
      />
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)} sx={{ mb: 2 }}>{message.text}</Alert>}

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ gap: 2, flexWrap: 'wrap', mb: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{stats.core.done} / {stats.core.total} core topics · {stats.percent}%</Typography>
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
            <Chip size="small" variant="outlined" label={`Questions ${stats.questions.done} / ${stats.questions.total}`} />
            <Chip size="small" variant="outlined" label={`More depth ${stats.deep.done} / ${stats.deep.total}`} />
            {stats.optional.total > 0 && <Chip size="small" variant="outlined" label={`Optional builds ${stats.optional.done} / ${stats.optional.total}`} />}
          </Stack>
        </Stack>
        <LinearProgress variant="determinate" value={stats.percent} sx={{ height: 10, borderRadius: 5 }} aria-label="Core progress" />
        {upNext.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="overline" color="text.secondary">Next up</Typography>
            <Stack spacing={0.25}>
              {upNext.map((it) => (
                <Stack key={it.id} direction="row" alignItems="center" spacing={0.5}>
                  <Checkbox size="small" checked={false} onChange={() => toggle(it.id)} inputProps={{ 'aria-label': `Mark done: ${it.title}` }} />
                  <Box sx={{ minWidth: 0 }}>
                    {safeUrl(it.url)
                      ? <Link href={it.url} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{it.title}</Link>
                      : <Typography component="span" sx={{ fontWeight: 600 }}>{it.title}</Typography>}
                    <Typography component="span" variant="body2" color="text.secondary"> · {it.moduleTitle}</Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}
      </Paper>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} sx={{ mb: 1.5 }}>
        <TextField
          size="small" placeholder="Search topics" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ minWidth: { sm: 280 } }}
          inputProps={{ 'aria-label': 'Search topics' }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        />
        <FormControlLabel control={<Switch checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />} label="Hide finished" />
      </Stack>

      <Tabs value={part.id} onChange={(_, v) => setPartId(v)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }} aria-label="Parts">
        {subject.parts.map((p) => <Tab key={p.id} value={p.id} label={p.optional ? `${p.title} (optional)` : p.title} />)}
      </Tabs>

      <Typography color="text.secondary" sx={{ mb: 1.5, maxWidth: 760 }}>{part.blurb}</Typography>
      {part.resources?.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', rowGap: 1 }}>
          {part.resources.filter((r) => safeUrl(r.url)).map((r) => <Chip key={r.url} size="small" component="a" clickable href={r.url} target="_blank" rel="noopener noreferrer" icon={<OpenInNew />} label={r.label} />)}
        </Stack>
      )}

      {part.modules.map((m, index) => (
        <ModuleCard
          key={m.id} module={m} number={index + 1} optional={Boolean(part.optional)} state={state}
          expanded={searching || open.has(m.id)} onToggleOpen={() => toggleOpen(m.id)}
          query={query} hideDone={hideDone} onToggle={toggle} onNote={note}
        />
      ))}
    </>
  );
}

function ModuleCard({ module, number, optional, state, expanded, onToggleOpen, query, hideDone, onToggle, onNote }) {
  const stats = moduleStats(module, state);
  const core = optional ? [] : module.items.filter((i) => i.tier === 'core');
  const extra = optional ? module.items : module.items.filter((i) => i.tier === 'deep');
  const shownCore = visibleItems(core, state, { query, hideDone });
  const shownExtra = visibleItems(extra, state, { query, hideDone });
  const [more, setMore] = useState(false);
  const searching = query.trim().length > 0;
  if (searching && !shownCore.length && !shownExtra.length) return null;

  const main = optional ? { done: stats.deep.done, total: stats.deep.total } : stats.core;
  const pct = main.total ? (main.done / main.total) * 100 : 0;
  const complete = main.total > 0 && main.done === main.total;

  return (
    <Accordion expanded={expanded} onChange={onToggleOpen} disableGutters variant="outlined" slotProps={{ transition: { unmountOnExit: true } }} sx={{ mb: 1, '&:before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMore />} aria-controls={`${module.id}-body`} id={`${module.id}-head`}>
        <Box sx={{ width: '100%', pr: 1, minWidth: 0 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ gap: 1 }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{number}. {module.title}</Typography>
            <Chip size="small" color={complete ? 'success' : 'default'} variant={complete ? 'filled' : 'outlined'} label={`${main.done} / ${main.total}`} sx={{ flexShrink: 0 }} />
          </Stack>
          <LinearProgress variant="determinate" value={pct} color={complete ? 'success' : 'primary'} sx={{ height: 5, borderRadius: 3, mt: 1 }} aria-hidden="true" />
        </Box>
      </AccordionSummary>
      <AccordionDetails id={`${module.id}-body`} sx={{ pt: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{module.blurb}</Typography>
        <ItemGroups items={optional ? shownExtra : shownCore} state={state} onToggle={onToggle} onNote={onNote} />
        {!optional && extra.length > 0 && (
          <Box sx={{ mt: 1.5 }}>
            <Button size="small" onClick={() => setMore((v) => !v)} aria-expanded={more || searching}>
              {more || searching ? 'Hide' : 'Show'} more depth ({stats.deep.done} / {stats.deep.total} done)
            </Button>
            <Collapse in={more || searching} unmountOnExit>
              <Box sx={{ mt: 0.5, pl: { sm: 1 }, borderLeft: 2, borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', ml: 1 }}>Alternate videos, extra practice and deeper reading. Not counted in the core number.</Typography>
                <ItemGroups items={shownExtra} state={state} onToggle={onToggle} onNote={onNote} />
              </Box>
            </Collapse>
          </Box>
        )}
        {!shownCore.length && !shownExtra.length && <Typography color="text.secondary">Nothing to show with these filters.</Typography>}
      </AccordionDetails>
    </Accordion>
  );
}

function ItemGroups({ items, state, onToggle, onNote }) {
  return grouped(items).map((g) => (
    <Box key={g.id} sx={{ mt: 1 }}>
      <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 2 }}>{g.title}</Typography>
      {g.items.map((it) => <ItemRow key={it.id} item={it} done={Boolean(state.done[it.id])} note={state.notes[it.id] || ''} onToggle={() => onToggle(it.id)} onNote={(t) => onNote(it.id, t)} />)}
    </Box>
  ));
}

function ItemRow({ item, done, note, onToggle, onNote }) {
  const [noteOpen, setNoteOpen] = useState(Boolean(note));
  const Icon = KIND_ICON[item.kind] || ArticleOutlined;
  const url = safeUrl(item.url);
  const verb = item.kind === 'question' ? 'I can answer' : 'Done';
  return (
    <Box sx={{ py: 0.5, borderBottom: 1, borderColor: 'divider', '&:last-of-type': { borderBottom: 0 } }}>
      <Stack direction="row" alignItems="flex-start" spacing={0.5}>
        <Checkbox size="small" checked={done} onChange={onToggle} inputProps={{ 'aria-label': `${verb}: ${item.title}` }} sx={{ mt: -0.25 }} />
        <Tooltip title={KIND_LABEL[item.kind]}><Icon fontSize="small" sx={{ color: 'text.secondary', mt: 0.5, flexShrink: 0 }} aria-label={KIND_LABEL[item.kind]} /></Tooltip>
        <Box sx={{ minWidth: 0, flex: 1, pt: 0.25 }}>
          <Typography component="div" sx={{ fontSize: 14.5, overflowWrap: 'anywhere', color: done ? 'text.secondary' : 'text.primary', textDecoration: done ? 'line-through' : 'none' }}>
            {url ? <Link href={url} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{item.title}</Link> : item.title}
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ mt: 0.25, flexWrap: 'wrap', rowGap: 0.5 }}>
            {url && <Chip size="small" variant="outlined" label={siteOf(url)} sx={{ height: 20, fontSize: 11 }} />}
            {item.level && <Chip size="small" variant="outlined" label={item.level} sx={{ height: 20, fontSize: 11 }} />}
            {item.members && <Chip size="small" variant="outlined" color="warning" label="Members only" sx={{ height: 20, fontSize: 11 }} />}
            {(item.links || []).filter((l) => safeUrl(l.url)).map((l) => (
              <Chip key={l.url} size="small" component="a" clickable href={l.url} target="_blank" rel="noopener noreferrer" label={l.label} sx={{ height: 20, fontSize: 11 }} />
            ))}
          </Stack>
          <Collapse in={noteOpen} unmountOnExit>
            <TextField
              size="small" fullWidth multiline minRows={2} value={note} onChange={(e) => onNote(e.target.value)} placeholder="Your notes"
              inputProps={{ 'aria-label': `Notes: ${item.title}`, maxLength: 2000 }} sx={{ mt: 0.75 }}
            />
          </Collapse>
        </Box>
        <Tooltip title={note ? 'Edit note' : 'Add a note'}>
          <IconButton size="small" aria-label={`${note ? 'Edit' : 'Add'} note: ${item.title}`} aria-expanded={noteOpen} onClick={() => setNoteOpen((v) => !v)} color={note ? 'primary' : 'default'}>
            <EditNoteOutlined fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
}

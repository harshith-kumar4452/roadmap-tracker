import { useMemo, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Card, CardActionArea, CardContent, Checkbox, Chip, IconButton, InputAdornment, Link, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import SearchIcon from '@mui/icons-material/Search';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import ChecklistOutlined from '@mui/icons-material/ChecklistOutlined';
import QuizOutlined from '@mui/icons-material/QuizOutlined';
import ArchitectureOutlined from '@mui/icons-material/ArchitectureOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import DownloadOutlined from '@mui/icons-material/DownloadOutlined';
import UploadFileOutlined from '@mui/icons-material/UploadFileOutlined';
import RestartAltOutlined from '@mui/icons-material/RestartAltOutlined';
import { PageHeader } from '../../components/common.jsx';
import { safeUrl } from '../../lib/roadmaps.js';
import {
  EMPTY, exportProgress, mergeProgress, nextUp, parseExport, siteOf, subjectStats,
} from '../../subjects/progress.js';
import {
  SECTIONS, buildMindMap, checklistStats, findPart, partCore, planTotals, problemStats, questionStats, searchItems, topicInfo,
  trackParts,
} from '../../subjects/guide.js';
import MindMap from './MindMap.jsx';
import { Crumbs, ProgressLine, useSubjectCtx } from './shared.jsx';

const SECTION_ICON = { prepare: FlagOutlined, checklist: ChecklistOutlined, questions: QuizOutlined, problems: ArchitectureOutlined };

export default function Hub() {
  const { subject, guide, state, toggle, base, setSaved } = useSubjectCtx();
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState(null);
  const fileRef = useRef(null);

  const stats = useMemo(() => subjectStats(subject, state), [subject, state]);
  const upNext = useMemo(() => nextUp(subject, state, 3), [subject, state]);
  const model = useMemo(() => buildMindMap(subject, guide, state, base), [subject, guide, state, base]);
  const results = useMemo(() => searchItems(subject, query), [subject, query]);
  const tracks = trackParts(subject);
  const build = subject.parts.find((p) => p.optional);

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
      if (!window.confirm(`Add ${n} finished item${n === 1 ? '' : 's'} and ${Object.keys(incoming.notes).length} note(s) from this file to your progress? Nothing you have already ticked is removed.`)) return;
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
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title }]} />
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

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ gap: 2, flexWrap: 'wrap', mb: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: 18 }}>{stats.core.done} / {stats.core.total} core topics · {stats.percent}%</Typography>
          <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
            <Chip size="small" variant="outlined" label={`Questions ${stats.questions.done} / ${stats.questions.total}`} />
            <Chip size="small" variant="outlined" label={`More depth ${stats.deep.done} / ${stats.deep.total}`} />
          </Stack>
        </Stack>
        <ProgressLine done={stats.core.done} total={stats.core.total} height={10} />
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
                    <Typography component="span" variant="body2" color="text.secondary"> · <Link component={RouterLink} to={`${base}/${it.partId}/${it.moduleId}`} underline="hover" color="inherit">{it.moduleTitle}</Link></Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}
        <TextField
          size="small" fullWidth placeholder="Search every topic, video and question" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ mt: 2.5 }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search every topic, video and question' } }}
        />
        {query.trim().length > 0 && <SearchResults query={query} results={results} />}
      </Paper>

      <Typography variant="h2" sx={{ fontSize: 22, mb: 1.5 }}>Choose your track</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, mb: 4 }}>
        {tracks.map((part) => <TrackCard key={part.id} partId={part.id} />)}
      </Box>

      {guide && (
        <>
          <Typography variant="h2" sx={{ fontSize: 22, mb: 0.5 }}>Get ready for the interview</Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>What to prepare, what to tick off, and what to practise.</Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 4 }}>
            {SECTIONS.map((s) => <SectionCard key={s.id} section={s} />)}
          </Box>
        </>
      )}

      <Typography variant="h2" sx={{ fontSize: 22, mb: 0.5 }}>
        <AccountTreeOutlined sx={{ verticalAlign: 'text-bottom', mr: 1 }} fontSize="inherit" />
        Mind map: what to cover, in what order
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 1.5 }}>Read it from left to right. Click any box to open it. On a phone, slide the map sideways.</Typography>
      <Box sx={{ mb: 4 }}><MindMap model={model} /></Box>

      {build && (
        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardActionArea component={RouterLink} to={`${base}/${build.id}`}>
            <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <BuildOutlined color="action" />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>Build projects (optional)</Typography>
                <Typography variant="body2" color="text.secondary">{build.blurb}</Typography>
              </Box>
              <ArrowForward color="action" />
            </CardContent>
          </CardActionArea>
        </Card>
      )}
    </>
  );
}

function SearchResults({ query, results }) {
  const { state, toggle, base, subject, guide } = useSubjectCtx();
  if (!results.length) return <Typography color="text.secondary" sx={{ mt: 1.5 }}>{query.trim().length < 2 ? 'Type at least two letters.' : 'Nothing matches that.'}</Typography>;
  return (
    <Box sx={{ mt: 1.5 }} role="region" aria-label="Search results">
      <Typography variant="caption" color="text.secondary">{results.length >= 40 ? 'Showing the first 40 matches.' : `${results.length} match${results.length === 1 ? '' : 'es'}.`}</Typography>
      {results.map((it) => {
        const url = safeUrl(it.url);
        const part = findPart(subject, it.partId);
        return (
          <Stack key={it.id} direction="row" alignItems="flex-start" spacing={0.5} sx={{ py: 0.25 }}>
            <Checkbox size="small" checked={Boolean(state.done[it.id])} onChange={() => toggle(it.id)} inputProps={{ 'aria-label': `Done: ${it.title}` }} sx={{ mt: -0.25 }} />
            <Box sx={{ minWidth: 0 }}>
              {url ? <Link href={url} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ overflowWrap: 'anywhere' }}>{it.title}</Link> : <Typography component="span" sx={{ overflowWrap: 'anywhere' }}>{it.title}</Typography>}
              <Typography component="span" variant="body2" color="text.secondary"> · <Link component={RouterLink} to={`${base}/${it.partId}/${it.moduleId}`} underline="hover" color="inherit">{part ? `${guide?.tracks?.[part.id]?.title || part.title}: ` : ''}{it.moduleTitle}</Link>{url ? ` · ${siteOf(url)}` : ''}</Typography>
            </Box>
          </Stack>
        );
      })}
    </Box>
  );
}

function TrackCard({ partId }) {
  const { subject, guide, state, base } = useSubjectCtx();
  const meta = guide?.tracks?.[partId];
  const part = findPart(subject, partId);
  const core = partCore(subject, guide, partId, state);
  const must = part.modules.filter((m) => topicInfo(guide, m.id)?.priority === 'must').length;
  const next = nextUp(subject, state, 400).find((i) => i.partId === partId);
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardActionArea component={RouterLink} to={`${base}/${partId}`} aria-label={`Open ${meta?.full || part.title}`} sx={{ height: '100%', alignItems: 'stretch' }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Stack direction="row" alignItems="baseline" spacing={1.5} sx={{ flexWrap: 'wrap' }}>
            <Typography variant="h2" component="h3" sx={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1 }}>{meta?.title || part.title}</Typography>
            <Typography color="text.secondary" sx={{ fontWeight: 600 }}>{meta?.full || ''}</Typography>
          </Stack>
          <Typography sx={{ mt: 1 }}>{meta?.tagline || part.blurb}</Typography>
          {meta?.format && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{meta.format}</Typography>}
          <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 0.75 }}>
            <Chip size="small" variant="outlined" label={`${part.modules.length} topics`} />
            {must > 0 && <Chip size="small" color="primary" label={`${must} must-prepare`} />}
          </Stack>
          <Box sx={{ mt: 'auto', pt: 2 }}>
            <ProgressLine done={core.done} total={core.total} label="Core topics" />
            {next && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>Next up: <strong>{next.title}</strong></Typography>}
            <Typography sx={{ mt: 1.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 0.5 }} color="primary">Open {meta?.title || part.title} <ArrowForward fontSize="small" /></Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function SectionCard({ section }) {
  const { subject, guide, state, base } = useSubjectCtx();
  const Icon = SECTION_ICON[section.id] || FlagOutlined;
  let stat = '';
  if (section.id === 'prepare') {
    const hours = tracksHours(subject, guide, 'must');
    const must = trackParts(subject).reduce((n, p) => n + p.modules.filter((m) => topicInfo(guide, m.id)?.priority === 'must').length, 0);
    stat = `${must} must-prepare topics · about ${hours} hours`;
  } else if (section.id === 'checklist') {
    const c = checklistStats(guide, state);
    stat = `${c.done} / ${c.total} ticked`;
  } else if (section.id === 'questions') {
    const q = questionStats(subject, state);
    stat = `${q.done} / ${q.total} answered`;
  } else if (section.id === 'problems') {
    const p = problemStats(guide, state);
    stat = `${p.done} / ${p.total} solved`;
  }
  return (
    <Card variant="outlined">
      <CardActionArea component={RouterLink} to={`${base}/${section.id}`} aria-label={section.title} sx={{ height: '100%' }}>
        <CardContent sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
          <Icon color="primary" sx={{ mt: 0.25 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700 }}>{section.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{section.blurb}</Typography>
            <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>{stat}</Typography>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function tracksHours(subject, guide, mode) {
  return trackParts(subject).reduce((n, p) => n + (planTotals(subject, guide, p.id)[mode] || 0), 0);
}


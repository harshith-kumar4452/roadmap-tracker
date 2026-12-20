import { useMemo, useState } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Box, Button, Collapse, FormControlLabel, InputAdornment, Paper, Stack, Switch, TextField, Typography,
} from '@mui/material';
import QuizOutlined from '@mui/icons-material/QuizOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { PageHeader } from '../../components/common.jsx';
import {
  SECTIONS, findPart, questionStats, questionsOf, topicInfo, trackParts,
} from '../../subjects/guide.js';
import { matches } from '../../subjects/progress.js';
import {
  Crumbs, ItemRow, ProgressLine, TrackTabs, useSubjectCtx,
} from './shared.jsx';

const section = SECTIONS.find((s) => s.id === 'questions');

// The interview questions from the data file, per track and topic. Tick "I can answer" when you can explain
// the answer out loud without notes. Each topic links to its "you should be able to explain" list.
export default function Questions() {
  const {
    subject, guide, state, base, toggle, note,
  } = useSubjectCtx();
  const [params, setParams] = useSearchParams();
  const tracks = trackParts(subject);
  const partId = tracks.some((p) => p.id === params.get('track')) ? params.get('track') : tracks[0].id;
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [extra, setExtra] = useState(false);
  const searching = query.trim().length > 0;

  const part = findPart(subject, partId);
  const all = useMemo(() => questionsOf(subject, partId), [subject, partId]);
  const core = questionStats(subject, state, partId);
  const withExtra = questionStats(subject, state, partId, { extra: true });
  const show = (q) => matches(q, query) && !(hideDone && state.done[q.id]);

  const groups = part.modules.map((m) => ({
    module: m,
    main: all.filter((q) => q.moduleId === m.id && q.tier === 'core' && show(q)),
    more: all.filter((q) => q.moduleId === m.id && q.tier !== 'core' && show(q)),
    totalMain: all.filter((q) => q.moduleId === m.id && q.tier === 'core').length,
    totalMore: all.filter((q) => q.moduleId === m.id && q.tier !== 'core').length,
  })).filter((g) => g.totalMain + g.totalMore > 0);

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: section.short }]} />
      <PageHeader title={section.title} icon={QuizOutlined} subtitle="Answer each one out loud, as if the interviewer asked it. If you cannot, open the topic and learn it, then try again." />
      <TrackTabs value={partId} onChange={(id) => setParams({ track: id }, { replace: true })} tracks={tracks} guide={guide} />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2.5 }}>
        <ProgressLine done={core.done} total={core.total} label="Most asked questions you can answer" height={10} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Plus {withExtra.total - core.total} extra questions from the deeper reading ({withExtra.done - core.done} answered). They are folded under each topic.
        </Typography>
      </Paper>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} sx={{ mb: 2 }}>
        <TextField
          size="small" placeholder="Search questions" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ minWidth: { sm: 280 } }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search questions' } }}
        />
        <FormControlLabel control={<Switch checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />} label="Hide answered" />
        <FormControlLabel control={<Switch checked={extra} onChange={(e) => setExtra(e.target.checked)} />} label="Show the extra questions" />
      </Stack>

      {groups.map((g) => {
        const open = extra || searching;
        if (!g.main.length && !(open && g.more.length)) return null;
        const info = topicInfo(guide, g.module.id);
        return (
          <Paper key={g.module.id} variant="outlined" component="section" aria-labelledby={`q-${g.module.id}`} sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ gap: 1, flexWrap: 'wrap' }}>
              <Typography id={`q-${g.module.id}`} variant="h2" sx={{ fontSize: 18 }}>{g.module.title}</Typography>
              <Button size="small" component={RouterLink} to={`${base}/${partId}/${g.module.id}`}>{info ? 'What to know' : 'Open topic'}</Button>
            </Stack>
            {g.main.map((q) => <ItemRow key={q.id} item={q} done={Boolean(state.done[q.id])} note={state.notes[q.id] || ''} onToggle={() => toggle(q.id)} onNote={(t) => note(q.id, t)} />)}
            {g.more.length > 0 && (
              <Collapse in={open} unmountOnExit>
                <Box sx={{ mt: 1, pl: { sm: 1 }, borderLeft: 2, borderColor: 'divider' }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', ml: 1 }}>Extra questions</Typography>
                  {g.more.map((q) => <ItemRow key={q.id} item={q} done={Boolean(state.done[q.id])} note={state.notes[q.id] || ''} onToggle={() => toggle(q.id)} onNote={(t) => note(q.id, t)} />)}
                </Box>
              </Collapse>
            )}
          </Paper>
        );
      })}
      {groups.every((g) => !g.main.length && !((extra || searching) && g.more.length)) && <Typography color="text.secondary">No questions match these filters.</Typography>}
    </>
  );
}

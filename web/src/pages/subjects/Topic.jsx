import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Chip, Collapse, FormControlLabel, Paper, Stack, Switch, TextField, Typography, InputAdornment } from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ArrowForward from '@mui/icons-material/ArrowForward';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import { PageHeader } from '../../components/common.jsx';
import { moduleStats, visibleItems } from '../../subjects/progress.js';
import { findPart, neighbours, problemsForTopic, topicInfo } from '../../subjects/guide.js';
import {
  Crumbs, ItemGroups, PriorityChip, ProgressLine, useSubjectCtx,
} from './shared.jsx';

// One topic: why it matters, what you must be able to explain, then the videos, reading, practice and
// questions for it, and the design problems that use it.
export default function Topic({ partId, module }) {
  const { subject, guide, state, base, toggle, note } = useSubjectCtx();
  const part = findPart(subject, partId);
  const optional = Boolean(part.optional);
  const info = topicInfo(guide, module.id);
  const nb = neighbours(subject, guide, partId, module.id);
  const stats = moduleStats(module, state);
  const main = optional ? stats.deep : stats.core;
  const [query, setQuery] = useState('');
  const [hideDone, setHideDone] = useState(false);
  const [more, setMore] = useState(false);
  const searching = query.trim().length > 0;

  const core = optional ? [] : module.items.filter((i) => i.tier === 'core');
  const extra = optional ? module.items : module.items.filter((i) => i.tier === 'deep');
  const shownCore = visibleItems(core, state, { query, hideDone });
  const shownExtra = visibleItems(extra, state, { query, hideDone });
  const problems = guide ? problemsForTopic(guide, module.id) : [];
  const trackTitle = guide?.tracks?.[partId]?.title || part.title;
  const complete = main.total > 0 && main.done === main.total;

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: trackTitle, to: `${base}/${partId}` }, { label: info?.short || module.title }]} />
      <PageHeader title={module.title} icon={SchoolOutlined} subtitle={module.blurb} />

      <Stack direction="row" spacing={1} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1, alignItems: 'center' }}>
        {nb.index >= 0 && <Chip size="small" variant="outlined" label={`${trackTitle} topic ${nb.index + 1} of ${nb.total}`} />}
        {info && <PriorityChip priority={info.priority} />}
        {info?.hours ? <Chip size="small" variant="outlined" label={`about ${info.hours} hours`} /> : null}
        {complete && <Chip size="small" color="success" icon={<CheckCircleOutline />} label="Finished" />}
      </Stack>

      {info && (
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}>
          <Typography variant="overline" color="text.secondary">Why it matters</Typography>
          <Typography sx={{ mb: 2 }}>{info.why}</Typography>
          <Typography variant="overline" color="text.secondary">You should be able to explain</Typography>
          <Box component="ul" sx={{ m: 0, pl: 3 }}>
            {info.know.map((k) => <Typography key={k} component="li" sx={{ py: 0.25 }}>{k}</Typography>)}
          </Box>
        </Paper>
      )}

      <Box sx={{ mb: 2, maxWidth: 560 }}>
        <ProgressLine done={main.done} total={main.total} label={optional ? 'Projects and videos done' : 'Core topics done'} height={8} />
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} sx={{ mb: 1 }}>
        <TextField
          size="small" placeholder="Search this topic" value={query} onChange={(e) => setQuery(e.target.value)} sx={{ minWidth: { sm: 280 } }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search this topic' } }}
        />
        <FormControlLabel control={<Switch checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} />} label="Hide finished" />
      </Stack>

      <Paper variant="outlined" sx={{ p: { xs: 1.5, sm: 2 }, mb: 3 }}>
        <ItemGroups items={optional ? shownExtra : shownCore} state={state} onToggle={toggle} onNote={note} />
        {!optional && extra.length > 0 && (
          <Box sx={{ mt: 1.5 }}>
            <Button size="small" onClick={() => setMore((v) => !v)} aria-expanded={more || searching}>
              {more || searching ? 'Hide' : 'Show'} more depth ({stats.deep.done} / {stats.deep.total} done)
            </Button>
            <Collapse in={more || searching} unmountOnExit>
              <Box sx={{ mt: 0.5, pl: { sm: 1 }, borderLeft: 2, borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', ml: 1 }}>Alternate videos, extra practice and deeper reading. Not counted in the core number.</Typography>
                <ItemGroups items={shownExtra} state={state} onToggle={toggle} onNote={note} />
              </Box>
            </Collapse>
          </Box>
        )}
        {!shownCore.length && !shownExtra.length && <Typography color="text.secondary">Nothing to show with these filters.</Typography>}
      </Paper>

      {problems.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h2" sx={{ fontSize: 20, mb: 1 }}>Design problems that use this topic</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
            {problems.map((p) => <Chip key={p.id} clickable component={RouterLink} to={`${base}/problems?track=${p.track}&open=${p.id}`} label={`${p.title} (${p.track.toUpperCase()})`} variant={state.done[p.id] ? 'filled' : 'outlined'} color={state.done[p.id] ? 'success' : 'default'} />)}
          </Stack>
        </Box>
      )}

      <Stack direction="row" justifyContent="space-between" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {nb.prev
          ? <Button component={RouterLink} to={`${base}/${partId}/${nb.prev.id}`} startIcon={<ArrowBack />}>{topicInfo(guide, nb.prev.id)?.short || nb.prev.title}</Button>
          : <Button component={RouterLink} to={`${base}/${partId}`} startIcon={<ArrowBack />}>All {trackTitle} topics</Button>}
        {nb.next
          ? <Button variant="contained" component={RouterLink} to={`${base}/${partId}/${nb.next.id}`} endIcon={<ArrowForward />}>Next: {topicInfo(guide, nb.next.id)?.short || nb.next.title}</Button>
          : <Button variant="contained" component={RouterLink} to={`${base}/${partId}`} endIcon={<ArrowForward />}>Back to {trackTitle}</Button>}
      </Stack>
    </>
  );
}

import { useMemo } from 'react';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import {
  Accordion, AccordionDetails, AccordionSummary, Box, Checkbox, Chip, Link, Stack, TextField, Typography,
} from '@mui/material';
import ArchitectureOutlined from '@mui/icons-material/ArchitectureOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import CodeOutlined from '@mui/icons-material/CodeOutlined';
import { PageHeader } from '../../components/common.jsx';
import { safeUrl } from '../../lib/roadmaps.js';
import { siteOf } from '../../subjects/progress.js';
import {
  SECTIONS, findModule, problemStats, problemsOf, solutionsFor, topicTitle, trackParts,
} from '../../subjects/guide.js';
import {
  Crumbs, ProgressLine, TrackTabs, useSubjectCtx,
} from './shared.jsx';

const section = SECTIONS.find((s) => s.id === 'problems');
const LEVEL_COLOR = { Easy: 'success', Medium: 'warning', Hard: 'error' };

// Design problems (project-style questions) to solve before an interview, with what a good answer covers.
export default function Problems() {
  const {
    subject, guide, state, base, toggle, note,
  } = useSubjectCtx();
  const [params, setParams] = useSearchParams();
  const tracks = trackParts(subject);
  const partId = tracks.some((p) => p.id === params.get('track')) ? params.get('track') : tracks[0].id;
  const open = params.get('open');
  const list = useMemo(() => problemsOf(guide, partId), [guide, partId]);
  const stats = problemStats(guide, state, partId);
  const howTo = partId === 'lld'
    ? 'Set a timer for 60 minutes. List the entities, draw the classes, then write code that runs. Add a small main() that shows it working.'
    : 'Set a timer for 40 minutes. Clarify, estimate, define the API and data, draw the design, then go deep on one part. Say the trade-offs out loud.';

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: section.short }]} />
      <PageHeader title={section.title} icon={ArchitectureOutlined} subtitle="Project-style problems. Try each one on your own first, then check what a good answer must cover. Tick a problem when you have solved it." />
      <TrackTabs value={partId} onChange={(id) => setParams({ track: id }, { replace: true })} tracks={tracks} guide={guide} />
      <Box sx={{ mb: 1.5, maxWidth: 560 }}><ProgressLine done={stats.done} total={stats.total} label="Problems solved" height={10} /></Box>
      <Typography color="text.secondary" sx={{ mb: 2.5 }}>{howTo}</Typography>

      {list.map((p) => <Problem key={p.id} problem={p} defaultOpen={open === p.id} partId={partId} subject={subject} guide={guide} state={state} base={base} toggle={toggle} note={note} />)}
    </>
  );
}

function Problem({ problem: p, defaultOpen, subject, guide, state, base, toggle, note }) {
  const done = Boolean(state.done[p.id]);
  const solutions = solutionsFor(p, subject);
  return (
    <Accordion defaultExpanded={defaultOpen} disableGutters variant="outlined" slotProps={{ transition: { unmountOnExit: true } }} sx={{ mb: 1, '&:before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMore />} id={`${p.id}-head`} aria-controls={`${p.id}-body`}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%', pr: 1, minWidth: 0 }}>
          <Checkbox
            size="small" checked={done} onChange={() => toggle(p.id)} onClick={(e) => e.stopPropagation()} onFocus={(e) => e.stopPropagation()}
            inputProps={{ 'aria-label': `Solved: ${p.title}` }}
          />
          <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 0, overflowWrap: 'anywhere', textDecoration: done ? 'line-through' : 'none', color: done ? 'text.secondary' : 'text.primary' }}>{p.title}</Typography>
          <Chip size="small" variant="outlined" color={LEVEL_COLOR[p.level] || 'default'} label={p.level} sx={{ flexShrink: 0 }} />
        </Stack>
      </AccordionSummary>
      <AccordionDetails id={`${p.id}-body`} sx={{ pt: 0 }}>
        <Typography sx={{ mb: 1 }}>{p.brief}</Typography>
        <Typography variant="body2" color="text.secondary"><strong>Assume:</strong> {p.assume}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}><strong>Where to start:</strong> {p.start}</Typography>

        <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mt: 2 }}>A good answer covers</Typography>
        <Box component="ul" sx={{ m: 0, pl: 3 }}>
          {p.cover.map((c) => <Typography key={c} component="li" sx={{ py: 0.2 }}>{c}</Typography>)}
        </Box>

        <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Topics to revise first</Typography>
        <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', rowGap: 0.75 }}>
          {p.topics.map((id) => {
            const found = findModule(subject, id);
            if (!found) return null;
            return <Chip key={id} size="small" clickable component={RouterLink} to={`${base}/${found.part.id}/${id}`} label={topicTitle(guide, found.module)} />;
          })}
        </Stack>

        {solutions.length > 0 && (
          <>
            <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mt: 2 }}>Learn from a solution (after you try)</Typography>
            {solutions.map((s) => {
              const url = safeUrl(s.url);
              if (!url) return null;
              const Icon = s.kind === 'video' ? PlayCircleOutline : CodeOutlined;
              return (
                <Stack key={s.id} direction="row" spacing={1} alignItems="center" sx={{ py: 0.25 }}>
                  <Icon fontSize="small" sx={{ color: 'text.secondary' }} />
                  <Link href={url} target="_blank" rel="noopener noreferrer" underline="hover" sx={{ overflowWrap: 'anywhere' }}>{s.title}</Link>
                  <Chip size="small" variant="outlined" label={siteOf(url)} sx={{ height: 20, fontSize: 11 }} />
                </Stack>
              );
            })}
          </>
        )}

        <TextField
          size="small" fullWidth multiline minRows={2} placeholder="Your approach and what you got wrong" value={state.notes[p.id] || ''} onChange={(e) => note(p.id, e.target.value)}
          slotProps={{ htmlInput: { 'aria-label': `Notes: ${p.title}`, maxLength: 2000 } }} sx={{ mt: 2 }}
        />
      </AccordionDetails>
    </Accordion>
  );
}

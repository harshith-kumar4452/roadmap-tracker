import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Box, Button, Card, CardContent, Chip, Paper, Stack, Typography } from '@mui/material';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import { PageHeader } from '../../components/common.jsx';
import { PLAN_MODES, PRIORITY, SECTIONS, orderedModules, planTotals, topicInfo, trackParts } from '../../subjects/guide.js';
import { moduleStats } from '../../subjects/progress.js';
import {
  Crumbs, PriorityChip, ProgressLine, TrackTabs, useSubjectCtx,
} from './shared.jsx';

const section = SECTIONS.find((s) => s.id === 'prepare');

// Which topics to prepare before an interview, ranked, with the reason and a rough time for each.
export default function Prepare() {
  const { subject, guide, state, base } = useSubjectCtx();
  const [params, setParams] = useSearchParams();
  const tracks = trackParts(subject);
  const partId = tracks.some((p) => p.id === params.get('track')) ? params.get('track') : tracks[0].id;
  const setTrack = (id) => setParams({ track: id }, { replace: true });
  const totals = planTotals(subject, guide, partId);
  const ordered = orderedModules(subject, guide, partId);
  const number = new Map(ordered.map((m, i) => [m.id, i + 1]));

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: section.short }]} />
      <PageHeader title={section.title} icon={FlagOutlined} subtitle="Not every topic is asked equally. Start with the must-prepare topics, then add the rest as time allows." />
      <TrackTabs value={partId} onChange={setTrack} tracks={tracks} guide={guide} />

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, mb: 3 }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>How much time does it take?</Typography>
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
          {PLAN_MODES.map((m) => (
            <Box key={m.id}>
              <Typography variant="h3" sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.1 }}>{totals[m.id]} h</Typography>
              <Typography variant="body2" color="text.secondary">{m.label}</Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          The hours are a rough guide for watching, reading and practising once. They are not measured. The numbers in front of each topic are the study order.
        </Typography>
      </Paper>

      {Object.keys(PRIORITY).map((priority) => {
        const rows = ordered.filter((m) => topicInfo(guide, m.id)?.priority === priority);
        if (!rows.length) return null;
        const hours = rows.reduce((n, m) => n + (topicInfo(guide, m.id).hours || 0), 0);
        const blurb = { must: 'Asked in nearly every interview. Be able to explain these without notes.', should: 'Asked often, especially for mid-level and senior roles.', nice: 'A bonus, or specific to some roles. Do these last.' }[priority];
        return (
          <Box key={priority} component="section" sx={{ mb: 4 }} aria-labelledby={`pr-${priority}`}>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
              <Typography id={`pr-${priority}`} variant="h2" sx={{ fontSize: 20 }}>{PRIORITY[priority].label}</Typography>
              <Chip size="small" variant="outlined" label={`${rows.length} topic${rows.length === 1 ? '' : 's'} · about ${hours} h`} />
            </Stack>
            <Typography color="text.secondary" sx={{ mb: 1.5, mt: 0.5 }}>{blurb}</Typography>
            <Stack spacing={1.5}>
              {rows.map((m) => {
                const info = topicInfo(guide, m.id);
                const c = moduleStats(m, state).core;
                return (
                  <Card key={m.id} variant="outlined">
                    <CardContent>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
                        <Typography sx={{ fontWeight: 700 }}>{number.get(m.id)}. {m.title}</Typography>
                        <Stack direction="row" spacing={0.75}>
                          <PriorityChip priority={priority} />
                          <Chip size="small" variant="outlined" label={`about ${info.hours} h`} />
                        </Stack>
                      </Stack>
                      <Typography sx={{ mt: 0.75 }}>{info.why}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>You should be able to:</Typography>
                      <Box component="ul" sx={{ m: 0, pl: 3 }}>
                        {info.know.slice(0, 3).map((k) => <Typography key={k} component="li" variant="body2" sx={{ py: 0.15 }}>{k}</Typography>)}
                      </Box>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mt: 1.5 }}>
                        <Box sx={{ flex: 1, maxWidth: 360 }}><ProgressLine done={c.done} total={c.total} label="Core topics" height={6} /></Box>
                        <Button size="small" component={RouterLink} to={`${base}/${partId}/${m.id}`} endIcon={<ArrowForward />}>Open topic</Button>
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          </Box>
        );
      })}
    </>
  );
}

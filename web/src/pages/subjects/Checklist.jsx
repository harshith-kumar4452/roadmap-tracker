import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import ChecklistOutlined from '@mui/icons-material/ChecklistOutlined';
import { PageHeader } from '../../components/common.jsx';
import { SECTIONS, checklistIds, checklistStats, clearIds, groupStats } from '../../subjects/guide.js';
import {
  Crumbs, ProgressLine, TickRow, useSubjectCtx,
} from './shared.jsx';

const section = SECTIONS.find((s) => s.id === 'checklist');

// The interview checklist: before, the day before, during an HLD round, during an LLD round, and after.
export default function Checklist() {
  const { subject, guide, state, toggle, base, setSaved } = useSubjectCtx();
  const total = checklistStats(guide, state);
  const clear = () => {
    if (!window.confirm('Clear every tick on this checklist? Your other progress is not touched.')) return;
    setSaved((prev) => clearIds(prev, checklistIds(guide)));
  };

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: section.short }]} />
      <PageHeader
        title={section.title}
        icon={ChecklistOutlined}
        subtitle="Tick things off as you go. It is saved in this browser. Use the same list for every interview."
        actions={total.done > 0 && <Button variant="outlined" onClick={clear}>Clear ticks</Button>}
      />
      <Box sx={{ mb: 3, maxWidth: 560 }}><ProgressLine done={total.done} total={total.total} label="Whole checklist" height={10} /></Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, alignItems: 'start' }}>
        {guide.checklist.map((group) => {
          const g = groupStats(group, state);
          return (
            <Paper key={group.id} variant="outlined" component="section" aria-labelledby={`${group.id}-h`} sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ gap: 1 }}>
                <Typography id={`${group.id}-h`} variant="h2" sx={{ fontSize: 19 }}>{group.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>{g.done} / {g.total}</Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{group.blurb}</Typography>
              <Box>
                {group.items.map((it) => <TickRow key={it.id} checked={Boolean(state.done[it.id])} onChange={() => toggle(it.id)} text={it.text} />)}
              </Box>
            </Paper>
          );
        })}
      </Box>
    </>
  );
}

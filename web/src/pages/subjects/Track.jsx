import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import ArrowForward from '@mui/icons-material/ArrowForward';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import QuizOutlined from '@mui/icons-material/QuizOutlined';
import ArchitectureOutlined from '@mui/icons-material/ArchitectureOutlined';
import { PageHeader } from '../../components/common.jsx';
import { moduleStats } from '../../subjects/progress.js';
import {
  findPart, modulesCore, orderedModules, partCore, planTotals, problemStats, questionStats, stagesOf, topicInfo,
} from '../../subjects/guide.js';
import { Crumbs, PriorityChip, ProgressLine, useSubjectCtx } from './shared.jsx';

// One track (HLD, LLD or the optional build projects): its topics in study order, in stages.
export default function Track({ partId }) {
  const { subject, guide, state, base } = useSubjectCtx();
  const part = findPart(subject, partId);
  const meta = guide?.tracks?.[partId];
  const optional = Boolean(part.optional);
  const stages = stagesOf(subject, guide, partId);
  const all = orderedModules(subject, guide, partId);
  const core = partCore(subject, guide, partId, state);
  const resume = optional ? null : all.find((m) => { const c = moduleStats(m, state).core; return c.done < c.total; });
  const title = meta?.title || part.title;
  let number = 0;

  return (
    <>
      <Crumbs items={[{ label: 'Subjects', to: '/subjects' }, { label: subject.title, to: base }, { label: title }]} />
      <PageHeader
        title={meta ? `${meta.title}: ${meta.full}` : part.title}
        icon={SchoolOutlined}
        subtitle={meta?.tagline || part.blurb}
        actions={resume && <Button variant="contained" component={RouterLink} to={`${base}/${partId}/${resume.id}`} endIcon={<ArrowForward />}>{core.done ? 'Continue' : 'Start'}: {topicInfo(guide, resume.id)?.short || resume.title}</Button>}
      />
      {meta?.format && <Typography color="text.secondary" sx={{ mb: 2, mt: -1 }}>{meta.format}</Typography>}
      {!optional && <Box sx={{ mb: 3, maxWidth: 560 }}><ProgressLine done={core.done} total={core.total} label={`${title} core topics`} height={10} /></Box>}
      {optional && <Typography color="text.secondary" sx={{ mb: 3 }}>These are optional. They do not count toward the main progress.</Typography>}

      {guide && !optional && (
        <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap', rowGap: 1 }}>
          <Button size="small" variant="outlined" startIcon={<FlagOutlined />} component={RouterLink} to={`${base}/prepare?track=${partId}`}>
            Must-prepare topics ({planTotals(subject, guide, partId).must} h)
          </Button>
          <Button size="small" variant="outlined" startIcon={<QuizOutlined />} component={RouterLink} to={`${base}/questions?track=${partId}`}>
            {questionStats(subject, state, partId).total} sample questions
          </Button>
          <Button size="small" variant="outlined" startIcon={<ArchitectureOutlined />} component={RouterLink} to={`${base}/problems?track=${partId}`}>
            {problemStats(guide, state, partId).total} design problems
          </Button>
        </Stack>
      )}

      {stages.map((stage, si) => {
        const stageCore = modulesCore(stage.modules, state);
        return (
          <Box key={stage.id} component="section" aria-labelledby={`${stage.id}-h`} sx={{ mb: 4 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" sx={{ gap: 2, flexWrap: 'wrap', mb: 0.5 }}>
              <Typography id={`${stage.id}-h`} variant="h2" sx={{ fontSize: 20 }}>{stages.length > 1 ? `Stage ${si + 1}: ` : ''}{stage.title}</Typography>
              {!optional && <Typography variant="body2" color="text.secondary">{stageCore.done} / {stageCore.total} done</Typography>}
            </Stack>
            {stage.blurb && <Typography color="text.secondary" sx={{ mb: 1.5 }}>{stage.blurb}</Typography>}
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' } }}>
              {stage.modules.map((module) => { number += 1; return <ModuleCard key={module.id} module={module} number={number} partId={partId} optional={optional} />; })}
            </Box>
          </Box>
        );
      })}
    </>
  );
}

function ModuleCard({ module, number, partId, optional }) {
  const { guide, state, base } = useSubjectCtx();
  const info = topicInfo(guide, module.id);
  const s = moduleStats(module, state);
  const main = optional ? s.deep : s.core;
  const questions = module.items.filter((i) => i.kind === 'question').length;
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardActionArea component={RouterLink} to={`${base}/${partId}/${module.id}`} aria-label={`Open topic ${number}: ${module.title}`} sx={{ height: '100%', alignItems: 'stretch' }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: 'action.selected', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }} aria-hidden="true">{number}</Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{module.title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{module.blurb}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={0.75} sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 0.75 }}>
            {info && <PriorityChip priority={info.priority} />}
            {info?.hours ? <Chip size="small" variant="outlined" label={`about ${info.hours} h`} /> : null}
            {questions > 0 && <Chip size="small" variant="outlined" label={`${questions} questions`} />}
          </Stack>
          <Box sx={{ mt: 'auto', pt: 1.5 }}>
            <ProgressLine done={main.done} total={main.total} label={optional ? 'Projects and videos' : 'Core topics'} height={6} />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}


import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Button, Card, CardActionArea, CardContent, LinearProgress, Stack, Typography,
} from '@mui/material';
import SchoolOutlined from '@mui/icons-material/SchoolOutlined';
import { EmptyState, ErrorState, Loading, PageHeader } from '../components/common.jsx';
import { useLocalStorage } from '../lib/hooks.js';
import { SUBJECTS, findSubject, storageKey } from '../subjects/registry.js';
import {
  EMPTY, nextUp, setNote, subjectStats, toggleDone,
} from '../subjects/progress.js';
import { SECTIONS, findModule, findPart } from '../subjects/guide.js';
import { SubjectCtx } from './subjects/shared.jsx';
import Hub from './subjects/Hub.jsx';
import Track from './subjects/Track.jsx';
import Topic from './subjects/Topic.jsx';
import Prepare from './subjects/Prepare.jsx';
import Checklist from './subjects/Checklist.jsx';
import Questions from './subjects/Questions.jsx';
import Problems from './subjects/Problems.jsx';

// Loads a subject (its data file and, when it has one, its guide) once its page opens.
function useSubject(id) {
  const meta = findSubject(id);
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    if (!meta) return undefined;
    let live = true;
    meta.load().then((data) => live && setState({ data, error: null })).catch((error) => live && setState({ data: null, error }));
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
        subtitle="One complete, ordered path per subject, split into tracks, with the topics to prepare, a checklist and practice problems. Your ticks and notes are saved in this browser."
      />
      <Stack spacing={2}>
        {SUBJECTS.map((s) => <SubjectCard key={s.id} id={s.id} />)}
      </Stack>
    </>
  );
}

function SubjectCard({ id }) {
  const { meta, data, error } = useSubject(id);
  const saved = useMemo(() => readSaved(id), [id]);
  if (error) return <ErrorState error={error} />;
  const subject = data?.subject;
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

// ---- /subjects/:id and everything under it -----------------------------------------------------
//
//   /subjects/:id                      the hub: HLD / LLD, interview prep and the mind map
//   /subjects/:id/<track>              a track (hld, lld, build) with its topics
//   /subjects/:id/<track>/<topic>      one topic
//   /subjects/:id/prepare | checklist | questions | problems     the interview-prep pages
//
// One component serves them all (the route ends in a splat), so the subject is loaded once and moving
// between pages does not reload it.

function NotFound({ base }) {
  return <EmptyState icon={SchoolOutlined} title="No such page" text="That page is not part of this subject." action={<Button component={RouterLink} to={base} variant="contained">Back to the subject</Button>} />;
}

export function Subject() {
  const { id, '*': rest } = useParams();
  const { meta, data, error } = useSubject(id);
  if (!meta) return <EmptyState icon={SchoolOutlined} title="No such subject" text="That subject is not in the tracker." action={<Button component={RouterLink} to="/subjects" variant="contained">All subjects</Button>} />;
  if (error) return <ErrorState error={error} />;
  if (!data) return <Loading label={`Loading ${meta.title}`} />;
  return <SubjectPages subject={data.subject} guide={data.guide || null} rest={rest || ''} />;
}

function SubjectPages({ subject, guide, rest }) {
  const [saved, setSaved] = useLocalStorage(storageKey(subject.id), EMPTY);
  const state = useMemo(() => ({ ...EMPTY, ...saved }), [saved]);
  const base = `/subjects/${subject.id}`;
  const ctx = useMemo(() => ({
    subject,
    guide,
    state,
    base,
    setSaved,
    toggle: (itemId) => setSaved((prev) => toggleDone({ ...EMPTY, ...prev }, itemId)),
    note: (itemId, text) => setSaved((prev) => setNote({ ...EMPTY, ...prev }, itemId, text)),
  }), [subject, guide, state, base, setSaved]);

  const [section, topicId, extra] = rest.split('/').filter(Boolean);
  let page;
  if (!section) page = <Hub />;
  else if (extra) page = <NotFound base={base} />;
  else if (findPart(subject, section)) {
    if (!topicId) page = <Track key={section} partId={section} />;
    else {
      const found = findModule(subject, topicId);
      page = found && found.part.id === section ? <Topic key={topicId} partId={section} module={found.module} /> : <NotFound base={base} />;
    }
  } else if (guide && !topicId && SECTIONS.some((s) => s.id === section)) {
    page = { prepare: <Prepare />, checklist: <Checklist />, questions: <Questions />, problems: <Problems /> }[section];
  } else page = <NotFound base={base} />;

  return <SubjectCtx.Provider value={ctx}>{page}</SubjectCtx.Provider>;
}

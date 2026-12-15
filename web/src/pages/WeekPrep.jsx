import { useMemo } from 'react';
import {
  Box, Button, Checkbox, Chip, LinearProgress, Link, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined';
import OpenInNew from '@mui/icons-material/OpenInNew';
import PrintOutlined from '@mui/icons-material/PrintOutlined';
import { PageHeader } from '../components/common.jsx';
import { isoDay, useLocalStorage } from '../lib/hooks.js';
import { AFFIRMATIONS, WEEK, weekDays } from '../data/weekPlan.js';

const EMPTY = { done: {}, notes: {}, counts: {}, potd: {}, contests: {}, review: {}, projects: '', carry: '' };

export default function WeekPrep() {
  // Saved in this browser, one entry per week, so next week starts clean and old weeks stay readable.
  const [saved, setSaved] = useLocalStorage(`rt:week:${WEEK.id}`, EMPTY);
  const s = { ...EMPTY, ...saved };
  const set = (part, key, value) => setSaved((prev) => {
    const p = { ...EMPTY, ...prev };
    return key === null ? { ...p, [part]: value } : { ...p, [part]: { ...p[part], [key]: value } };
  });

  const days = useMemo(() => weekDays(WEEK), []);
  const today = isoDay();
  const total = WEEK.tracks.reduce((n, t) => n + t.count, 0);
  const done = WEEK.tracks.reduce((n, t) => n + t.groups.flatMap((g) => g.items).filter((it) => s.done[it.id]).length, 0);
  const potdDone = days.reduce((n, d) => n + (s.potd[`${d.iso}:lc`] ? 1 : 0) + (s.potd[`${d.iso}:gfg`] ? 1 : 0), 0);

  return (
    <>
      <Paper variant="outlined" sx={{ px: 2, py: 1.25, mb: 2.5, textAlign: 'center', bgcolor: 'action.hover', borderStyle: 'dashed' }}>
        <Typography sx={{ fontWeight: 600, letterSpacing: '0.01em' }}>{AFFIRMATIONS.join('  ·  ')}</Typography>
      </Paper>

      <PageHeader
        title="Week prep"
        icon={EventNoteOutlined}
        subtitle={`Week ${fmt(WEEK.start)} to ${fmt(WEEK.end)}. Seven tracks plus POTDs and contests. Every row opens its video, lesson or problem page. Ticks and notes save in this browser.`}
        actions={<Button variant="outlined" startIcon={<PrintOutlined />} onClick={() => window.print()}>Print</Button>}
      >
        <Box sx={{ mt: 2, maxWidth: 520 }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
            <Typography variant="body2" color="text.secondary">Topics done</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{done} / {total} · POTDs {potdDone} / {days.length * 2}</Typography>
          </Stack>
          <LinearProgress variant="determinate" value={total ? (done / total) * 100 : 0} sx={{ height: 8, borderRadius: 4 }} />
        </Box>
      </PageHeader>

      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mb: 3 }} component="nav" aria-label="Jump to a section" className="no-print">
        {[{ id: 'potd', title: 'Daily POTDs' }, { id: 'contests', title: 'Contests' }, ...WEEK.tracks.map((t, i) => ({ id: t.id, title: `${i + 1}. ${t.title}` })), { id: 'projects', title: 'Projects' }, { id: 'review', title: 'Week review' }].map((c) => (
          <Chip key={c.id} label={c.title} onClick={() => jump(c.id)} clickable variant="outlined" />
        ))}
      </Stack>

      <Stack spacing={3}>
        <Section id="potd" title="Daily POTDs" subtitle="LeetCode + GeeksforGeeks problem of the day" links={[{ label: 'LeetCode POTD', url: WEEK.potd.leetcode }, { label: 'GFG POTD', url: WEEK.potd.gfg }]}>
          {days.map((d) => (
            <Row key={d.iso} highlight={d.iso === today}>
              <Typography sx={{ width: 84, flexShrink: 0, fontWeight: 600 }}>{d.label}</Typography>
              <PotdCell site="LeetCode" url={WEEK.potd.leetcode} day={d} k={`${d.iso}:lc`} s={s} set={set} />
              <PotdCell site="GFG" url={WEEK.potd.gfg} day={d} k={`${d.iso}:gfg`} s={s} set={set} />
            </Row>
          ))}
        </Section>

        <Section id="contests" title="Contests" subtitle="Times in IST">
          {WEEK.contests.map((c) => {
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

        {WEEK.tracks.map((t, i) => {
          const items = t.groups.flatMap((g) => g.items);
          const n = items.filter((it) => s.done[it.id]).length;
          return (
            <Section key={t.id} id={t.id} title={`${i + 1}. ${t.title}`} subtitle={t.subtitle} links={[t.source]} progress={[n, items.length]}>
              {t.groups.map((g, gi) => (
                <Box key={gi}>
                  {g.title && <Typography variant="overline" component="h3" sx={{ display: 'block', px: { xs: 1.5, sm: 2 }, pt: 1.5, pb: 0.25, color: 'text.secondary', fontWeight: 700, lineHeight: 1.6 }}>{g.title}</Typography>}
                  {g.items.map((it) => (
                    <TopicRow key={it.id} it={it} s={s} set={set} />
                  ))}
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
            {[{ id: 'potd', title: 'Daily POTDs' }, ...WEEK.tracks.map((t, i) => ({ id: t.id, title: `${i + 1}. ${t.title}` }))].map((r) => (
              <Stack key={r.id} direction="row" alignItems="center" spacing={0.5}>
                <Checkbox checked={!!s.review[r.id]} onChange={(e) => set('review', r.id, e.target.checked)} inputProps={{ 'aria-label': `Covered this week: ${r.title}` }} />
                <Link component="button" type="button" onClick={() => jump(r.id)} underline="hover" color="inherit" sx={{ textAlign: "left" }}>{r.title}</Link>
              </Stack>
            ))}
          </Box>
          <Box sx={{ px: { xs: 1.5, sm: 2 }, pb: 2 }}>
            <TextField multiline minRows={3} fullWidth label="Carry-over to next week" value={s.carry} onChange={(e) => set('carry', null, e.target.value)} />
          </Box>
        </Section>
      </Stack>
    </>
  );
}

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
              <Button key={l.url} size="small" variant="text" href={l.url} target={l.internal ? undefined : '_blank'} rel={l.internal ? undefined : 'noopener noreferrer'} endIcon={l.internal ? null : <OpenInNew sx={{ fontSize: 14 }} />} sx={{ textAlign: 'left' }}>{l.label}</Button>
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

function TopicRow({ it, s, set }) {
  const checked = !!s.done[it.id];
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'auto 28px 1fr', md: 'auto 28px minmax(0, 1fr) 260px' }, alignItems: 'center', columnGap: 1, px: { xs: 0.5, sm: 1 }, py: 0.25, borderBottom: 1, borderColor: 'divider' }}>
      <Checkbox checked={checked} onChange={(e) => set('done', it.id, e.target.checked)} inputProps={{ 'aria-label': `Done: ${it.title}` }} />
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right' }}>{it.n}</Typography>
      <Box sx={{ minWidth: 0, py: 0.75 }}>
        <ExtLink url={it.url} sx={{ textDecoration: checked ? 'line-through' : 'none', color: checked ? 'text.secondary' : 'text.primary' }}>{it.title}</ExtLink>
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

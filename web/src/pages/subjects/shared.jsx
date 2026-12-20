import { createContext, useContext, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box, Breadcrumbs, Checkbox, Chip, Collapse, FormControlLabel, IconButton, LinearProgress, Link, Stack, Tab, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import PlayCircleOutline from '@mui/icons-material/PlayCircleOutline';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import CodeOutlined from '@mui/icons-material/CodeOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import HelpOutline from '@mui/icons-material/HelpOutline';
import EditNoteOutlined from '@mui/icons-material/EditNoteOutlined';
import { safeUrl } from '../../lib/roadmaps.js';
import { KIND_LABEL, grouped, siteOf } from '../../subjects/progress.js';
import { PRIORITY } from '../../subjects/guide.js';

// Everything a subject page needs, provided once by the page that loads the subject.
export const SubjectCtx = createContext(null);
export const useSubjectCtx = () => useContext(SubjectCtx);

const KIND_ICON = { video: PlayCircleOutline, lesson: ArticleOutlined, read: MenuBookOutlined, practice: CodeOutlined, project: BuildOutlined, question: HelpOutline };

export function Crumbs({ items }) {
  return (
    <Breadcrumbs aria-label="Breadcrumb" sx={{ mb: 1.5, '& .MuiBreadcrumbs-ol': { rowGap: 0.25 } }}>
      {items.map((c) => (c.to
        ? <Link key={c.label} component={RouterLink} to={c.to} underline="hover" color="inherit">{c.label}</Link>
        : <Typography key={c.label} color="text.primary" aria-current="page">{c.label}</Typography>))}
    </Breadcrumbs>
  );
}

export function PriorityChip({ priority, size = 'small' }) {
  const p = PRIORITY[priority];
  if (!p) return null;
  return <Chip size={size} color={p.color} variant={priority === 'must' ? 'filled' : 'outlined'} label={p.label} />;
}

export function ProgressLine({ done, total, label, color = 'primary', height = 8 }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <Box>
      {label && (
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5, gap: 1 }}>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>{done} / {total}</Typography>
        </Stack>
      )}
      <LinearProgress variant="determinate" value={pct} color={total && done === total ? 'success' : color} sx={{ height, borderRadius: height / 2 }} aria-label={label || 'Progress'} />
    </Box>
  );
}

// A plain tickable line (checklist items, problems).
export function TickRow({ checked, onChange, text, sx }) {
  return (
    <FormControlLabel
      sx={{ alignItems: 'flex-start', m: 0, py: 0.25, ...sx }}
      control={<Checkbox size="small" checked={checked} onChange={onChange} sx={{ pt: 0.5 }} />}
      label={<Typography sx={{ color: checked ? 'text.secondary' : 'text.primary', textDecoration: checked ? 'line-through' : 'none' }}>{text}</Typography>}
    />
  );
}

export function ItemGroups({ items, state, onToggle, onNote }) {
  return grouped(items).map((g) => (
    <Box key={g.id} sx={{ mt: 1 }}>
      <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 2 }}>{g.title}</Typography>
      {g.items.map((it) => <ItemRow key={it.id} item={it} done={Boolean(state.done[it.id])} note={state.notes[it.id] || ''} onToggle={() => onToggle(it.id)} onNote={(t) => onNote(it.id, t)} />)}
    </Box>
  ));
}

export function ItemRow({ item, done, note, onToggle, onNote }) {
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
              slotProps={{ htmlInput: { 'aria-label': `Notes: ${item.title}`, maxLength: 2000 } }} sx={{ mt: 0.75 }}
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

// HLD / LLD switch used by the pages that cover both tracks.
export function TrackTabs({ value, onChange, tracks, guide }) {
  return (
    <Tabs value={value} onChange={(_, v) => onChange(v)} sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }} aria-label="Track">
      {tracks.map((p) => <Tab key={p.id} value={p.id} label={guide?.tracks?.[p.id]?.title || p.title} />)}
    </Tabs>
  );
}

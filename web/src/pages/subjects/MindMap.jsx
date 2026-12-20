import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Link, Stack, Typography, useTheme } from '@mui/material';
import { MAP } from '../../subjects/guide.js';

const countText = (c) => (c && c.total ? `${c.done}/${c.total}` : '');
const labelOf = (n) => `${n.label}${n.count?.total ? `, ${n.count.done} of ${n.count.total} done` : ''}${n.priority === 'must' ? ', must prepare' : ''}`;

// The subject as a left-to-right mind map. Every box is a link; the number on a topic is its place in the
// study order, and the thin bar under it is your progress.
export default function MindMap({ model }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const tones = [theme.palette.primary.main, theme.palette.secondary.main, theme.palette.success.main, theme.palette.text.secondary];
  const tone = (n) => tones[n.tone >= 0 ? n.tone % tones.length : 0];
  const { palette } = theme;

  const go = (to) => (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };

  const curve = (a, b) => {
    const x1 = a.x + a.w; const y1 = a.y; const x2 = b.x; const y2 = b.y; const mx = (x1 + x2) / 2;
    return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  };

  const H = MAP.nodeH;
  const off = MAP.pad;

  return (
    <Box>
      <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: 2, bgcolor: 'background.paper' }}>
        <Box
          component="svg" viewBox={`0 0 ${model.width} ${model.height}`} role="group" aria-label="Mind map of every topic and the interview preparation pages. Each box links to its page."
          sx={{
            display: 'block', width: '100%', minWidth: 780, maxWidth: 1000, mx: 'auto', height: 'auto',
            '& a': { outline: 'none', cursor: 'pointer' },
            '& a:hover rect.box': { filter: 'brightness(0.96)' },
            '& a:focus-visible rect.box': { stroke: palette.text.primary, strokeWidth: 3 },
          }}
        >
          <g transform={`translate(${off} ${off})`}>
            {model.paths.map((p) => <path key={p.id} d={curve(p.a, p.b)} fill="none" stroke={tone(p.b)} strokeOpacity={0.55} strokeWidth={1.6} />)}
            {model.nodes.map((n) => {
              const top = n.y - H / 2;
              const isRoot = n.kind === 'root';
              const isTrack = n.kind === 'track';
              const isStage = n.kind === 'stage';
              const isTopic = n.kind === 'topic';
              const color = tone(n);
              const filled = isRoot || isTrack;
              const textColor = filled ? palette.getContrastText(isRoot ? palette.primary.main : color) : palette.text.primary;
              const count = countText(n.count);
              const pct = n.count?.total ? n.count.done / n.count.total : 0;
              const padL = isTopic ? 38 : 10;
              return (
                <a key={n.id} href={`#${n.to}`} onClick={go(n.to)} aria-label={labelOf(n)}>
                  <rect
                    className="box" x={n.x} y={top} width={n.w} height={H} rx={8}
                    fill={isRoot ? palette.primary.main : filled ? color : palette.background.paper}
                    stroke={filled ? 'none' : isStage ? color : palette.divider} strokeWidth={1.4}
                  />
                  {isTopic && n.priority === 'must' && <circle cx={n.x + 12} cy={n.y} r={4.5} fill={palette.text.primary} />}
                  {isTopic && n.priority === 'should' && <circle cx={n.x + 12} cy={n.y} r={4} fill="none" stroke={palette.text.primary} strokeWidth={1.6} />}
                  {isTopic && n.priority === 'nice' && <line x1={n.x + 8} x2={n.x + 16} y1={n.y} y2={n.y} stroke={palette.text.disabled} strokeWidth={2} strokeLinecap="round" />}
                  {isTopic && <text x={n.x + 26} y={n.y} dominantBaseline="central" textAnchor="middle" fontSize={11} fill={palette.text.secondary}>{n.order}</text>}
                  <text x={n.x + padL} y={n.y} dominantBaseline="central" fontSize={isRoot ? 15 : 13} fontWeight={isRoot || isTrack ? 700 : 500} fill={textColor}>
                    {n.label}
                    {n.sub && <tspan fontWeight={400} fillOpacity={0.8}> ({n.sub})</tspan>}
                  </text>
                  {count && <text x={n.x + n.w - 9} y={n.y} dominantBaseline="central" textAnchor="end" fontSize={11} fill={filled ? textColor : palette.text.secondary} fillOpacity={filled ? 0.9 : 1}>{count}</text>}
                  {isTopic && n.count?.total > 0 && (
                    <g aria-hidden="true">
                      <rect x={n.x + 8} y={top + H - 6} width={n.w - 16} height={3} rx={1.5} fill={palette.divider} />
                      <rect x={n.x + 8} y={top + H - 6} width={(n.w - 16) * pct} height={3} rx={1.5} fill={color} />
                    </g>
                  )}
                </a>
              );
            })}
          </g>
        </Box>
      </Box>

      <Stack direction="row" spacing={2.5} sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 0.75 }} aria-label="Legend">
        <Typography variant="body2" color="text.secondary"><strong>●</strong> must prepare</Typography>
        <Typography variant="body2" color="text.secondary"><strong>○</strong> should prepare</Typography>
        <Typography variant="body2" color="text.secondary"><strong>–</strong> good to know</Typography>
        <Typography variant="body2" color="text.secondary">The number is the study order. The bar is your progress.</Typography>
      </Stack>

      <Box component="details" sx={{ mt: 1.5 }}>
        <Typography component="summary" sx={{ cursor: 'pointer', fontWeight: 600 }}>Show the same map as a text outline</Typography>
        <Outline node={model.root} />
      </Box>
    </Box>
  );
}

function Outline({ node }) {
  const kids = node.children || [];
  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, pl: node.depth === 0 ? 0 : 2.5, mt: 0.5 }}>
      {kids.map((c) => (
        <Box component="li" key={c.id} sx={{ py: 0.25 }}>
          <Link component={RouterLink} to={c.to} underline="hover">{c.order ? `${c.order}. ` : ''}{c.label}</Link>
          {c.count?.total ? <Typography component="span" variant="body2" color="text.secondary"> {countText(c.count)}</Typography> : null}
          {c.priority === 'must' && <Typography component="span" variant="body2" color="text.secondary"> · must prepare</Typography>}
          {c.children?.length ? <Outline node={c} /> : null}
        </Box>
      ))}
    </Box>
  );
}

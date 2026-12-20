import {
  Box, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography,
} from '@mui/material';
import {
  AT_A_GLANCE, ENTRY, FEE_NOTES, GOALS, JOURNEY, SOURCES, TERM_LIFE,
} from '../../iitm/programme.js';
import { Bullets, Ext, Section } from './parts.jsx';

export default function StartHere() {
  return (
    <Stack spacing={2.5}>
      <Section id="glance" title="The programme at a glance" subtitle="Everything below is for the BS in Data Science and Applications from IIT Madras, read from the official site and the Student Handbook.">
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
          {AT_A_GLANCE.map(([label, text]) => (
            <Box key={label} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 1.75 }}>
              <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.4 }}>{label}</Typography>
              <Typography>{text}</Typography>
            </Box>
          ))}
        </Box>
      </Section>

      <Section id="journey" title="From the first day to the last" subtitle="Each step needs the one before it. You can leave at any exit and keep that certificate.">
        <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {JOURNEY.map((step, i) => (
            <Box component="li" key={step.title} sx={{ display: 'flex', gap: 2, pb: i === JOURNEY.length - 1 ? 0 : 2.5, position: 'relative' }}>
              <Box aria-hidden="true" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: 'primary.main', color: 'primary.contrastText', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{i + 1}</Box>
                {i < JOURNEY.length - 1 && <Box sx={{ flex: 1, width: 2, bgcolor: 'divider', mt: 0.5 }} />}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 700 }}>{step.title}</Typography>
                <Typography color="text.secondary">{step.body}</Typography>
                {step.exit && <Chip size="small" color="primary" variant="outlined" label={`Exit: ${step.exit}`} sx={{ mt: 0.75, height: 'auto', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.4 } }} />}
              </Box>
            </Box>
          ))}
        </Box>
      </Section>

      <Section id="credits" title="Credits and total fee for each goal" subtitle="Fees are for people who join Foundation from the January 2026 term. Each term you pay only for the courses you register for.">
        <TableContainer>
          <Table size="small" aria-label="Credits and fees for each qualification">
            <TableHead>
              <TableRow><TableCell>Goal</TableCell><TableCell align="right">Total credits</TableCell><TableCell align="right">Total fee</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {GOALS.map((g) => (
                <TableRow key={g.id}><TableCell>{g.name}</TableCell><TableCell align="right">{g.credits}</TableCell><TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{g.fee}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <Bullets items={FEE_NOTES} sx={{ mt: 2 }} />
      </Section>

      <Section id="entry" title="Getting in, from a fresh start" subtitle="Most people enter through the qualifier. It is not an admission test with seats: everyone who clears the bars can join.">
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.75 }}>Who can apply</Typography>
        <Bullets items={ENTRY.eligibility} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2.5, mb: 0.75 }}>The qualifier, step by step</Typography>
        <Bullets ordered items={ENTRY.steps} />
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 2.5, mb: 0.75 }}>Other ways in</Typography>
        <Bullets items={ENTRY.other} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Apply and see the current dates on the <Ext href="https://study.iitm.ac.in/ds/admissions.html">official Admissions page</Ext>. Applications for the January 2027 term close on 29 January 2027, as shown on the site on 20 December 2026.
        </Typography>
      </Section>

      <Section id="term" title="What a term looks like" subtitle="Every course follows the same 12-week pattern. The course page and that term's grading document give the exact weights.">
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {TERM_LIFE.map(([title, text]) => (
            <Box key={title} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 1.75 }}>
              <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
              <Typography color="text.secondary">{text}</Typography>
            </Box>
          ))}
        </Box>
      </Section>

      <Section id="sources" title="Where this comes from" subtitle="Rules change term to term. When a number matters, check it here first.">
        <Stack spacing={0.75}>
          {SOURCES.map((s) => <Ext key={s.url} href={s.url}>{s.label}</Ext>)}
        </Stack>
      </Section>
    </Stack>
  );
}

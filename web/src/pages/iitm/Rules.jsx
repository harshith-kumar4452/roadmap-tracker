import { Alert, Box, Stack, Typography } from '@mui/material';
import { RULES } from '../../iitm/programme.js';
import { Bullets, Ext, Section } from './parts.jsx';

function Pairs({ rows }) {
  return (
    <Stack spacing={1.25}>
      {rows.map(([title, text]) => (
        <Box key={title} sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 1.5 }}>
          <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
          <Typography color="text.secondary">{text}</Typography>
        </Box>
      ))}
    </Stack>
  );
}

export default function Rules() {
  return (
    <Stack spacing={2.5}>
      <Alert severity="warning" icon={false}>
        These are the rules as the Student Handbook and Academics page state them on 20 December 2026. Policies change by term and by the batch you joined with, so before you rely on a number, check the <Ext href="https://study.iitm.ac.in/ds/archive.html">current documents</Ext>.
      </Alert>

      <Section id="assessment" title="How a course is assessed">
        <Bullets items={RULES.assessment} />
        <Alert severity="info" icon={false} sx={{ mt: 2 }}>{RULES.passNote}</Alert>
      </Section>

      <Section id="repeat" title="If it goes wrong: repeating and improving">
        <Bullets items={RULES.repeat} />
      </Section>

      <Section id="ccc" title="How many courses a term">
        <Bullets items={RULES.ccc} />
      </Section>

      <Section id="checkpoints" title="Deadlines you must not miss" subtitle="The programme removes students who fall behind these checkpoints.">
        <Pairs rows={RULES.checkpoints} />
      </Section>

      <Section id="degree" title="The degree levels in detail">
        <Bullets items={RULES.degree} />
      </Section>

      <Section id="transfer" title="Credits from outside">
        <Bullets items={RULES.transfer} />
      </Section>

      <Section id="minors" title="Minors" subtitle="Optional bundles of three courses at the BS level.">
        <Pairs rows={RULES.minors} />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{RULES.minorsNote}</Typography>
      </Section>

      <Section id="prizes" title="Awards">
        <Pairs rows={RULES.prizes} />
      </Section>

      <Section id="after" title="After the BS">
        <Bullets items={RULES.after} />
      </Section>
    </Stack>
  );
}

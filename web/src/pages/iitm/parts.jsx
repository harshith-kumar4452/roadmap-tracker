import { Box, Card, CardContent, Link, Typography } from '@mui/material';
import OpenInNew from '@mui/icons-material/OpenInNew';

// A titled card used by every tab of the IITM BS page.
export function Section({ title, subtitle, children, id }) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <Card variant="outlined" component="section" id={id} aria-labelledby={headingId}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h3" component="h2" id={headingId}>{title}</Typography>
        {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
        <Box sx={{ mt: 2 }}>{children}</Box>
      </CardContent>
    </Card>
  );
}

export function Bullets({ items, ordered = false, sx }) {
  return (
    <Box component={ordered ? 'ol' : 'ul'} sx={{ m: 0, pl: 2.5, '& li': { mb: 0.9, lineHeight: 1.55 }, '& li:last-child': { mb: 0 }, ...sx }}>
      {items.map((text, i) => <li key={i}>{text}</li>)}
    </Box>
  );
}

export function Ext({ href, children }) {
  return (
    <Link href={href} target="_blank" rel="noopener noreferrer" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
      {children}<OpenInNew sx={{ fontSize: 14 }} aria-hidden="true" />
    </Link>
  );
}

import { Suspense, lazy, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Tab, Tabs, Typography } from '@mui/material';
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import { PageHeader, Loading } from '../components/common.jsx';
import { useLocalStorage } from '../lib/hooks.js';
import { EMPTY, STORAGE_KEY, normalize } from '../iitm/calc.js';
import StartHere from './iitm/StartHere.jsx';

const Syllabus = lazy(() => import('./iitm/Syllabus.jsx'));
const Calculator = lazy(() => import('./iitm/Calculator.jsx'));
const Rules = lazy(() => import('./iitm/Rules.jsx'));

const TABS = [
  { id: 'start', label: 'Start here' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'cgpa', label: 'CGPA calculator' },
  { id: 'rules', label: 'Rules' },
];

// IIT Madras BS in Data Science and Applications: one page with the programme, the course-by-course syllabus,
// a CGPA calculator and the rules. Public and the same for every student; grades are kept in this browser only.
export default function IitmBs() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'start';
  const [raw, setRaw] = useLocalStorage(STORAGE_KEY, EMPTY);
  const state = useMemo(() => normalize(raw), [raw]);

  return (
    <Box>
      <PageHeader
        icon={AccountBalanceOutlined}
        title="IITM BS in Data Science and Applications"
        subtitle="The whole programme in one place: how to join, every course with its credits and weekly topics, a CGPA calculator and the rules that decide your progress."
      />
      <Tabs
        value={tab}
        onChange={(_, v) => setParams(v === 'start' ? {} : { tab: v }, { replace: true })}
        variant="scrollable"
        scrollButtons="auto"
        aria-label="IITM BS sections"
        sx={{ mb: 2.5, borderBottom: 1, borderColor: 'divider' }}
      >
        {TABS.map((t) => <Tab key={t.id} value={t.id} label={t.label} id={`iitm-tab-${t.id}`} aria-controls={`iitm-panel-${t.id}`} />)}
      </Tabs>
      <Box role="tabpanel" id={`iitm-panel-${tab}`} aria-labelledby={`iitm-tab-${tab}`}>
        <Suspense fallback={<Loading rows={3} />}>
          {tab === 'start' && <StartHere />}
          {tab === 'syllabus' && <Syllabus />}
          {tab === 'cgpa' && <Calculator state={state} setState={setRaw} />}
          {tab === 'rules' && <Rules />}
        </Suspense>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3 }}>
        Not an official IIT Madras page. Data read from study.iitm.ac.in and the programme's Student Handbook on 20 December 2026.
      </Typography>
    </Box>
  );
}

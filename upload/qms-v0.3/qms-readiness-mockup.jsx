// QMS Part B: Accreditation Readiness - developer handoff mockup
// FRS: qms-frs.md v0.3, Part B (sections 14 to 24). Part A mockup: qms-document-library-mockup.jsx
//
// Route: /qa/qms/accreditation/readiness             (Readiness list; ?id=<uuid> opens one pathway)
// Route: /qa/qms/accreditation/profiles              (Profiles; ?id=<uuid> expands one profile)
// Route: /qa/qms/accreditation                       (shipped Test Accreditation page, renamed Accreditations held)
// SideNav: Quality Assurance → QMS & Improvement → Accreditation → Readiness | Accreditations held | Profiles
//          (third level; menu rows in liquibase/qa: parent menu_qa_qms_accreditation_group,
//           children menu_qa_qms_readiness, menu_qa_qms_accreditation, menu_qa_qms_accreditation_profiles)
// Breadcrumb: Home / Quality Assurance / QMS & Improvement / Accreditation / Readiness [/ {pathway}]
//
// Access (FRS §6): qa.view.qms to see; qa.readiness.score (NEW) to score and add evidence;
// qa.manage.accreditation to manage pathways, targets, assessments and profiles; qa.manage.qi to copy
// targets into QI Configuration. Controls are hidden, not disabled, and every action is checked on the server.
//
// Reuse (FRS §16.1): indicator tone = qiThresholds.rateTone; values from the shipped QA endpoints;
// evidence files use the OGC-811 attachment pattern; profile import uses the shared Import Review (D-299).
// Mock data only. Scores, levels, staleness and readiness are derived (FRS §16.3), never stored.

import React, { useMemo, useState } from 'react';
import {
  Breadcrumb, BreadcrumbItem, Grid, Column, Stack, Tile, ClickableTile,
  DataTable, TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell,
  TableExpandHeader, TableExpandRow, TableExpandedRow, TableSelectRow, TableSelectAll,
  TableToolbar, TableToolbarContent, TableToolbarSearch, TableBatchActions, TableBatchAction,
  Button, Tag, Toggle, ComboBox, Dropdown, TextInput, TextArea, NumberInput,
  DatePicker, DatePickerInput, RadioButtonGroup, RadioButton, FileUploaderDropContainer,
  InlineNotification, Modal, Link, ProgressBar, DataTableSkeleton,
} from '@carbon/react';
import { Add, Document, Download, Launch, Renew, Checkmark, Upload } from '@carbon/icons-react';
// Shipped helper reused for indicator tone (FRS FR-R27):
// import { rateTone } from '../qi/qiThresholds';

const t = (key, fallback, values) => {
  let s = fallback || key;
  if (values) Object.keys(values).forEach((k) => { s = s.replace(`{${k}}`, values[k]); });
  return s;
};

/* ------------------------------------------------------------------ */
/* Mock session (replace with UserSessionDetailsContext authorities)    */
/* ------------------------------------------------------------------ */
const SESSION = { authorities: ['qa.view.qms', 'qa.readiness.score', 'qa.manage.accreditation', 'qa.manage.qi'] };
const can = (k) => SESSION.authorities.includes(k);
const CAN = { view: can('qa.view.qms'), score: can('qa.readiness.score'), manage: can('qa.manage.accreditation'), manageQi: can('qa.manage.qi') };

const TODAY = '2026-11-05';

/* ------------------------------------------------------------------ */
/* Tag mappings (FR-R13). One mapping for every QMS page.              */
/* ------------------------------------------------------------------ */
const ANSWER = {
  YES: { kind: 'green', key: 'qa.qms.readiness.answer.YES', fb: 'Yes' },
  PARTIAL: { kind: 'warm-gray', key: 'qa.qms.readiness.answer.PARTIAL', fb: 'Partial' },
  NO: { kind: 'red', key: 'qa.qms.readiness.answer.NO', fb: 'No' },
  NA: { kind: 'gray', key: 'qa.qms.readiness.answer.NA', fb: 'Not applicable' },
  NONE: { kind: 'outline', key: 'qa.qms.readiness.answer.NONE', fb: 'Not scored' },
};
const TONE = {
  on: { kind: 'green', key: 'qa.qms.readiness.tone.onTarget', fb: 'On target' },
  near: { kind: 'warm-gray', key: 'qa.qms.readiness.tone.near', fb: 'Near target' },
  off: { kind: 'red', key: 'qa.qms.readiness.tone.off', fb: 'Off target' },
  noData: { kind: 'gray', key: 'qa.qms.readiness.tone.noData', fb: 'No data' },
  unavailable: { kind: 'gray', key: 'qa.qms.readiness.tone.unavailable', fb: 'Not available in this version' },
  unmapped: { kind: 'gray', key: 'qa.qms.readiness.metric.mapTest', fb: 'Map a test' },
};
const PHASE = {
  PREPARING: { kind: 'blue', key: 'qa.qms.readiness.phase.PREPARING', fb: 'Preparing' },
  REQUESTED: { kind: 'purple', key: 'qa.qms.readiness.phase.REQUESTED', fb: 'Assessment requested' },
  ACCREDITED: { kind: 'teal', key: 'qa.qms.readiness.phase.ACCREDITED', fb: 'Accredited' },
  CLOSED: { kind: 'gray', key: 'qa.qms.readiness.phase.CLOSED', fb: 'Closed' },
};
const KIND = { CHECKLIST: ['qa.qms.readiness.kind.CHECKLIST', 'Checklist'], INDICATOR: ['qa.qms.readiness.kind.INDICATOR', 'Indicator'], MEASURED: ['qa.qms.readiness.kind.MEASURED', 'Measured'] };
const TagT = ({ m, size }) => <Tag type={m.kind} size={size || 'sm'}>{t(m.key, m.fb)}</Tag>;

/* ------------------------------------------------------------------ */
/* Mock profile + pathway (shape follows FRS §16.2)                    */
/* ------------------------------------------------------------------ */
const SLIPTA = {
  id: 'pf-slipta-v3', code: 'SLIPTA', name: 'WHO AFRO SLIPTA', version: 'Version 3:2023', publisher: 'WHO AFRO with ASLM',
  gate: 'LEVEL', totalPoints: 373, levelRounding: 'NEAREST', partialPoints: 1,
  levels: [{ name: '1 star', pct: 55, from: 206 }, { name: '2 stars', pct: 65, from: 241 }, { name: '3 stars', pct: 75, from: 278 }, { name: '4 stars', pct: 85, from: 315 }, { name: '5 stars', pct: 95, from: 353 }],
  source: { title: 'SLIPTA Checklist, Version 3:2023, for Clinical and Public Health Laboratories', date: '2023-12-22', licence: 'None stated in the document; redistribution being agreed with ASLM' },
};
const SECTIONS = [
  { n: 1, name: 'Documents and Records', total: 22 }, { n: 2, name: 'Organisation and Leadership', total: 26 },
  { n: 3, name: 'Personnel Management', total: 34 }, { n: 4, name: 'Customer Focus', total: 24 },
  { n: 5, name: 'Equipment Management', total: 44 }, { n: 6, name: 'Assessment', total: 24 },
  { n: 7, name: 'Supplier and Inventory Management', total: 27 }, { n: 8, name: 'Process Management', total: 71 },
  { n: 9, name: 'Information Management', total: 24 }, { n: 10, name: 'Nonconforming Events', total: 13 },
  { n: 11, name: 'Continual Improvement', total: 7 }, { n: 12, name: 'Facilities and Safety', total: 57 },
  { n: 'L', name: 'Lab indicators', total: 0, lab: true },
];
// A representative subset of items; the real pathway loads every profile item.
const ITEMS = [
  { id: 'i11', ref: '1.1', sec: 1, kind: 'CHECKLIST', text: 'Does the laboratory have documentation of its legal identity?', pts: 2, score: 'YES', comment: '', reviewed: '2026-03-12', reviewedBy: 'M. Tau', interval: 12,
    evidence: [{ id: 'e1', kind: 'FILE', title: 'Certificate of registration, NDoH 2019.pdf', addedBy: 'M. Tau', added: '2026-03-12' }] },
  { id: 'i12', ref: '1.2', sec: 1, kind: 'CHECKLIST', text: 'Does the laboratory have a quality manual?', pts: 3, reviewed: '2026-04-06', reviewedBy: 'M. Tau', interval: 12,
    sub: [{ ref: '1.2a', text: 'Quality policy stated', score: 'YES' }, { ref: '1.2b', text: 'Scope of services described', score: 'YES' }, { ref: '1.2c', text: 'Structure of the documentation described', score: 'PARTIAL' }],
    evidence: [{ id: 'e2', kind: 'DOCUMENT', code: 'QA-SOP-002', title: 'QA-SOP-002 Document control', addedBy: 'M. Tau', added: '2026-04-06' }] },
  { id: 'i13', ref: '1.3', sec: 1, kind: 'CHECKLIST', text: 'Is there a procedure for document control?', pts: 3, score: 'YES', reviewed: '2025-11-02', reviewedBy: 'M. Tau', interval: 12,
    evidence: [{ id: 'e3', kind: 'DOCUMENT', code: 'CHEM-SOP-011', title: 'CHEM-SOP-011 Creatinine (enzymatic)', addedBy: 'M. Tau', added: '2025-11-02', docStatus: 'OVERDUE' }] },
  { id: 'i71', ref: '7.1', sec: 7, kind: 'CHECKLIST', text: 'Does the laboratory maintain a list of approved suppliers?', pts: 3, score: 'NONE', interval: 12, evidence: [] },
  { id: 'i74', ref: '7.4', sec: 7, kind: 'CHECKLIST', text: 'Is there an inventory management system?', pts: 3, score: 'PARTIAL', comment: 'Stock cards kept in chemistry only.', reviewed: '2025-07-14', reviewedBy: 'S. Pokana', interval: 12, evidence: [], capas: ['CAPA-2026-027'] },
  { id: 'i821', ref: '8.21', sec: 8, kind: 'CHECKLIST', text: 'Does the laboratory participate in EQA or an approved alternative assessment procedure for all tests?', pts: 3, score: 'YES', reviewed: '2026-06-02', reviewedBy: 'R. Gene', interval: 12,
    guidance: 'Participation must cover every test the laboratory performs, through a proficiency-testing scheme or an approved alternative.',
    suggested: { text: 'EQA enrolment and the last cycle results', link: '/qa/eqa/lab-performance/recent' },
    evidence: [{ id: 'e4', kind: 'RECORD', recordType: 'EQA', title: 'EQA enrolment: NHLS haematology, WHO malaria microscopy, CDC HIV serology', addedBy: 'R. Gene', added: '2026-06-02' }] },
  { id: 'iL1', ref: 'L.1', sec: 'L', lab: true, kind: 'INDICATOR', metric: 'EQA_PERFORMANCE', text: 'EQA acceptance rate', unit: '%', dir: 'HIGHER', value: 92, target: 90, action: 80, periodDays: 90, src: '/qa/eqa/lab-performance', pts: 0 },
  { id: 'iL2', ref: 'L.2', sec: 'L', lab: true, kind: 'INDICATOR', metric: 'TAT_TEST', text: 'Troponin turnaround time, median', unit: 'min', dir: 'LOWER', value: 47, target: 50, action: 62, periodDays: 90, src: '/reports/tat', pts: 0,
    metricTest: 'Troponin', mappedTest: null, copiedFrom: { profile: 'US quality indicator benchmarks', ref: 'QT-4' },
    benchmark: { source: 'CAP Q-Tracks', years: '2011-2012', n: 71, p10: 39, p50: 50, p90: 62, comparability: 'CLOSE', note: 'Point-of-care testing excluded; OVERALL runs from order creation to validation.' } },
  { id: 'iL3', ref: 'L.3', sec: 'L', lab: true, kind: 'MEASURED', text: 'Blood culture contamination rate', unit: '%', dir: 'LOWER', value: 2.4, target: 3, action: 5, period: ['2026-06-01', '2026-08-31'], reviewed: '2026-09-03', reviewedBy: 'R. Gene', interval: 6, pts: 0 },
];
const PATHWAY = {
  id: '3f9c2a1e', name: 'SLIPTA 2027', profile: SLIPTA, target: 3 /* index into levels: 4 stars */, body: 'ASLM-SLIPTA', planned: '2027-05-10', phase: 'PREPARING',
  // Totals for the full pathway (the ITEMS subset above is illustrative): FRS AC-R9 numbers.
  totals: { applicable: 364, earned: 302, notScored: 6, overdue: 13, indicatorsOff: 4 },
  assessments: [{ id: 'a1', date: '2024-03-14', kind: 'OUTCOME', outcome: 'ACCREDITED', level: '2 stars', until: '2026-03-13', by: 'Dr. N. Kila', note: 'SLIPTA V2 audit.' }],
  reports: [{ id: 'r1', date: '2026-06-30', by: 'Dr. N. Kila', state: 'notReady', score: '71%, 2 stars' }],
};

/* ------------------------------------------------------------------ */
/* Derived rules (FRS §16.3). Implement on the server; shown for clarity */
/* ------------------------------------------------------------------ */
const roundPct = (earned, applicable, rule) => {
  const raw = (earned / applicable) * 100;
  if (rule === 'NEAREST') return Math.floor(raw + 0.5);
  if (rule === 'DOWN') return Math.floor(raw);
  return raw;
};
export function computeLevel(profile, earned, applicable) {
  const full = applicable === profile.totalPoints;
  const pct = roundPct(earned, applicable, profile.levelRounding);
  let idx = -1;
  profile.levels.forEach((l, i) => { if (full && l.from != null ? earned >= l.from : pct >= l.pct) idx = i; });
  return { pct, idx, full };
}
export function pointsToTarget(profile, earned, applicable, targetIdx) {
  const l = profile.levels[targetIdx];
  const full = applicable === profile.totalPoints;
  const need = full && l.from != null ? l.from
    : profile.levelRounding === 'NEAREST' ? Math.ceil(((l.pct - 0.5) / 100) * applicable)
    : Math.ceil((l.pct / 100) * applicable);
  return Math.max(0, need - earned);
}
export const subScore = (sub) => {
  if (sub.some((s) => s.score === 'NONE')) return 'NONE';
  if (sub.every((s) => s.score === 'YES' || s.score === 'NA')) return sub.every((s) => s.score === 'NA') ? 'NA' : 'YES';
  if (sub.some((s) => s.score === 'YES' || s.score === 'PARTIAL')) return 'PARTIAL';
  return 'NO';
};
const effScore = (it) => (it.sub ? subScore(it.sub) : it.score);
const addMonths = (d, m) => { const [y, mo, da] = d.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + m, da)).toISOString().slice(0, 10); };
export const isOverdue = (it) => {
  if (it.kind === 'INDICATOR' || effScore(it) === 'NONE') return false;
  if ((it.evidence || []).some((e) => e.kind === 'DOCUMENT' && ['OVERDUE', 'NO_EFFECTIVE', 'RETIRED'].includes(e.docStatus))) return true;
  return it.reviewed ? addMonths(it.reviewed, it.interval || 12) < TODAY : false;
};
// Same semantics as the shipped qiThresholds.rateTone (FR-R27), plus "unavailable" and "unmapped" (FR-R66).
export const tone = (it) => {
  if (it.unavailable) return 'unavailable';
  if (it.metric === 'TAT_TEST' && !it.mappedTest) return 'unmapped';
  if (it.value == null) return 'noData';
  if (it.dir === 'HIGHER') return it.value >= it.target ? 'on' : it.value <= it.action ? 'off' : 'near';
  return it.value <= it.target ? 'on' : it.value >= it.action ? 'off' : 'near';
};
const fmtValue = (it) => (it.value == null ? t('qa.qms.readiness.indicator.noValue', 'No value') : `${it.value}${it.unit === '%' ? '%' : ` ${it.unit}`}`);

/* ================================================================== */
/* 1. Readiness list  (/qa/qms/accreditation/readiness)  FR-R1 to R6   */
/* ================================================================== */
export function ReadinessList({ pathways = [PATHWAY], onOpen }) {
  const [tile, setTile] = useState(null);
  const [showClosed, setShowClosed] = useState(false);
  const [starting, setStarting] = useState(false);
  const headers = [
    { key: 'pathway', header: t('qa.qms.readiness.column.pathway', 'Pathway') },
    { key: 'profile', header: t('qa.qms.readiness.column.profile', 'Profile') },
    { key: 'target', header: t('qa.qms.readiness.column.target', 'Target') },
    { key: 'score', header: t('qa.qms.readiness.column.score', 'Score') },
    { key: 'readiness', header: t('qa.qms.readiness.column.readiness', 'Readiness') },
    { key: 'phase', header: t('qa.qms.readiness.column.phase', 'Phase') },
    { key: 'next', header: t('qa.qms.readiness.column.nextAssessment', 'Next assessment') },
    { key: 'lastScored', header: t('qa.qms.readiness.column.lastScored', 'Last scored') },
  ];
  const rows = pathways.filter((p) => showClosed || p.phase !== 'CLOSED').map((p) => {
    const lv = computeLevel(p.profile, p.totals.earned, p.totals.applicable);
    const blockers = p.totals.notScored + p.totals.overdue + p.totals.indicatorsOff + (lv.idx >= p.target ? 0 : 1);
    return { id: p.id, p, lv, blockers };
  });
  const tiles = [
    ['inProgress', 'qa.qms.readiness.tile.inProgress', 'Pathways in progress', rows.filter((r) => ['PREPARING', 'REQUESTED'].includes(r.p.phase)).length],
    ['ready', 'qa.qms.readiness.tile.ready', 'Ready to request assessment', rows.filter((r) => r.blockers === 0).length],
    ['attention', 'qa.qms.readiness.tile.attention', 'Items needing attention', rows.reduce((a, r) => a + r.blockers, 0)],
    ['requested', 'qa.qms.readiness.tile.requested', 'Assessments requested', rows.filter((r) => r.p.phase === 'REQUESTED').length],
  ];
  return (
    <Stack gap={6}>
      <Breadcrumb noTrailingSlash>
        <BreadcrumbItem href="/">{t('home.label', 'Home')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/overview">{t('sideNav.label.qa', 'Quality Assurance')}</BreadcrumbItem>
        <BreadcrumbItem>{t('sideNav.label.qa.qms', 'QMS & Improvement')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/qms/accreditation/readiness">{t('sideNav.label.qa.qms.accreditationGroup', 'Accreditation')}</BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>{t('sideNav.label.qa.qms.readiness', 'Readiness')}</BreadcrumbItem>
      </Breadcrumb>
      <div>
        <h1>{t('qa.qms.readiness.title', 'Accreditation readiness')}</h1>
        <p>{t('qa.qms.readiness.subtitle', 'Work toward an accreditation: score each requirement with evidence, track indicators against targets, and see when you are ready to request the assessment.')}</p>
      </div>
      <Grid narrow>
        {tiles.map(([k, key, fb, v]) => (
          <Column key={k} lg={4} md={2} sm={4}>
            <ClickableTile onClick={() => setTile(tile === k ? null : k)} aria-pressed={tile === k}>
              <p>{t(key, fb)}</p><h2>{v}</h2>
            </ClickableTile>
          </Column>
        ))}
      </Grid>
      {starting && CAN.manage && <StartPathwayRow onDone={() => setStarting(false)} />}
      <DataTable rows={rows.map((r) => ({ id: r.id }))} headers={headers}>
        {({ getTableProps, getHeaderProps, getRowProps }) => (
          <TableContainer>
            <TableToolbar>
              <TableToolbarContent>
                <TableToolbarSearch placeholder={t('qa.qms.readiness.search.placeholder', 'Search by pathway or profile')} persistent />
                <Dropdown id="phase-filter" size="lg" titleText="" label={t('qa.qms.readiness.column.phase', 'Phase')} items={Object.keys(PHASE)} itemToString={(k) => (k ? t(PHASE[k].key, PHASE[k].fb) : '')} />
                <Toggle id="show-closed" size="sm" labelText="" labelA={t('qa.qms.readiness.filter.showClosed', 'Show closed')} labelB={t('qa.qms.readiness.filter.showClosed', 'Show closed')} toggled={showClosed} onToggle={setShowClosed} />
                {CAN.manage && <Button renderIcon={Add} onClick={() => setStarting(true)}>{t('qa.qms.readiness.action.start', 'Start pathway')}</Button>}
              </TableToolbarContent>
            </TableToolbar>
            <Table {...getTableProps()}>
              <TableHead><TableRow>{headers.map((h) => <TableHeader key={h.key} {...getHeaderProps({ header: h })}>{h.header}</TableHeader>)}</TableRow></TableHead>
              <TableBody>
                {rows.length === 0 && (
                  <TableRow><TableCell colSpan={headers.length}>
                    {CAN.manage ? t('qa.qms.readiness.empty.none', 'No accreditation pathways yet') : t('qa.qms.readiness.empty.viewer', 'No accreditation pathways have been started')}
                    <p>{t('qa.qms.readiness.empty.explain', "A pathway tracks your lab's progress toward one accreditation, item by item, with evidence.")}</p>
                  </TableCell></TableRow>
                )}
                {rows.map(({ id, p, lv, blockers }) => (
                  <TableRow key={id} {...getRowProps({ row: { id } })}>
                    <TableCell><Link href={`/qa/qms/accreditation/readiness?id=${id}`} onClick={(e) => { e.preventDefault(); onOpen && onOpen(id); }}>{p.name}</Link></TableCell>
                    <TableCell>{p.profile.name}<br /><small>{p.profile.version}</small></TableCell>
                    <TableCell>{p.profile.levels[p.target].name}</TableCell>
                    <TableCell>{`${lv.pct}%, ${lv.idx >= 0 ? p.profile.levels[lv.idx].name : ''}`}</TableCell>
                    <TableCell>{blockers === 0
                      ? <Tag type="green" size="sm">{t('qa.qms.readiness.state.ready', 'Ready to request assessment')}</Tag>
                      : <Tag type="warm-gray" size="sm">{`${t('qa.qms.readiness.state.notReady', 'Not ready')}: ${t('qa.qms.readiness.state.blockers', '{count} blockers', { count: blockers })}`}</Tag>}</TableCell>
                    <TableCell><TagT m={PHASE[p.phase]} /></TableCell>
                    <TableCell>{p.planned || t('qa.qms.readiness.notSet', 'Not set')}</TableCell>
                    <TableCell>2026-09-22</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DataTable>
    </Stack>
  );
}

function StartPathwayRow({ onDone }) {
  const profiles = [SLIPTA, { id: 'pf-clia', name: 'US CLIA', version: '42 CFR Part 493', gate: 'ALL_MET' }, { id: 'pf-us-qi', name: 'US quality indicator benchmarks', version: 'CAP Q-Tracks 2011-2012', gate: 'ALL_MET' }, { id: 'pf-blank', name: t('qa.qms.readiness.profile.blank', 'Lab-defined (blank)'), version: '1', gate: 'ALL_MET' }];
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  return (
    <Tile>
      <Grid narrow>
        <Column lg={6}><ComboBox id="start-profile" titleText={t('qa.qms.readiness.column.profile', 'Profile')} placeholder={t('qa.qms.readiness.start.profilePlaceholder', 'Type to search installed profiles')} items={profiles} itemToString={(p) => (p ? `${p.name}, ${p.version}` : '')} onChange={({ selectedItem }) => setProfile(selectedItem)} /></Column>
        <Column lg={4}><TextInput id="start-name" labelText={t('qa.qms.readiness.field.name', 'Name')} defaultValue={profile && profile.id === 'pf-slipta-v3' ? 'SLIPTA 2028' : ''} /></Column>
        <Column lg={3}>{profile && profile.gate === 'LEVEL'
          ? <Dropdown id="start-target" titleText={t('qa.qms.readiness.column.target', 'Target')} label="" items={profile.levels} itemToString={(l) => (l ? t('qa.qms.readiness.start.targetOption', '{level} ({threshold}%)', { level: l.name, threshold: l.pct }) : '')} />
          : <TextInput id="start-target-ro" readOnly labelText={t('qa.qms.readiness.column.target', 'Target')} value={t('qa.qms.readiness.target.allMet', 'All applicable items met')} />}</Column>
        <Column lg={3}><ComboBox id="start-body" titleText={t('qa.qms.readiness.field.body', 'Accrediting body')} placeholder={t('qa.qms.readiness.start.bodyPlaceholder', 'Search Accreditations held')} items={['ASLM-SLIPTA', 'PNG-NAB']} /></Column>
        <Column lg={3}><DatePicker datePickerType="single"><DatePickerInput id="start-planned" labelText={t('qa.qms.readiness.field.plannedDate', 'Planned assessment date')} placeholder="dd/mm/yyyy" /></DatePicker></Column>
      </Grid>
      <p>{t('qa.qms.readiness.start.note', 'Every checklist item starts Not scored. Indicators are computed as soon as the pathway is saved.')}</p>
      {error && <InlineNotification kind="error" lowContrast hideCloseButton title={error} />}
      <Stack orientation="horizontal" gap={3}>
        <Button size="sm" onClick={() => (profile && profile.id === 'pf-slipta-v3'
          ? setError(t('qa.qms.readiness.error.duplicate', '{pathway} already uses {profile} {version}. Open it, or close it first.', { pathway: 'SLIPTA 2027', profile: SLIPTA.name, version: SLIPTA.version }))
          : onDone())}>{t('common.save', 'Save')}</Button>
        <Button size="sm" kind="ghost" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button>
      </Stack>
    </Tile>
  );
}

/* ================================================================== */
/* 2. Pathway page (?id=)  FR-R7 to R47, R66 to R68                    */
/* ================================================================== */
export function PathwayPage({ pathway = PATHWAY }) {
  const p = pathway;
  const [show, setShow] = useState('ALL');
  const [form, setForm] = useState(null); // 'request' | 'outcome' | 'version'
  const [reportOpen, setReportOpen] = useState(false);
  const lv = computeLevel(p.profile, p.totals.earned, p.totals.applicable);
  const toGo = pointsToTarget(p.profile, p.totals.earned, p.totals.applicable, p.target);
  const target = p.profile.levels[p.target];
  const blockers = [
    p.totals.notScored && ['NOT_SCORED', t('qa.qms.readiness.blocker.notScored', '{count} items not scored', { count: p.totals.notScored })],
    toGo && ['NO_PARTIAL', t('qa.qms.readiness.blocker.belowTarget', 'Score {points} points below the target', { points: toGo })],
    p.totals.overdue && ['OVERDUE', t('qa.qms.readiness.blocker.overdue', '{count} items with review overdue', { count: p.totals.overdue })],
    p.totals.indicatorsOff && ['INDICATORS', t('qa.qms.readiness.blocker.indicators', '{count} indicators off target or without data', { count: p.totals.indicatorsOff })],
  ].filter(Boolean);
  return (
    <Stack gap={6}>
      <Breadcrumb noTrailingSlash>
        <BreadcrumbItem href="/">{t('home.label', 'Home')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/overview">{t('sideNav.label.qa', 'Quality Assurance')}</BreadcrumbItem>
        <BreadcrumbItem>{t('sideNav.label.qa.qms', 'QMS & Improvement')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/qms/accreditation/readiness">{t('sideNav.label.qa.qms.accreditationGroup', 'Accreditation')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/qms/accreditation/readiness">{t('sideNav.label.qa.qms.readiness', 'Readiness')}</BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>{p.name}</BreadcrumbItem>
      </Breadcrumb>

      {/* Header FR-R8, FR-R68 */}
      <div>
        <h1>{p.name}</h1>
        <Stack orientation="horizontal" gap={3}>
          <TagT m={PHASE[p.phase]} size="md" />
          <Link href={`/qa/qms/accreditation/profiles?id=${p.profile.id}`}>{`${p.profile.name} ${p.profile.version}`}</Link>
          <span>{`${t('qa.qms.readiness.column.target', 'Target')}: ${target.name}`}</span>
          <Link href="/qa/qms/accreditation">{p.body}</Link>
          <span>{`${t('qa.qms.readiness.field.plannedDate', 'Planned assessment date')}: ${p.planned}`}</span>
        </Stack>
        <p>{`${p.profile.publisher}, ${p.profile.source.title}, ${p.profile.source.date}. ${t('qa.qms.profiles.column.licence', 'Licence')}: ${p.profile.source.licence}`}</p>
      </div>
      <Stack orientation="horizontal" gap={3}>
        <Button kind="tertiary" renderIcon={Document} onClick={() => setReportOpen(true)}>{t('qa.qms.readiness.action.report', 'Generate readiness report')}</Button>
        {CAN.manage && <>
          <Button kind="secondary" onClick={() => setForm('request')}>{t('qa.qms.readiness.action.recordRequest', 'Record assessment request')}</Button>
          {['REQUESTED', 'ACCREDITED'].includes(p.phase) && <Button kind="secondary" onClick={() => setForm('outcome')}>{t('qa.qms.readiness.action.recordOutcome', 'Record outcome')}</Button>}
          <Button kind="ghost">{t('qa.qms.readiness.action.edit', 'Edit pathway')}</Button>
          <Button kind="ghost">{t('qa.qms.readiness.action.close', 'Close pathway')}</Button>
        </>}
      </Stack>

      {/* FR-R45 new version (shown when a newer current version is installed) */}
      <InlineNotification kind="info" lowContrast hideCloseButton title={t('qa.qms.readiness.version.available', 'A newer version is available: {profile} {version}. Start it when you are ready.', { profile: p.profile.name, version: 'Version 4' })}
        subtitle={CAN.manage ? <Button kind="ghost" size="sm" onClick={() => setForm('version')}>{t('qa.qms.readiness.action.startVersion', 'Start new version')}</Button> : null} />
      {form === 'version' && <StartVersionPanel onDone={() => setForm(null)} />}
      {form === 'request' && <RequestForm notReadyCount={blockers.length ? p.totals.notScored + p.totals.overdue + p.totals.indicatorsOff + 1 : 0} onDone={() => setForm(null)} />}
      {form === 'outcome' && <OutcomeForm levels={p.profile.levels} onDone={() => setForm(null)} />}

      {/* Readiness FR-R9, FR-R36 and Score FR-R10 */}
      <Grid narrow>
        <Column lg={8}>
          <Tile>
            <p>{t('qa.qms.readiness.section.readiness', 'Readiness')}</p>
            {blockers.length === 0
              ? <InlineNotification kind="success" lowContrast hideCloseButton title={t('qa.qms.readiness.state.ready', 'Ready to request assessment')} subtitle={t('qa.qms.readiness.computed', 'Computed {datetime}', { datetime: `${TODAY} 07:00` })} />
              : <>
                <h3>{t('qa.qms.readiness.state.notReady', 'Not ready')}</h3>
                <p>{t('qa.qms.readiness.computed', 'Computed {datetime}', { datetime: `${TODAY} 07:00` })} · {t('qa.qms.readiness.notReadySince', 'Not ready since {date}, when {cause}', { date: '2026-08-14', cause: 'CHEM-SOP-011 became overdue for review' })}</p>
                <ul>{blockers.map(([k, label]) => <li key={k}><Link href="#" onClick={(e) => { e.preventDefault(); setShow(k === 'INDICATORS' ? 'ATTENTION' : k); }}>{label}</Link></li>)}</ul>
              </>}
          </Tile>
        </Column>
        <Column lg={8}>
          <Tile>
            <p>{t('qa.qms.readiness.section.score', 'Score')}</p>
            <h3>{t('qa.qms.readiness.score.points', '{earned} of {applicable} applicable points, {percent}%', { earned: p.totals.earned, applicable: p.totals.applicable, percent: lv.pct })}</h3>
            <p>{t('qa.qms.readiness.score.level', 'Current level: {level}', { level: lv.idx >= 0 ? p.profile.levels[lv.idx].name : '' })} · {t('qa.qms.readiness.score.toGo', 'Target: {level} at {threshold}%, {points} points to go', { level: target.name, threshold: target.pct, points: toGo })}</p>
            {/* Carbon ProgressBar with level ticks overlaid (FR-R10). Tick positions = level thresholds. */}
            <div style={{ position: 'relative' }}>
              <ProgressBar label={t('qa.qms.readiness.section.score', 'Score')} hideLabel value={lv.pct} max={100} helperText={p.profile.levels.map((l) => `${l.name} ${l.pct}%`).join(' · ')} />
            </div>
            <p>{t('qa.qms.readiness.score.naTotal', '{points} points not applicable.', { points: p.profile.totalPoints - p.totals.applicable })}</p>
          </Tile>
        </Column>
      </Grid>

      <ItemsBySection show={show} setShow={setShow} />
      <IndicatorsTable />
      <AssessmentsAndReports p={p} />
      {reportOpen && <Modal open passiveModal modalHeading={t('qa.qms.readiness.report.title', 'Accreditation readiness report')} onRequestClose={() => setReportOpen(false)}>
        <p>{t('qa.qms.readiness.report.summary', '{pathway}: {profile} {version}. Target {target}. Readiness: {state}, computed {datetime}.', { pathway: p.name, profile: p.profile.name, version: p.profile.version, target: target.name, state: t('qa.qms.readiness.state.notReady', 'Not ready'), datetime: `${TODAY} 07:00` })}</p>
        {/* In the app the PDF is rendered by the JasperReports pipeline and opens in a new tab (FR-R42, FR-R43); this modal stands in for it. */}
      </Modal>}
    </Stack>
  );
}

/* Sections table with inline expansion to items (FR-R11, FR-R12), batch Mark reviewed (FR-R21) */
function ItemsBySection({ show, setShow }) {
  const [selected, setSelected] = useState([]);
  const showOptions = ['ALL', 'ATTENTION', 'NOT_SCORED', 'NO_PARTIAL', 'OVERDUE', 'NA', 'LAB'];
  const showFb = { ALL: 'All', ATTENTION: 'Needs attention', NOT_SCORED: 'Not scored', NO_PARTIAL: 'No or Partial', OVERDUE: 'Review overdue', NA: 'Not applicable', LAB: 'Lab items' };
  const sectionHeaders = [
    { key: 'section', header: t('qa.qms.readiness.section.sections', 'Sections') },
    { key: 'points', header: t('qa.qms.readiness.column.points', 'Points') },
    { key: 'percent', header: t('qa.qms.readiness.column.percent', 'Percentage') },
    { key: 'attention', header: t('qa.qms.readiness.column.attention', 'Needs attention') },
    { key: 'last', header: t('qa.qms.readiness.column.lastScored', 'Last scored') },
  ];
  const filter = {
    ALL: () => true,
    ATTENTION: (i) => ['NONE', 'NO', 'PARTIAL'].includes(effScore(i)) || isOverdue(i) || (i.kind !== 'CHECKLIST' && tone(i) !== 'on'),
    NOT_SCORED: (i) => effScore(i) === 'NONE', NO_PARTIAL: (i) => ['NO', 'PARTIAL'].includes(effScore(i)), OVERDUE: isOverdue, NA: (i) => effScore(i) === 'NA', LAB: (i) => i.lab,
  }[show];
  return (
    <Stack gap={4}>
      <TableToolbar>
        <TableBatchActions shouldShowBatchActions={selected.length > 0} totalSelected={selected.length} onCancel={() => setSelected([])}
          translateWithId={() => t('qa.qms.readiness.batch.selected', '{count} items selected', { count: selected.length })}>
          <TableBatchAction renderIcon={Checkmark} onClick={() => setSelected([])}>{t('qa.qms.readiness.action.markReviewed', 'Mark reviewed, no change')}</TableBatchAction>
        </TableBatchActions>
        <TableToolbarContent>
          <Dropdown id="item-show" titleText="" label={t('qa.qms.readiness.show.label', 'Show')} items={showOptions} selectedItem={show} onChange={({ selectedItem }) => setShow(selectedItem)} itemToString={(k) => t(`qa.qms.readiness.show.${k}`, showFb[k])} />
          <TableToolbarSearch placeholder={t('qa.qms.readiness.search.items', 'Search by reference or text')} persistent />
          {CAN.manage && <Button kind="ghost" renderIcon={Add}>{t('qa.qms.readiness.action.addSection', 'Add section')}</Button>}
        </TableToolbarContent>
      </TableToolbar>
      {show !== 'ALL'
        ? <ItemTable items={ITEMS.filter(filter)} selected={selected} setSelected={setSelected} />
        : (
          <DataTable rows={SECTIONS.map((s) => ({ id: String(s.n) }))} headers={sectionHeaders}>
            {({ rows, getTableProps, getRowProps, getExpandHeaderProps }) => (
              <TableContainer>
                <Table {...getTableProps()}>
                  <TableHead><TableRow><TableExpandHeader {...getExpandHeaderProps()} />{sectionHeaders.map((h) => <TableHeader key={h.key}>{h.header}</TableHeader>)}</TableRow></TableHead>
                  <TableBody>
                    {rows.map((row) => {
                      const s = SECTIONS.find((x) => String(x.n) === row.id);
                      const its = ITEMS.filter((i) => i.sec === s.n);
                      return (
                        <React.Fragment key={row.id}>
                          <TableExpandRow {...getRowProps({ row })}>
                            <TableCell>{s.lab ? <>{s.name} <Tag type="purple" size="sm">{t('qa.qms.readiness.tag.labSection', 'Lab section')}</Tag></> : `${s.n}. ${s.name}`}</TableCell>
                            <TableCell>{s.lab ? t('qa.qms.readiness.points.gatesOnly', 'Gates only') : `${its.reduce((a, i) => a + (effScore(i) === 'YES' ? i.pts : effScore(i) === 'PARTIAL' ? 1 : 0), 0)} / ${s.total}`}</TableCell>
                            <TableCell>{s.lab ? '' : '…'}</TableCell>
                            <TableCell>{its.filter((i) => isOverdue(i) || ['NONE', 'NO', 'PARTIAL'].includes(effScore(i))).length}</TableCell>
                            <TableCell>{its.map((i) => i.reviewed).filter(Boolean).sort().slice(-1)[0] || ''}</TableCell>
                          </TableExpandRow>
                          {row.isExpanded && (
                            <TableExpandedRow colSpan={sectionHeaders.length + 1}>
                              <ItemTable items={its} selected={selected} setSelected={setSelected} />
                              {CAN.manage && <Stack orientation="horizontal" gap={3}>
                                <Button kind="ghost" size="sm" renderIcon={Add}>{t('qa.qms.readiness.action.addItem', 'Add item')}</Button>
                                <Button kind="ghost" size="sm" renderIcon={Add}>{t('qa.qms.readiness.action.addFromProfile', 'Add item from another profile')}</Button>
                              </Stack>}
                            </TableExpandedRow>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </DataTable>
        )}
    </Stack>
  );
}

function ItemTable({ items, selected, setSelected }) {
  const headers = [
    { key: 'ref', header: t('qa.qms.readiness.column.ref', 'Ref') },
    { key: 'item', header: t('qa.qms.readiness.column.item', 'Item') },
    { key: 'kind', header: t('qa.qms.readiness.column.kind', 'Kind') },
    { key: 'points', header: t('qa.qms.readiness.column.points', 'Points') },
    { key: 'answer', header: t('qa.qms.readiness.column.answer', 'Score') },
    { key: 'evidence', header: t('qa.qms.readiness.column.evidence', 'Evidence') },
    { key: 'reviewed', header: t('qa.qms.readiness.column.lastReviewed', 'Last reviewed') },
    { key: 'status', header: t('qa.qms.readiness.column.status', 'Status') },
  ];
  if (items.length === 0) return <p>{t('qa.qms.readiness.empty.filterItems', 'No items match this filter.')}</p>;
  return (
    <DataTable rows={items.map((i) => ({ id: i.id }))} headers={headers}>
      {({ rows, getTableProps, getRowProps, getExpandHeaderProps, getSelectionProps }) => (
        <TableContainer>
          <Table {...getTableProps()} size="sm">
            <TableHead><TableRow><TableExpandHeader {...getExpandHeaderProps()} />{CAN.score && <TableHeader />}{headers.map((h) => <TableHeader key={h.key}>{h.header}</TableHeader>)}</TableRow></TableHead>
            <TableBody>
              {rows.map((row) => {
                const it = items.find((x) => x.id === row.id);
                const s = effScore(it); const tn = it.kind !== 'CHECKLIST' ? tone(it) : null; const ov = isOverdue(it);
                return (
                  <React.Fragment key={row.id}>
                    <TableExpandRow {...getRowProps({ row })}>
                      {CAN.score && <TableSelectRow {...getSelectionProps({ row })} checked={selected.includes(it.id)} onSelect={() => setSelected(selected.includes(it.id) ? selected.filter((x) => x !== it.id) : [...selected, it.id])} />}
                      <TableCell>{it.ref}</TableCell>
                      <TableCell>{it.text}{it.lab && <> <Tag type="purple" size="sm">{t('qa.qms.readiness.tag.labItem', 'Lab item')}</Tag></>}</TableCell>
                      <TableCell>{t(KIND[it.kind][0], KIND[it.kind][1])}</TableCell>
                      <TableCell>{it.kind !== 'CHECKLIST' && it.pts === 0 ? t('qa.qms.readiness.points.gatesOnly', 'Gates only') : it.pts}</TableCell>
                      <TableCell>{it.kind === 'CHECKLIST' ? <TagT m={ANSWER[s]} /> : tn === 'unmapped' ? t('qa.qms.readiness.tone.noData', 'No data') : fmtValue(it)}</TableCell>
                      <TableCell>{it.kind === 'CHECKLIST'
                        ? (it.evidence && it.evidence.length
                          ? <>{it.evidence.slice(0, 2).map((e) => <div key={e.id}><Link href="#" title={e.title}>{e.code || e.title}</Link></div>)}{it.evidence.length > 2 && t('qa.qms.readiness.evidence.more', 'and {count} more', { count: it.evidence.length - 2 })}</>
                          : t('qa.qms.readiness.evidence.none', 'None'))
                        : `${t('qa.qms.readiness.column.target', 'Target')} ${it.target}${it.unit === '%' ? '%' : ` ${it.unit}`}`}</TableCell>
                      <TableCell>{it.reviewed || ''}{ov && <div><Tag type="red" size="sm">{t('qa.qms.readiness.tag.reviewOverdue', 'Review overdue')}</Tag></div>}</TableCell>
                      <TableCell>{it.kind !== 'CHECKLIST' ? <TagT m={TONE[tn]} /> : s === 'NONE' ? <TagT m={ANSWER.NONE} /> : s === 'NA' ? t('qa.qms.readiness.answer.NA', 'Not applicable')
                        : s === 'YES' && !ov ? <Tag type="green" size="sm">{t('qa.qms.readiness.status.met', 'Met')}</Tag> : <Tag type="warm-gray" size="sm">{t('qa.qms.readiness.status.notMet', 'Not met')}</Tag>}</TableCell>
                    </TableExpandRow>
                    {row.isExpanded && <TableExpandedRow colSpan={headers.length + 2}>{it.kind === 'CHECKLIST' ? <ChecklistItemDetail it={it} /> : <IndicatorItemDetail it={it} />}</TableExpandedRow>}
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </DataTable>
  );
}

/* Checklist item: scoring (FR-R15 to R18), evidence (FR-R19, R20), review (FR-R22 to R24) */
function ChecklistItemDetail({ it }) {
  const [score, setScore] = useState(it.score);
  const [comment, setComment] = useState(it.comment || '');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const save = () => {
    if (score === 'YES' && !(it.evidence || []).length) return setError(t('qa.qms.readiness.error.yesNeedsEvidence', 'Add at least one piece of evidence to score Yes.'));
    if (['PARTIAL', 'NO', 'NA'].includes(score) && !comment.trim()) return setError(t('qa.qms.readiness.error.commentRequired', 'A comment is required for Partial, No and Not applicable.'));
    return setError('');
  };
  const docProblem = (it.evidence || []).find((e) => e.kind === 'DOCUMENT' && e.docStatus);
  return (
    <Stack gap={5}>
      <p>{t('qa.qms.readiness.item.sectionOf', 'Section {number}, {name}', { number: it.sec, name: SECTIONS.find((s) => s.n === it.sec).name })}</p>
      <h4>{`${it.ref} ${it.text}`}</h4>
      {it.guidance && <div><h5>{t('qa.qms.readiness.section.guidance', 'Guidance')}</h5><p>{it.guidance}</p></div>}
      {it.suggested && <div><h5>{t('qa.qms.readiness.section.suggestedEvidence', 'Suggested evidence')}</h5><p>{it.suggested.text}: <Link href={it.suggested.link}>{it.suggested.link}</Link></p></div>}
      <h5>{t('qa.qms.readiness.column.answer', 'Score')}</h5>
      {it.sub ? (
        <Stack gap={3}>
          {it.sub.map((s) => (
            <Dropdown key={s.ref} id={`sub-${s.ref}`} titleText={`${s.ref} ${s.text}`} label="" items={['YES', 'PARTIAL', 'NO', 'NA', 'NONE']} initialSelectedItem={s.score} itemToString={(k) => (k ? t(ANSWER[k].key, ANSWER[k].fb) : '')} disabled={!CAN.score} />
          ))}
          <p>{t('qa.qms.readiness.sub.rule', 'This question earns its {points} points only when every sub-question is Yes or Not applicable. It is now {score} ({earned} points).', { points: it.pts, score: t(ANSWER[subScore(it.sub)].key, ANSWER[subScore(it.sub)].fb), earned: subScore(it.sub) === 'YES' ? it.pts : subScore(it.sub) === 'PARTIAL' ? 1 : 0 })}</p>
        </Stack>
      ) : CAN.score ? (
        <>
          <RadioButtonGroup legendText="" name={`score-${it.id}`} valueSelected={score} onChange={setScore} orientation="horizontal">
            {['YES', 'PARTIAL', 'NO', 'NA'].map((k) => <RadioButton key={k} id={`${it.id}-${k}`} value={k} labelText={t(ANSWER[k].key, ANSWER[k].fb)} />)}
          </RadioButtonGroup>
          <TextArea id={`comment-${it.id}`} labelText={score === 'NA' ? t('qa.qms.readiness.field.justification', 'Justification') : t('qa.qms.readiness.field.comment', 'Comment')} value={comment} onChange={(e) => setComment(e.target.value)} invalid={!!error && error.includes('comment')} invalidText={error} rows={2} />
          {error && !error.includes('comment') && <InlineNotification kind="error" lowContrast hideCloseButton title={error} />}
          <div><Button size="sm" onClick={save}>{t('common.save', 'Save')}</Button></div>
        </>
      ) : <TagT m={ANSWER[effScore(it)]} />}

      <h5>{t('qa.qms.readiness.section.evidence', 'Evidence')}</h5>
      <EvidenceTable evidence={it.evidence || []} />
      {CAN.score && !adding && <div><Button kind="tertiary" size="sm" renderIcon={Add} onClick={() => setAdding(true)}>{t('qa.qms.readiness.action.addEvidence', 'Add evidence')}</Button></div>}
      {adding && <AddEvidenceRow onDone={() => setAdding(false)} />}

      <h5>{t('qa.qms.readiness.field.reviewDue', 'Review due')}</h5>
      <Grid narrow>
        <Column lg={5}><TextInput id={`rv-${it.id}`} readOnly labelText={t('qa.qms.readiness.column.lastReviewed', 'Last reviewed')} value={it.reviewed ? `${it.reviewed}, ${it.reviewedBy}` : ''} /></Column>
        <Column lg={4}><NumberInput id={`int-${it.id}`} label={t('qa.qms.readiness.field.reviewInterval', 'Review interval (months)')} min={1} max={36} value={it.interval} readOnly={!CAN.manage} /></Column>
        <Column lg={4}><TextInput id={`due-${it.id}`} readOnly labelText={t('qa.qms.readiness.field.reviewDue', 'Review due')} value={it.reviewed ? addMonths(it.reviewed, it.interval) : ''} /></Column>
      </Grid>
      {docProblem && <InlineNotification kind="warning" lowContrast hideCloseButton
        title={t('qa.qms.readiness.evidence.docOverdue', '{code} is overdue for review', { code: docProblem.code })}
        subtitle={t('qa.qms.readiness.item.docBlocks', 'This answer counts in the score but blocks readiness until the document is reviewed or a new version takes effect. It clears without re-scoring.')} />}

      <h5>{t('qa.qms.readiness.section.capas', 'Linked CAPAs')}</h5>
      {it.capas && it.capas.length ? <div>{it.capas.map((c) => <Tag key={c} type="blue">{c}</Tag>)}</div>
        : <p>{t('qa.qms.readiness.capa.none', 'None.')} <Link href="/qa/qms/capa-register">{t('qa.qms.readiness.capa.openRegister', 'Open CAPA Register')}</Link></p>}
      <Link href={`/qa/qms/audit-trail?entity=readinessItem&id=${it.id}`}>{t('qa.qms.readiness.action.viewHistory', 'View history')}</Link>
    </Stack>
  );
}

function EvidenceTable({ evidence }) {
  if (!evidence.length) return <p>{t('qa.qms.readiness.evidence.empty', 'No evidence yet.')}</p>;
  const kindLabel = { DOCUMENT: ['qa.qms.readiness.evidence.kind.DOCUMENT', 'Document'], RECORD: ['qa.qms.readiness.evidence.kind.RECORD', 'OpenELIS record'], FILE: ['qa.qms.readiness.evidence.kind.FILE', 'File'], LINK: ['qa.qms.readiness.evidence.kind.LINK', 'Link'] };
  return (
    <Table size="sm">
      <TableHead><TableRow>
        <TableHeader>{t('qa.qms.readiness.evidence.title', 'Title')}</TableHeader>
        <TableHeader>{t('qa.qms.readiness.column.kind', 'Kind')}</TableHeader>
        <TableHeader>{t('qa.qms.readiness.column.lastReviewed', 'Last reviewed')}</TableHeader>
        <TableHeader />
      </TableRow></TableHead>
      <TableBody>{evidence.map((e) => (
        <TableRow key={e.id}>
          <TableCell><Link href="#" renderIcon={Launch}>{e.title}</Link>
            {e.docStatus === 'OVERDUE' && <div><Tag type="red" size="sm">{t('qa.qms.readiness.evidence.docOverdue', '{code} is overdue for review', { code: e.code })}</Tag></div>}</TableCell>
          <TableCell><Tag type="cool-gray" size="sm">{t(kindLabel[e.kind][0], kindLabel[e.kind][1])}</Tag></TableCell>
          <TableCell>{`${e.added}, ${e.addedBy}`}</TableCell>
          <TableCell>{CAN.score && <Button kind="ghost" size="sm">{t('qa.qms.readiness.action.removeEvidence', 'Remove from item')}</Button>}</TableCell>
        </TableRow>))}</TableBody>
    </Table>
  );
}

function AddEvidenceRow({ onDone }) {
  const [kind, setKind] = useState('DOCUMENT');
  const [recordType, setRecordType] = useState('CAPA');
  return (
    <Tile>
      <RadioButtonGroup legendText={t('qa.qms.readiness.action.addEvidence', 'Add evidence')} name="ev-kind" valueSelected={kind} onChange={setKind} orientation="horizontal">
        {['DOCUMENT', 'RECORD', 'FILE', 'LINK'].map((k) => <RadioButton key={k} id={`ev-${k}`} value={k} labelText={t(`qa.qms.readiness.evidence.kind.${k}`, { DOCUMENT: 'Document', RECORD: 'OpenELIS record', FILE: 'File', LINK: 'Link' }[k])} />)}
      </RadioButtonGroup>
      {kind === 'DOCUMENT' && <ComboBox id="ev-doc" titleText={t('qa.qms.readiness.evidence.documentLabel', 'Document Library')} placeholder={t('label.testCatalog.documents.add.placeholder', 'Type 2 or more letters of a code or title')} items={['QA-SOP-002 Document control', 'HEM-SOP-004 Full blood count on the Sysmex XN-550', 'MIC-SOP-021 Blood culture processing']} />}
      {kind === 'RECORD' && <Grid narrow>
        <Column lg={4}><Dropdown id="ev-rtype" titleText={t('qa.qms.readiness.evidence.recordTypeLabel', 'Record type')} label="" items={['CAPA', 'NCE', 'EQA', 'INSTRUMENT']} selectedItem={recordType} onChange={({ selectedItem }) => setRecordType(selectedItem)} itemToString={(k) => t(`qa.qms.readiness.evidence.recordType.${k}`, { CAPA: 'CAPA', NCE: 'NCE', EQA: 'EQA enrolment', INSTRUMENT: 'Instrument' }[k])} /></Column>
        <Column lg={8}><ComboBox id="ev-record" titleText={t('qa.qms.readiness.evidence.recordLabel', 'Record')} placeholder={t('qa.qms.readiness.evidence.recordPlaceholder', 'Search by number or name')} items={['CAPA-2026-014 Pipette calibration overdue', 'CAPA-2026-021 Safety training gaps']} /></Column>
      </Grid>}
      {kind === 'FILE' && <><TextInput id="ev-title" labelText={t('qa.qms.readiness.evidence.title', 'Title')} />
        <FileUploaderDropContainer accept={['.pdf', '.png', '.jpg', '.jpeg']} labelText={t('qa.qms.readiness.evidence.dropzone', 'Drag a PDF, PNG or JPEG here or browse. Up to 10 MB.')} /></>}
      {kind === 'LINK' && <><TextInput id="ev-ltitle" labelText={t('qa.qms.readiness.evidence.title', 'Title')} />
        <TextInput id="ev-url" labelText={t('qa.qms.documentLibrary.version.field.url', 'Web address')} placeholder="https://" /></>}
      <Stack orientation="horizontal" gap={3}>
        <Button size="sm" onClick={onDone}>{t('qa.qms.readiness.evidence.add', 'Add')}</Button>
        <Button size="sm" kind="ghost" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button>
      </Stack>
    </Tile>
  );
}

/* Indicator or measured item (FR-R26 to R31), metric parameters (FR-R66), benchmark (FR-R67) */
function IndicatorItemDetail({ it }) {
  const [mapped, setMapped] = useState(it.mappedTest);
  const tn = tone({ ...it, mappedTest: mapped });
  return (
    <Stack gap={5}>
      {it.copiedFrom && <p>{t('qa.qms.readiness.item.copiedFrom', 'From {profile}, {ref}', it.copiedFrom)}</p>}
      <Grid narrow>
        <Column lg={4}><TextInput id={`val-${it.id}`} readOnly labelText={t('qa.qms.readiness.column.value', 'Value')} value={tn === 'unmapped' ? t('qa.qms.readiness.tone.noData', 'No data') : fmtValue(it)} /></Column>
        <Column lg={4}><TextInput id={`per-${it.id}`} readOnly labelText={t('qa.qms.readiness.column.period', 'Period')} value={it.period ? `${it.period[0]} to ${it.period[1]}` : `${it.periodDays} days`} /></Column>
        <Column lg={4}><NumberInput id={`tg-${it.id}`} label={t('qa.qms.readiness.column.target', 'Target')} value={it.target} step={0.1} readOnly={!CAN.manage} /></Column>
        <Column lg={4}><NumberInput id={`ac-${it.id}`} label={t('qa.qms.readiness.column.actionThreshold', 'Action threshold')} value={it.action} step={0.1} readOnly={!CAN.manage} /></Column>
      </Grid>
      <p>{t('qa.qms.readiness.item.source', 'Source: {source}', { source: it.src || '' })} {t('qa.qms.readiness.item.toneRule', 'On target at or better than the target, off target at or worse than the action threshold, near target between.')} {it.dir === 'LOWER' ? t('qa.qms.readiness.item.lowerBetter', 'Lower is better.') : t('qa.qms.readiness.item.higherBetter', 'Higher is better.')}</p>
      {it.pts === 0 && <p>{t('qa.qms.readiness.item.gatesOnly', 'This lab item gates readiness only; it does not change the score.')}</p>}
      {it.metric === 'TAT_TEST' && (
        <Grid narrow>
          <Column lg={6}><ComboBox id={`map-${it.id}`} titleText={t('qa.qms.readiness.metric.mappedTest', 'Test')} placeholder={t('qa.qms.readiness.metric.mapTest', 'Map a test')} items={['Troponin I, high sensitivity (HSTNI)', 'Troponin T (TNT)']} selectedItem={mapped} onChange={({ selectedItem }) => setMapped(selectedItem)} disabled={!CAN.manage} /></Column>
          <Column lg={4}><Dropdown id={`prio-${it.id}`} titleText={t('qa.qms.readiness.metric.priority', 'Priority')} label="" items={['STAT', 'ROUTINE', 'ALL']} initialSelectedItem="STAT" disabled={!CAN.manage} /></Column>
          <Column lg={6}><Dropdown id={`seg-${it.id}`} titleText={t('qa.qms.readiness.metric.segment', 'Time segment')} label="" items={['OVERALL', 'RECEIPT_TO_VALIDATION', 'RECEIPT_TO_RESULT']} initialSelectedItem="OVERALL" disabled={!CAN.manage} /></Column>
        </Grid>
      )}
      {tn === 'unmapped' && <InlineNotification kind="info" lowContrast hideCloseButton title={t('qa.qms.readiness.metric.mapTest', 'Map a test')} />}
      {tn === 'unavailable' && <InlineNotification kind="info" lowContrast hideCloseButton title={t('qa.qms.readiness.tone.unavailable', 'Not available in this version')} subtitle={t('qa.qms.readiness.item.unavailableBody', "This metric's source is not built yet. The item is excluded from readiness until it is.")} />}
      {it.benchmark && (
        <Tile>
          <h5>{t('qa.qms.readiness.benchmark.title', 'Benchmark')} {Number(it.benchmark.years.slice(-4)) < Number(TODAY.slice(0, 4)) - 10 && <Tag type="warm-gray" size="sm">{t('qa.qms.readiness.benchmark.old', 'Benchmark over 10 years old')}</Tag>}</h5>
          <p>{t('qa.qms.readiness.benchmark.line', '{source}, {years}, {n} laboratories: 10th percentile {p10}, median {p50}, 90th percentile {p90}', it.benchmark)}</p>
          <p>{t('qa.qms.readiness.benchmark.rule', 'Default target at the median; action threshold at the poorer-performing decile.')}</p>
          <p><Tag type="warm-gray" size="sm">{t(`qa.qms.readiness.benchmark.comparability.${it.benchmark.comparability}`, { SAME: 'Same measure', CLOSE: 'Close measure', DIFFERENT: 'Different measure' }[it.benchmark.comparability])}</Tag> {it.benchmark.note}</p>
        </Tile>
      )}
      {it.kind === 'MEASURED' && CAN.score && <div><Button kind="tertiary" size="sm" renderIcon={Add}>{t('qa.qms.readiness.action.addValue', 'Enter value')}</Button> {t('qa.qms.readiness.item.lastEntered', 'Last entered {date}; review interval {months} months', { date: it.reviewed, months: it.interval })}</div>}
    </Stack>
  );
}

/* Indicators summary (FR-R29, R30) */
function IndicatorsTable() {
  const [copying, setCopying] = useState(false);
  const inds = ITEMS.filter((i) => i.kind !== 'CHECKLIST');
  const qiRows = [{ name: 'Mean turnaround time', qi: '6 h', pathway: '4 h' }];
  return (
    <Stack gap={4}>
      <h3>{t('qa.qms.readiness.section.indicators', 'Indicators')}</h3>
      <Table size="sm">
        <TableHead><TableRow>
          <TableHeader>{t('qa.qms.readiness.column.item', 'Item')}</TableHeader><TableHeader>{t('qa.qms.readiness.column.value', 'Value')}</TableHeader>
          <TableHeader>{t('qa.qms.readiness.column.period', 'Period')}</TableHeader><TableHeader>{t('qa.qms.readiness.column.target', 'Target')}</TableHeader>
          <TableHeader>{t('qa.qms.readiness.column.actionThreshold', 'Action threshold')}</TableHeader><TableHeader>{t('qa.qms.readiness.column.status', 'Status')}</TableHeader>
        </TableRow></TableHead>
        <TableBody>{inds.map((i) => { const tn = tone(i); return (
          <TableRow key={i.id}><TableCell>{i.text}</TableCell><TableCell>{tn === 'unmapped' ? t('qa.qms.readiness.tone.noData', 'No data') : fmtValue(i)}</TableCell>
            <TableCell>{i.period ? `${i.period[0]} to ${i.period[1]}` : `${i.periodDays} days`}</TableCell><TableCell>{i.target}</TableCell><TableCell>{i.action}</TableCell><TableCell><TagT m={TONE[tn]} /></TableCell></TableRow>); })}</TableBody>
      </Table>
      {CAN.manageQi && !copying && <div><Button kind="tertiary" size="sm" onClick={() => setCopying(true)}>{t('qa.qms.readiness.action.copyTargets', 'Copy targets to QI Configuration')}</Button></div>}
      {copying && <Tile>
        <p>{t('qa.qms.readiness.copyTargets.body', "Replace these QI Configuration targets with this pathway's targets?")}</p>
        <Table size="sm"><TableHead><TableRow><TableHeader /><TableHeader>{t('qa.qms.readiness.column.item', 'Item')}</TableHeader><TableHeader>{t('qa.qms.readiness.copyTargets.columnQi', 'QI Configuration')}</TableHeader><TableHeader>{t('qa.qms.readiness.copyTargets.columnPathway', 'This pathway')}</TableHeader></TableRow></TableHead>
          <TableBody>{qiRows.map((r) => <TableRow key={r.name}><TableSelectRow id={`cp-${r.name}`} name="copy" checked onSelect={() => {}} ariaLabel={r.name} /><TableCell>{r.name}</TableCell><TableCell>{r.qi}</TableCell><TableCell>{r.pathway}</TableCell></TableRow>)}</TableBody></Table>
        <Stack orientation="horizontal" gap={3}><Button size="sm" onClick={() => setCopying(false)}>{t('qa.qms.readiness.copyTargets.action', 'Copy selected')}</Button><Button size="sm" kind="ghost" onClick={() => setCopying(false)}>{t('common.cancel', 'Cancel')}</Button></Stack>
      </Tile>}
    </Stack>
  );
}

/* Assessment request and outcome (FR-R37 to R41) */
function RequestForm({ notReadyCount, onDone }) {
  return (
    <Tile>
      <h4>{t('qa.qms.readiness.action.recordRequest', 'Record assessment request')}</h4>
      <Grid narrow>
        <Column lg={4}><DatePicker datePickerType="single" maxDate={TODAY}><DatePickerInput id="rq-date" labelText={t('qa.qms.readiness.request.date', 'Date requested')} placeholder="dd/mm/yyyy" /></DatePicker></Column>
        <Column lg={4}><TextInput id="rq-from" labelText={t('qa.qms.readiness.request.from', 'Requested from')} defaultValue="ASLM SLIPTA secretariat" /></Column>
        <Column lg={4}><DatePicker datePickerType="single"><DatePickerInput id="rq-planned" labelText={t('qa.qms.readiness.field.plannedDate', 'Planned assessment date')} placeholder="dd/mm/yyyy" /></DatePicker></Column>
        <Column lg={4}><TextInput id="rq-ref" labelText={t('qa.qms.readiness.request.reference', 'Reference number')} /></Column>
      </Grid>
      {notReadyCount > 0 && <InlineNotification kind="warning" lowContrast hideCloseButton title={t('qa.qms.readiness.request.notReady', 'This pathway is not ready: {count} blockers. You can still record the request.', { count: notReadyCount })} />}
      <Stack orientation="horizontal" gap={3}><Button size="sm" onClick={onDone}>{t('common.save', 'Save')}</Button><Button size="sm" kind="ghost" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button></Stack>
    </Tile>
  );
}

function OutcomeForm({ levels, onDone }) {
  const [outcome, setOutcome] = useState('ACCREDITED');
  const [confirming, setConfirming] = useState(false);
  const outcomeFb = { ACCREDITED: 'Accredited', NOT_ACCREDITED: 'Not accredited', POSTPONED: 'Postponed' };
  return (
    <Tile>
      <h4>{t('qa.qms.readiness.action.recordOutcome', 'Record outcome')}</h4>
      <Grid narrow>
        <Column lg={4}><DatePicker datePickerType="single"><DatePickerInput id="oc-date" labelText={t('qa.qms.readiness.outcome.date', 'Assessment date')} placeholder="dd/mm/yyyy" /></DatePicker></Column>
        <Column lg={4}><Dropdown id="oc-outcome" titleText={t('qa.qms.readiness.outcome.label', 'Outcome')} label="" items={Object.keys(outcomeFb)} selectedItem={outcome} onChange={({ selectedItem }) => setOutcome(selectedItem)} itemToString={(k) => t(`qa.qms.readiness.outcome.${k}`, outcomeFb[k])} /></Column>
        {outcome === 'ACCREDITED' && <Column lg={4}><Dropdown id="oc-level" titleText={t('qa.qms.readiness.outcome.level', 'Level awarded')} label="" items={levels} itemToString={(l) => (l ? l.name : '')} /></Column>}
        {outcome === 'ACCREDITED' && <Column lg={4}><DatePicker datePickerType="single"><DatePickerInput id="oc-until" labelText={t('qa.qms.readiness.outcome.validUntil', 'Certificate valid until')} placeholder="dd/mm/yyyy" /></DatePicker></Column>}
      </Grid>
      <TextArea id="oc-findings" labelText={t('qa.qms.readiness.outcome.findings', 'Findings summary')} maxCount={2000} enableCounter rows={2} />
      {confirming && <InlineNotification kind="info" lowContrast hideCloseButton title={t('qa.qms.readiness.outcome.bodyChange', 'This will update {body}: {changes}.', { body: 'ASLM-SLIPTA', changes: 'valid until 2026-03-13 → 2029-09-30; level 2 stars → 3 stars; reactivate' })} />}
      <Stack orientation="horizontal" gap={3}>
        <Button size="sm" onClick={() => (outcome === 'ACCREDITED' && !confirming ? setConfirming(true) : onDone())}>{t('common.save', 'Save')}</Button>
        <Button size="sm" kind="ghost" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button>
      </Stack>
    </Tile>
  );
}

function StartVersionPanel({ onDone }) {
  const rows = [['qa.qms.readiness.version.carried', 'Carried over (unchanged)', 'qa.qms.readiness.version.carriedDetail', '{count} items keep score, comment, evidence and review date', 104],
    ['qa.qms.readiness.version.changed', 'Changed', 'qa.qms.readiness.version.changedDetail', '{count} items start Not scored, previous answer shown', 13],
    ['qa.qms.readiness.version.new', 'New', 'qa.qms.readiness.version.newDetail', '{count} items start Not scored', 9],
    ['qa.qms.readiness.version.removed', 'No longer in the profile', 'qa.qms.readiness.version.removedDetail', '{count} items (kept on this pathway)', 2]];
  return (
    <Tile>
      <Grid narrow>{rows.map(([k, fb, dk, dfb, n]) => <Column key={k} lg={4}><p>{t(k, fb)}</p><p>{t(dk, dfb, { count: n })}</p></Column>)}</Grid>
      <TextInput id="nv-name" labelText={t('qa.qms.readiness.version.newName', 'New pathway name')} defaultValue="SLIPTA 2027, Version 4" />
      <p>{t('qa.qms.readiness.version.supersedeNote', 'This pathway stays open until you close it and will show "Superseded by {pathway}".', { pathway: 'SLIPTA 2027, Version 4' })}</p>
      <Stack orientation="horizontal" gap={3}><Button size="sm" onClick={onDone}>{t('qa.qms.readiness.action.startVersion', 'Start new version')}</Button><Button size="sm" kind="ghost" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button></Stack>
    </Tile>
  );
}

function AssessmentsAndReports({ p }) {
  return (
    <Grid narrow>
      <Column lg={10}>
        <h3>{t('qa.qms.readiness.section.assessments', 'Assessments')}</h3>
        <Table size="sm"><TableHead><TableRow>
          <TableHeader>{t('qa.qms.readiness.outcome.date', 'Assessment date')}</TableHeader><TableHeader>{t('qa.qms.readiness.outcome.label', 'Outcome')}</TableHeader>
          <TableHeader>{t('qa.qms.readiness.outcome.level', 'Level awarded')}</TableHeader><TableHeader>{t('qa.qms.readiness.outcome.validUntil', 'Certificate valid until')}</TableHeader>
        </TableRow></TableHead>
          <TableBody>{p.assessments.map((a) => <TableRow key={a.id}><TableCell>{a.date}</TableCell><TableCell>{t(`qa.qms.readiness.outcome.${a.outcome}`, 'Accredited')}<br /><small>{a.note}</small></TableCell><TableCell>{a.level}</TableCell><TableCell>{a.until}</TableCell></TableRow>)}</TableBody></Table>
      </Column>
      <Column lg={6}>
        <h3>{t('qa.qms.readiness.section.reports', 'Reports')}</h3>
        <Table size="sm"><TableBody>{p.reports.map((r) => <TableRow key={r.id}><TableCell>{r.date}</TableCell><TableCell>{r.by}</TableCell><TableCell>{r.score}</TableCell><TableCell><Link href="#" renderIcon={Launch}>{t('qa.qms.documentLibrary.action.open', 'Open')}</Link></TableCell></TableRow>)}</TableBody></Table>
      </Column>
    </Grid>
  );
}

/* ================================================================== */
/* 3. Profiles (/qa/qms/accreditation/profiles)  FR-R58 to R64         */
/* ================================================================== */
const PROFILE_ROWS = [
  { id: 'pf-slipta-v3', name: 'WHO AFRO SLIPTA', version: 'Version 3:2023', publisher: 'WHO AFRO with ASLM', origin: 'SHIPPED', text: 'FULL', licence: 'None stated in the document', items: '145 questions, 373 points', usedBy: ['SLIPTA 2027'], current: true },
  { id: 'pf-clia', name: 'US CLIA', version: '42 CFR Part 493', publisher: 'CMS', origin: 'SHIPPED', text: 'FULL', licence: 'US federal work, public domain', items: 'Subparts H, J, K, M', usedBy: [], current: true },
  { id: 'pf-us-qi', name: 'US quality indicator benchmarks', version: 'CAP Q-Tracks 2011-2012', publisher: 'College of American Pathologists', origin: 'SHIPPED', text: 'REFERENCES', licence: 'Published percentiles cited with attribution', items: '9 indicators', usedBy: [], current: true },
  { id: 'pf-iso', name: 'ISO 15189', version: '2022', publisher: 'ISO', origin: 'IMPORTED', importedBy: 'M. Tau', importedOn: '2026-08-12', text: 'FULL', licence: 'Single-site licence held by the laboratory', items: '168 items', usedBy: ['ISO 15189:2022 (Chemistry and Haematology)'], current: true, licensed: true },
];
export function ProfilesPage() {
  const [importing, setImporting] = useState(false);
  const [warn, setWarn] = useState(false);
  const headers = ['profile', 'version', 'publisher', 'source', 'text', 'licence', 'items', 'usedBy'].map((k) => ({ key: k, header: t(`qa.qms.profiles.column.${k}`, { profile: 'Profile', version: 'Version', publisher: 'Publisher', source: 'Source', text: 'Text', licence: 'Licence', items: 'Items', usedBy: 'Used by' }[k]) }));
  const originLabel = (r) => (r.origin === 'IMPORTED' ? t('qa.qms.profiles.source.IMPORTED', 'Imported by {user} on {date}', { user: r.importedBy, date: r.importedOn }) : t(`qa.qms.profiles.source.${r.origin}`, { SHIPPED: 'Shipped with OpenELIS', CONFIG: 'Configuration' }[r.origin]));
  return (
    <Stack gap={6}>
      <Breadcrumb noTrailingSlash>
        <BreadcrumbItem href="/">{t('home.label', 'Home')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/overview">{t('sideNav.label.qa', 'Quality Assurance')}</BreadcrumbItem>
        <BreadcrumbItem>{t('sideNav.label.qa.qms', 'QMS & Improvement')}</BreadcrumbItem>
        <BreadcrumbItem href="/qa/qms/accreditation/readiness">{t('sideNav.label.qa.qms.accreditationGroup', 'Accreditation')}</BreadcrumbItem>
        <BreadcrumbItem isCurrentPage>{t('sideNav.label.qa.qms.profiles', 'Profiles')}</BreadcrumbItem>
      </Breadcrumb>
      <div><h1>{t('qa.qms.profiles.title', 'Accreditation profiles')}</h1><p>{t('qa.qms.profiles.subtitle', 'Checklists, scoring rules and benchmarks that pathways are built from, with their sources.')}</p></div>
      {importing && (
        <Tile>
          <h4>{t('qa.qms.profiles.action.import', 'Import profile')}</h4>
          <FileUploaderDropContainer accept={['.csv']} multiple labelText={t('qa.qms.profiles.import.dropzone', 'Drag the profile file and the items file here, or browse. CSV only.')} />
          {/* Preview and Apply use the shared Import Review component (D-299). Until it ships, link to /MasterListsPage/CatalogImport. */}
          <Stack orientation="horizontal" gap={3}><Button size="sm" onClick={() => setImporting(false)}>{t('qa.qms.profiles.action.preview', 'Preview')}</Button><Button size="sm" kind="ghost" onClick={() => setImporting(false)}>{t('common.cancel', 'Cancel')}</Button></Stack>
        </Tile>
      )}
      <DataTable rows={PROFILE_ROWS.map((r) => ({ id: r.id }))} headers={headers}>
        {({ rows, getTableProps, getRowProps, getExpandHeaderProps }) => (
          <TableContainer>
            <TableToolbar><TableToolbarContent>
              <TableToolbarSearch persistent placeholder={t('qa.qms.readiness.search.placeholder', 'Search by pathway or profile')} />
              <Toggle id="pf-old" size="sm" labelText="" labelA={t('qa.qms.profiles.showNotCurrent', 'Show not current')} labelB={t('qa.qms.profiles.showNotCurrent', 'Show not current')} />
              <Button kind="tertiary" renderIcon={Download}>{t('qa.qms.profiles.action.template', 'Download template')}</Button>
              {CAN.manage && <Button renderIcon={Upload} onClick={() => setImporting(true)}>{t('qa.qms.profiles.action.import', 'Import profile')}</Button>}
            </TableToolbarContent></TableToolbar>
            <Table {...getTableProps()}>
              <TableHead><TableRow><TableExpandHeader {...getExpandHeaderProps()} />{headers.map((h) => <TableHeader key={h.key}>{h.header}</TableHeader>)}<TableHeader /></TableRow></TableHead>
              <TableBody>{rows.map((row) => {
                const r = PROFILE_ROWS.find((x) => x.id === row.id);
                return (
                  <React.Fragment key={row.id}>
                    <TableExpandRow {...getRowProps({ row })}>
                      <TableCell>{r.name} <Tag type={r.current ? 'green' : 'gray'} size="sm">{r.current ? t('qa.qms.profiles.tag.current', 'Current') : t('qa.qms.profiles.tag.notCurrent', 'Not current')}</Tag></TableCell>
                      <TableCell>{r.version}</TableCell><TableCell>{r.publisher}</TableCell><TableCell>{originLabel(r)}</TableCell>
                      <TableCell>{t(`qa.qms.profiles.text.${r.text}`, r.text === 'FULL' ? 'Full text' : 'References only')}</TableCell>
                      <TableCell>{r.licence}</TableCell><TableCell>{r.items}</TableCell>
                      <TableCell>{r.usedBy.length ? r.usedBy.map((u) => <div key={u}><Link href="#">{u}</Link></div>) : t('qa.qms.readiness.none', 'None')}</TableCell>
                      <TableCell>
                        <Button kind="ghost" size="sm" onClick={() => setWarn(!!r.licensed)}>{t('qa.qms.profiles.action.export', 'Export')}</Button>
                        {CAN.manage && <Button kind="ghost" size="sm">{r.current ? t('qa.qms.profiles.action.markNotCurrent', 'Mark not current') : t('qa.qms.profiles.action.makeCurrent', 'Make current')}</Button>}
                      </TableCell>
                    </TableExpandRow>
                    {row.isExpanded && <TableExpandedRow colSpan={headers.length + 2}>
                      {/* FR-R59: every profile-level column of FRS §17.3, then the items read-only (with benchmark columns for benchmark profiles). */}
                      <Grid narrow>{['sourceTitle', 'sourceUrl', 'sourceVersion', 'sourceDate', 'retrievedOn', 'authoredBy', 'reviewedBy'].map((k) => (
                        <Column key={k} lg={4}><TextInput id={`${r.id}-${k}`} readOnly labelText={t(`qa.qms.profiles.meta.${k}`, k)} value="…" /></Column>))}</Grid>
                    </TableExpandedRow>}
                  </React.Fragment>
                );
              })}</TableBody>
            </Table>
          </TableContainer>
        )}
      </DataTable>
      {warn && <InlineNotification kind="warning" lowContrast title={t('qa.qms.profiles.export.licensedWarning', "This profile contains requirement text under your laboratory's licence. Share it only where the licence allows.")} onClose={() => setWarn(false)} />}
    </Stack>
  );
}

/* ================================================================== */
/* 4. Accreditations held (shipped Accreditation.jsx): changes only   */
/*    FR-R48 to R51. Keep the shipped page; apply these deltas.       */
/* ================================================================== */
export function AccreditationsHeldChanges() {
  const [showInactive, setShowInactive] = useState(false);
  const [showEnded, setShowEnded] = useState(false);
  const bodies = [{ code: 'ASLM-SLIPTA', name: 'ASLM SLIPTA', level: '3 stars', expires: '2029-09-30', active: true, pathway: 'SLIPTA 2027' }, { code: 'WHO-TB-SRL', name: 'WHO TB Supranational Reference Laboratory network', level: '', expires: '2023-12-31', active: false }];
  return (
    <Stack gap={6}>
      <h1>{t('qa.qms.accreditation.title', 'Accreditations held')}</h1>
      <TableToolbar><TableToolbarContent>
        <Toggle id="ah-inactive" size="sm" labelText="" labelA={t('qa.qms.accreditation.bodies.showInactive', 'Show inactive')} labelB={t('qa.qms.accreditation.bodies.showInactive', 'Show inactive')} toggled={showInactive} onToggle={setShowInactive} />
      </TableToolbarContent></TableToolbar>
      <Table>
        <TableHead><TableRow>
          <TableHeader>{t('qa.qms.accreditation.body.column.code', 'Code')}</TableHeader>
          <TableHeader>{t('qa.qms.accreditation.body.column.level', 'Level')}</TableHeader>
          <TableHeader>{t('qa.qms.accreditation.body.column.expiresOn', 'Expires')}</TableHeader>
          <TableHeader>{t('qa.qms.accreditation.body.column.pathway', 'Pathway')}</TableHeader>
          <TableHeader />
        </TableRow></TableHead>
        <TableBody>{bodies.filter((b) => showInactive || b.active).map((b) => (
          <TableRow key={b.code}>
            <TableCell>{b.code}</TableCell><TableCell>{b.level || t('qa.qms.readiness.notSet', 'Not set')}</TableCell><TableCell>{b.expires}</TableCell>
            <TableCell>{b.pathway ? <Link href="#">{b.pathway}</Link> : t('qa.qms.readiness.none', 'None')}</TableCell>
            {/* Replaces the shipped "Delete body" (D-002). */}
            <TableCell>{CAN.manage && <Button kind="ghost" size="sm">{b.active ? t('qa.qms.accreditation.body.deactivate', 'Deactivate body') : t('qa.qms.accreditation.body.reactivate', 'Reactivate body')}</Button>}</TableCell>
          </TableRow>))}</TableBody>
      </Table>
      <TableToolbar><TableToolbarContent>
        <Toggle id="ah-ended" size="sm" labelText="" labelA={t('qa.qms.accreditation.enrollments.showEnded', 'Show ended')} labelB={t('qa.qms.accreditation.enrollments.showEnded', 'Show ended')} toggled={showEnded} onToggle={setShowEnded} />
      </TableToolbarContent></TableToolbar>
      <Table size="sm">
        <TableHead><TableRow><TableHeader>{t('qa.qms.accreditation.enrollment.column.body', 'Accrediting Body')}</TableHeader><TableHeader>{t('qa.qms.accreditation.enrollment.column.effectiveFrom', 'Effective From')}</TableHeader><TableHeader>{t('qa.qms.accreditation.enrollment.column.effectiveUntil', 'Effective until')}</TableHeader><TableHeader /></TableRow></TableHead>
        <TableBody><TableRow><TableCell>ASLM-SLIPTA</TableCell><TableCell>2024-03-14</TableCell><TableCell>{t('qa.qms.accreditation.enrollment.open', 'Open')}</TableCell>
          {/* Replaces "Remove enrollment": records Effective until (FR-R51). */}
          <TableCell>{CAN.manage && <Button kind="ghost" size="sm">{t('qa.qms.accreditation.enrollment.end', 'End enrollment')}</Button>}</TableCell></TableRow></TableBody>
      </Table>
    </Stack>
  );
}

/* ================================================================== */
/* 5. QA Overview, Inspector readiness Q5 (shipped InspectorReadiness.jsx) FR-R52 */
/* ================================================================== */
// In InspectorReadiness.jsx, when any open pathway exists, Q5's answer uses the least-ready one:
export function q5Answer(leastReady) {
  return t('qa.overview.inspector.q5.pathway', '{pathway}: {state}, {percent}% (target {target}), {count} blockers', leastReady);
}
// Tone: green when every open pathway is Ready, amber when any is Not ready, red when any accrediting body expired.
// Click target: /qa/qms/accreditation/readiness. With no open pathways, the shipped answer stays.

export default function QmsReadinessMockup() {
  const [view, setView] = useState('list');
  return view === 'list' ? <ReadinessList onOpen={() => setView('pathway')} /> : <PathwayPage />;
}

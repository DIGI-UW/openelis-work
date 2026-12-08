// QMS Part A: Document Library (SOP Management), stage 1 - developer handoff mockup
// FRS: qms-frs.md v0.3, Part A (sections 4 to 13). Part B mockup: qms-readiness-mockup.jsx
//
// Route: /qa/qms/document-library            (list; ?id=<uuid> deep-links one expanded document)
// Route: /qa/qms/document-library/coverage   (Test Coverage view)
// Route: /MasterListsPage/TestCatalogEditor/<testId>/documents  (Test Catalog editor section, key "documents" after "methods" in sectionConfig.js)
// SideNav: Quality Assurance → QMS & Improvement → Document Library (after Accreditation, order 60)
// Breadcrumb: Home / Quality Assurance / QMS & Improvement / Document Library
//
// Also exported: <ProceduresSection />, the reference-zone section added to the
// Results Entry expanded panel (ExpandedPanel.tsx) and ValidationReviewPanel.jsx.
//
// Access (FRS §6): every signed-in user can view; holders of qa.manage.documents (NEW; QA Officer and Global
// Administrator by default) see the library's edit controls. The Test Catalog editor section stays Global Administrator.
// Mock data only. Version status and "version in effect" are derived (FRS §5.2), never stored.

import React, { useMemo, useState } from 'react';
import {
  Breadcrumb, BreadcrumbItem, Grid, Column, Stack, Tile, ClickableTile,
  DataTable, TableContainer, Table, TableHead, TableRow, TableHeader, TableBody, TableCell,
  TableExpandHeader, TableExpandRow, TableExpandedRow, TableToolbar, TableToolbarContent, TableToolbarSearch,
  Pagination, Button, Tag, Toggle, ComboBox, Dropdown, TextInput, TextArea, NumberInput,
  DatePicker, DatePickerInput, RadioButtonGroup, RadioButton, FileUploaderDropContainer, FileUploaderItem,
  InlineNotification, Modal, Link, DataTableSkeleton,
} from '@carbon/react';
import { Add, Launch, Locked, Renew, Checkmark } from '@carbon/icons-react';

const t = (key, fallback) => fallback || key;

/* ------------------------------------------------------------------ */
/* Reference enums (seeded Document type list, applies-at, status)     */
/* ------------------------------------------------------------------ */
const DOC_TYPES = ['SOP', 'WORK_INSTRUCTION', 'BENCH_CARD', 'FORM', 'PACKAGE_INSERT'];
const typeLabel = (type) => t(`qa.qms.documentLibrary.type.${type}`, {
  SOP: 'SOP', WORK_INSTRUCTION: 'Work instruction', BENCH_CARD: 'Bench card', FORM: 'Form', PACKAGE_INSERT: 'Package insert',
}[type]);
const APPLIES_AT = ['PRE', 'EXAM', 'POST'];
const appliesLabel = (a) => t(`qa.qms.documentLibrary.appliesAt.${a}`, { PRE: 'Pre-examination', EXAM: 'Examination', POST: 'Post-examination' }[a]);

// Status Tag kinds follow the skill mapping: Draft=blue, Scheduled=purple, Effective=green, Superseded/Retired=gray
const STATUS = {
  DRAFT: { kind: 'blue', key: 'qa.qms.documentLibrary.status.draft', fb: 'Draft' },
  SCHEDULED: { kind: 'purple', key: 'qa.qms.documentLibrary.status.scheduled', fb: 'Scheduled' },
  EFFECTIVE: { kind: 'green', key: 'qa.qms.documentLibrary.status.effective', fb: 'Effective' },
  SUPERSEDED: { kind: 'gray', key: 'qa.qms.documentLibrary.status.superseded', fb: 'Superseded' },
  RETIRED: { kind: 'gray', key: 'qa.qms.documentLibrary.status.retired', fb: 'Retired' },
  NO_EFFECTIVE: { kind: 'gray', key: 'qa.qms.documentLibrary.status.noEffective', fb: 'No effective version' },
};
const StatusTag = ({ status }) => <Tag type={STATUS[status].kind} size="sm">{t(STATUS[status].key, STATUS[status].fb)}</Tag>;

/* ------------------------------------------------------------------ */
/* Derived logic (FRS §5.2). The backend owns these rules; the UI only */
/* renders what the API returns. Shown here so the mockup is coherent. */
/* ------------------------------------------------------------------ */
const TODAY = '2026-09-27';
const releasedDesc = (doc) => doc.versions.filter((v) => v.released).sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
export const versionInEffect = (doc, date) => {
  if (doc.retiredDate && doc.retiredDate <= date) return null;
  return releasedDesc(doc).find((v) => v.effectiveDate <= date) || null;
};
const versionStatus = (doc, v) => {
  if (!v.released) return 'DRAFT';
  if (v.effectiveDate > TODAY) return 'SCHEDULED';
  const current = versionInEffect({ ...doc, retiredDate: null }, TODAY);
  return current && current.id === v.id ? 'EFFECTIVE' : 'SUPERSEDED';
};
const docStatus = (doc) => (doc.retiredDate ? 'RETIRED' : versionInEffect(doc, TODAY) ? 'EFFECTIVE' : 'NO_EFFECTIVE');
const addMonths = (iso, m) => { const [y, mo, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + m, d)).toISOString().slice(0, 10); };
const nextReviewDue = (doc) => {
  if (!doc.reviewIntervalMonths || doc.retiredDate) return null;
  const cur = versionInEffect(doc, TODAY);
  if (!cur) return null;
  return addMonths([doc.lastReviewedDate || '', cur.effectiveDate].sort().pop(), doc.reviewIntervalMonths);
};
const reviewState = (doc) => {
  const due = nextReviewDue(doc);
  if (!due) return null;
  if (due < TODAY) return 'OVERDUE';
  if (due <= addMonths(TODAY, 3)) return 'DUE_SOON'; // 90-day window, FR-26
  return null;
};
const discontinuedOn = (doc, v) => {
  const asc = releasedDesc(doc).slice().reverse();
  const next = asc.slice(asc.findIndex((x) => x.id === v.id) + 1).find((x) => x.effectiveDate <= TODAY);
  return next ? next.effectiveDate : v.released && doc.retiredDate ? doc.retiredDate : '';
};
const versionShort = (label) => (/^[0-9]/.test(label) ? `v${label}` : label); // FR-38

/* ------------------------------------------------------------------ */
/* Mock data                                                           */
/* ------------------------------------------------------------------ */
const MOCK_DOCS = [
  {
    id: 'a1f0', code: 'HEM-SOP-004', title: 'Full blood count on the Sysmex XN-550', type: 'SOP', labUnit: 'Hematology', appliesAt: ['EXAM'],
    description: 'Sample checks, daily start-up, three-level QC, running patient samples, flag handling and smear review criteria.',
    reviewIntervalMonths: 24, lastReviewedDate: '2025-02-18', lastReviewedBy: 'M. Tau', parentCode: null,
    tests: [{ id: 't1', name: 'Full Blood Count', localCode: 'FBC' }, { id: 't2', name: 'Reticulocyte count', localCode: 'RETIC' }],
    methods: [],
    versions: [
      { id: 'v4', label: '3.0', source: 'FILE', fileName: 'HEM-SOP-004_v3.0.pdf', fileSize: '2.4 MB', released: true, effectiveDate: '2026-10-01', approvedBy: 'Dr. N. Kila', approvalDate: '2026-09-20', changeSummary: 'Smear review now triggered by the new WBC abnormal-scattergram flag; QC run twice per shift.' },
      { id: 'v3', label: '2.0', source: 'FILE', fileName: 'HEM-SOP-004_v2.0.pdf', fileSize: '2.1 MB', released: true, effectiveDate: '2025-03-01', approvedBy: 'Dr. N. Kila', approvalDate: '2025-02-18', changeSummary: 'Rewritten for XN-550 replacing the XS-1000i.' },
      { id: 'v2', label: '1.1', source: 'FILE', fileName: 'HEM-SOP-004_v1.1.pdf', fileSize: '1.6 MB', released: true, effectiveDate: '2023-06-12', approvedBy: 'Dr. J. Waim', approvalDate: '2023-06-05', changeSummary: 'Updated critical values table.' },
      { id: 'v1', label: '1.0', source: 'URL', url: 'https://intranet.cphl.health.gov.pg/qms/HEM-SOP-004-v1.0.pdf', released: true, effectiveDate: '2021-09-01', approvedBy: 'Dr. J. Waim', approvalDate: '2021-08-20', changeSummary: '' },
    ],
  },
  {
    id: 'b2e1', code: 'MIC-BC-021A', title: 'Blood culture bench card: loading and positive bottles', type: 'BENCH_CARD', labUnit: 'Microbiology', appliesAt: ['EXAM'],
    reviewIntervalMonths: 24, lastReviewedDate: '2025-01-28', lastReviewedBy: 'S. Lavu', parentCode: 'MIC-SOP-021', parentRevised: true,
    tests: [{ id: 't9', name: 'Blood culture', localCode: 'BC' }], methods: [],
    versions: [{ id: 'v1', label: '1.0', source: 'FILE', fileName: 'MIC-BC-021A_v1.0.pdf', fileSize: '0.3 MB', released: true, effectiveDate: '2025-02-01', approvedBy: 'Dr. R. Pondros', approvalDate: '2025-01-28', changeSummary: '' }],
  },
  {
    id: 'c3d2', code: 'PI-XN-550', title: 'Sysmex XN-550 instructions for use', type: 'PACKAGE_INSERT', labUnit: 'Hematology', appliesAt: ['EXAM'],
    reviewIntervalMonths: null, tests: [{ id: 't1', name: 'Full Blood Count', localCode: 'FBC' }], methods: [],
    versions: [{ id: 'v1', label: 'Rev. 12', source: 'URL', url: 'https://intranet.cphl.health.gov.pg/qms/inserts/XN-550_IFU_Rev12.pdf', released: true, effectiveDate: '2024-11-04', approvedBy: '', approvalDate: '', changeSummary: 'Manufacturer revision 12 adopted.' }],
  },
  {
    id: 'd4c3', code: 'CHEM-SOP-011', title: 'Serum electrolytes (Na, K, Cl) on the Cobas c 311 ISE module', type: 'SOP', labUnit: 'Biochemistry', appliesAt: ['EXAM'],
    reviewIntervalMonths: 24, lastReviewedDate: '2024-05-10', lastReviewedBy: 'P. Kora',
    tests: [{ id: 't4', name: 'Sodium', localCode: 'NA' }, { id: 't5', name: 'Potassium', localCode: 'K' }, { id: 't6', name: 'Chloride', localCode: 'CL' }], methods: [],
    versions: [{ id: 'v1', label: '3.2', source: 'FILE', fileName: 'CHEM-SOP-011_v3.2.pdf', fileSize: '1.2 MB', released: true, effectiveDate: '2023-11-01', approvedBy: 'Dr. N. Kila', approvalDate: '2023-10-24', changeSummary: 'ISE cleaning moved to weekly.' }],
  },
  {
    id: 'e5b4', code: 'CHEM-SOP-012', title: 'Serum creatinine on the Cobas c 311', type: 'SOP', labUnit: 'Biochemistry', appliesAt: ['EXAM'],
    reviewIntervalMonths: 24, lastReviewedDate: '2026-08-25', lastReviewedBy: 'P. Kora',
    tests: [{ id: 't7', name: 'Creatinine', localCode: 'CREA' }], methods: [{ id: 'm1', name: 'Enzymatic creatinine' }],
    versions: [
      { id: 'v2', label: '4.0', source: 'FILE', fileName: 'CHEM-SOP-012_v4.0.pdf', fileSize: '1.4 MB', released: true, effectiveDate: '2026-09-01', approvedBy: 'Dr. N. Kila', approvalDate: '2026-08-25', changeSummary: 'Switched from Jaffe to enzymatic method; eGFR now CKD-EPI 2021.' },
      { id: 'v1', label: '3.1', source: 'FILE', fileName: 'CHEM-SOP-012_v3.1.pdf', fileSize: '1.3 MB', released: true, effectiveDate: '2024-04-02', approvedBy: 'Dr. N. Kila', approvalDate: '2024-03-28', changeSummary: 'Calibration frequency changed to daily.' },
    ],
  },
  {
    id: 'f6a5', code: 'SER-SOP-008', title: 'HIV rapid testing: national three-test algorithm', type: 'SOP', labUnit: 'Serology', appliesAt: ['EXAM', 'POST'],
    reviewIntervalMonths: 24, tests: [{ id: 't12', name: 'HIV rapid test', localCode: 'HIVRT' }], methods: [],
    versions: [{ id: 'v1', label: '1.0', source: 'URL', url: 'https://docs.google.com/document/d/1xQ4hiv/edit', released: false, changeSummary: '' }],
  },
  {
    id: 'g7f6', code: 'QA-SOP-002', title: 'Manual differential white cell count', type: 'SOP', labUnit: 'Hematology', appliesAt: ['EXAM'],
    reviewIntervalMonths: 24, retiredDate: '2025-03-01', retiredReason: 'Replaced by analyser differential in HEM-SOP-004 v2.0', tests: [], methods: [],
    versions: [{ id: 'v1', label: '2.3', source: 'FILE', fileName: 'QA-SOP-002_v2.3.pdf', fileSize: '0.7 MB', released: true, effectiveDate: '2022-02-01', approvedBy: 'Dr. J. Waim', approvalDate: '2022-01-20', changeSummary: '' }],
  },
];
// Typeahead sources: in the app these are server-side searches over the full catalog (500+ tests, D-007).
const TEST_OPTIONS = [
  { id: 't1', name: 'Full Blood Count', localCode: 'FBC' }, { id: 't2', name: 'Reticulocyte count', localCode: 'RETIC' },
  { id: 't7', name: 'Creatinine', localCode: 'CREA' }, { id: 't8', name: 'Creatinine, urine', localCode: 'UCREA' },
  { id: 't4', name: 'Sodium', localCode: 'NA' }, { id: 't9', name: 'Blood culture', localCode: 'BC' },
  { id: 't12', name: 'HIV rapid test', localCode: 'HIVRT' }, { id: 't13', name: 'Xpert MTB/RIF Ultra', localCode: 'XPU' },
];
const METHOD_OPTIONS = [{ id: 'm1', name: 'Enzymatic creatinine' }, { id: 'm2', name: 'Jaffe kinetic' }, { id: 'm3', name: 'Automated haematology analyser' }];
const LAB_UNITS = ['Hematology', 'Biochemistry', 'Microbiology', 'TB Laboratory', 'Serology', 'Sample Reception'];
const testLabel = (x) => (x ? (x.localCode ? `${x.name} (${x.localCode})` : x.name) : '');
const SESSION_AUTHORITIES = ['qa.manage.documents']; // from the session (/session payload authorities)
const CAN_MANAGE_DOCUMENTS = SESSION_AUTHORITIES.includes('qa.manage.documents'); // library edit controls (FRS §6)
const IS_GLOBAL_ADMIN = true; // Admin area: Test Catalog editor Documents section and its links

/* ------------------------------------------------------------------ */
/* Open a version: PDF inline in a new tab, or the external URL        */
/* ------------------------------------------------------------------ */
const OpenVersionLink = ({ version, label }) => (
  <Link href={version.source === 'FILE' ? `/api/documents/versions/${version.id}/view` : version.url}
    target="_blank" rel="noopener noreferrer" renderIcon={Launch} size="sm">
    {label || t('qa.qms.documentLibrary.action.open', 'Open')}
  </Link>
);

/* ================================================================== */
/* 1. Document Library page                                           */
/* ================================================================== */
export function DocumentLibraryPage({ onOpenCoverage }) {
  const [docs, setDocs] = useState(MOCK_DOCS);
  const [search, setSearch] = useState('');
  const [types, setTypes] = useState([]);
  const [labUnit, setLabUnit] = useState(null);
  const [appliesAt, setAppliesAt] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [showRetired, setShowRetired] = useState(false);
  const [adding, setAdding] = useState(false);
  const [retireTarget, setRetireTarget] = useState(null);
  const [page, setPage] = useState({ page: 1, pageSize: 25 });
  const loading = false;
  const loadError = false;

  // Filter state is encoded in the URL query string (FRS §2.1); server-side search/filter/paging in the app.
  const filtered = useMemo(() => docs.filter((d) => {
    if (!showRetired && d.retiredDate) return false;
    if (search && !`${d.code} ${d.title}`.toLowerCase().includes(search.toLowerCase())) return false;
    if (types.length && !types.includes(d.type)) return false;
    if (labUnit && d.labUnit !== labUnit) return false;
    if (appliesAt && !d.appliesAt.includes(appliesAt)) return false;
    if (statusFilter === 'EFFECTIVE' && docStatus(d) !== 'EFFECTIVE') return false;
    if (statusFilter === 'NO_EFFECTIVE' && docStatus(d) !== 'NO_EFFECTIVE') return false;
    if (statusFilter === 'DUE_SOON' && reviewState(d) !== 'DUE_SOON') return false;
    if (statusFilter === 'OVERDUE' && reviewState(d) !== 'OVERDUE') return false;
    if (statusFilter === 'DRAFTS_SCHEDULED' && !d.versions.some((v) => !v.released || v.effectiveDate > TODAY)) return false;
    return true;
  }), [docs, search, types, labUnit, appliesAt, statusFilter, showRetired]);

  const active = docs.filter((d) => !d.retiredDate);
  const tiles = [
    { key: 'EFFECTIVE', label: t('qa.qms.documentLibrary.tile.effective', 'Effective documents'), value: active.filter((d) => docStatus(d) === 'EFFECTIVE').length },
    { key: 'OVERDUE', label: t('qa.qms.documentLibrary.tile.overdue', 'Overdue for review'), value: active.filter((d) => reviewState(d) === 'OVERDUE').length },
    { key: 'DRAFTS_SCHEDULED', label: t('qa.qms.documentLibrary.tile.draftsScheduled', 'Drafts and scheduled'), value: active.filter((d) => d.versions.some((v) => !v.released || v.effectiveDate > TODAY)).length },
  ];
  const updateDoc = (id, fn) => setDocs((all) => all.map((d) => (d.id === id ? fn(d) : d)));
  const clearFilters = () => { setSearch(''); setTypes([]); setLabUnit(null); setAppliesAt(null); setStatusFilter(null); };

  const headers = [
    { key: 'code', header: t('qa.qms.documentLibrary.column.code', 'Code') },
    { key: 'title', header: t('qa.qms.documentLibrary.column.title', 'Title') },
    { key: 'type', header: t('qa.qms.documentLibrary.column.type', 'Type') },
    { key: 'labUnit', header: t('qa.qms.documentLibrary.filter.labUnit', 'Lab unit') },
    { key: 'currentVersion', header: t('qa.qms.documentLibrary.column.currentVersion', 'Current version') },
    { key: 'status', header: t('qa.qms.documentLibrary.column.status', 'Status') },
    { key: 'nextReview', header: t('qa.qms.documentLibrary.column.nextReview', 'Next review') },
    { key: 'links', header: t('qa.qms.documentLibrary.column.links', 'Links') },
  ];
  const rows = filtered.map((d) => ({ id: d.id, code: d.code, title: d.title, type: d.type, labUnit: d.labUnit, currentVersion: '', status: '', nextReview: '', links: '' }));
  const byId = Object.fromEntries(filtered.map((d) => [d.id, d]));

  const renderCell = (doc, key) => {
    const cur = versionInEffect(doc, TODAY);
    switch (key) {
      case 'code': return <span className="cds--type-code-01">{doc.code}</span>;
      case 'type': return (<>
        <Tag type="outline" size="sm">{typeLabel(doc.type)}</Tag>
        {doc.type === 'PACKAGE_INSERT' && <Tag type="outline" size="sm">{t('qa.qms.documentLibrary.tag.external', 'External')}</Tag>}
      </>);
      case 'currentVersion': {
        const scheduled = doc.versions.find((v) => v.released && v.effectiveDate > TODAY);
        const draft = doc.versions.find((v) => !v.released);
        return (<Stack gap={2}>
          <span>{cur ? `${cur.label} · ${cur.effectiveDate}` : '-'}</span>
          {scheduled && <Tag type="purple" size="sm">{`${scheduled.label} · ${t(STATUS.SCHEDULED.key, 'Scheduled')} ${scheduled.effectiveDate}`}</Tag>}
          {draft && <Tag type="blue" size="sm">{`${draft.label} · ${t(STATUS.DRAFT.key, 'Draft')}`}</Tag>}
        </Stack>);
      }
      case 'status': return (<>
        <StatusTag status={docStatus(doc)} />
        {doc.parentRevised && <Tag type="warm-gray" size="sm">{t('qa.qms.documentLibrary.tag.parentRevised', 'Parent revised')}</Tag>}
      </>);
      case 'nextReview': {
        const due = nextReviewDue(doc); const rs = reviewState(doc);
        if (!doc.reviewIntervalMonths) return t('qa.qms.documentLibrary.review.notApplicable', 'Not applicable');
        return (<Stack gap={2}>
          <span>{due || '-'}</span>
          {rs === 'OVERDUE' && <Tag type="red" size="sm">{t('qa.qms.documentLibrary.review.overdue', 'Overdue')}</Tag>}
          {rs === 'DUE_SOON' && <Tag type="warm-gray" size="sm">{t('qa.qms.documentLibrary.review.dueSoon', 'Due soon')}</Tag>}
        </Stack>);
      }
      case 'links': return t('qa.qms.documentLibrary.links.summary', '{tests} tests, {methods} methods')
        .replace('{tests}', doc.tests.length).replace('{methods}', doc.methods.length);
      default: return doc[key];
    }
  };

  return (
    <Grid fullWidth>
      <Column lg={16} md={8} sm={4}>
        <Breadcrumb noTrailingSlash>
          <BreadcrumbItem href="/">{t('home.label', 'Home')}</BreadcrumbItem>
          <BreadcrumbItem href="/qa/overview">{t('sideNav.label.qa', 'Quality Assurance')}</BreadcrumbItem>
          <BreadcrumbItem>{t('sideNav.label.qa.qms', 'QMS & Improvement')}</BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>{t('sideNav.label.qa.qms.documentLibrary', 'Document Library')}</BreadcrumbItem>
        </Breadcrumb>
        <h1 className="cds--type-productive-heading-05">{t('qa.qms.documentLibrary.title', 'Document Library')}</h1>
        <p className="cds--type-body-01">{t('qa.qms.documentLibrary.subtitle', 'SOPs, bench cards, forms and package inserts, with their versions and the tests they apply to.')}</p>
      </Column>

      {/* Summary tiles (FR-2), same pattern as the shipped CAPA Register */}
      {tiles.map((tile) => (
        <Column lg={4} md={4} sm={4} key={tile.key}>
          <ClickableTile onClick={() => setStatusFilter(statusFilter === tile.key ? null : tile.key)}>
            <p className="cds--label">{tile.label}</p>
            <p className="cds--type-productive-heading-06">{tile.value}</p>
          </ClickableTile>
        </Column>
      ))}
      <Column lg={4} md={4} sm={4}>
        <ClickableTile onClick={onOpenCoverage}>
          <p className="cds--label">{t('qa.qms.documentLibrary.tile.testsWithoutSop', 'Active tests without an SOP')}</p>
          <p className="cds--type-productive-heading-06">37</p>
        </ClickableTile>
      </Column>

      <Column lg={16} md={8} sm={4}>
        {/* Filters (FR-3). Type is a filterable picker whose selections render as removable, labelled Tags (addendum: labels, not counts). */}
        <Grid condensed>
          <Column lg={4} md={4} sm={4}>
            <ComboBox id="dl-type" titleText={t('qa.qms.documentLibrary.filter.type', 'Type')} placeholder={t('qa.qms.documentLibrary.filter.type.add', 'Add type filter')}
              items={DOC_TYPES.filter((x) => !types.includes(x))} itemToString={(x) => (x ? typeLabel(x) : '')}
              selectedItem={null} onChange={({ selectedItem }) => selectedItem && setTypes([...types, selectedItem])} />
          </Column>
          <Column lg={4} md={4} sm={4}>
            <ComboBox id="dl-unit" titleText={t('qa.qms.documentLibrary.filter.labUnit', 'Lab unit')} placeholder={t('qa.qms.documentLibrary.filter.allLabUnits', 'All lab units')}
              items={LAB_UNITS} selectedItem={labUnit} onChange={({ selectedItem }) => setLabUnit(selectedItem)} />
          </Column>
          <Column lg={3} md={4} sm={4}>
            <Dropdown id="dl-applies" titleText={t('qa.qms.documentLibrary.filter.appliesAt', 'Applies at')} label={t('qa.qms.documentLibrary.filter.allStages', 'All stages')}
              items={[null, ...APPLIES_AT]} itemToString={(x) => (x ? appliesLabel(x) : t('qa.qms.documentLibrary.filter.allStages', 'All stages'))}
              selectedItem={appliesAt} onChange={({ selectedItem }) => setAppliesAt(selectedItem)} />
          </Column>
          <Column lg={3} md={4} sm={4}>
            <Dropdown id="dl-status" titleText={t('qa.qms.documentLibrary.filter.status', 'Status')} label={t('qa.qms.documentLibrary.filter.allStatuses', 'All statuses')}
              items={[null, 'EFFECTIVE', 'NO_EFFECTIVE', 'DRAFTS_SCHEDULED', 'DUE_SOON', 'OVERDUE']}
              itemToString={(x) => ({
                null: t('qa.qms.documentLibrary.filter.allStatuses', 'All statuses'),
                EFFECTIVE: t(STATUS.EFFECTIVE.key, 'Effective'),
                NO_EFFECTIVE: t(STATUS.NO_EFFECTIVE.key, 'No effective version'),
                DRAFTS_SCHEDULED: t('qa.qms.documentLibrary.tile.draftsScheduled', 'Drafts and scheduled'),
                DUE_SOON: t('qa.qms.documentLibrary.review.dueSoon', 'Due soon'),
                OVERDUE: t('qa.qms.documentLibrary.review.overdue', 'Overdue'),
              }[x])}
              selectedItem={statusFilter} onChange={({ selectedItem }) => setStatusFilter(selectedItem)} />
          </Column>
          <Column lg={2} md={4} sm={4}>
            <Toggle id="dl-retired" size="sm" labelText={t('qa.qms.documentLibrary.filter.showRetired', 'Show retired')} toggled={showRetired} onToggle={setShowRetired} hideLabel={false} labelA="" labelB="" />
          </Column>
          {types.length > 0 && (
            <Column lg={16} md={8} sm={4}>
              {types.map((x) => <Tag key={x} type="high-contrast" filter onClose={() => setTypes(types.filter((y) => y !== x))}>{typeLabel(x)}</Tag>)}
            </Column>
          )}
        </Grid>

        {loadError && <InlineNotification kind="error" lowContrast hideCloseButton title={t('qa.qms.documentLibrary.error.load', 'The Document Library could not be loaded.')}
          actions={<Button kind="ghost" size="sm" renderIcon={Renew}>{t('common.retry', 'Retry')}</Button>} />}

        {loading ? <DataTableSkeleton headers={headers} rowCount={8} /> : (
          <DataTable rows={rows} headers={headers}>
            {({ rows: dtRows, headers: dtHeaders, getTableProps, getHeaderProps, getRowProps, getExpandHeaderProps }) => (
              <TableContainer>
                <TableToolbar>
                  <TableToolbarContent>
                    <TableToolbarSearch persistent value={search} onChange={(e) => setSearch(e.target.value)}
                      placeholder={t('qa.qms.documentLibrary.search.placeholder', 'Search by code or title')} />
                    {CAN_MANAGE_DOCUMENTS && (
                      <Button kind="primary" renderIcon={Add} onClick={() => setAdding(true)}>
                        {t('qa.qms.documentLibrary.action.addDocument', 'Add document')}
                      </Button>
                    )}
                  </TableToolbarContent>
                </TableToolbar>
                <Table {...getTableProps()} size="md">
                  <TableHead>
                    <TableRow>
                      <TableExpandHeader {...getExpandHeaderProps()} />
                      {dtHeaders.map((h) => <TableHeader key={h.key} {...getHeaderProps({ header: h, isSortable: ['code', 'title', 'type', 'nextReview'].includes(h.key) })}>{h.header}</TableHeader>)}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {adding && CAN_MANAGE_DOCUMENTS && (
                      <TableRow>
                        <TableCell colSpan={headers.length + 1}>
                          <DocumentForm onCancel={() => setAdding(false)} onSave={(doc) => { setDocs([{ ...doc, id: `new-${Date.now()}`, versions: [], tests: [], methods: [] }, ...docs]); setAdding(false); }} />
                        </TableCell>
                      </TableRow>
                    )}
                    {dtRows.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={headers.length + 1}>
                          {docs.length === 0 ? (
                            <Stack gap={4}>
                              <p>{CAN_MANAGE_DOCUMENTS ? t('qa.qms.documentLibrary.empty.none', 'No documents yet') : t('qa.qms.documentLibrary.empty.viewer', 'No documents have been added to the library')}</p>
                            </Stack>
                          ) : (
                            <Stack gap={4}>
                              <p>{t('qa.qms.documentLibrary.empty.filtered', 'No documents match these filters')}</p>
                              <Button kind="ghost" size="sm" onClick={clearFilters}>{t('common.clearFilters', 'Clear filters')}</Button>
                            </Stack>
                          )}
                        </TableCell>
                      </TableRow>
                    )}
                    {dtRows.map((row) => {
                      const doc = byId[row.id];
                      return (
                        <React.Fragment key={row.id}>
                          <TableExpandRow {...getRowProps({ row })}>
                            {row.cells.map((cell) => <TableCell key={cell.id}>{renderCell(doc, cell.info.header)}</TableCell>)}
                          </TableExpandRow>
                          {row.isExpanded && (
                            <TableExpandedRow colSpan={headers.length + 1}>
                              <DocumentDetail doc={doc} allDocs={docs} onChange={(fn) => updateDoc(doc.id, fn)} onRetire={() => setRetireTarget(doc)} />
                            </TableExpandedRow>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
                <Pagination page={page.page} pageSize={page.pageSize} pageSizes={[25, 50, 100]} totalItems={filtered.length} onChange={setPage} />
              </TableContainer>
            )}
          </DataTable>
        )}
        <p className="cds--type-helper-text-01">{t('qa.qms.documentLibrary.help.externalRetention', 'Files linked from outside OpenELIS stay in your own document store. Keep retired versions there for as long as your retention policy requires.')}</p>
      </Column>

      <RetireModal doc={retireTarget} onClose={() => setRetireTarget(null)}
        onConfirm={(reason) => { updateDoc(retireTarget.id, (d) => ({ ...d, retiredDate: TODAY, retiredReason: reason })); setRetireTarget(null); }} />
    </Grid>
  );
}

/* ------------------------------------------------------------------ */
/* Add / edit document (inline row, FR-5, FR-8)                        */
/* ------------------------------------------------------------------ */
function DocumentForm({ initial = {}, onSave, onCancel }) {
  const [f, setF] = useState({ code: '', title: '', type: 'SOP', labUnit: null, appliesAt: [], reviewIntervalMonths: 24, parentCode: null, description: '', ...initial });
  const codeTaken = MOCK_DOCS.some((d) => d.code.toLowerCase() === f.code.trim().toLowerCase() && d.id !== initial.id);
  const needsInterval = !['PACKAGE_INSERT', 'FORM'].includes(f.type);
  const canHaveParent = ['BENCH_CARD', 'WORK_INSTRUCTION'].includes(f.type);
  return (
    <Stack gap={5}>
      <Grid condensed>
        <Column lg={3} md={2} sm={4}>
          <TextInput id="doc-code" labelText={t('qa.qms.documentLibrary.column.code', 'Code')} value={f.code} maxLength={30}
            invalid={codeTaken} invalidText={t('qa.qms.documentLibrary.error.codeTaken', 'Another document already uses this code')}
            onChange={(e) => setF({ ...f, code: e.target.value })} />
        </Column>
        <Column lg={7} md={6} sm={4}>
          <TextInput id="doc-title" labelText={t('qa.qms.documentLibrary.column.title', 'Title')} value={f.title} maxLength={200} onChange={(e) => setF({ ...f, title: e.target.value })} />
        </Column>
        <Column lg={3} md={4} sm={4}>
          <Dropdown id="doc-type" titleText={t('qa.qms.documentLibrary.column.type', 'Type')} label="" items={DOC_TYPES} itemToString={(x) => (x ? typeLabel(x) : '')}
            selectedItem={f.type} onChange={({ selectedItem }) => setF({ ...f, type: selectedItem })} />
        </Column>
        <Column lg={3} md={4} sm={4}>
          <ComboBox id="doc-unit" titleText={t('qa.qms.documentLibrary.field.labUnit', 'Lab unit')} items={LAB_UNITS} selectedItem={f.labUnit} onChange={({ selectedItem }) => setF({ ...f, labUnit: selectedItem })} />
        </Column>
        <Column lg={6} md={4} sm={4}>
          <fieldset className="cds--fieldset">
            <legend className="cds--label">{t('qa.qms.documentLibrary.field.appliesAt', 'Applies at')}</legend>
            {APPLIES_AT.map((a) => (
              <Tag key={a} type={f.appliesAt.includes(a) ? 'blue' : 'outline'} size="md"
                onClick={() => setF({ ...f, appliesAt: f.appliesAt.includes(a) ? f.appliesAt.filter((x) => x !== a) : [...f.appliesAt, a] })}>
                {appliesLabel(a)}
              </Tag>
            ))}
          </fieldset>
        </Column>
        {needsInterval && (
          <Column lg={3} md={4} sm={4}>
            <NumberInput id="doc-interval" label={t('qa.qms.documentLibrary.field.reviewInterval', 'Review interval (months)')} min={1} max={60} value={f.reviewIntervalMonths}
              onChange={(e, { value }) => setF({ ...f, reviewIntervalMonths: value })} />
          </Column>
        )}
        {canHaveParent && (
          <Column lg={4} md={4} sm={4}>
            <ComboBox id="doc-parent" titleText={t('qa.qms.documentLibrary.field.parent', 'Parent SOP')}
              items={MOCK_DOCS.filter((d) => d.type === 'SOP' && !d.retiredDate).map((d) => d.code)} selectedItem={f.parentCode}
              onChange={({ selectedItem }) => setF({ ...f, parentCode: selectedItem })} />
          </Column>
        )}
        <Column lg={16} md={8} sm={4}>
          <TextArea id="doc-desc" labelText={t('qa.qms.documentLibrary.field.description', 'Description')} maxCount={1000} enableCounter rows={2}
            value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </Column>
      </Grid>
      {!initial.id && <p className="cds--type-helper-text-01">{t('qa.qms.documentLibrary.addDocument.hint', 'The document is saved with no version. Add and release a version to make it effective.')}</p>}
      <Stack orientation="horizontal" gap={3}>
        <Button kind="primary" size="sm" disabled={!f.code || !f.title || codeTaken} onClick={() => onSave(f)}>{t('common.save', 'Save')}</Button>
        <Button kind="ghost" size="sm" onClick={onCancel}>{t('common.cancel', 'Cancel')}</Button>
      </Stack>
    </Stack>
  );
}

/* ------------------------------------------------------------------ */
/* Expanded document detail (FR-6, FR-12..FR-29)                       */
/* ------------------------------------------------------------------ */
function DocumentDetail({ doc, allDocs, onChange, onRetire }) {
  const [addingVersion, setAddingVersion] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmReview, setConfirmReview] = useState(false);
  const canEdit = CAN_MANAGE_DOCUMENTS && !doc.retiredDate;
  const children = allDocs.filter((d) => d.parentCode === doc.code);
  const versions = doc.versions.slice().sort((a, b) => (b.effectiveDate || '9999').localeCompare(a.effectiveDate || '9999'));
  const due = nextReviewDue(doc);

  if (editing) return <DocumentForm initial={doc} onCancel={() => setEditing(false)} onSave={(f) => { onChange((d) => ({ ...d, ...f })); setEditing(false); }} />;

  return (
    <Stack gap={6}>
      {/* Document fields */}
      <Grid condensed>
        <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.column.code', 'Code')}</p><p>{doc.code}</p></Column>
        <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.column.type', 'Type')}</p><p>{typeLabel(doc.type)}</p></Column>
        <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.labUnit', 'Lab unit')}</p><p>{doc.labUnit || '-'}</p></Column>
        <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.appliesAt', 'Applies at')}</p><p>{doc.appliesAt.map(appliesLabel).join(', ') || '-'}</p></Column>
        {doc.description && <Column lg={16} md={8} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.description', 'Description')}</p><p>{doc.description}</p></Column>}
        {doc.parentCode && <Column lg={4} md={4} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.parent', 'Parent SOP')}</p><Link href={`/qa/qms/document-library?code=${doc.parentCode}`}>{doc.parentCode}</Link></Column>}
        {children.length > 0 && <Column lg={8} md={4} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.section.children', 'Bench cards and work instructions')}</p>{children.map((c) => <Link key={c.id} href={`/qa/qms/document-library?id=${c.id}`}>{c.code}</Link>)}</Column>}
        {doc.retiredDate && <Column lg={8} md={4} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.retired', 'Retired')}</p><p>{`${doc.retiredDate} · ${doc.retiredReason}`}</p></Column>}
      </Grid>

      {doc.parentRevised && (
        <InlineNotification kind="warning" lowContrast hideCloseButton title={t('qa.qms.documentLibrary.tag.parentRevised', 'Parent revised')}
          subtitle={t('qa.qms.documentLibrary.parentRevised.body', '{parent} version {version} took effect on {date}, after this document\'s current version. Release a new version, or mark it reviewed if it still matches.')
            .replace('{parent}', doc.parentCode).replace('{version}', '4.0').replace('{date}', '2026-07-01')} />
      )}

      {/* Versions (FR-13..FR-20) */}
      <div>
        <h4 className="cds--type-productive-heading-02">{t('qa.qms.documentLibrary.section.versions', 'Versions')}</h4>
        <Table size="sm">
          <TableHead>
            <TableRow>
              {['version', 'source', null, 'effectiveDate', 'approvedBy', 'approvalDate', 'changeSummary', 'discontinued'].map((k, i) => (
                <TableHeader key={i}>{k ? t(`qa.qms.documentLibrary.version.column.${k}`, { version: 'Version', source: 'Source', effectiveDate: 'Effective date', approvedBy: 'Approved by', approvalDate: 'Approval date', changeSummary: 'Change summary', discontinued: 'Discontinued' }[k]) : t('qa.qms.documentLibrary.column.status', 'Status')}</TableHeader>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {versions.map((v) => (
              <TableRow key={v.id}>
                <TableCell>{v.label} {v.released && <Locked aria-label={t('qa.qms.documentLibrary.locked', 'Released versions cannot be changed. Add a new version instead.')} />}</TableCell>
                <TableCell>
                  <Stack orientation="horizontal" gap={3}>
                    <span>{v.source === 'FILE' ? t('qa.qms.documentLibrary.version.source.pdf', 'PDF') : t('qa.qms.documentLibrary.version.source.link', 'Link')}</span>
                    <OpenVersionLink version={v} />
                    {v.source === 'FILE' && <Link href={`/api/documents/versions/${v.id}/download`} size="sm">{t('qa.qms.documentLibrary.action.download', 'Download')}</Link>}
                    {v.fileSize && <span className="cds--type-helper-text-01">{v.fileSize}</span>}
                  </Stack>
                </TableCell>
                <TableCell><StatusTag status={versionStatus(doc, v)} /></TableCell>
                <TableCell>{v.effectiveDate || ''}</TableCell>
                <TableCell>{v.approvedBy || (doc.type === 'PACKAGE_INSERT' && v.released ? t('qa.qms.documentLibrary.version.manufacturer', 'Manufacturer') : '')}</TableCell>
                <TableCell>{v.approvalDate || ''}</TableCell>
                <TableCell>{v.changeSummary}</TableCell>
                <TableCell>
                  {v.released ? discontinuedOn(doc, v) : canEdit && (
                    <Stack orientation="horizontal" gap={3}>
                      <Button kind="ghost" size="sm">{t('common.edit', 'Edit')}</Button>
                      <Button kind="ghost" size="sm">{t('qa.qms.documentLibrary.action.release', 'Release')}</Button>
                      <Button kind="danger--ghost" size="sm">{t('qa.qms.documentLibrary.action.discardDraft', 'Discard draft')}</Button>
                    </Stack>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="cds--type-helper-text-01"><Locked /> {t('qa.qms.documentLibrary.locked', 'Released versions cannot be changed. Add a new version instead.')}</p>
        {canEdit && !addingVersion && <Button kind="tertiary" size="sm" renderIcon={Add} onClick={() => setAddingVersion(true)}>{t('qa.qms.documentLibrary.action.addVersion', 'Add version')}</Button>}
        {addingVersion && canEdit && <VersionForm doc={doc} onDone={() => setAddingVersion(false)} />}
      </div>

      {/* Links (FR-27..FR-29) */}
      <LinkBlock
        title={t('qa.qms.documentLibrary.section.linkedTests', 'Linked tests')}
        emptyText={t('qa.qms.documentLibrary.links.noTests', 'No tests linked.')}
        items={doc.tests} itemToString={testLabel} options={TEST_OPTIONS} canEdit={canEdit}
        comboLabel={t('qa.qms.documentLibrary.links.addTest', 'Link a test')}
        comboPlaceholder={t('qa.qms.documentLibrary.links.addTest.placeholder', 'Type 2 or more letters of a test name or local code')}
        onAdd={(x) => onChange((d) => ({ ...d, tests: [...d.tests, x] }))}
        onRemove={(x) => onChange((d) => ({ ...d, tests: d.tests.filter((y) => y.id !== x.id) }))} />
      <LinkBlock
        title={t('qa.qms.documentLibrary.section.linkedMethods', 'Linked methods')}
        emptyText={t('qa.qms.documentLibrary.links.noMethods', 'No methods linked.')}
        items={doc.methods} itemToString={(x) => (x ? x.name : '')} options={METHOD_OPTIONS} canEdit={canEdit}
        comboLabel={t('qa.qms.documentLibrary.links.addMethod', 'Link a method')}
        comboPlaceholder={t('qa.qms.documentLibrary.links.addMethod.placeholder', 'Type 2 or more letters of a method name')}
        onAdd={(x) => onChange((d) => ({ ...d, methods: [...d.methods, x] }))}
        onRemove={(x) => onChange((d) => ({ ...d, methods: d.methods.filter((y) => y.id !== x.id) }))} />

      {/* Review (FR-24..FR-26) */}
      <div>
        <h4 className="cds--type-productive-heading-02">{t('qa.qms.documentLibrary.section.review', 'Review')}</h4>
        {doc.reviewIntervalMonths ? (
          <Grid condensed>
            <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.reviewInterval', 'Review interval (months)')}</p><p>{doc.reviewIntervalMonths}</p></Column>
            <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.lastReviewed', 'Last reviewed')}</p><p>{doc.lastReviewedDate ? `${doc.lastReviewedDate} · ${doc.lastReviewedBy}` : '-'}</p></Column>
            <Column lg={4} md={2} sm={4}><p className="cds--label">{t('qa.qms.documentLibrary.field.nextReviewDue', 'Next review due')}</p><p>{due || '-'}</p></Column>
            <Column lg={4} md={2} sm={4}>
              {canEdit && versionInEffect(doc, TODAY) && (
                <Button kind="tertiary" size="sm" renderIcon={Checkmark} onClick={() => setConfirmReview(true)}>{t('qa.qms.documentLibrary.action.markReviewed', 'Mark reviewed, no change')}</Button>
              )}
            </Column>
          </Grid>
        ) : (
          <p>{t('qa.qms.documentLibrary.review.notApplicable', 'Not applicable')}. {doc.type === 'PACKAGE_INSERT'
            ? t('qa.qms.documentLibrary.review.notApplicable.insert', 'Package inserts are superseded when the manufacturer issues a new revision.')
            : t('qa.qms.documentLibrary.review.notApplicable.form', 'Forms are not reviewed on a schedule.')}</p>
        )}
      </div>

      {/* Row actions */}
      <Stack orientation="horizontal" gap={3}>
        <Link href={`/qa/qms/audit-trail?entity=document&id=${doc.id}`}>{t('qa.qms.documentLibrary.action.viewHistory', 'View history')}</Link>
        {canEdit && <Button kind="ghost" size="sm" onClick={() => setEditing(true)}>{t('qa.qms.documentLibrary.action.editDocument', 'Edit document')}</Button>}
        {canEdit && <Button kind="danger--tertiary" size="sm" onClick={onRetire}>{t('qa.qms.documentLibrary.action.retire', 'Retire')}</Button>}
        {CAN_MANAGE_DOCUMENTS && doc.retiredDate && <Button kind="tertiary" size="sm" onClick={() => onChange((d) => ({ ...d, retiredDate: null, retiredReason: null }))}>{t('qa.qms.documentLibrary.action.reactivate', 'Reactivate')}</Button>}
      </Stack>

      <Modal open={confirmReview} size="xs" modalHeading={t('qa.qms.documentLibrary.action.markReviewed', 'Mark reviewed, no change')}
        primaryButtonText={t('common.save', 'Save')} secondaryButtonText={t('common.cancel', 'Cancel')}
        onRequestClose={() => setConfirmReview(false)}
        onRequestSubmit={() => { onChange((d) => ({ ...d, lastReviewedDate: TODAY, lastReviewedBy: 'Current user' })); setConfirmReview(false); }}>
        <p>{t('qa.qms.documentLibrary.review.confirm', 'Record a review today with no change? The next review will be due on {date}.').replace('{date}', addMonths(TODAY, doc.reviewIntervalMonths || 24))}</p>
      </Modal>
    </Stack>
  );
}

function LinkBlock({ title, emptyText, items, itemToString, options, canEdit, comboLabel, comboPlaceholder, onAdd, onRemove }) {
  const available = options.filter((o) => !items.some((i) => i.id === o.id));
  return (
    <div>
      <h4 className="cds--type-productive-heading-02">{title}</h4>
      {items.length === 0 && <p className="cds--type-helper-text-01">{emptyText}</p>}
      {/* Labelled tags, never a bare count (addendum) */}
      {items.map((x) => canEdit
        ? <Tag key={x.id} type="gray" filter onClose={() => onRemove(x)}>{itemToString(x)}</Tag>
        : <Tag key={x.id} type="gray">{itemToString(x)}</Tag>)}
      {canEdit && (
        <ComboBox id={`${title}-add`} titleText={comboLabel} placeholder={comboPlaceholder} items={available} itemToString={itemToString}
          selectedItem={null} onChange={({ selectedItem }) => selectedItem && onAdd(selectedItem)}
          shouldFilterItem={({ item, inputValue }) => (inputValue || '').length >= 2 && itemToString(item).toLowerCase().includes(inputValue.toLowerCase())} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Add version (inline, FR-14..FR-16, FR-21..FR-23)                    */
/* ------------------------------------------------------------------ */
function VersionForm({ doc, onDone }) {
  const latest = releasedDesc(doc)[0];
  const [source, setSource] = useState('FILE');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [url, setUrl] = useState('');
  const [label, setLabel] = useState('');
  const [summary, setSummary] = useState('');
  const [effectiveDate, setEffectiveDate] = useState('');
  const [approvedBy, setApprovedBy] = useState('');
  const [approvalDate, setApprovalDate] = useState('');
  const isInsert = doc.type === 'PACKAGE_INSERT';
  const labelTaken = doc.versions.some((v) => v.label.toLowerCase() === label.trim().toLowerCase());
  const urlInvalid = source === 'URL' && url && !/^https?:\/\//i.test(url);
  const editableLink = source === 'URL' && /docs\.google\.com\/.*\/edit|(sharepoint|onedrive)\S*(\/edit|\?web=1)/i.test(url);
  const effectiveTooEarly = latest && effectiveDate && effectiveDate <= latest.effectiveDate;
  const approvalInvalid = approvalDate && (approvalDate > TODAY || (effectiveDate && approvalDate > effectiveDate));
  const hasSource = source === 'FILE' ? !!file : !!url && !urlInvalid;
  const summaryNeeded = !!latest && !summary.trim();
  const canSaveDraft = label && !labelTaken && hasSource;
  const canRelease = canSaveDraft && !summaryNeeded && effectiveDate && !effectiveTooEarly && (isInsert || (approvedBy && approvalDate)) && !approvalInvalid;

  const onFiles = (_e, { addedFiles }) => {
    const f = addedFiles[0];
    if (!f) return;
    if (!/\.pdf$/i.test(f.name) || (f.type && f.type !== 'application/pdf')) { setFile(null); setFileError(t('qa.qms.documentLibrary.error.pdfOnly', 'Only PDF files can be added to the Document Library')); return; }
    if (f.size > 10 * 1024 * 1024) { setFile(null); setFileError(t('qa.qms.documentLibrary.error.tooLarge', 'This file is larger than 10 MB')); return; }
    setFileError(null); setFile(f);
  };

  return (
    <Tile>
      <Stack gap={5}>
        <Grid condensed>
          <Column lg={3} md={2} sm={4}>
            <TextInput id="ver-label" labelText={t('qa.qms.documentLibrary.version.column.version', 'Version')} maxLength={30} value={label} onChange={(e) => setLabel(e.target.value)}
              invalid={labelTaken} invalidText={t('qa.qms.documentLibrary.error.versionTaken', 'This document already has a version with this label')} />
          </Column>
          <Column lg={13} md={6} sm={4}>
            <RadioButtonGroup legendText={t('qa.qms.documentLibrary.version.column.source', 'Source')} name="ver-source" valueSelected={source} onChange={setSource}>
              <RadioButton id="ver-src-file" value="FILE" labelText={t('qa.qms.documentLibrary.version.source.upload', 'Upload PDF')} />
              <RadioButton id="ver-src-url" value="URL" labelText={t('qa.qms.documentLibrary.version.source.url', 'External link')} />
            </RadioButtonGroup>
          </Column>
          <Column lg={16} md={8} sm={4}>
            {source === 'FILE' ? (
              <>
                {/* Reuses the OGC-811 file input and validation, restricted to PDF and 10 MB (FR-21) */}
                <FileUploaderDropContainer accept={['.pdf', 'application/pdf']} labelText={t('qa.qms.documentLibrary.upload.dropzone', 'Drag a PDF here or browse. PDF only, up to 10 MB.')} onAddFiles={onFiles} />
                {file && <FileUploaderItem name={file.name} status="edit" onDelete={() => setFile(null)} />}
                {fileError && <InlineNotification kind="error" lowContrast hideCloseButton title={fileError} />}
              </>
            ) : (
              <Stack orientation="horizontal" gap={3}>
                <TextInput id="ver-url" labelText={t('qa.qms.documentLibrary.version.field.url', 'Web address')} value={url} onChange={(e) => setUrl(e.target.value)}
                  invalid={!!urlInvalid} invalidText={t('qa.qms.documentLibrary.error.url', 'Enter a web address starting with http:// or https://')} />
                <Button kind="ghost" size="md" renderIcon={Launch} disabled={!url || !!urlInvalid} href={url} target="_blank" rel="noopener noreferrer">
                  {t('qa.qms.documentLibrary.action.testLink', 'Test link')}
                </Button>
              </Stack>
            )}
            {editableLink && !urlInvalid && (
              <InlineNotification kind="warning" lowContrast hideCloseButton title={t('qa.qms.documentLibrary.warning.editableLink', 'This link may point to a document that can still be edited. For a released version, link to a fixed copy such as a published PDF.')} />
            )}
          </Column>
          <Column lg={16} md={8} sm={4}>
            <TextArea id="ver-summary" rows={2} maxCount={1000} enableCounter labelText={t('qa.qms.documentLibrary.version.column.changeSummary', 'Change summary')} value={summary} onChange={(e) => setSummary(e.target.value)} />
          </Column>
          <Column lg={4} md={3} sm={4}>
            <DatePicker datePickerType="single" dateFormat="d/m/Y" onChange={([d]) => setEffectiveDate(d ? d.toISOString().slice(0, 10) : '')}>
              <DatePickerInput id="ver-eff" labelText={t('qa.qms.documentLibrary.version.column.effectiveDate', 'Effective date')} placeholder="dd/mm/yyyy"
                helperText={latest ? t('qa.qms.documentLibrary.version.effectiveHelper', 'Must be after {date} (version {version})').replace('{date}', latest.effectiveDate).replace('{version}', latest.label) : undefined}
                invalid={!!effectiveTooEarly} invalidText={latest ? t('qa.qms.documentLibrary.error.effectiveDate', 'The effective date must be later than {date}, the effective date of version {version}').replace('{date}', latest.effectiveDate).replace('{version}', latest.label) : ''} />
            </DatePicker>
          </Column>
          <Column lg={4} md={3} sm={4}>
            <TextInput id="ver-approver" maxLength={100} value={approvedBy} onChange={(e) => setApprovedBy(e.target.value)}
              labelText={isInsert ? t('qa.qms.documentLibrary.version.approvedByOptional', 'Approved by (optional)') : t('qa.qms.documentLibrary.version.column.approvedBy', 'Approved by')} />
          </Column>
          <Column lg={4} md={2} sm={4}>
            <DatePicker datePickerType="single" dateFormat="d/m/Y" maxDate={TODAY} onChange={([d]) => setApprovalDate(d ? d.toISOString().slice(0, 10) : '')}>
              <DatePickerInput id="ver-appr" labelText={t('qa.qms.documentLibrary.version.column.approvalDate', 'Approval date')} placeholder="dd/mm/yyyy"
                invalid={!!approvalInvalid} invalidText={t('qa.qms.documentLibrary.error.approvalDate', 'The approval date cannot be in the future or after the effective date')} />
            </DatePicker>
          </Column>
        </Grid>
        <p className="cds--type-helper-text-01">{t('qa.qms.documentLibrary.version.releaseHint', 'Effective date, Approved by and Approval date are required to release. Save as draft to finish later.')}</p>
        <Stack orientation="horizontal" gap={3}>
          <Button kind="primary" size="sm" disabled={!canRelease} onClick={onDone}>{t('qa.qms.documentLibrary.action.release', 'Release')}</Button>
          <Button kind="secondary" size="sm" disabled={!canSaveDraft} onClick={onDone}>{t('qa.qms.documentLibrary.action.saveDraft', 'Save as draft')}</Button>
          <Button kind="ghost" size="sm" onClick={onDone}>{t('common.cancel', 'Cancel')}</Button>
        </Stack>
      </Stack>
    </Tile>
  );
}

/* ------------------------------------------------------------------ */
/* Retire confirmation (destructive confirm, D-005; FR-11)             */
/* ------------------------------------------------------------------ */
function RetireModal({ doc, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  if (!doc) return null;
  return (
    <Modal open danger size="sm" modalLabel={t('qa.qms.documentLibrary.title', 'Document Library')}
      modalHeading={t('qa.qms.documentLibrary.retire.title', 'Retire {code}?').replace('{code}', doc.code)}
      primaryButtonText={t('qa.qms.documentLibrary.action.retire', 'Retire')} secondaryButtonText={t('common.cancel', 'Cancel')}
      primaryButtonDisabled={!reason.trim()} onRequestClose={onClose} onRequestSubmit={() => onConfirm(reason.trim())}>
      <Stack gap={5}>
        <p>{t('qa.qms.documentLibrary.retire.body', 'Retired documents stay in the library and remain linked to results produced while they were in effect. Staff will no longer see them on new results.')}</p>
        <TextArea id="retire-reason" rows={2} maxCount={500} enableCounter labelText={t('qa.qms.documentLibrary.retire.reason', 'Reason for retiring')} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Stack>
    </Modal>
  );
}

/* ================================================================== */
/* 2. Test Coverage view (FR-40, FR-41)                               */
/* ================================================================== */
const COVERAGE_ROWS = [
  { id: 'c1', test: 'ESR', localCode: 'ESR', labUnit: 'Hematology', sampleTypes: 'Whole blood (EDTA)', method: 'Westergren', missingInsert: false },
  { id: 'c2', test: 'Prothrombin time', localCode: 'PT', labUnit: 'Hematology', sampleTypes: 'Plasma (citrate)', method: 'Clotting, optical', missingInsert: true },
  { id: 'c3', test: 'Urea', localCode: 'UREA', labUnit: 'Biochemistry', sampleTypes: 'Serum', method: 'Urease GLDH', missingInsert: true },
  { id: 'c4', test: 'Urine culture', localCode: 'UC', labUnit: 'Microbiology', sampleTypes: 'Urine', method: 'Culture, CLED', missingInsert: false },
  { id: 'c5', test: 'Syphilis RPR', localCode: 'RPR', labUnit: 'Serology', sampleTypes: 'Serum', method: 'Card agglutination', missingInsert: true },
];
export function TestCoveragePage({ onBack }) {
  const [includeInserts, setIncludeInserts] = useState(false);
  const [search, setSearch] = useState('');
  const [labUnit, setLabUnit] = useState(null);
  const headers = [
    { key: 'test', header: t('qa.qms.documentLibrary.coverage.column.test', 'Test') },
    { key: 'localCode', header: t('qa.qms.documentLibrary.coverage.column.localCode', 'Local code') },
    { key: 'labUnit', header: t('qa.qms.documentLibrary.filter.labUnit', 'Lab unit') },
    { key: 'sampleTypes', header: t('qa.qms.documentLibrary.coverage.column.sampleTypes', 'Sample types') },
    { key: 'method', header: t('qa.qms.documentLibrary.coverage.column.method', 'Method') },
    { key: 'missing', header: t('qa.qms.documentLibrary.coverage.column.missing', 'Missing') },
    { key: 'action', header: '' },
  ];
  const rows = COVERAGE_ROWS.filter((r) => (!search || `${r.test} ${r.localCode}`.toLowerCase().includes(search.toLowerCase())) && (!labUnit || r.labUnit === labUnit));
  return (
    <Grid fullWidth>
      <Column lg={16} md={8} sm={4}>
        <Breadcrumb noTrailingSlash>
          <BreadcrumbItem href="/">{t('home.label', 'Home')}</BreadcrumbItem>
          <BreadcrumbItem href="/qa/overview">{t('sideNav.label.qa', 'Quality Assurance')}</BreadcrumbItem>
          <BreadcrumbItem>{t('sideNav.label.qa.qms', 'QMS & Improvement')}</BreadcrumbItem>
          <BreadcrumbItem href="/qa/qms/document-library">{t('sideNav.label.qa.qms.documentLibrary', 'Document Library')}</BreadcrumbItem>
          <BreadcrumbItem isCurrentPage>{t('qa.qms.documentLibrary.coverage.title', 'Test Coverage')}</BreadcrumbItem>
        </Breadcrumb>
        <h1 className="cds--type-productive-heading-05">{t('qa.qms.documentLibrary.coverage.title', 'Test Coverage')}</h1>
        <p>{t('qa.qms.documentLibrary.coverage.subtitle', 'Active tests with no SOP linked directly or through their method.')} <Link onClick={onBack}>{t('qa.qms.documentLibrary.coverage.back', 'Back to Document Library')}</Link></p>
        <DataTable rows={rows} headers={headers}>
          {({ rows: dtRows, headers: dtHeaders, getTableProps, getHeaderProps }) => (
            <TableContainer>
              <TableToolbar>
                <TableToolbarContent>
                  <TableToolbarSearch persistent value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('qa.qms.documentLibrary.search.placeholder', 'Search by code or title')} />
                  <ComboBox id="cov-unit" placeholder={t('qa.qms.documentLibrary.filter.allLabUnits', 'All lab units')} items={LAB_UNITS} selectedItem={labUnit} onChange={({ selectedItem }) => setLabUnit(selectedItem)} />
                  <Toggle id="cov-inserts" size="sm" labelText={t('qa.qms.documentLibrary.coverage.includeInserts', 'Include tests without a package insert')} toggled={includeInserts} onToggle={setIncludeInserts} labelA="" labelB="" />
                </TableToolbarContent>
              </TableToolbar>
              <Table {...getTableProps()} size="md">
                <TableHead><TableRow>{dtHeaders.map((h) => <TableHeader key={h.key} {...getHeaderProps({ header: h })}>{h.header}</TableHeader>)}</TableRow></TableHead>
                <TableBody>
                  {dtRows.length === 0 && <TableRow><TableCell colSpan={headers.length}>{t('qa.qms.documentLibrary.coverage.empty', 'Every active test has a linked SOP.')}</TableCell></TableRow>}
                  {dtRows.map((row) => {
                    const r = COVERAGE_ROWS.find((x) => x.id === row.id);
                    return (
                      <TableRow key={row.id}>
                        <TableCell>{r.test}</TableCell><TableCell>{r.localCode}</TableCell><TableCell>{r.labUnit}</TableCell>
                        <TableCell>{r.sampleTypes}</TableCell><TableCell>{r.method}</TableCell>
                        <TableCell>
                          <Tag type="red" size="sm">{typeLabel('SOP')}</Tag>
                          {includeInserts && r.missingInsert && <Tag type="warm-gray" size="sm">{typeLabel('PACKAGE_INSERT')}</Tag>}
                        </TableCell>
                        <TableCell>{IS_GLOBAL_ADMIN && <Link href={`/MasterListsPage/TestCatalogEditor/${r.id}/documents`}>{t('qa.qms.documentLibrary.coverage.linkSop', 'Link SOP')}</Link>}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              <Pagination page={1} pageSize={25} pageSizes={[25, 50, 100]} totalItems={37} />
            </TableContainer>
          )}
        </DataTable>
      </Column>
    </Grid>
  );
}

/* ================================================================== */
/* 3. Test Catalog editor, Documents section (FR-30, FR-31)           */
/*    Rendered inside TestCatalogEditor for section key "documents".  */
/* ================================================================== */
export function TestCatalogDocumentsSection({ test = { id: 't1', name: 'Full Blood Count', methodName: 'Automated haematology analyser' } }) {
  const [direct, setDirect] = useState(MOCK_DOCS.filter((d) => d.tests.some((x) => x.id === test.id)));
  const viaMethod = [{ id: 'm-doc', code: 'HEM-SOP-010', title: 'Automated haematology analyser: maintenance and calibration', type: 'SOP', versions: [{ id: 'x', label: '1.2', source: 'FILE', released: true, effectiveDate: '2025-05-05' }], appliesAt: ['EXAM'] }];
  const available = MOCK_DOCS.filter((d) => !d.retiredDate && !direct.some((x) => x.id === d.id));
  const Row = ({ doc, via }) => {
    const cur = versionInEffect(doc, TODAY);
    return (
      <TableRow>
        <TableCell>{doc.code}</TableCell>
        <TableCell>{doc.title}</TableCell>
        <TableCell><Tag type="outline" size="sm">{typeLabel(doc.type)}</Tag></TableCell>
        <TableCell>{cur ? `${cur.label} · ${cur.effectiveDate}` : '-'}</TableCell>
        <TableCell><StatusTag status={docStatus(doc)} /></TableCell>
        <TableCell>
          {via ? (<>
            {t('label.testCatalog.documents.viaMethod', 'Method: {method}').replace('{method}', via)}
            <p className="cds--type-helper-text-01">{t('label.testCatalog.documents.methodReadOnly', 'Linked through the method. Change it in the Document Library.')}</p>
          </>) : t('label.testCatalog.documents.viaTest', 'This test')}
        </TableCell>
        <TableCell>
          <Stack orientation="horizontal" gap={3}>
            {cur && <OpenVersionLink version={cur} />}
            {!via && IS_GLOBAL_ADMIN && <Button kind="ghost" size="sm" onClick={() => setDirect(direct.filter((x) => x.id !== doc.id))}>{t('label.testCatalog.documents.unlink', 'Unlink')}</Button>}
          </Stack>
        </TableCell>
      </TableRow>
    );
  };
  return (
    <Stack gap={5}>
      <h2 className="cds--type-productive-heading-03">{t('label.testCatalog.section.documents', 'Documents')}</h2>
      <p>{t('label.testCatalog.documents.intro', 'Documents staff can open from Results Entry and Validation for this test. Forms are listed here but not shown on results.')}</p>
      <Table size="md">
        <TableHead>
          <TableRow>
            <TableHeader>{t('qa.qms.documentLibrary.column.code', 'Code')}</TableHeader>
            <TableHeader>{t('qa.qms.documentLibrary.column.title', 'Title')}</TableHeader>
            <TableHeader>{t('qa.qms.documentLibrary.column.type', 'Type')}</TableHeader>
            <TableHeader>{t('qa.qms.documentLibrary.column.currentVersion', 'Current version')}</TableHeader>
            <TableHeader>{t('qa.qms.documentLibrary.column.status', 'Status')}</TableHeader>
            <TableHeader>{t('label.testCatalog.documents.linkedVia', 'Linked via')}</TableHeader>
            <TableHeader />
          </TableRow>
        </TableHead>
        <TableBody>
          {direct.map((d) => <Row key={d.id} doc={d} />)}
          {viaMethod.map((d) => <Row key={d.id} doc={d} via={test.methodName} />)}
          {direct.length === 0 && viaMethod.length === 0 && (
            <TableRow><TableCell colSpan={7}>
              <p>{t('label.testCatalog.documents.empty', 'No documents are linked to this test.')}</p>
              {IS_GLOBAL_ADMIN && <p className="cds--type-helper-text-01">{t('label.testCatalog.documents.empty.hint', 'Link the SOP and package insert so staff can open them from Results Entry and Validation.')}</p>}
            </TableCell></TableRow>
          )}
        </TableBody>
      </Table>
      {IS_GLOBAL_ADMIN && (
        <ComboBox id="tc-doc-add" titleText={t('label.testCatalog.documents.add', 'Link a document')} placeholder={t('label.testCatalog.documents.add.placeholder', 'Type 2 or more letters of a code or title')}
          items={available} itemToString={(d) => (d ? `${d.code} · ${d.title}` : '')} selectedItem={null}
          onChange={({ selectedItem }) => selectedItem && setDirect([...direct, selectedItem])} />
      )}
    </Stack>
  );
}

/* ================================================================== */
/* 4. Procedures section for Results Entry and Validation (FR-32..39) */
/*    Built like the shipped reference-zone sections in               */
/*    orderContextSections.tsx: collapsible, summary when collapsed,  */
/*    remembered open state (sectionLayout id "procedures"),          */
/*    rendered only when there is content.                            */
/* ================================================================== */
const STAGE_ORDER = { EXAM: 0, PRE: 1, POST: 2 };
export function resolveProcedures({ testId, methodName, resultDate, docs = MOCK_DOCS }) {
  const date = resultDate || TODAY; // unsaved row: versions in effect today (FR-35)
  const linked = docs.filter((d) => d.type !== 'FORM' && (d.tests.some((x) => x.id === testId) || d.methods.some((m) => m.name === methodName)));
  return linked
    .map((d) => {
      const then = versionInEffect(d, date);
      if (!then && d.retiredDate && d.retiredDate <= date) return null; // retired before the result: excluded (FR-33)
      const earliest = releasedDesc(d).slice(-1)[0];
      const shown = then || earliest; // not in effect on the result date: show earliest released (FR-37)
      if (!shown) return null;
      const now = versionInEffect(d, TODAY);
      return { doc: d, version: shown, notInEffect: !then, newer: then && now && now.id !== then.id ? now : null };
    })
    .filter(Boolean)
    .sort((a, b) => (Math.min(...a.doc.appliesAt.map((x) => STAGE_ORDER[x]), 3) - Math.min(...b.doc.appliesAt.map((x) => STAGE_ORDER[x]), 3)) || a.doc.code.localeCompare(b.doc.code));
}

export function ProceduresSection({ testId, methodName, resultDate, open, onToggle }) {
  const items = resolveProcedures({ testId, methodName, resultDate });
  if (items.length === 0) return null; // FR-39
  const newerCount = items.filter((i) => i.newer).length;
  const summary = [
    t('label.results.procedures.summary', '{count} procedures: {list}')
      .replace('{count}', items.length)
      .replace('{list}', items.slice(0, 3).map((i) => `${i.doc.code} ${versionShort(i.version.label)}`).join(', ')),
    newerCount ? t('label.results.procedures.summary.newer', '({count} newer version in effect)').replace('{count}', newerCount) : '',
  ].join(' ').trim();

  return (
    <div className="unifiedRefSection" data-testid="procedures-section">
      <Button kind="ghost" size="sm" onClick={() => onToggle(!open)} aria-expanded={open}>
        <strong>{t('label.results.procedures', 'Procedures')}</strong>
        {!open && <span className="unifiedRefSectionSummary">{summary}</span>}
      </Button>
      {open && (
        <Table size="sm">
          <TableHead>
            <TableRow>
              <TableHeader>{t('qa.qms.documentLibrary.column.code', 'Code')}</TableHeader>
              <TableHeader>{t('qa.qms.documentLibrary.column.title', 'Title')}</TableHeader>
              <TableHeader>{t('qa.qms.documentLibrary.column.type', 'Type')}</TableHeader>
              <TableHeader>{t('qa.qms.documentLibrary.version.column.version', 'Version')}</TableHeader>
              <TableHeader />
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map(({ doc, version, newer, notInEffect }) => (
              <TableRow key={doc.id}>
                <TableCell>{doc.code}</TableCell>
                <TableCell>
                  {doc.title}
                  {newer && <Tag type="warm-gray" size="sm">{t('label.results.procedures.newer', 'Newer version in effect: {version}').replace('{version}', newer.label)}</Tag>}
                  {notInEffect && <Tag type="gray" size="sm">{t('label.results.procedures.notInEffect', 'Not in effect on {date}').replace('{date}', resultDate)}</Tag>}
                </TableCell>
                <TableCell><Tag type="outline" size="sm">{typeLabel(doc.type)}</Tag></TableCell>
                <TableCell>{version.label} · {t('label.results.procedures.effective', 'Effective {date}').replace('{date}', version.effectiveDate)}</TableCell>
                <TableCell>
                  <Stack orientation="horizontal" gap={3}>
                    <OpenVersionLink version={version} />
                    {newer && <OpenVersionLink version={newer} label={t('label.results.procedures.openCurrent', 'Open current')} />}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Demo harness: validation example from the FRS (AC-16 pattern)       */
/* ------------------------------------------------------------------ */
export default function DocumentLibraryMockup() {
  const [view, setView] = useState('library');
  const [procOpen, setProcOpen] = useState(true);
  if (view === 'coverage') return <TestCoveragePage onBack={() => setView('library')} />;
  return (
    <Stack gap={7}>
      <DocumentLibraryPage onOpenCoverage={() => setView('coverage')} />
      <TestCatalogDocumentsSection />
      {/* Validation: creatinine result completed 2026-08-12, method Jaffe kinetic; CHEM-SOP-012 v3.1 shown with "Newer version in effect: 4.0" */}
      <ProceduresSection testId="t7" methodName="Jaffe kinetic" resultDate="2026-08-12" open={procOpen} onToggle={setProcOpen} />
    </Stack>
  );
}

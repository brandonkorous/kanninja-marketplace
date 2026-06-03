#!/usr/bin/env node
// kanNINJA — seed the directory-review test account + exercise the 42 tools.
// One pass against the live remote at mcp.kanninja.com — every category of
// tool gets fired at least once. Failures are caught per-call and reported
// at the end, so the seed survives an unexpected schema mismatch.
//
//   KANNINJA_TEST_KEY=ninja_live_... node seed-review-account.mjs

const URL = 'https://mcp.kanninja.com/mcp';
const KEY = process.env.KANNINJA_TEST_KEY;
if (!KEY) { console.error('KANNINJA_TEST_KEY is required'); process.exit(1); }

let rpcId = 0;
const passed = [];
const failed = [];

function parseSse(text) {
  const m = text.match(/^data:\s*(.+)$/m);
  if (!m) throw new Error(`No JSON-RPC payload in response: ${text.slice(0, 200)}`);
  return JSON.parse(m[1]);
}

async function rpc(method, params) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method, params }),
  });
  if (!res.ok) throw new Error(`${method} HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const parsed = parseSse(await res.text());
  if (parsed.error) throw new Error(`${method}: ${parsed.error.message}`);
  return parsed.result;
}

async function tool(name, args = {}) {
  const result = await rpc('tools/call', { name, arguments: args });
  const text = result.content?.[0]?.text;
  if (result.isError) throw new Error(text || 'tool reported isError');
  if (!text) return result;
  try { return JSON.parse(text); } catch { return text; }
}

async function step(label, fn) {
  try {
    const r = await fn();
    passed.push(label);
    console.log(`  PASS  ${label}`);
    return r;
  } catch (e) {
    failed.push({ label, error: e.message });
    console.log(`  FAIL  ${label}  -- ${e.message}`);
    return null;
  }
}

// ============ connect ============
console.log('\n== Connect ==');
await step('initialize', () => rpc('initialize', {
  protocolVersion: '2025-06-18',
  capabilities: {},
  clientInfo: { name: 'kanninja-seeder', version: '1.0' },
}));
const tl = await step('tools/list', () => rpc('tools/list'));
console.log(`  -> ${tl?.tools?.length ?? '?'} tools advertised`);

// ============ pre-state reads ============
console.log('\n== Read tools ==');
const initial = await step('list_boards (initial)', () => tool('list_boards'));
await step('get_my_work', () => tool('get_my_work'));
await step('list_connected_integrations', () => tool('list_connected_integrations'));
await step('list_available_providers', () => tool('list_available_providers'));
await step('get_integration_events', () => tool('get_integration_events'));

// ============ idempotent reset ============
// Delete any prior seeded dojos so the script is safely re-runnable.
const RESET_TITLES = new Set([
  'Acme Web App',
  'Q4 Marketing',
  'Throwaway — bulk and destructive test',
  'Throwaway — bulk and destructive test (renamed)',
]);
const stale = (Array.isArray(initial) ? initial : []).filter((b) => b?.title && RESET_TITLES.has(b.title));
if (stale.length) {
  console.log(`\n== Reset (idempotent) ==`);
  for (const b of stale) {
    await step(`reset: delete "${b.title}"`, () => tool('delete_board', { boardId: b.id }));
  }
}

// ============ Dojo 1: atomic build ============
console.log('\n== Dojo 1: Acme Web App (atomic build) ==');
const b1 = await step('create_board (Acme Web App)', () => tool('create_board', {
  title: 'Acme Web App',
  description: 'Customer-facing dashboard rebuild — performance and visual refresh.',
}));
const B1 = b1?.id;
const ME = b1?.userId;  // The authenticated user's profile id — used for self-assign.

const lists = [];
if (B1) for (const title of ['Backlog', 'In Progress', 'Review', 'Done']) {
  const l = await step(`create_list (${title})`, () => tool('create_list', { boardId: B1, title }));
  if (l?.id) lists.push({ id: l.id, title });
}

const seed1 = [
  { i: 0, title: 'Audit current dashboard performance', description: 'Measure load times. Identify bottlenecks.' },
  { i: 0, title: 'Spec the new schema' },
  { i: 0, title: 'Pick chart library', description: 'Compare ECharts vs Highcharts.' },
  { i: 1, title: 'Wire up the chart library', description: 'Replace recharts with Apache ECharts.', priority: 'high' },
  { i: 1, title: 'Build the metric cards component' },
  { i: 2, title: 'Onboarding flow copy review' },
  { i: 2, title: 'Hanko design pass on the settings page' },
  { i: 3, title: 'Pick the design system', description: 'Hanko it is.' },
];
const cards = [];
if (lists.length === 4) for (const c of seed1) {
  const t = await step(`create_task (${c.title.slice(0, 36)})`, () => tool('create_task', {
    boardId: B1, listId: lists[c.i].id, title: c.title,
    ...(c.description && { description: c.description }),
    ...(c.priority && { priority: c.priority }),
  }));
  if (t?.id) cards.push(t.id);
}

const labels = [];
if (B1) for (const [name, color] of [['perf', '#ff6b6b'], ['design', '#4ecdc4'], ['blocked', '#ffe66d']]) {
  const l = await step(`create_label (${name})`, () => tool('create_label', { boardId: B1, name, color }));
  if (l?.id) labels.push(l.id);
}

if (cards[0] && labels[0]) await step('add_label (perf)', () => tool('add_label', { boardId: B1, cardId: cards[0], labelId: labels[0] }));
if (cards[1] && labels[1]) await step('add_label (design)', () => tool('add_label', { boardId: B1, cardId: cards[1], labelId: labels[1] }));
if (cards[0]) await step('add_comment (Kata 1)', () => tool('add_comment', { boardId: B1, cardId: cards[0], content: 'Profiling on staging shows 4.2s LCP. Targeting under 2s.' }));
if (cards[3]) await step('add_comment (Kata 4)', () => tool('add_comment', { boardId: B1, cardId: cards[3], content: 'ECharts integration looks clean — finishing the wrapper today.' }));

if (cards[1]) for (const t of ['Define columns and types', 'Add Drizzle migration', 'Backfill from old table']) {
  await step(`add_checklist_item (${t.slice(0, 22)})`, () => tool('add_checklist_item', { boardId: B1, cardId: cards[1], title: t }));
}

if (cards[1] && ME) await step('assign_task (self)', () => tool('assign_task', { boardId: B1, cardId: cards[1], assigneeId: ME }));
if (cards[3]) await step('set_due_date (+7d)', () => tool('set_due_date', {
  boardId: B1, cardId: cards[3], dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
}));
if (cards[0]) await step('update_task (sharpen)', () => tool('update_task', {
  boardId: B1, cardId: cards[0], title: 'Audit current dashboard performance (instrumented)',
}));
if (cards[0] && lists[1]) await step('move_task (Backlog->In Progress)', () => tool('move_task', {
  // orderIndex is a fractional-index string — 'z' places the card at the end of the target column.
  boardId: B1, cardId: cards[0], listId: lists[1].id, orderIndex: 'z',
}));
if (cards[4]) await step('duplicate_card', () => tool('duplicate_card', { boardId: B1, cardId: cards[4] }));

// ============ reads on Dojo 1 ============
console.log('\n== Reads on Dojo 1 ==');
if (B1) await step('get_board (Dojo 1)', () => tool('get_board', { boardId: B1 }));
if (B1) await step('list_tasks (Dojo 1)', () => tool('list_tasks', { boardId: B1 }));
if (B1 && cards[0]) await step('get_task (Kata 1)', () => tool('get_task', { boardId: B1, cardId: cards[0] }));
if (B1 && cards[0]) await step('list_comments (Kata 1)', () => tool('list_comments', { boardId: B1, cardId: cards[0] }));
if (B1 && cards[1]) await step('list_checklist (Kata 2)', () => tool('list_checklist', { boardId: B1, cardId: cards[1] }));
if (B1) await step('list_labels (Dojo 1)', () => tool('list_labels', { boardId: B1 }));
await step('search ("dashboard")', () => tool('search', { query: 'dashboard' }));

// ============ Dojo 2: composite ============
console.log('\n== Dojo 2: Q4 Marketing (create_board_with_structure) ==');
await step('create_board_with_structure', () => tool('create_board_with_structure', {
  title: 'Q4 Marketing',
  description: 'Holiday campaign and product launches.',
  labels: [
    { name: 'campaign', color: '#9b59b6' },
    { name: 'asset', color: '#3498db' },
  ],
  lists: [
    { title: 'Ideas', cards: [
      { title: 'Holiday gift guide email', labels: ['campaign'] },
      { title: 'Pricing landing page refresh' },
    ]},
    { title: 'Shipping', cards: [
      { title: 'Black Friday banner', labels: ['asset'] },
      { title: 'Webinar topic + speaker' },
    ]},
    { title: 'Shipped', cards: [
      { title: 'Q3 retrospective post' },
    ]},
  ],
}));

// ============ Dojo 3: throwaway (bulk + destructive coverage) ============
console.log('\n== Dojo 3: throwaway (bulk + destructive) ==');
const b3 = await step('create_board (throwaway)', () => tool('create_board', {
  title: 'Throwaway — bulk and destructive test',
  description: 'Created to exercise bulk_create_tasks and delete_*.',
}));
const B3 = b3?.id;
let L3;
if (B3) {
  const l = await step('create_list (Inbox)', () => tool('create_list', { boardId: B3, title: 'Inbox' }));
  L3 = l?.id;
}
if (B3 && L3) {
  await step('bulk_create_tasks (5)', () => tool('bulk_create_tasks', {
    boardId: B3,
    cards: [
      { listId: L3, title: 'Bulk one' },
      { listId: L3, title: 'Bulk two' },
      { listId: L3, title: 'Bulk three' },
      { listId: L3, title: 'Bulk four' },
      { listId: L3, title: 'Bulk five' },
    ],
  }));
}
if (B3) await step('update_board (rename)', () => tool('update_board', {
  boardId: B3, title: 'Throwaway — bulk and destructive test (renamed)',
}));
if (B3) await step('delete_board (throwaway)', () => tool('delete_board', { boardId: B3 }));

// ============ final state ============
console.log('\n== Final state ==');
const fb = await step('list_boards (final)', () => tool('list_boards'));
console.log(`  -> ${Array.isArray(fb) ? fb.length : '?'} dojos remain`);

// ============ summary ============
console.log(`\n== Summary ==`);
console.log(`Passed: ${passed.length}   Failed: ${failed.length}`);
if (failed.length) {
  console.log('\nFailures:');
  for (const f of failed) console.log(`  - ${f.label}\n      ${f.error}`);
}

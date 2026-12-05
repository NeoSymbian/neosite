// SPDX-License-Identifier: Apache-2.0
// Guards the roadmap: ids, references into the docs data, phase order, and states that agree with dependencies.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PHASES, PARTS, STAGES, RESOLVED, STATES, WHERE_LABEL, AS_OF, DOCS_STATE_LABEL, counts, phaseState, docUrl,
  docsStage, resolve } from '../assets/roadmap.js';
import { BOARD, DOC_PATHS } from '../assets/docs-data.js';

const byId = new Map(RESOLVED.map(s => [s.id, s]));
const partIds = new Set(PARTS.map(p => p.id));
const docPaths = new Set(DOC_PATHS);

test('ids are unique and every field is known', () => {
  assert.equal(byId.size, STAGES.length, 'duplicate stage id');
  assert.deepEqual(PHASES.map(p => p.n), PHASES.map((_, i) => i + 1), 'phases numbered 1..n in order');
  assert.match(AS_OF, /^\d{4}-\d{2}-\d{2}$/);
  for (const s of RESOLVED) {
    assert.ok(partIds.has(s.part), `${s.id}: unknown part ${s.part}`);
    assert.ok(PHASES.some(p => p.n === s.phase), `${s.id}: unknown phase ${s.phase}`);
    assert.ok(STATES.includes(s.state), `${s.id}: unknown state ${s.state}`);
    assert.ok(s.where in WHERE_LABEL, `${s.id}: unknown where ${s.where}`);
    assert.ok(s.date === '' || /^\d{4}-\d{2}-\d{2}$/.test(s.date), `${s.id}: date ${s.date}`);
    assert.ok(!s.date || s.date <= AS_OF, `${s.id}: date after AS_OF`);
    assert.ok(s.title && s.doc && Array.isArray(s.after), `${s.id}: missing title, doc or after`);
  }
  for (const p of PARTS) assert.ok(STAGES.some(s => s.part === p.id), `part ${p.id} has no stages`);
});

test('every reference names one docs stage; only finished history has a fixed state', () => {
  for (const s of STAGES) {
    if (s.from) {
      assert.ok(s.from.length, `${s.id}: empty from`);
      assert.ok(!('state' in s) && !('date' in s) && !('doc' in s), `${s.id}: from and a fixed state/date/doc`);
      for (const ref of s.from) assert.ok(docsStage(ref), `${s.id}: '${ref}' is not one docs stage (unknown, or used by several docs: write 'doc:ID')`);
    } else {
      assert.equal(s.state, 'done', `${s.id}: no docs stage, so it must be finished history`);
    }
  }
});

test('the docs data is well formed and every doc path exists', () => {
  assert.ok(BOARD.length >= 5 && DOC_PATHS.length > 0);
  for (const area of BOARD) for (const st of area.stages) {
    assert.ok(st.state in DOCS_STATE_LABEL, `${st.id}: docs state ${st.state}`);
    assert.ok(docPaths.has(st.doc), `${st.id}: ${st.doc} not in DOC_PATHS`);
  }
  for (const s of RESOLVED) if (!/^https?:/.test(s.doc)) assert.ok(docPaths.has(s.doc), `${s.id}: doc ${s.doc} not in the docs`);
  for (const p of PARTS) assert.ok(docPaths.has(p.doc.replace(/^.*\/blob\/main\//, '')), `part ${p.id}: ${p.doc}`);
});

test('resolve: state, date and doc from the docs stages', () => {
  const one = docsStage('M1');
  assert.deepEqual(resolve({ id: 't', from: ['M1'] }), { id: 't', from: ['M1'], state: 'done', date: one.updated, doc: one.doc });
  // OP13 is done; with OP14 open the pair is in progress
  assert.equal(resolve({ id: 't', from: ['OP13', 'OP14'] }).state, docsStage('OP14').state === 'done' ? 'done' : 'progress');
});

test('dependencies exist, never point to a later phase, and have no cycles', () => {
  for (const s of RESOLVED) {
    for (const a of s.after) {
      const dep = byId.get(a);
      assert.ok(dep, `${s.id}: unknown dependency ${a}`);
      assert.ok(dep.phase <= s.phase, `${s.id} (phase ${s.phase}) depends on ${a} (phase ${dep.phase})`);
    }
  }
  const seen = new Set(), stack = new Set();
  const visit = id => {
    if (stack.has(id)) assert.fail(`dependency cycle through ${id}`);
    if (seen.has(id)) return;
    stack.add(id);
    byId.get(id).after.forEach(visit);
    stack.delete(id);
    seen.add(id);
  };
  RESOLVED.forEach(s => visit(s.id));
});

test('states agree with dependencies', () => {
  for (const s of RESOLVED) {
    for (const a of s.after) {
      const d = byId.get(a).state;
      // A done stage may build on work still in progress (a long track with an open tail), never on unstarted work.
      if (s.state === 'done') assert.ok(d === 'done' || d === 'progress', `${s.id} is done but ${a} is ${d}`);
      if (s.state === 'progress') assert.notEqual(d, 'planned', `${s.id} is in progress but ${a} is planned`);
    }
  }
});

test('phase states and counts', () => {
  const st = (...states) => states.map(state => ({ state }));
  assert.equal(phaseState(st('done', 'done')), 'done');
  assert.equal(phaseState(st('done', 'blocked')), 'progress');
  assert.equal(phaseState(st('planned', 'planned')), 'planned');
  assert.deepEqual(counts(st('done', 'progress', 'progress')), { done: 1, progress: 2, blocked: 0, planned: 0 });
  assert.equal(phaseState(RESOLVED.filter(s => s.phase === 1)), 'done');
});

test('doc links resolve to the docs repo or a full URL', () => {
  assert.equal(docUrl('hardware/wifi.md'), 'https://github.com/NeoSymbian/docs/blob/main/hardware/wifi.md');
  assert.equal(docUrl('https://github.com/NeoSymbian/neoui'), 'https://github.com/NeoSymbian/neoui');
});

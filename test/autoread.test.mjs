import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';

process.env.DSH_PROFILE_DIR ||= path.join(os.homedir(), '.dsh', 'profiles', process.env.DSH_PROFILE || 'desktop');
const plugin = await import(new URL('../index.js', import.meta.url));
if (typeof plugin.apply !== 'function') throw new Error('plugin.apply missing');

// Avoid actually playing sounds while exercising the real plugin logic.
Object.defineProperty(process, 'platform', { value: 'linux', configurable: true });

// Deterministic clock and timers. No waiting; the real plugin logic runs unchanged.
let now = 1700000000000;
let timerId = 0;
const timers = new Map();
function schedule(fn, delay, interval) {
  const id = ++timerId;
  const every = Math.max(1, Number(delay) || 0);
  timers.set(id, { fn, at: now + (interval ? every : Math.max(0, Number(delay) || 0)), every: interval ? every : 0 });
  return id;
}
globalThis.setTimeout = (fn, delay) => schedule(fn, delay, false);
globalThis.setInterval = (fn, delay) => schedule(fn, delay, true);
globalThis.clearTimeout = (id) => void timers.delete(id);
globalThis.clearInterval = (id) => void timers.delete(id);
Date.now = () => now;
function advance(ms) {
  const target = now + ms;
  for (let guard = 0; guard < 100000; guard++) {
    let pick = null, at = Infinity;
    for (const [id, timer] of timers) {
      if (timer.at <= target && (timer.at < at || (timer.at === at && (!pick || id < pick)))) { pick = id; at = timer.at; }
    }
    if (pick === null) break;
    const timer = timers.get(pick);
    now = timer.at;
    if (timer.every) timer.at += timer.every; else timers.delete(pick);
    timer.fn();
  }
  now = target;
}

let handleRequest = null;
const cleanups = [];
const listeners = new Map();
const sessions = new Map([['s1', { id: 's1', header: {} }], ['s2', { id: 's2', header: {} }]]);
const logs = [];
const ctx = {
  settings: { configure() {} },
  inject(names, cb) { cb(ctx); },
  effect(fn) { const off = fn(); if (typeof off === 'function') cleanups.push(off); return off; },
  on(event, cb) { if (!listeners.has(event)) listeners.set(event, new Set()); listeners.get(event).add(cb); return () => listeners.get(event).delete(cb); },
  get(name) { return undefined; },
  sessions: { get(id) { return sessions.get(id); } },
  connection: { fetch: { register(route) { handleRequest = route.fetch; return () => { handleRequest = null; }; } } },
  logger: { warn(...a) { logs.push(a.join(' ')); }, error(...a) { logs.push(a.join(' ')); } },
};
const config = { enabled: true, thresholdSec: 60, quietWhenViewing: false, attentionOnce: false, attentionOnceSec: 40, systemNotifications: false, successSound: 'Glass', failureSound: 'Basso', attentionSound: 'Ping' };
plugin.apply(ctx, config);
assert.equal(typeof handleRequest, 'function');

async function call(body) {
  const res = await handleRequest(new Request('http://127.0.0.1:54029/api/taskbell', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }));
  assert.equal(res.status, 200);
  return await res.json();
}
async function getState() {
  const res = await handleRequest(new Request('http://127.0.0.1:54029/api/taskbell'));
  return (await res.json()).state;
}
function report(viewedSessionId, lastInteractionAt) {
  const body = { op: 'report', clientId: 'test-client', viewVisible: true, viewedSessionId };
  if (lastInteractionAt !== undefined) body.lastInteractionAt = lastInteractionAt;
  return call(body);
}
function turnStart(id) { for (const cb of listeners.get('session/event') || []) cb(sessions.get(id), { type: 'turn/start' }); }
function turnEnd(id) { for (const cb of listeners.get('session/event') || []) cb(sessions.get(id), { type: 'turn/end', data: { reason: { kind: 'completed' } } }); }
function announcements(label) { console.log('PASS ' + label); }

try {
  // 1. Already viewing, no interaction: alert appears and stays. A later interaction clears it.
  await report('s1');
  turnStart('s1'); advance(61000); await report('s1', 0); turnEnd('s1'); advance(3000);
  await report('s1', 0); advance(800); await report('s1', 0);
  let st = await getState();
  assert.equal(st.alerts.length, 1); assert.equal(st.alerts[0].sessionId, 's1'); assert.ok(st.alerts[0].batchId);
  advance(500); await report('s1', 0); st = await getState(); assert.equal(st.alerts.length, 1, 'no interaction must not clear');
  await report('s1', now - 50); st = await getState(); assert.equal(st.alerts.length, 0, 'interaction after alert must clear');
  announcements('1. no interaction stays; interaction after alert clears');

  // 2. Interaction before the alert does not clear; interaction in another session does not clear; entering the session later still does.
  turnStart('s1'); advance(61000); await report('s1', 0); const oldInteraction = now - 1000; await report('s1', oldInteraction);
  turnEnd('s1'); advance(3000); await report('s1', oldInteraction); advance(800); await report('s1', oldInteraction);
  st = await getState(); assert.equal(st.alerts.length, 1, 'interaction before alert must not clear');
  await report('s2'); st = await getState(); assert.equal(st.alerts.length, 1, 'switching view must not clear another session alert');
  await report('s2', now); st = await getState(); assert.equal(st.alerts.length, 1, 'interaction in another session must not clear');
  advance(1); await report('s1'); st = await getState(); assert.equal(st.alerts.length, 0, 'entering that session later still marks read');
  announcements('2. old/other-session interactions do not clear; later entry still does');

  // 3. Interaction while the batch is pending must not swallow the alert before it is delivered.
  await report('s1', 0); turnStart('s1'); advance(61000); await report('s1', 0); turnEnd('s1'); advance(3000);
  st = await getState(); assert.equal(st.alerts.length, 1); assert.equal(st.alerts[0].batchId, null, 'pending before flush');
  await report('s1', now); st = await getState(); assert.equal(st.alerts.length, 1, 'must not clear pending batch before flush');
  assert.equal(st.alerts[0].batchId, null);
  advance(800); st = await getState(); assert.equal(st.alerts.length, 1); assert.ok(st.alerts[0].batchId, 'flush must reach delivery');
  advance(2500); st = await getState(); assert.equal(st.alerts.length, 1, 'pre-delivery interaction does not count as read after flush');
  await report('s1', now); st = await getState(); assert.equal(st.alerts.length, 0, 'fresh interaction after delivery clears');
  announcements('3. interaction during pending batch does not preempt delivery or count as read');

  // 4. Undo restores the alert: the old interaction must not clear the restored row; a fresh interaction does.
  await report('s1', 0); turnStart('s1'); advance(61000); await report('s1', 0); turnEnd('s1'); advance(3000);
  await report('s1', 0); advance(800); await report('s1', 0);
  st = await getState(); assert.equal(st.alerts.length, 1);
  const cleared = await call({ op: 'clear' }); assert.ok(cleared.undoId); assert.equal(cleared.state.alerts.length, 0);
  advance(500); const undone = await call({ op: 'undo', undoId: cleared.undoId }); assert.equal(undone.state.alerts.length, 1); assert.ok(undone.state.alerts[0].restoredAt);
  await report('s1', now - 1000); st = await getState(); assert.equal(st.alerts.length, 1, 'old interaction must not clear restored alert');
  advance(1000); await report('s1', now); st = await getState(); assert.equal(st.alerts.length, 0, 'new interaction clears restored alert');
  announcements('4. undo restore waits for fresh interaction');

  console.log('ALL AUTOREAD TESTS PASSED; logged warnings:', logs.length ? logs : 'none');
} finally {
  for (const off of cleanups.reverse()) { try { off(); } catch {} }
}

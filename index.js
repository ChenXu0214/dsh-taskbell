
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { homedir } from 'node:os';
import path from 'node:path';

const SOUNDS = ['Glass','Basso','Ping','Blow','Bottle','Frog','Funk','Hero','Morse','Pop','Purr','Sosumi','Submarine','Tink'];
const PRIORITY = { success: 1, failure: 2, attention: 3 };
const QUIET_MS = 3000;
const ATTENTION_DELAY_MS = 1500;
const BATCH_MS = 800;
const PRESENCE_TTL_MS = 8000;
const UNDO_TTL_MS = 15000;
const ATTENTION_KINDS = new Set(['approval', 'question', 'plan-review']);
const DEFAULT_SOUNDS = { success: 'Glass', failure: 'Basso', attention: 'Ping' };
const DEFAULTS = { enabled: true, thresholdSec: 60, quietWhenViewing: true, systemNotifications: true, successSound: 'Glass', failureSound: 'Basso', attentionSound: 'Ping', attentionOnce: true, attentionOnceSec: 60 };

async function loadSchema() {
  try {
    const mod = await import('@deepseek-ai/schemastery');
    return mod.default ?? mod;
  } catch {}
  const profileDir = process.env.DSH_PROFILE_DIR || path.join(homedir(), '.dsh', 'profiles', process.env.DSH_PROFILE || 'desktop');
  const require = createRequire(path.join(profileDir, 'package.json'));
  const resolved = require.resolve('@deepseek-ai/schemastery');
  const mod = await import(pathToFileURL(resolved).href);
  return mod.default ?? mod;
}

const z = await loadSchema();

export const name = 'taskbell';
export const inject = ['connection', 'sessions'];

export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  thresholdSec: z.number().step(1).min(5).max(3600).default(60).volatile(),
  quietWhenViewing: z.boolean().default(true).volatile(),
  attentionOnce: z.boolean().default(true).volatile(),
  attentionOnceSec: z.number().step(1).min(10).max(600).default(60).volatile(),
  systemNotifications: z.boolean().default(true).volatile(),
  successSound: z.string().default('Glass').volatile(),
  failureSound: z.string().default('Basso').volatile(),
  attentionSound: z.string().default('Ping').volatile(),
});

function text(value, fallback = '') {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

function short(value, limit = 120) {
  const s = text(value).replace(/\s+/g, ' ').trim();
  return s.length > limit ? s.slice(0, limit - 1) + '…' : s;
}

function unwrap(value) {
  return value && typeof value === 'object' && typeof value.get === 'function' ? value.get() : value;
}

function isTopLevel(session) {
  const header = session && session.header;
  if (!header) return false;
  if (header.origin === 'subagent') return false;
  return !(typeof header.delegationDepth === 'number' && header.delegationDepth > 0);
}

function classifyTurn(reason) {
  if (!reason || typeof reason !== 'object') return null;
  if (reason.kind === 'completed') return 'success';
  if (reason.kind === 'error' || reason.kind === 'interrupted') return 'failure';
  if (reason.kind === 'aborted' && reason.reason && reason.reason.kind === 'hook' && reason.reason.reason === 'deepseek-account/signed-out') return 'failure';
  return null;
}

export function apply(ctx, config) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
  });

  const alerts = new Map();
  const busy = new Map();
  const presence = new Map();
  const attention = new Map();
  const attentionNotified = new Set();
  const attentionEpisodes = new Map();
  let pendingBatch = null;
  let undo = null;
  let alertSeq = 0;
  let batchSeq = 0;
  let undoSeq = 0;
  let attentionBurstSeq = 0;
  const instanceId = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function opt() {
    const thresholdRaw = Number(unwrap(config.thresholdSec));
    const thresholdSec = Number.isFinite(thresholdRaw) ? Math.min(3600, Math.max(5, Math.round(thresholdRaw))) : DEFAULTS.thresholdSec;
    const attentionOnceSecRaw = Number(unwrap(config.attentionOnceSec));
    const attentionOnceSec = Number.isFinite(attentionOnceSecRaw) ? Math.min(600, Math.max(10, Math.round(attentionOnceSecRaw))) : DEFAULTS.attentionOnceSec;
    const cleanSound = (value, fallback) => SOUNDS.includes(text(unwrap(value))) ? text(unwrap(value)) : fallback;
    const enabledRaw = unwrap(config.enabled);
    return {
      enabled: enabledRaw === undefined ? DEFAULTS.enabled : Boolean(enabledRaw),
      thresholdSec,
      thresholdMs: thresholdSec * 1000,
      quietWhenViewing: Boolean(unwrap(config.quietWhenViewing) ?? DEFAULTS.quietWhenViewing),
      attentionOnce: Boolean(unwrap(config.attentionOnce) ?? DEFAULTS.attentionOnce),
      attentionOnceSec,
      attentionOnceMs: attentionOnceSec * 1000,
      systemNotifications: Boolean(unwrap(config.systemNotifications) ?? DEFAULTS.systemNotifications),
      sounds: {
        success: cleanSound(config.successSound, DEFAULTS.successSound),
        failure: cleanSound(config.failureSound, DEFAULTS.failureSound),
        attention: cleanSound(config.attentionSound, DEFAULTS.attentionSound),
      },
    };
  }

  function sessionOf(sessionId) {
    try { return ctx.sessions.get(sessionId); } catch { return undefined; }
  }

  function titleOf(sessionId) {
    const session = sessionOf(sessionId);
    if (!session) return '未命名会话';
    try {
      const titles = ctx.get('sessionTitle');
      if (titles && typeof titles.get === 'function') {
        const snapshot = titles.get(session);
        const title = snapshot && typeof snapshot === 'object' ? snapshot.title : undefined;
        if (typeof title === 'string' && title.trim()) return short(title, 120);
      }
    } catch {}
    return '未命名会话';
  }

  function soundFor(type, o) {
    return o.sounds[type] || DEFAULT_SOUNDS[type] || 'Glass';
  }

  function playSound(name) {
    if (process.platform !== 'darwin') return false;
    const safe = SOUNDS.includes(name) ? name : 'Glass';
    try {
      const child = spawn('/usr/bin/afplay', ['/System/Library/Sounds/' + safe + '.aiff'], { detached: true, stdio: 'ignore' });
      child.on('error', () => {});
      child.unref();
      return true;
    } catch {
      return false;
    }
  }

  function isViewed(sessionId) {
    const now = Date.now();
    for (const p of presence.values()) {
      if (now - p.updatedAt <= PRESENCE_TTL_MS && p.viewVisible && p.viewedSessionId === sessionId) return true;
    }
    return false;
  }

  function removeAlert(id) {
    if (!alerts.has(id)) return false;
    alerts.delete(id);
    if (pendingBatch) pendingBatch.ids = pendingBatch.ids.filter((x) => x !== id);
    return true;
  }

  function cancelUndo() {
    if (undo) clearTimeout(undo.timer);
    undo = null;
  }

  function enqueueAlert(input) {
    const o = opt();
    if (!o.enabled || !input || !input.sessionId) return null;
    const now = Date.now();
    // One current reminder per session: a newer outcome replaces the older line.
    for (const [id, a] of alerts) if (a.sessionId === input.sessionId) removeAlert(id);
    cancelUndo();
    const record = {
      id: 'a' + String(++alertSeq),
      type: input.type,
      sessionId: input.sessionId,
      title: text(input.title) || titleOf(input.sessionId),
      attentionKind: input.attentionKind || null,
      durationMs: Math.max(0, Math.round(Number(input.durationMs) || 0)),
      createdAt: now,
      batchId: null,
      batchKind: null,
      batchedAt: null,
      silent: input.silent === true,
      attentionBurstId: input.attentionBurstId || null,
      attentionBurstCount: Math.max(0, Math.round(Number(input.attentionBurstCount) || 0)),
    };
    alerts.set(record.id, record);
    if (!pendingBatch) {
      pendingBatch = { ids: [], timer: null };
      pendingBatch.timer = setTimeout(flushBatch, BATCH_MS);
    }
    pendingBatch.ids.push(record.id);
    return record;
  }

  function flushBatch() {
    const batch = pendingBatch;
    pendingBatch = null;
    if (!batch) return;
    const list = batch.ids.map((id) => alerts.get(id)).filter(Boolean);
    if (!list.length) return;
    const o = opt();
    if (!o.enabled) {
      for (const a of list) alerts.delete(a.id);
      return;
    }
    let top = list[0];
    for (const a of list) if ((PRIORITY[a.type] || 0) > (PRIORITY[top.type] || 0)) top = a;
    const audible = list.filter((a) => !a.silent);
    let soundTop = audible[0];
    if (soundTop) for (const a of audible) if ((PRIORITY[a.type] || 0) > (PRIORITY[soundTop.type] || 0)) soundTop = a;
    const batchId = 'b' + String(++batchSeq);
    const batchedAt = Date.now();
    for (const a of list) {
      a.batchId = batchId;
      a.batchKind = top.type;
      a.batchedAt = batchedAt;
    }
    if (soundTop) playSound(soundFor(soundTop.type, o));
  }

  function holdsForGoal(sessionId, agentHint) {
    try {
      const agents = ctx.get('agents') || ctx.agents;
      const goals = ctx.get('goals') || ctx.goals;
      const agent = typeof agentHint === 'string' ? undefined : agentHint;
      const subject = agent || (agents && typeof agents.get === 'function' ? agents.get(sessionId) : undefined);
      if (!subject || !goals || typeof goals.get !== 'function') return false;
      const goal = goals.get(subject);
      return Boolean(goal && goal.phase === 'active' && goal.activation === 'armed' && goal.roundsStarted < goal.maxGoalRounds);
    } catch {
      return false;
    }
  }

  function afterQuiet(sessionId, record) {
    if (busy.get(sessionId) !== record || record.timer) return;
    if (!opt().enabled) { busy.delete(sessionId); return; }
    if (holdsForGoal(sessionId)) {
      record.held = true;
      // Goal events are the fast path. This fallback recheck keeps a missed event
      // from leaving a pending completion held forever.
      record.timer = setTimeout(() => {
        if (busy.get(sessionId) !== record) return;
        record.timer = null;
        if (!record.held) return;
        afterQuiet(sessionId, record);
      }, 2000);
      return;
    }
    record.held = false;
    const elapsed = record.endedAt - record.startedAt;
    busy.delete(sessionId);
    const o = opt();
    if (elapsed < o.thresholdMs) return;
    if (o.quietWhenViewing && isViewed(sessionId)) return;
    if (!sessionOf(sessionId)) return;
    enqueueAlert({ type: record.outcome, sessionId, durationMs: elapsed });
  }

  function armQuiet(sessionId, record) {
    if (record.timer) clearTimeout(record.timer);
    record.held = false;
    record.timer = setTimeout(() => {
      record.timer = null;
      afterQuiet(sessionId, record);
    }, QUIET_MS);
  }

  function onTurnStart(session) {
    const id = session.id;
    let record = busy.get(id);
    if (record) {
      if (record.timer) clearTimeout(record.timer);
      record.timer = null;
      record.held = false;
      record.outcome = null;
    } else {
      record = { startedAt: Date.now(), endedAt: null, outcome: null, timer: null, held: false };
      busy.set(id, record);
    }
  }

  function onTurnEnd(session, event) {
    const id = session.id;
    const record = busy.get(id);
    if (!record) return;
    if (record.timer) clearTimeout(record.timer);
    record.timer = null;
    record.held = false;
    record.outcome = classifyTurn(event && event.data ? event.data.reason : undefined);
    if (!record.outcome) { busy.delete(id); return; }
    record.endedAt = Date.now();
    armQuiet(id, record);
  }

  function recheckHeld(agentHint) {
    const sessionId = typeof agentHint === 'string' ? agentHint : (agentHint && agentHint.id);
    const record = sessionId ? busy.get(sessionId) : undefined;
    if (!record || !record.held || record.timer) return;
    if (holdsForGoal(sessionId, agentHint)) return;
    record.held = false;
    armQuiet(sessionId, record);
  }

  function onGoalChanged(payload) { recheckHeld(payload && (payload.agent || payload.sessionId)); }
  function onGoalActivation(payload) {
    const sessionId = payload && payload.sessionId;
    const record = sessionId ? busy.get(sessionId) : undefined;
    if (record && record.held && !holdsForGoal(sessionId)) { record.held = false; armQuiet(sessionId, record); }
  }

  function cleanPendingEntries(pending) {
    if (!Array.isArray(pending)) return [];
    const result = [];
    for (const item of pending.slice(0, 40)) {
      if (!item || typeof item !== 'object') continue;
      const sessionId = text(item.sessionId);
      const key = text(item.key);
      const attentionKind = text(item.attentionKind);
      if (!sessionId || !key || !ATTENTION_KINDS.has(attentionKind)) continue;
      const session = sessionOf(sessionId);
      if (!session || !isTopLevel(session)) continue;
      result.push({ sessionId, key: sessionId + '\u0000' + key, attentionKind });
    }
    return result;
  }

  function touchAttentionEpisode(sessionId, now) {
    const limitMs = opt().attentionOnceMs;
    const episode = attentionEpisodes.get(sessionId);
    if (episode && now - episode.lastActivityAt <= limitMs) {
      episode.lastActivityAt = now;
      return episode;
    }
    const fresh = { id: 'e' + String(++attentionBurstSeq), lastActivityAt: now, rangAt: 0, count: 0 };
    attentionEpisodes.set(sessionId, fresh);
    return fresh;
  }

  function pruneAttentionEpisodes(now) {
    const limitMs = opt().attentionOnceMs;
    for (const [sessionId, episode] of attentionEpisodes) {
      if (now - episode.lastActivityAt > limitMs) attentionEpisodes.delete(sessionId);
    }
  }

  function reconcileAttention() {
    const now = Date.now();
    for (const [clientId, p] of presence) {
      if (now - p.updatedAt > PRESENCE_TTL_MS) presence.delete(clientId);
    }
    const union = new Map();
    for (const p of presence.values()) for (const item of p.pending) union.set(item.key, item);
    for (const [key, record] of attention) {
      if (!union.has(key)) {
        if (record.timer) clearTimeout(record.timer);
        attention.delete(key);
      }
    }
    for (const item of union.values()) touchAttentionEpisode(item.sessionId, now);
    pruneAttentionEpisodes(now);
    for (const [key, item] of union) {
      if (attention.has(key) || attentionNotified.has(key)) continue;
      const record = { key, sessionId: item.sessionId, attentionKind: item.attentionKind, timer: null, notified: false };
      record.timer = setTimeout(() => {
        record.timer = null;
        if (attention.get(key) !== record) return;
        record.notified = true;
        if (attentionNotified.size > 500) attentionNotified.delete(attentionNotified.values().next().value);
        attentionNotified.add(key);
        const o = opt();
        if (!o.enabled) return;
        if (o.quietWhenViewing && isViewed(record.sessionId)) return;
        if (!sessionOf(record.sessionId)) return;
        let silent = false;
        let attentionBurstId = null;
        let attentionBurstCount = 0;
        if (o.attentionOnce) {
          const episode = attentionEpisodes.get(record.sessionId) || touchAttentionEpisode(record.sessionId, Date.now());
          if (episode.rangAt) silent = true;
          else episode.rangAt = Date.now();
          episode.count = (episode.count || 0) + 1;
          attentionBurstId = episode.id;
          attentionBurstCount = episode.count;
        }
        enqueueAlert({ type: 'attention', sessionId: record.sessionId, attentionKind: record.attentionKind, silent, attentionBurstId, attentionBurstCount });
      }, ATTENTION_DELAY_MS);
      attention.set(key, record);
    }
  }

  function autoReadViewed() {
    let changed = false;
    const now = Date.now();
    for (const p of presence.values()) {
      if (now - p.updatedAt > PRESENCE_TTL_MS || !p.viewVisible || !p.viewedSessionId || !p.viewedSince) continue;
      const readAt = Math.max(p.viewedSince, p.lastInteractionAt || 0);
      for (const [id, a] of alerts) {
        if (a.sessionId !== p.viewedSessionId) continue;
        // Wait for the batch to be flushed before auto-reading: until then the
        // alert has not been delivered and no sound has played yet.
        if (!a.batchId) continue;
        const effectiveAt = Math.max(a.createdAt || 0, a.batchedAt || 0, a.restoredAt || 0);
        // An alert created while the user was already watching this session
        // waits for a real interaction. Entering the session later is still a
        // read via viewedSince. No interaction, no auto-read.
        if (effectiveAt < readAt) {
          alerts.delete(id); changed = true;
          if (pendingBatch) pendingBatch.ids = pendingBatch.ids.filter((x) => x !== id);
        }
      }
    }
    if (changed) cancelUndo();
  }

  function handleReport(body) {
    const clientId = short(text(body.clientId) || 'client', 80);
    const pending = cleanPendingEntries(body.pending);
    const previous = presence.get(clientId);
    const now = Date.now();
    const viewVisible = body.viewVisible === true;
    const viewedSessionId = text(body.viewedSessionId) ? text(body.viewedSessionId).slice(0, 300) : null;
    let viewedSince = null;
    let lastInteractionAt = 0;
    if (viewVisible && viewedSessionId) {
      const continuous = previous && now - previous.updatedAt <= PRESENCE_TTL_MS && previous.viewVisible && previous.viewedSessionId === viewedSessionId && previous.viewedSince;
      viewedSince = continuous ? previous.viewedSince : now;
      const rawInteractionAt = body.lastInteractionAt;
      if (typeof rawInteractionAt === 'number' && Number.isFinite(rawInteractionAt) && rawInteractionAt > 0) {
        lastInteractionAt = Math.min(now, Math.floor(rawInteractionAt));
      }
    }
    presence.set(clientId, {
      updatedAt: now,
      viewVisible,
      viewedSessionId,
      viewedSince,
      lastInteractionAt,
      pending,
    });
    reconcileAttention();
    autoReadViewed();
  }

  function publicState() {
    const o = opt();
    return {
      instanceId,
      now: Date.now(),
      platform: process.platform,
      supportsSound: process.platform === 'darwin',
      config: o,
      alerts: Array.from(alerts.values()).map((a) => ({ ...a })),
    };
  }

  function json(value, status = 200) {
    return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  }

  async function handleRequest(request) {
    try {
      const url = new URL(request.url);
      if (request.method === 'GET') return json({ ok: true, state: publicState() });
      if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'bad-json' }, 400); }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ ok: false, error: 'bad-body' }, 400);
      const op = body.op;
      if (op === 'report') {
        handleReport(body);
        return json({ ok: true, state: publicState() });
      }
      if (op === 'read') {
        cancelUndo();
        removeAlert(text(body.id));
        return json({ ok: true, state: publicState() });
      }
      if (op === 'clear') {
        const removed = Array.from(alerts.values());
        for (const a of removed) alerts.delete(a.id);
        if (pendingBatch) pendingBatch.ids = [];
        cancelUndo();
        if (removed.length) {
          const now = Date.now();
          const undoRecord = { id: 'u' + String(++undoSeq), alerts: removed, expiresAt: now + UNDO_TTL_MS, timer: null };
          undoRecord.timer = setTimeout(() => { if (undo === undoRecord) undo = null; }, UNDO_TTL_MS);
          undo = undoRecord;
          return json({ ok: true, state: publicState(), undoId: undoRecord.id, undoExpiresAt: undoRecord.expiresAt });
        }
        return json({ ok: true, state: publicState() });
      }
      if (op === 'undo') {
        const active = undo;
        if (!active || active.id !== body.undoId || Date.now() > active.expiresAt) return json({ ok: false, error: 'undo-expired', state: publicState() });
        cancelUndo();
        const restoredAt = Date.now();
        for (const a of active.alerts) if (!alerts.has(a.id)) alerts.set(a.id, { ...a, restoredAt });
        return json({ ok: true, state: publicState() });
      }
      if (op === 'preview') {
        const sound = text(body.sound);
        if (!SOUNDS.includes(sound)) return json({ ok: false, error: 'unknown-sound', state: publicState() }, 400);
        playSound(sound);
        return json({ ok: true, state: publicState() });
      }
      return json({ ok: false, error: 'unknown-op' }, 404);
    } catch (error) {
      try { ctx.logger.warn('taskbell request failed: ' + (error && error.message ? error.message : String(error))); } catch {}
      return json({ ok: false, error: 'internal' }, 500);
    }
  }

  function disposeAll() {
    for (const record of busy.values()) if (record.timer) clearTimeout(record.timer);
    busy.clear();
    if (pendingBatch && pendingBatch.timer) clearTimeout(pendingBatch.timer);
    pendingBatch = null;
    for (const record of attention.values()) if (record.timer) clearTimeout(record.timer);
    attention.clear();
    attentionNotified.clear();
    attentionEpisodes.clear();
    if (undo) { clearTimeout(undo.timer); undo = null; }
    presence.clear();
    alerts.clear();
  }

  ctx.effect(() => {
    const offSession = ctx.on('session/event', (session, event) => {
      if (!isTopLevel(session)) return;
      if (event.type === 'turn/start') onTurnStart(session);
      else if (event.type === 'turn/end') onTurnEnd(session, event);
    });
    const offDisposed = ctx.on('session/disposed', (session) => {
      const id = session && session.id;
      if (!id) return;
      const record = busy.get(id);
      if (record && record.timer) clearTimeout(record.timer);
      busy.delete(id);
    });
    const offGoal = ctx.on('goal/changed', onGoalChanged);
    const offActivation = ctx.on('goal/activation-changed', onGoalActivation);
    const tick = setInterval(() => { reconcileAttention(); autoReadViewed(); }, 2500);
    let offRoute;
    try { offRoute = ctx.connection.fetch.register({ path: '/api/taskbell', methods: ['GET', 'POST'], requestBody: 'buffered', fetch: handleRequest }); } catch (error) {
      try { ctx.logger.error('taskbell: cannot register route: ' + (error && error.message ? error.message : String(error))); } catch {}
    }
    return () => {
      clearInterval(tick);
      if (typeof offSession === 'function') offSession();
      if (typeof offDisposed === 'function') offDisposed();
      if (typeof offGoal === 'function') offGoal();
      if (typeof offActivation === 'function') offActivation();
      if (offRoute) { try { Promise.resolve(offRoute()).catch(() => {}); } catch {} }
      disposeAll();
    };
  });
}

export const metadata = { sounds: SOUNDS };

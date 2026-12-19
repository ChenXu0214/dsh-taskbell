# Taskbell implementation reference

> This page describes how Taskbell works. For installation, screenshots, and the user-facing rules, start with the [README](../README.md).

Taskbell is a two-part DSH bundle: the Host service owns timing, decisions, system sound playback, and the just-notified list; the client owns only the settings page, sidebar card and browser Notification.

## When it rings

- Busy time is per session and continuous: it starts at turn/start, carries across automatic goal follow-up rounds, and ends at turn/end. After turn/end it waits a 3-second quiet period to make sure no new round starts, then compares the elapsed time with the threshold. Default threshold: 60 seconds.
- completed is success; error, interrupted, and the signed-out account hook abort are failure. A cancellation you made, blocked, max-tokens and forked do not ring.
- Top-level sessions only. Subagents never ring on their own.
- Tool approvals, user questions and plan reviews are reported through the client pendingInteractions map. The Host waits 1.5 seconds to confirm the request is still unresolved, rings regardless of threshold, and rings at most once per request. With attentionOnce on (default), pending interactions in the same session are grouped into a burst: the first request in a burst plays a sound and sends a system notification; later requests still create Just rang alerts but are silent. Those later alerts reuse the burst's attentionBurstId and update the same Notification tag instead of adding a banner, with the increasing attentionBurstCount shown as 'confirmation N in this burst'. The burst stays alive while any pending interaction is present and ends once attentionOnceSec (default 60, 10–600) has passed since the last pending interaction was seen. A request suppressed by quietWhenViewing does not consume the one sound. Burst state is per session and does not affect success/failure sounds.
- One current alert per session. Results within 800 ms form a batch, play only the highest-priority sound (needs you > failed > finished), and the system notification lists every session in the batch.
- System-notification grouping: success, failure, and attention alerts when attentionOnce is off still group by batchId; attention alerts belonging to a burst group separately by attentionBurstId. Within one burst the Notification tag is reused, so a later confirmation replaces and updates the original notification instead of stacking another.
- Each client reports visibility every 1.5 seconds, the visible and focused main-view session, and the time of its last trusted pointerdown or keydown in that session. The Host keeps this presence with an 8-second TTL. After an alert's batch is flushed, it is auto-read once its effective time (the maximum of createdAt, batchedAt and restoredAt) is older than that session's last interaction time or its viewedSince. So opening a session later still clears older reminders; an alert that appeared while its session was already being viewed is cleared only after a real click or keystroke. Auto-read hides Taskbell's own reminder only and never resolves a DSH pending interaction.
- When disabled or below threshold, no alert is created and no sound plays. Pending approvals during disabled periods ring nothing and are not replayed after enabling.

## Settings (Settings → Taskbell)

Fields: enabled (true); thresholdSec (60, 5–3600, shared by success and failure); quietWhenViewing (true); attentionOnce (true); attentionOnceSec (60, 10–600); systemNotifications (true); successSound/failureSound/attentionSound (Glass/Basso/Ping) from 14 macOS system sounds with preview. All fields are Volatile and apply immediately without reloading or losing a running timer. The config namespace is taskbell.

## Interface

In the sidebar top, the "Just rang" card is rendered by a shell.overlay layer positioned from the sidebar grid width and scrollport position; it hides when the sidebar is collapsed or a drawer. Each row has a title, a result state, and the elapsed time (needs-you shows its type). Clicking opens that session and marks that alert read. "Clear all" empties all alerts and shows a small 3-second "Cleared N reminders · Undo" toast in the sidebar; undo restores them (the Host undo record lasts 15 seconds). A new alert clears any old undo. The sidebar.session.row.trailing slot shows non-interactive "Just finished / Failed / Needs you" labels that disappear with the alerts. DSH's own unread green dot and pending yellow state are untouched.

System notifications use the browser Notification constructor with silent: true, so they never double the sound. Alerts in one batch are combined into one notification with one line per session. Clicking it opens the highest-priority session. With attentionOnce on, attention alerts in one burst reuse a `taskbell-<instanceId>:burst:<id>` Notification tag and update that same notification through the increasing attentionBurstCount (for example, 'confirmation 2 in this burst'); other alerts still group by batchId. Seen state is persisted in localStorage under Host instanceId + batchId (bursts use burstId#count) so reloads do not duplicate notifications and Host restarts do not suppress new ones.

## Host ↔ client channel

The Host registers the exact route /api/taskbell with ctx.connection.fetch.register. Operations: report (clientId, viewVisible, viewedSessionId, lastInteractionAt, pending); read id; clear (returns undoId and undoExpiresAt); undo undoId (restored alerts get restoredAt); preview sound. A report response includes the public state: config, alerts, platform, supportsSound, instanceId; attention alerts also carry attentionBurstId and attentionBurstCount. Requests carry a monotonic sequence and older in-flight state is ignored.

## Theme

- Taskbell has no palette of its own. Its CSS reads DSH semantic tokens for text, surfaces, borders, hover, success/failure/warning states, switches, focus rings, elevation and toast colors.
- Accent is `--dsw-alias-state-business-primary` (falling back to the link color when unavailable). The soft accent background is a 10% color-mix of accent, and accent borders 26%. Status text is a 60/40 mix of the state color with `label-primary` so it meets contrast targets on light and dark surfaces; state dots and fills keep the raw state token.
- Switches use the host tokens `border-l3`, `brand-primary`, `label-primary-foreground` and `switch-thumb`. Focus uses `--dsw-focus-ring-width` / `--dsw-focus-ring-color`. Panels and toast use host elevation and toast tokens.
- There is no separate dark-theme override block: light/dark/custom accents all flow through tokens. Raw CSS literals appear only as var() fallbacks for hosts that do not define a token.
- Themes that provide colors through DSH semantic tokens (built-in light/dark, the current Wallpaper Engine glass/dark/light modes, custom accent colors) work without per-theme code. Themes that inject raw CSS outside the token system are not covered.

## Limits

- First version plays macOS system sounds only, via /usr/bin/afplay /System/Library/Sounds/<Name>.aiff; other platforms report supportsSound=false and the UI says so.
- Sound plays on the computer running the Host; notifications come from the browser page.
- System Focus/DND detection is not implemented yet. Notification permission is reflected in the settings page with an explanation and an allow button.
- Timing and alert state live in Host memory and are cleared when the Host or plugin reloads. DSH's own session read state remains authoritative.
- Taskbell makes no external network requests. The client communicates only with the local `/api/taskbell` route; system notifications use the browser Notification API.

## Compatibility and package surface

- Requires DSH 0.3.0-rc.2 or later; `package.json` sets `engines.dsh` to `^0.3.0-rc.2`.
- `index.js` is the Host entry, `client.js` is the web client, and `cordis.patch.yml` loads the plugin. The client injects the locale, settings, workspace, session, session-status, and API session-controller services from DSH.
- Settings and implementation details that are not user-facing live behind **Settings → Taskbell**; the public overview is in the [README](../README.md).

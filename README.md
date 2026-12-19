# Taskbell

**A sound when a long task finishes — or when DSH needs you.**

Taskbell is a DeepSeek Harness plugin for tasks you leave running. When a session has been busy for at least the threshold you set, it rings after the task finishes. Short tasks stay quiet. And if DSH is waiting for your approval, an answer, or a plan review, Taskbell can ring too. A **Just rang** card at the top of the sidebar tells you what happened.

![The Just rang card in a Chinese DSH sidebar, showing a task that finished after 1 min 54 sec](docs/screenshots/just-rang.zh.png)

## When it rings

| Situation | What happens |
| --- | --- |
| A long task finishes | A session has been busy for at least the **long-task threshold** (60 seconds by default), and no new turn starts for **3 seconds** after the last turn ends. Busy time adds up across automatic follow-up turns. |
| A long task fails | Rings after the same threshold with the failure sound (for example, an error or an interrupted run). |
| DSH needs you | A tool approval, question, or plan review that is still pending after **1.5 seconds** rings regardless of the threshold. |
| A short task, a run you cancel, or a subagent run | Stays quiet. Cancelled, blocked, max-token and forked runs do not ring; subagents never ring on their own. |

If several results arrive for one session within 800 ms, you get one reminder and the highest-priority sound: **Needs you** > **Failed** > **Finished**.

### Confirmation bursts

The **Ring once per confirmation burst** option is on by default. A confirmation burst rings once: the first request plays a sound, while later approvals, questions, or plan reviews still appear in Just rang and update the same system notification's count ("confirmation 2 in this burst") instead of ringing again or adding a banner. After no confirmation has been pending for the burst gap (60 seconds by default), the next one starts a new burst that rings again. This does not affect the success and failure sounds.

### Quiet while viewing

**Stay quiet while I'm viewing the session** is on by default: if that session is open and focused in DSH, Taskbell records the result without ringing.

## Settings

Open **Settings → Taskbell**. Changes apply immediately; a run that is already being timed does not need to restart.

- **Enable Taskbell**
- **Long-task threshold** — 5–3600 seconds; success and failure share it.
- **Stay quiet while I'm viewing the session**
- **Also send a system notification** — silent, so it does not double the sound. You can allow notification permission here.
- **Ring once per confirmation burst** and **Confirmation burst quiet gap** — 10–600 seconds
- **Sounds** — choose a macOS system sound for Finished, Failed, and Needs you, with a Preview button for each

![Taskbell settings page in English, showing the threshold, quiet-while-viewing, confirmation-burst and system-notification controls](docs/screenshots/settings.en.png)

The screenshots show a few non-default values so every control is visible. Taskbell's defaults are threshold 60 seconds, quiet while viewing on, ring once per burst on (gap 60 seconds), and system notifications on; the default sounds are Glass, Basso, and Ping.

## After a ring

The **Just rang** card at the top of the sidebar shows what happened and, for a timed result, how long it ran. Click an item to open its session. Opening or returning to a session clears its older reminders; if an alert appears while the session is already open, a real click or keystroke in the window clears it. Leaving the window open and focused without a click or keystroke does not clear it. Only that session's reminder disappears; **Clear all** clears the list and offers **Undo** for 3 seconds. The affected session rows briefly carry **Just finished**, **Failed**, or **Needs you**.

If you allowed system notifications, Taskbell sends a silent notification you can click to open the session. The first alert in a confirmation burst sends one notification; later confirmations update that same notification. Taskbell does not change DSH's own unread or pending-interaction indicators.

## Install

Requires DeepSeek Harness **0.3.0-rc.2 or later** (`engines.dsh` is `^0.3.0-rc.2`). Sound playback is currently supported on macOS hosts only.

In DeepSeek Harness, open **Plugins → Add plugin**, enter `dsh-taskbell`, and install it. Enable **Taskbell** if needed, then open **Settings → Taskbell**.

Or, from a terminal:

```sh
dsh plugin --profile <profile> add dsh-taskbell
```

Use the profile where Taskbell should be installed. For a local checkout, pass its folder instead: `dsh plugin --profile <profile> add ./taskbell`.

## Limits and privacy

- This release plays the stock macOS system sounds with `/usr/bin/afplay`; it is the **computer running the Host** that plays them. Other platforms still load the plugin but report that sound playback is not supported.
- System notifications come from the open DSH page and are subject to its Notification permission. Taskbell does not read the OS Do Not Disturb/focus state.
- Taskbell makes no external requests. Its server route is local (`/api/taskbell`) and the only data it stores are its settings, timing and alert state in Host memory, plus which notifications you have already seen in the browser's `localStorage`. Host or plugin reloads clear alerts and timers; settings stay with your DSH profile.
- Taskbell has no palette of its own; it uses DSH semantic color tokens and follows built-in light/dark themes and compatible custom themes.

## More

[中文 README](README.zh.md) · [Implementation reference](docs/REFERENCE.md) · [中文实现说明](docs/REFERENCE.zh.md)

[MIT License](LICENSE)

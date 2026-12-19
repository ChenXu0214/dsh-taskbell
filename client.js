window.__ModuleLoader__.load({
  id: 'dsh-taskbell',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;
    const NS = 'taskbell';
    const API = 'api/taskbell';
    const SOUNDS = ['Glass', 'Basso', 'Ping', 'Blow', 'Bottle', 'Frog', 'Funk', 'Hero', 'Morse', 'Pop', 'Purr', 'Sosumi', 'Submarine', 'Tink'];
    const DEFAULTS = { enabled: true, thresholdSec: 60, quietWhenViewing: true, systemNotifications: true, successSound: 'Glass', failureSound: 'Basso', attentionSound: 'Ping', attentionOnce: true, attentionOnceSec: 60 };
    const ATTENTION_KINDS = ['approval', 'question', 'plan-review'];
    const PRIORITY = { success: 1, failure: 2, attention: 3 };
    const ZH = {"nav":"任务铃","eyebrow":"TASKBELL","title":"任务铃","subtitle":"长任务结束，或者需要你确认时，用声音提醒你。","enable":"启用任务铃","enableShort":"已启用","when":"什么时候响","threshold":"长任务阈值","thresholdDesc":"任务连续运行达到这个时长，结束后才会提醒。","thresholdHelp":"5–3600 秒；成功和失败共用这个阈值。","seconds":"秒","decrease":"减少 5 秒","increase":"增加 5 秒","thresholdAria":"长任务阈值（秒）","quiet":"正在查看该会话时不响","quietDesc":"窗口可见并聚焦，且正开着这个会话时，只记下结果，不播放声音。","system":"同时发送系统通知","systemDesc":"通知本身静音，不会和提示音重复响。","notifTitle":"系统通知权限","notifAsk":"系统通知权限尚未开启。允许后，任务铃才能把提醒放到通知中心。","notifDenied":"系统通知权限已被拒绝，请在系统设置中允许通知。","notifUnsupported":"当前环境不支持系统通知。","allowNotifications":"允许通知","sounds":"提示音","soundSuccess":"成功完成","soundFailure":"运行失败","soundAttention":"需要你处理","preview":"试听","previewing":"播放中…","soundHint":"声音由运行 Host 的这台电脑播放。首版支持 macOS 系统提示音。","platformUnsupported":"当前平台不支持播放系统提示音（首版仅支持 macOS）。","noteTitle":"说明","note1":"审批、提问和计划审阅会立即提醒，不受阈值限制。","note2":"自动续轮会累计时间。结束后先等 3 秒，确认不会自动续轮再判定。","note3":"你主动取消不提醒；子代理不会单独提醒。","reset":"恢复默认设置","resetDone":"已恢复默认设置","footer":"更改立即生效 · 无需重启","loading":"正在读取设置…","loadError":"无法读取任务铃设置。","networkError":"连接任务铃服务失败。","retry":"重试","saveError":"保存失败，请重试。","previewError":"试听失败，请稍后重试。","thresholdInvalid":"请输入 5–3600 之间的整数秒数。","notWritable":"当前设置不可修改。","recentTitle":"刚刚提示","recentCount":"{n} 条提醒","recentClear":"全部清除","recentFooter":"点击直达会话 · 在该会话操作后消失","untitled":"未命名会话","rowSuccess":"刚刚完成","rowFailure":"运行出错","rowAttention":"需要你处理","alertSuccess":"已完成","alertFailure":"运行出错","alertAttention":"需要你处理","attentionApproval":"等待你的确认","attentionQuestion":"等待你的回答","attentionPlan":"计划待审阅","clearToast":"已清除 {n} 条提示","clearUndo":"撤销","timeSec":"{n} 秒","timeMinOnly":"{m} 分钟","timeMin":"{m} 分 {s} 秒","timeHourOnly":"{h} 小时","timeHour":"{h} 小时 {m} 分","notifyTitle":"任务铃","notifyTitleCount":"任务铃 · {n} 条提醒","notifySuccessLine":"「{title}」已完成 · {duration}","notifyFailureLine":"「{title}」运行出错 · {duration}","notifyAttentionLine":"「{title}」{kind}","notifyHint":"点击打开会话","attentionOnce":"连续确认只响一次","attentionOnceDesc":"同一串连续确认只在第一次响铃，系统通知也合并为一条。","attentionOnceHint":"后续确认仍会出现在「刚刚提示」里，只更新同一条通知的次数，不再响铃或叠新横幅。","attentionOnceSec":"确认串静默间隔","attentionOnceSecDesc":"最后一次待确认消失后，若超过这个时间没有新的待确认，下一串确认会重新响铃。","attentionOnceSecHelp":"10–600 秒。","attentionOnceSecAria":"确认串静默间隔（秒）","attentionOnceSecInvalid":"请输入 10–600 之间的整数秒数。","note4":"审批、提问和计划审阅连续出现时，默认只响第一声，并把系统通知合并成一条。","notifyAttentionRepeatLine":"「{title}」{kind} · 本串第 {n} 次确认"};
    const EN = {"nav":"Taskbell","eyebrow":"TASKBELL","title":"Taskbell","subtitle":"A sound when a long task finishes or needs your attention.","enable":"Enable Taskbell","enableShort":"On","when":"When it rings","threshold":"Long-task threshold","thresholdDesc":"Remind you after a task has run continuously for at least this long.","thresholdHelp":"5–3600 seconds. Success and failure share this threshold.","seconds":"sec","decrease":"Decrease by 5 seconds","increase":"Increase by 5 seconds","thresholdAria":"Long-task threshold in seconds","quiet":"Stay quiet while I'm viewing the session","quietDesc":"If that session is open and focused, record the result without playing a sound.","system":"Also send a system notification","systemDesc":"The notification itself is silent, so it never doubles the sound.","notifTitle":"System notification permission","notifAsk":"System notification permission is off. Allow it to send reminders to Notification Center.","notifDenied":"Notification permission was denied. Allow notifications in System Settings.","notifUnsupported":"System notifications are not available here.","allowNotifications":"Allow notifications","sounds":"Sounds","soundSuccess":"Finished","soundFailure":"Failed","soundAttention":"Needs you","preview":"Preview","previewing":"Playing…","soundHint":"Plays on the computer running the Host. This first version uses macOS system sounds.","platformUnsupported":"System sound playback is not supported on this platform yet (macOS first).","noteTitle":"Good to know","note1":"Approvals, questions, and plan reviews ring immediately, regardless of the threshold.","note2":"Automatic follow-up rounds add to the same busy period. After a turn ends, we wait 3 seconds to make sure no new round starts.","note3":"A cancellation you make never rings. Subagents never ring on their own.","reset":"Restore defaults","resetDone":"Defaults restored","footer":"Changes apply immediately · no restart needed","loading":"Loading settings…","loadError":"Could not read Taskbell settings.","networkError":"Could not reach Taskbell.","retry":"Retry","saveError":"Could not save. Try again.","previewError":"Could not play the preview.","thresholdInvalid":"Enter a whole number from 5 to 3600.","notWritable":"These settings cannot be changed right now.","recentTitle":"Just rang","recentCount":"{n} reminders","recentClear":"Clear all","recentFooter":"Click to open · clears after you interact there","untitled":"Untitled session","rowSuccess":"Just finished","rowFailure":"Failed","rowAttention":"Needs you","alertSuccess":"Finished","alertFailure":"Failed","alertAttention":"Needs you","attentionApproval":"Waiting for your approval","attentionQuestion":"Waiting for your answer","attentionPlan":"Plan ready to review","clearToast":"Cleared {n} reminders","clearUndo":"Undo","timeSec":"{n} sec","timeMinOnly":"{m} min","timeMin":"{m} min {s} sec","timeHourOnly":"{h} hr","timeHour":"{h} hr {m} min","notifyTitle":"Taskbell","notifyTitleCount":"Taskbell · {n} reminders","notifySuccessLine":"\"{title}\" finished · {duration}","notifyFailureLine":"\"{title}\" failed · {duration}","notifyAttentionLine":"\"{title}\" · {kind}","notifyHint":"Click to open the session","attentionOnce":"Ring once per confirmation burst","attentionOnceDesc":"A burst of confirmations rings once and shares one system notification.","attentionOnceHint":"Later confirmations still appear in Just rang and update that notification's count, without another sound or banner.","attentionOnceSec":"Confirmation burst quiet gap","attentionOnceSecDesc":"After the last pending confirmation, wait this long with none pending before the next one is a new burst and rings again.","attentionOnceSecHelp":"10–600 seconds.","attentionOnceSecAria":"Confirmation burst quiet gap in seconds","attentionOnceSecInvalid":"Enter a whole number of seconds from 10 to 600.","note4":"Approvals, questions, and plan reviews in one burst sound only the first time and share one system notification by default.","notifyAttentionRepeatLine":"\"{title}\" · {kind} · confirmation {n} in this burst"};
    const CSS_TEXT = ".tb-settings, .tb-overlay-root { --tb-accent: var(--dsw-alias-state-business-primary, var(--dsw-alias-link, #4176e6)); --tb-accent-soft: color-mix(in srgb, var(--tb-accent) 10%, transparent); --tb-accent-border: color-mix(in srgb, var(--tb-accent) 26%, transparent); --tb-success-text: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 60%, var(--dsw-alias-label-primary, #111)); --tb-warn-text: color-mix(in srgb, var(--dsw-alias-state-warn-label, #b3761d) 60%, var(--dsw-alias-label-primary, #111)); --tb-error-text: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d94747) 60%, var(--dsw-alias-label-primary, #111)); }\n.tb-settings { box-sizing: border-box; width: 100%; max-width: 552px; min-width: 0; display: flex; flex-direction: column; gap: 22px; padding: 8px 0 30px; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 1.5; }\n.tb-settings *, .tb-overlay-root * { box-sizing: border-box; }\n.tb-hero { display: flex; align-items: center; gap: 13px; min-width: 0; }\n.tb-tile { width: 46px; height: 46px; flex: none; border-radius: 14px; display: grid; place-items: center; color: var(--tb-accent); background: var(--tb-accent-soft); border: .5px solid var(--tb-accent-border); }\n.tb-hero-copy { min-width: 0; flex: 1; }\n.tb-eyebrow { font-size: 10px; line-height: 14px; font-weight: 650; letter-spacing: .14em; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-title { margin: 0; font-size: 24px; line-height: 30px; font-weight: 600; letter-spacing: -.01em; }\n.tb-subtitle { margin: 3px 0 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-hero-switch { flex: none; display: flex; align-items: center; gap: 7px; }\n.tb-enable-text { font-size: 11px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-section { display: flex; flex-direction: column; gap: 8px; min-width: 0; }\n.tb-section-title { margin: 0 0 0 2px; font-size: 13px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }\n.tb-card { min-width: 0; overflow: hidden; border: .5px solid var(--dsw-alias-settings-card-stroke, var(--dsw-alias-border-l2)); border-radius: var(--dsw-radius-xl, 18px); background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1)); }\n.tb-row { display: flex; align-items: center; gap: 14px; min-width: 0; padding: 14px 16px; border-bottom: .5px solid var(--dsw-alias-border-l2); }\n.tb-row:last-child { border-bottom: 0; }\n.tb-row-copy { flex: 1; min-width: 0; }\n.tb-row-label { margin: 0; font-size: 14px; line-height: 22px; font-weight: 500; color: var(--dsw-alias-label-primary); }\n.tb-row-desc { margin-top: 2px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary, #6b7280); text-wrap: pretty; }\n.tb-row-hint { margin-top: 1px; font-size: 11.5px; line-height: 17px; color: var(--dsw-alias-label-secondary, #6b7280); text-wrap: pretty; }\n.tb-row-stack { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 0 14px; }\n.tb-row-stack .tb-row-copy { display: contents; }\n.tb-row-stack .tb-row-label { grid-column: 1; grid-row: 1; }\n.tb-row-stack > .tb-stepper, .tb-row-stack > .tb-switch { grid-column: 2; grid-row: 1; align-self: center; }\n.tb-row-stack .tb-row-desc, .tb-row-stack .tb-row-hint, .tb-row-stack .tb-row-error { grid-column: 1 / -1; }\n.tb-row-stack .tb-row-desc { margin-top: 3px; }\n.tb-num { font-variant-numeric: tabular-nums; }\n.tb-row-error { margin-top: 3px; font-size: 12px; line-height: 18px; color: var(--tb-error-text); }\n.tb-switch { position: relative; flex: none; width: 38px; height: 22px; margin: 0; padding: 0; border: 0; border-radius: 999px; background: var(--dsw-alias-border-l3); cursor: pointer; transition: background .16s ease; }\n.tb-switch::after { content: ''; position: absolute; left: 3px; top: 3px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-label-primary-foreground, #fff); transition: transform .16s ease; }\n.tb-switch[aria-checked='false']::after { background: var(--dsw-alias-switch-thumb, #fff); }\n.tb-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }\n.tb-switch[aria-checked='true']::after { transform: translateX(16px); }\n.tb-switch:disabled { opacity: .45; cursor: default; }\n.tb-settings button:focus-visible, .tb-settings select:focus-visible, .tb-settings input:focus-visible, .tb-overlay-root button:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, var(--tb-accent))); outline-offset: 2px; }\n.tb-stepper { flex: none; display: flex; align-items: center; gap: 5px; }\n.tb-step { width: 30px; height: 30px; margin: 0; padding: 0; display: grid; place-items: center; border: .5px solid var(--dsw-alias-border-l2); border-radius: 9px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 18px; line-height: 1; cursor: pointer; }\n.tb-step:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }\n.tb-step:disabled { opacity: .35; cursor: default; }\n.tb-num { width: 52px; height: 30px; padding: 0 4px; border: .5px solid var(--dsw-alias-border-l2); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 500; text-align: center; appearance: textfield; -moz-appearance: textfield; }\n.tb-num::-webkit-inner-spin-button, .tb-num::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }\n.tb-unit { min-width: 18px; font-size: 12px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-guide { padding: 2px 2px 0; }\n.tb-guide-title { margin-bottom: 5px; font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-primary); }\n.tb-guide-list { display: flex; flex-direction: column; gap: 4px; margin: 0; padding: 0; list-style: none; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-guide-list li { display: flex; gap: 7px; }\n.tb-guide-dot { flex: none; color: var(--tb-accent); }\n.tb-perm { margin-top: 8px; padding: 10px 12px; border-radius: 12px; background: var(--tb-accent-soft); color: var(--dsw-alias-label-secondary, #6b7280); font-size: 12px; line-height: 18px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }\n.tb-perm-text { flex: 1 1 260px; }\n.tb-soundrow { flex: none; display: flex; align-items: center; gap: 7px; }\n.tb-sound-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; display: inline-block; }\n.tb-dot-success { background: var(--dsw-alias-state-success-primary, #22c55e); }\n.tb-dot-failure { background: var(--dsw-alias-state-error-primary, #e5484d); }\n.tb-dot-attention { background: var(--dsw-alias-state-warn-primary, #e7a134); }\n.tb-select { height: 30px; min-width: 94px; padding: 0 5px; border: .5px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }\n.tb-select:disabled { opacity: .5; }\n.tb-btn { height: 30px; padding: 0 10px; border: .5px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; white-space: nowrap; }\n.tb-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }\n.tb-btn:disabled { opacity: .45; cursor: default; }\n.tb-hint { margin: 0 0 0 2px; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-footer { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; padding-top: 1px; }\n.tb-footer-note, .tb-saved-msg { margin-left: auto; font-size: 11.5px; line-height: 18px; color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-saved-msg { color: var(--tb-success-text); }\n.tb-reset { padding: 3px 2px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 20px; cursor: pointer; }\n.tb-reset:hover:not(:disabled) { color: var(--dsw-alias-label-primary); text-decoration: underline; text-underline-offset: 2px; }\n.tb-reset:disabled { opacity: .45; cursor: default; }\n.tb-banner { padding: 9px 12px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--tb-error-text); font-size: 12px; line-height: 18px; }\n.tb-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 56px 16px; text-align: center; color: var(--dsw-alias-label-secondary, #6b7280); font-size: 13px; }\n.tb-empty-icon { color: var(--tb-accent); background: var(--tb-accent-soft); border-radius: 14px; width: 44px; height: 44px; display: grid; place-items: center; }\n.tb-empty p { margin: 0; }\n.tb-overlay-root { position: absolute; inset: 0; z-index: 1; pointer-events: none; font-family: inherit; }\n.tb-panel { position: absolute; pointer-events: auto; display: flex; flex-direction: column; overflow: hidden; border: 0; border-radius: 16px; background: var(--dsw-alias-settings-card-fill, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-panel, 0 0 0 .5px rgba(0,0,0,.12), 0 10px 28px rgba(0,0,0,.16), 0 1px 3px rgba(0,0,0,.08)); animation: tb-in .18s ease-out; }\n.tb-panel-head { display: flex; align-items: center; gap: 6px; padding: 10px 8px 8px 11px; border-bottom: .5px solid var(--dsw-alias-border-l2); }\n.tb-panel-headicon { color: var(--tb-accent); display: flex; }\n.tb-panel-title { font-size: 12.5px; line-height: 18px; font-weight: 600; }\n.tb-count { display: inline-grid; place-items: center; min-width: 17px; height: 17px; padding: 0 5px; border-radius: 999px; background: var(--tb-accent-soft); color: var(--dsw-alias-label-primary); font-size: 10.5px; font-weight: 600; line-height: 1; }\n.tb-clear { margin-left: auto; padding: 3px 5px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }\n.tb-clear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.tb-alert { display: flex; flex-direction: column; align-items: stretch; gap: 2px; width: 100%; padding: 8px 12px; border: 0; background: transparent; color: inherit; text-align: left; font: inherit; cursor: pointer; }\n.tb-alert:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.tb-alert-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; line-height: 18px; font-weight: 500; }\n.tb-alert-meta { display: flex; align-items: center; gap: 4px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary, #6b7280); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.tb-alert-status { color: var(--dsw-alias-label-secondary, #6b7280); }\n.tb-alert-success .tb-alert-status { color: var(--tb-success-text); }\n.tb-alert-failure .tb-alert-status { color: var(--tb-error-text); }\n.tb-alert-attention .tb-alert-status { color: var(--tb-warn-text); }\n.tb-alert-dot { width: 5px; height: 5px; flex: none; border-radius: 50%; background: var(--dsw-alias-label-tertiary, #888); }\n.tb-alert-success .tb-alert-dot { background: var(--dsw-alias-state-success-primary, #22c55e); }\n.tb-alert-failure .tb-alert-dot { background: var(--dsw-alias-state-error-primary, #d94747); }\n.tb-alert-attention .tb-alert-dot { background: var(--dsw-alias-state-warn-primary, #e7a134); }\n.tb-panel-foot { border-top: .5px solid var(--dsw-alias-border-l2); padding: 7px 12px 8px; font-size: 10.5px; line-height: 15px; color: var(--dsw-alias-label-tertiary, #888); }\n.tb-undo { position: absolute; pointer-events: auto; display: flex; align-items: center; gap: 8px; padding: 9px 10px 9px 12px; border-radius: 12px; background: var(--dsw-alias-toast-bg, #1f2328); color: var(--dsw-alias-toast-label, #fff); box-shadow: var(--dsw-elevation-prominent, 0 8px 24px rgba(0,0,0,.3)); font-size: 12px; line-height: 18px; animation: tb-in .18s ease-out; }\n.tb-undo-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.tb-undo button { padding: 1px 4px; border: 0; background: transparent; color: var(--dsw-alias-toast-action, #7aaaff); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }\n.tb-rowtag { display: inline-block; flex: none; margin-left: 5px; font-size: 10.5px; line-height: 16px; font-weight: 500; white-space: nowrap; }\n.tb-rowtag-success { color: var(--tb-success-text); }\n.tb-rowtag-failure { color: var(--tb-error-text); }\n.tb-rowtag-attention { color: var(--tb-warn-text); }\n@keyframes tb-in { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }\n@media (prefers-reduced-motion: reduce) { .tb-panel, .tb-undo { animation: none; } }";

    function BellIcon(props) {
      const size = Number(props && props.size) || 16;
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: (props && props.strokeWidth) || 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        focusable: 'false', style: { display: 'block', flex: 'none' },
      },
      h('path', { d: 'M18 8.6a6 6 0 0 0-12 0c0 4.5-2 5.6-2 5.6h16s-2-1.1-2-5.6' }),
      h('path', { d: 'M13.6 20.2a2 2 0 0 1-3.2 0' }),
      h('path', { d: 'M12 2.6v1' }));
    }

    function readPermissionFromBrowser() {
      try {
        if (typeof Notification === 'undefined') return 'unsupported';
        const p = Notification.permission;
        return p === 'granted' || p === 'denied' || p === 'default' ? p : 'default';
      } catch (e) {
        return 'unsupported';
      }
    }

    function attentionKindText(kind, tt) {
      if (kind === 'approval') return tt('attentionApproval');
      if (kind === 'question') return tt('attentionQuestion');
      if (kind === 'plan-review') return tt('attentionPlan');
      return tt('alertAttention');
    }

    function formatDuration(ms, tt) {
      let sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
      if (sec < 60) return tt('timeSec', { n: sec });
      const hr = Math.floor(sec / 3600);
      const min = Math.floor((sec % 3600) / 60);
      const rest = sec % 60;
      if (hr > 0) return min > 0 ? tt('timeHour', { h: hr, m: min }) : tt('timeHourOnly', { h: hr });
      if (min > 0) return rest > 0 ? tt('timeMin', { m: min, s: rest }) : tt('timeMinOnly', { m: min });
      return tt('timeSec', { n: sec });
    }

    function stateSignature(s) {
      try {
        return JSON.stringify([s.config, s.alerts, s.platform, s.supportsSound, s.instanceId]);
      } catch (e) {
        return String(Math.random());
      }
    }

    function Switch(props) {
      const off = props.disabled;
      return h('button', {
        type: 'button', role: 'switch', 'aria-checked': props.checked ? 'true' : 'false',
        'aria-label': props.label, disabled: !!off, className: 'tb-switch',
        onClick: function () { if (!off) props.onChange(!props.checked); },
      });
    }

    return {
      name: 'dsh-taskbell',
      inject: ['slots', 'locale', 'configForms', 'sessions', 'uiSession', 'uiWorkspace'],
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        const localeSubscribe = function (listener) { return ctx.locale.subscribe(listener); };
        const localeGetSnapshot = function () { return ctx.locale.getSnapshot(); };
        function useT() {
          React.useSyncExternalStore(localeSubscribe, localeGetSnapshot, localeGetSnapshot);
          return t;
        }

        const storeListeners = new Set();
        let snap = { state: null, error: null, permission: readPermissionFromBrowser(), undo: null };
        let undoTimer = 0;
        let syncTimer = 0;
        let syncTimerAt = 0;
        let syncInFlight = false;
        let syncQueued = false;
        let requestSeq = 0;
        let lastStateSeq = 0;
        let notificationsSeeded = false;
        let autoPermissionTried = false;
        let permissionPromise = null;
        const seenStoreKey = 'dsh.taskbell.seen.v1';
        let seen = loadSeen();
        let clientId = '';
        let undoFocusWanted = false;
        let lastInteractionAt = 0;
        let lastInteractionSessionId = null;

        try {
          clientId = window.sessionStorage.getItem('dsh.taskbell.clientId') || '';
        } catch (e) {}
        if (!clientId) {
          try {
            clientId = window.crypto && typeof window.crypto.randomUUID === 'function' ? window.crypto.randomUUID() : 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
            window.sessionStorage.setItem('dsh.taskbell.clientId', clientId);
          } catch (e) {
            clientId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
          }
        }

        function loadSeen() {
          try {
            const raw = window.localStorage.getItem(seenStoreKey);
            if (raw) {
              const arr = JSON.parse(raw);
              if (Array.isArray(arr)) return new Set(arr.filter(function (x) { return typeof x === 'string'; }));
            }
          } catch (e) {}
          return new Set();
        }

        function saveSeen() {
          try {
            let arr = Array.from(seen);
            if (arr.length > 250) arr = arr.slice(arr.length - 250);
            seen = new Set(arr);
            window.localStorage.setItem(seenStoreKey, JSON.stringify(arr));
          } catch (e) {}
        }

        function emit(patch) {
          snap = Object.assign({}, snap, patch);
          const list = Array.from(storeListeners);
          for (const fn of list) {
            try { fn(); } catch (e) {}
          }
        }

        function storeSubscribe(fn) {
          storeListeners.add(fn);
          return function () { storeListeners.delete(fn); };
        }

        function storeGet() {
          return snap;
        }

        function useStore() {
          return React.useSyncExternalStore(storeSubscribe, storeGet, storeGet);
        }

        function syncPermissionFromBrowser() {
          const p = readPermissionFromBrowser();
          if (p !== snap.permission) emit({ permission: p });
          return p;
        }

        function applyPermission(p) {
          if (typeof p === 'string' && p !== snap.permission) emit({ permission: p });
        }

        function askNotificationPermission() {
          const p = syncPermissionFromBrowser();
          if (p === 'granted' || p === 'denied' || p === 'unsupported') return Promise.resolve(p);
          if (permissionPromise) return permissionPromise;
          try {
            if (typeof Notification === 'undefined' || typeof Notification.requestPermission !== 'function') return Promise.resolve('unsupported');
            permissionPromise = Notification.requestPermission().then(function (result) {
              permissionPromise = null;
              applyPermission(result);
              syncPermissionFromBrowser();
              considerNotifications();
              return result;
            }, function () {
              permissionPromise = null;
              syncPermissionFromBrowser();
              return readPermissionFromBrowser();
            });
          } catch (e) {
            permissionPromise = null;
            syncPermissionFromBrowser();
            return Promise.resolve(readPermissionFromBrowser());
          }
          return permissionPromise;
        }

        function batchKey(state, batchId) {
          return (state.instanceId || 'legacy') + ':' + batchId;
        }

        function notificationKeys(state, alert) {
          if (alert.type === 'attention' && alert.attentionBurstId) {
            const groupKey = (state.instanceId || 'legacy') + ':burst:' + alert.attentionBurstId;
            return { groupKey: groupKey, seenKey: groupKey + '#' + String(alert.attentionBurstCount || 0) };
          }
          if (alert.batchId) {
            const groupKey = batchKey(state, alert.batchId);
            return { groupKey: groupKey, seenKey: groupKey };
          }
          return null;
        }

        function considerNotifications() {
          const state = snap.state;
          if (!state) return;
          const alerts = state.alerts || [];
          if (!notificationsSeeded) {
            notificationsSeeded = true;
            let changed = false;
            for (const a of alerts) {
              if (!a.batchId) continue;
              const keys = notificationKeys(state, a);
              if (keys && !seen.has(keys.seenKey)) { seen.add(keys.seenKey); changed = true; }
            }
            if (changed) saveSeen();
            return;
          }
          if (!state.config.systemNotifications) return;
          if (snap.permission !== 'granted') return;
          if (typeof Notification === 'undefined') return;
          const groups = new Map();
          for (const a of alerts) {
            if (!a.batchId) continue;
            const keys = notificationKeys(state, a);
            if (!keys || seen.has(keys.seenKey)) continue;
            let group = groups.get(keys.groupKey);
            if (!group) { group = { alerts: [], seenKeys: [] }; groups.set(keys.groupKey, group); }
            group.alerts.push(a);
            group.seenKeys.push(keys.seenKey);
          }
          if (!groups.size) return;
          groups.forEach(function (group, key) {
            notifyGroup(state, key, group.alerts);
            for (const seenKey of group.seenKeys) seen.add(seenKey);
          });
          saveSeen();
        }

        function notifyGroup(state, key, list) {
          const ordered = list.slice().sort(function (a, b) {
            return (PRIORITY[b.type] || 0) - (PRIORITY[a.type] || 0);
          });
          const top = ordered[0] || list[0];
          if (!top) return;
          const lines = [];
          for (const a of list) {
            const title = String(a.title || t('untitled'));
            if (a.type === 'attention') {
              const kind = attentionKindText(a.attentionKind, t);
              const n = Number(a.attentionBurstCount) || 0;
              if (a.attentionBurstId && n > 1) lines.push(t('notifyAttentionRepeatLine', { title: title, kind: kind, n: n }));
              else lines.push(t('notifyAttentionLine', { title: title, kind: kind }));
            }
            else if (a.type === 'failure') lines.push(t('notifyFailureLine', { title: title, duration: formatDuration(a.durationMs, t) }));
            else lines.push(t('notifySuccessLine', { title: title, duration: formatDuration(a.durationMs, t) }));
          }
          const title = list.length > 1 ? t('notifyTitleCount', { n: list.length }) : t('notifyTitle');
          let note;
          try {
            note = new Notification(title, { body: lines.join('\n'), tag: 'taskbell-' + key, silent: true });
          } catch (e) {
            return;
          }
          try {
            note.onclick = function () {
              try { window.focus(); } catch (e) {}
              openAlert(top);
            };
          } catch (e) {}
        }

        async function post(body) {
          const seq = ++requestSeq;
          let response;
          try {
            response = await fetch(API, {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify(body), cache: 'no-store',
            });
          } catch (e) {
            return { ok: false, error: 'network' };
          }
          let data = null;
          try { data = await response.json(); } catch (e) {}
          if (data && typeof data === 'object' && data.state && seq >= lastStateSeq) {
            lastStateSeq = seq;
            acceptState(data.state);
          }
          if (!response.ok || !data || data.ok === false) {
            return { ok: false, error: (data && data.error) || ('http-' + response.status), data: data };
          }
          return Object.assign({ ok: true, data: data }, data);
        }

        function acceptState(next) {
          if (!next || !Array.isArray(next.alerts)) return;
          const sig = stateSignature(next);
          const same = !!snap.state && stateSignature(snap.state) === sig;
          const patch = {};
          if (!same) patch.state = next;
          if (snap.error === 'load' || snap.error === 'network') patch.error = null;
          if (next.alerts.length > 0 && snap.undo) {
            if (undoTimer) clearTimeout(undoTimer);
            undoTimer = 0;
            patch.undo = null;
          }
          if (Object.keys(patch).length > 0) emit(patch);
          syncPermissionFromBrowser();
          const cur = snap.state;
          if (!cur) return;
          if (cur.alerts.some(function (a) { return !a.batchId; })) scheduleSync(900);
          considerNotifications();
          if (!autoPermissionTried && cur.config.systemNotifications && snap.permission === 'default') {
            autoPermissionTried = true;
            void askNotificationPermission();
          }
        }

        function currentViewedSessionId() {
          try {
            const list = ctx.sessions.list.getSnapshot();
            const byId = list && list.byId;
            if (byId) {
              for (const row of Object.values(byId)) {
                if (row && row.retainedBy && (row.retainedBy.mainView || 0) > 0) return row.id;
              }
            }
          } catch (e) {}
          return null;
        }

        function buildReport() {
          let visible = false;
          try { visible = document.visibilityState === 'visible' && document.hasFocus(); } catch (e) {}
          const viewed = visible ? currentViewedSessionId() : null;
          const pending = [];
          try {
            const map = ctx.uiSession.pendingInteractions.getSnapshot();
            if (map && typeof map.values === 'function') {
              for (const item of map.values()) {
                if (!item || !item.key || !item.sessionId) continue;
                const kind = String(item.kind || '');
                if (ATTENTION_KINDS.indexOf(kind) < 0) continue;
                pending.push({ sessionId: String(item.sessionId), key: String(item.key), attentionKind: kind });
              }
            }
          } catch (e) {}
          const interactionAt = viewed && lastInteractionSessionId === viewed ? lastInteractionAt : 0;
          return { op: 'report', clientId: clientId, viewVisible: visible, viewedSessionId: viewed, lastInteractionAt: interactionAt, pending: pending };
        }

        async function syncNow() {
          if (syncInFlight) { syncQueued = true; return; }
          syncInFlight = true;
          try {
            const res = await post(buildReport());
            if (!res.ok) {
              if (!snap.state) { if (snap.error !== 'load') emit({ error: 'load' }); }
              else if (snap.error === null) emit({ error: 'network' });
            } else if (snap.error === 'load' || snap.error === 'network') {
              emit({ error: null });
            }
          } finally {
            syncInFlight = false;
            if (syncQueued) { syncQueued = false; void syncNow(); }
          }
        }

        function scheduleSync(delay) {
          const wait = Math.max(0, Number(delay) || 0);
          const at = Date.now() + wait;
          if (syncTimer) {
            if (at >= syncTimerAt) return;
            clearTimeout(syncTimer);
          }
          syncTimerAt = at;
          syncTimer = window.setTimeout(function () {
            syncTimer = 0;
            syncTimerAt = 0;
            void syncNow();
          }, wait);
        }

        function nudge() {
          scheduleSync(120);
        }

        function openAlert(alert) {
          if (!alert) return;
          try { window.focus(); } catch (e) {}
          try {
            const opened = ctx.uiWorkspace.openSession(alert.sessionId);
            if (opened && typeof opened.catch === 'function') opened.catch(function () {});
          } catch (e) {}
          void post({ op: 'read', id: alert.id }).then(function (res) {
            if (!res.ok && res.error === 'network') emit({ error: 'network' });
            scheduleSync(80);
          });
        }

        function clearAll() {
          const state = snap.state;
          if (!state || !state.alerts.length) return;
          const count = state.alerts.length;
          void post({ op: 'clear' }).then(function (res) {
            if (!res.ok) { if (snap.error !== 'save') emit({ error: 'save' }); return; }
            if (res.ok && res.undoId) {
              undoFocusWanted = true;
              if (undoTimer) clearTimeout(undoTimer);
              const undo = { id: res.undoId, count: count, expiresAt: res.undoExpiresAt || 0 };
              emit({ undo: undo });
              undoTimer = window.setTimeout(function () {
                undoTimer = 0;
                if (snap.undo && snap.undo.id === undo.id) emit({ undo: null });
              }, 3000);
            }
            scheduleSync(80);
          });
        }

        function undoClear() {
          const undo = snap.undo;
          if (!undo) return;
          if (undoTimer) clearTimeout(undoTimer);
          undoTimer = 0;
          emit({ undo: null });
          void post({ op: 'undo', undoId: undo.id }).then(function (res) {
            if (!res.ok && res.error === 'network') emit({ error: 'network' });
            scheduleSync(80);
          });
        }

        function previewSound(sound) {
          return post({ op: 'preview', sound: sound }).then(function (res) {
            if (!res.ok) emit({ error: 'preview' });
            else if (snap.error === 'preview') emit({ error: null });
            return res.ok;
          });
        }

        function errorText(code, tt) {
          if (code === 'save') return tt('saveError');
          if (code === 'preview') return tt('previewError');
          if (code === 'network') return tt('networkError');
          return tt('loadError');
        }

        function alertMeta(alert, tt) {
          if (alert.type === 'attention') return attentionKindText(alert.attentionKind, tt);
          const status = alert.type === 'failure' ? tt('alertFailure') : tt('alertSuccess');
          return status + ' · ' + formatDuration(alert.durationMs, tt);
        }

        function alertRowLabel(alert, tt) {
          if (alert.type === 'failure') return tt('rowFailure');
          if (alert.type === 'attention') return tt('rowAttention');
          return tt('rowSuccess');
        }

        function rowLabelClass(type) { return 'tb-rowtag tb-rowtag-' + type; }

        function formatCollapse(alert, tt) { return alertMeta(alert, tt); }

        function SettingsIcon(props) {
          return h(BellIcon, { size: Number(props && props.size) || 16 });
        }

        function RowTag(props) {
          const s = useStore();
          const tt = useT();
          const sessionId = props && props.sessionId;
          const alerts = s.state ? s.state.alerts : [];
          let match = null;
          for (const a of alerts) { if (a.sessionId === sessionId) { match = a; break; } }
          if (!match) return null;
          return h('span', { className: rowLabelClass(match.type), title: alertMeta(match, tt) }, alertRowLabel(match, tt));
        }

        function SettingsPage() {
          const s = useStore();
          const tt = useT();
          const fsnap = React.useSyncExternalStore(formSubscribe, formGetSnapshot, formGetSnapshot);
          const [draft, setDraft] = React.useState(function () { return s.state ? String(s.state.config.thresholdSec) : ''; });
          const [thresholdInvalid, setThresholdInvalid] = React.useState(false);
          const [burstDraft, setBurstDraft] = React.useState(function () { return s.state ? String(s.state.config.attentionOnceSec) : ''; });
          const [burstInvalid, setBurstInvalid] = React.useState(false);
          const [busyField, setBusyField] = React.useState(null);
          const [previewing, setPreviewing] = React.useState(null);
          const [resetDone, setResetDone] = React.useState(false);
          const previewTimer = React.useRef(0);
          const resetTimer = React.useRef(0);
          const threshold = s.state ? s.state.config.thresholdSec : 60;
          const burstSec = s.state ? s.state.config.attentionOnceSec : 60;

          React.useEffect(function () { setDraft(String(threshold)); }, [threshold]);
          React.useEffect(function () { setBurstDraft(String(burstSec)); }, [burstSec]);
          React.useEffect(function () { return function () { clearTimeout(previewTimer.current); clearTimeout(resetTimer.current); }; }, []);

          if (!s.state) {
            const failed = !!s.error;
            return h('div', { className: 'tb-settings' },
              h('div', { className: 'tb-empty' },
                h('div', { className: 'tb-empty-icon' }, h(BellIcon, { size: 22 })),
                h('p', null, failed ? tt('loadError') : tt('loading')),
                failed ? h('button', { type: 'button', className: 'tb-btn', onClick: function () { scheduleSync(0); } }, tt('retry')) : null
              )
            );
          }

          const state = s.state;
          const cfg = state.config;
          const canWrite = fsnap.status === 'ready' && fsnap.writable;
          const locked = !canWrite || !!busyField;
          const soundsForType = { success: cfg.sounds.success, failure: cfg.sounds.failure, attention: cfg.sounds.attention };

          function writeField(field, value) {
            if (!canWrite) return Promise.resolve(false);
            setBusyField(field);
            let promise;
            try { promise = form.set(field, value); } catch (e) { promise = Promise.reject(e); }
            return Promise.resolve(promise).then(function (ok) {
              setBusyField(null);
              if (ok) {
                if (snap.error === 'save') emit({ error: null });
                scheduleSync(0);
                return true;
              }
              if (snap.error !== 'save') emit({ error: 'save' });
              return false;
            }, function () {
              setBusyField(null);
              if (snap.error !== 'save') emit({ error: 'save' });
              return false;
            });
          }

          function commitDraft(raw) {
            const txt = String(raw).trim();
            const n = Number(txt);
            if (!txt || !Number.isFinite(n) || Math.floor(n) !== n || n < 5 || n > 3600) { setThresholdInvalid(true); return; }
            setThresholdInvalid(false);
            if (n === threshold) { setDraft(String(n)); return; }
            setDraft(String(n));
            void writeField('thresholdSec', n).then(function (ok) {
              if (!ok) setDraft(String(snap.state ? snap.state.config.thresholdSec : threshold));
            });
          }

          function stepThreshold(delta) {
            const next = Math.min(3600, Math.max(5, threshold + delta));
            if (next === threshold) return;
            setThresholdInvalid(false);
            setDraft(String(next));
            void writeField('thresholdSec', next).then(function (ok) {
              if (!ok) setDraft(String(snap.state ? snap.state.config.thresholdSec : threshold));
            });
          }

          function commitBurstDraft(raw) {
            const txt = String(raw).trim();
            const n = Number(txt);
            if (!txt || !Number.isFinite(n) || Math.floor(n) !== n || n < 10 || n > 600) { setBurstInvalid(true); return; }
            setBurstInvalid(false);
            if (n === burstSec) { setBurstDraft(String(n)); return; }
            setBurstDraft(String(n));
            void writeField('attentionOnceSec', n).then(function (ok) {
              if (!ok) setBurstDraft(String(snap.state ? snap.state.config.attentionOnceSec : burstSec));
            });
          }

          function stepBurst(delta) {
            const next = Math.min(600, Math.max(10, burstSec + delta));
            if (next === burstSec) return;
            setBurstInvalid(false);
            setBurstDraft(String(next));
            void writeField('attentionOnceSec', next).then(function (ok) {
              if (!ok) setBurstDraft(String(snap.state ? snap.state.config.attentionOnceSec : burstSec));
            });
          }

          function changeToggle(field, value) { void writeField(field, value); }
          function changeSound(field, value) { void writeField(field, value); }

          function preview(type) {
            if (!state.supportsSound || previewing) return;
            const sound = soundsForType[type];
            setPreviewing(type);
            if (previewTimer.current) clearTimeout(previewTimer.current);
            previewTimer.current = window.setTimeout(function () { setPreviewing(null); }, 900);
            void previewSound(sound).then(function (ok) { if (!ok) setPreviewing(function (v) { return v === type ? null : v; }); });
          }

          async function restoreDefaults() {
            if (!canWrite) return;
            setBusyField('defaults');
            setThresholdInvalid(false);
            setBurstInvalid(false);
            const entries = [
              ['enabled', DEFAULTS.enabled], ['thresholdSec', DEFAULTS.thresholdSec],
              ['quietWhenViewing', DEFAULTS.quietWhenViewing], ['attentionOnce', DEFAULTS.attentionOnce], ['attentionOnceSec', DEFAULTS.attentionOnceSec], ['systemNotifications', DEFAULTS.systemNotifications],
              ['successSound', DEFAULTS.successSound], ['failureSound', DEFAULTS.failureSound], ['attentionSound', DEFAULTS.attentionSound],
            ];
            let ok = true;
            for (const pair of entries) {
              try {
                const res = await form.set(pair[0], pair[1]);
                if (!res) { ok = false; break; }
              } catch (e) { ok = false; break; }
            }
            setBusyField(null);
            if (ok) {
              if (snap.error === 'save') emit({ error: null });
              scheduleSync(0);
              setResetDone(true);
              if (resetTimer.current) clearTimeout(resetTimer.current);
              resetTimer.current = window.setTimeout(function () { setResetDone(false); }, 2500);
            } else if (snap.error !== 'save') emit({ error: 'save' });
          }

          const heroText = h('div', { className: 'tb-hero-copy' },
            h('div', { className: 'tb-eyebrow' }, tt('eyebrow')),
            h('h1', { className: 'tb-title' }, tt('title')),
            h('p', { className: 'tb-subtitle' }, tt('subtitle'))
          );

          const hero = h('div', { className: 'tb-hero' },
            h('div', { className: 'tb-tile' }, h(BellIcon, { size: 24, strokeWidth: 1.6 })),
            heroText,
            h('div', { className: 'tb-hero-switch' },
              cfg.enabled ? h('span', { className: 'tb-enable-text' }, tt('enableShort')) : null,
              h(Switch, { checked: cfg.enabled, onChange: function (v) { changeToggle('enabled', v); }, disabled: locked, label: tt('enable') })
            )
          );

          const thresholdRow = h('div', { className: 'tb-row tb-row-stack' },
            h('div', { className: 'tb-row-copy' },
              h('div', { className: 'tb-row-label' }, tt('threshold')),
              h('div', { className: 'tb-row-desc' }, tt('thresholdDesc')),
              h('div', { className: 'tb-row-hint' }, tt('thresholdHelp')),
              thresholdInvalid ? h('div', { className: 'tb-row-error', role: 'alert' }, tt('thresholdInvalid')) : null
            ),
            h('div', { className: 'tb-stepper' },
              h('button', { type: 'button', className: 'tb-step', 'aria-label': tt('decrease'), disabled: locked || threshold <= 5, onClick: function () { stepThreshold(-5); } }, '−'),
              h('input', {
                className: 'tb-num', type: 'number', min: 5, max: 3600, step: 1, inputMode: 'numeric',
                'aria-label': tt('thresholdAria'), 'aria-invalid': thresholdInvalid ? 'true' : undefined,
                disabled: locked, value: draft,
                onChange: function (e) { setDraft(e.target.value); if (thresholdInvalid) setThresholdInvalid(false); },
                onBlur: function (e) { commitDraft(e.target.value); },
                onKeyDown: function (e) {
                  if (e.key === 'Enter') { e.preventDefault(); commitDraft(e.currentTarget.value); e.currentTarget.blur(); }
                  else if (e.key === 'Escape') { setDraft(String(threshold)); setThresholdInvalid(false); }
                }
              }),
              h('span', { className: 'tb-unit' }, tt('seconds')),
              h('button', { type: 'button', className: 'tb-step', 'aria-label': tt('increase'), disabled: locked || threshold >= 3600, onClick: function () { stepThreshold(5); } }, '+')
            )
          );

          const quietRow = h('div', { className: 'tb-row tb-row-stack' },
            h('div', { className: 'tb-row-copy' },
              h('div', { className: 'tb-row-label' }, tt('quiet')),
              h('div', { className: 'tb-row-desc' }, tt('quietDesc'))
            ),
            h(Switch, { checked: cfg.quietWhenViewing, onChange: function (v) { changeToggle('quietWhenViewing', v); }, disabled: locked, label: tt('quiet') })
          );

          const attentionOnceRow = h('div', { className: 'tb-row tb-row-stack' },
            h('div', { className: 'tb-row-copy' },
              h('div', { className: 'tb-row-label' }, tt('attentionOnce')),
              h('div', { className: 'tb-row-desc' }, tt('attentionOnceDesc')),
              h('div', { className: 'tb-row-hint' }, tt('attentionOnceHint'))
            ),
            h(Switch, { checked: cfg.attentionOnce, onChange: function (v) { changeToggle('attentionOnce', v); }, disabled: locked, label: tt('attentionOnce') })
          );

          const attentionOnceSecRow = cfg.attentionOnce ? h('div', { className: 'tb-row tb-row-stack' },
            h('div', { className: 'tb-row-copy' },
              h('div', { className: 'tb-row-label' }, tt('attentionOnceSec')),
              h('div', { className: 'tb-row-desc' }, tt('attentionOnceSecDesc')),
              h('div', { className: 'tb-row-hint' }, tt('attentionOnceSecHelp')),
              burstInvalid ? h('div', { className: 'tb-row-error', role: 'alert' }, tt('attentionOnceSecInvalid')) : null
            ),
            h('div', { className: 'tb-stepper' },
              h('button', { type: 'button', className: 'tb-step', 'aria-label': tt('decrease'), disabled: locked || burstSec <= 10, onClick: function () { stepBurst(-5); } }, '−'),
              h('input', {
                className: 'tb-num', type: 'number', min: 10, max: 600, step: 1, inputMode: 'numeric',
                'aria-label': tt('attentionOnceSecAria'), 'aria-invalid': burstInvalid ? 'true' : undefined,
                disabled: locked, value: burstDraft,
                onChange: function (e) { setBurstDraft(e.target.value); if (burstInvalid) setBurstInvalid(false); },
                onBlur: function (e) { commitBurstDraft(e.target.value); },
                onKeyDown: function (e) {
                  if (e.key === 'Enter') { e.preventDefault(); commitBurstDraft(e.currentTarget.value); e.currentTarget.blur(); }
                  else if (e.key === 'Escape') { setBurstDraft(String(burstSec)); setBurstInvalid(false); }
                }
              }),
              h('span', { className: 'tb-unit' }, tt('seconds')),
              h('button', { type: 'button', className: 'tb-step', 'aria-label': tt('increase'), disabled: locked || burstSec >= 600, onClick: function () { stepBurst(5); } }, '+')
            )
          ) : null;

          const systemRow = h('div', { className: 'tb-row tb-row-stack' },
            h('div', { className: 'tb-row-copy' },
              h('div', { className: 'tb-row-label' }, tt('system')),
              h('div', { className: 'tb-row-desc' }, tt('systemDesc'))
            ),
            h(Switch, { checked: cfg.systemNotifications, onChange: function (v) { changeToggle('systemNotifications', v); }, disabled: locked, label: tt('system') })
          );

          const whenSection = h('section', { className: 'tb-section' },
            h('h2', { className: 'tb-section-title' }, tt('when')),
            h('div', { className: 'tb-card' }, thresholdRow, quietRow, attentionOnceRow, attentionOnceSecRow, systemRow)
          );

          let permissionNote = null;
          if (cfg.systemNotifications && s.permission !== 'granted') {
            permissionNote = h('div', { className: 'tb-perm' },
              h('div', { className: 'tb-perm-text' },
                s.permission === 'unsupported' ? tt('notifUnsupported') : s.permission === 'denied' ? tt('notifDenied') : tt('notifAsk')
              ),
              s.permission === 'default' ? h('button', { type: 'button', className: 'tb-btn', onClick: function () { void askNotificationPermission(); } }, tt('allowNotifications')) : null
            );
          }

          const guide = h('div', { className: 'tb-guide' },
            h('div', { className: 'tb-guide-title' }, tt('noteTitle')),
            h('ul', { className: 'tb-guide-list' },
              h('li', null, h('span', { className: 'tb-guide-dot', 'aria-hidden': true }, '•'), h('span', null, tt('note1'))),
              h('li', null, h('span', { className: 'tb-guide-dot', 'aria-hidden': true }, '•'), h('span', null, tt('note2'))),
              h('li', null, h('span', { className: 'tb-guide-dot', 'aria-hidden': true }, '•'), h('span', null, tt('note3'))),
              h('li', null, h('span', { className: 'tb-guide-dot', 'aria-hidden': true }, '•'), h('span', null, tt('note4')))
            )
          );

          function soundRow(type, labelKey) {
            const sound = soundsForType[type];
            return h('div', { className: 'tb-row', key: type },
              h('div', { className: 'tb-row-copy' }, h('div', { className: 'tb-row-label' }, tt(labelKey))),
              h('div', { className: 'tb-soundrow' },
                h('span', { className: 'tb-sound-dot tb-dot-' + type, 'aria-hidden': true }),
                h('select', {
                  className: 'tb-select', 'aria-label': tt(labelKey), value: sound, disabled: locked,
                  onChange: function (e) { changeSound(type + 'Sound', e.target.value); }
                }, SOUNDS.map(function (name) { return h('option', { key: name, value: name }, name); })),
                h('button', {
                  type: 'button', className: 'tb-btn', disabled: !state.supportsSound || Boolean(previewing),
                  'aria-label': tt('preview') + ' ' + tt(labelKey),
                  onClick: function () { preview(type); }
                }, previewing === type ? tt('previewing') : tt('preview'))
              )
            );
          }

          const soundSection = h('section', { className: 'tb-section' },
            h('h2', { className: 'tb-section-title' }, tt('sounds')),
            h('div', { className: 'tb-card' },
              soundRow('success', 'soundSuccess'),
              soundRow('failure', 'soundFailure'),
              soundRow('attention', 'soundAttention')
            ),
            h('p', { className: 'tb-hint' }, state.supportsSound ? tt('soundHint') : tt('platformUnsupported'))
          );

          const footer = h('div', { className: 'tb-footer' },
            h('button', { type: 'button', className: 'tb-reset', disabled: locked, onClick: function () { void restoreDefaults(); } }, tt('reset')),
            h('span', { className: resetDone ? 'tb-saved-msg' : 'tb-footer-note', role: 'status' }, resetDone ? tt('resetDone') : tt('footer'))
          );

          return h('div', { className: 'tb-settings' },
            hero,
            !canWrite ? h('div', { className: 'tb-banner', role: 'status' }, tt('notWritable')) : null,
            s.error ? h('div', { className: 'tb-banner', role: 'alert' }, errorText(s.error, tt)) : null,
            whenSection,
            permissionNote,
            guide,
            soundSection,
            footer
          );
        }

        function OverlayRoot() {
          const s = useStore();
          const tt = useT();
          const rootRef = React.useRef(null);
          const panelRef = React.useRef(null);
          const [geo, setGeo] = React.useState({ left: 8, top: 0, width: 0, visible: false });
          const [panelHeight, setPanelHeight] = React.useState(0);

          React.useLayoutEffect(function () {
            const root = rootRef.current;
            if (!root) return;
            const overlay = root.closest('[data-shell-overlay]') || root.parentElement;
            const frame = overlay && overlay.parentElement;
            if (!frame) return;
            const scrollport = frame.querySelector('[data-sidebar-scrollport]');
            const scrollRegion = scrollport ? scrollport.parentElement : null;
            let raf = 0;
            function read() {
              raf = 0;
              try {
                const cs = window.getComputedStyle(frame);
                const first = parseFloat((cs.gridTemplateColumns || '').split(' ')[0]) || 0;
                const collapsed = frame.hasAttribute('data-sidebar-collapsed') || frame.hasAttribute('data-sidebar-drawer');
                const fr = frame.getBoundingClientRect();
                const sr = scrollport ? scrollport.getBoundingClientRect() : null;
                const rr = scrollRegion ? scrollRegion.getBoundingClientRect() : null;
                const top = (rr ? rr.top - fr.top : (sr ? sr.top - fr.top : 16)) + 8;
                const width = Math.max(0, first - 16);
                const visible = !collapsed && first >= 200 && width > 100 && fr.width > 0;
                if (visible) {
                  setGeo(function (prev) {
                    if (prev.visible && prev.top === top && prev.width === width) return prev;
                    return { left: 8, top: top, width: width, visible: true };
                  });
                } else {
                  setGeo(function (prev) { return prev.visible ? { left: 8, top: top, width: width, visible: false } : prev; });
                }
              } catch (e) {}
            }
            function scheduleRead() {
              if (raf) return;
              raf = window.requestAnimationFrame(read);
            }
            read();
            const ro = new ResizeObserver(scheduleRead);
            try { ro.observe(frame); if (scrollport) ro.observe(scrollport); } catch (e) {}
            const mo = new MutationObserver(scheduleRead);
            try { mo.observe(frame, { attributes: true, attributeFilter: ['style', 'class', 'data-sidebar-collapsed', 'data-sidebar-drawer'] }); } catch (e) {}
            window.addEventListener('resize', scheduleRead);
            const poll = window.setInterval(scheduleRead, 800);
            return function () {
              if (raf) cancelAnimationFrame(raf);
              try { ro.disconnect(); } catch (e) {}
              try { mo.disconnect(); } catch (e) {}
              window.removeEventListener('resize', scheduleRead);
              window.clearInterval(poll);
            };
          }, []);

          const alerts = s.state ? s.state.alerts.slice() : [];
          const show = geo.visible && alerts.length > 0;
          const undoShown = Boolean(s.undo) && geo.visible;
          const children = [h('style', { key: 'css', dangerouslySetInnerHTML: { __html: CSS_TEXT } })];

          React.useLayoutEffect(function () {
            const el = panelRef.current;
            if (!show || !el) {
              setPanelHeight(function (prev) { return prev === 0 ? prev : 0; });
              return;
            }
            function measure() {
              const h = Math.ceil(el.getBoundingClientRect().height);
              setPanelHeight(function (prev) { return prev === h ? prev : h; });
            }
            measure();
            const ro = new ResizeObserver(measure);
            ro.observe(el);
            return function () { ro.disconnect(); };
          }, [show, alerts.length]);

          // Keep the sidebar content in flow below the card: the shell overlay is
          // positioned over the scroll region, so reserve its measured height there.
          React.useLayoutEffect(function () {
            const root = rootRef.current;
            if (!root) return;
            const overlay = root.closest('[data-shell-overlay]') || root.parentElement;
            const frame = overlay && overlay.parentElement;
            const scrollport = frame ? frame.querySelector('[data-sidebar-scrollport]') : null;
            const region = scrollport && scrollport.parentElement;
            if (!region) return;
            const previous = region.style.paddingTop;
            if (show && panelHeight > 0) region.style.paddingTop = String(panelHeight + 8) + 'px';
            else if (undoShown) region.style.paddingTop = '44px';
            return function () { region.style.paddingTop = previous; };
          }, [show, panelHeight, undoShown]);

          if (show) {
            const rows = alerts.map(function (a) {
              return h('button', {
                key: a.id, type: 'button', className: 'tb-alert tb-alert-' + a.type,
                title: a.title || tt('untitled'), 'aria-label': (a.title || tt('untitled')) + ' · ' + alertMeta(a, tt),
                onClick: function () { openAlert(a); }
              },
              h('span', { className: 'tb-alert-title' }, a.title || tt('untitled')),
              h('span', { className: 'tb-alert-meta' },
                h('span', { className: 'tb-alert-dot', 'aria-hidden': true }),
                h('span', { className: 'tb-alert-status' }, alertMeta(a, tt))
              ));
            });
            children.push(h('div', {
              key: 'panel', ref: panelRef, className: 'tb-panel',
              style: { left: geo.left, top: geo.top, width: geo.width },
              role: 'region', 'aria-label': tt('recentTitle')
            },
            h('div', { className: 'tb-panel-head' },
              h('span', { className: 'tb-panel-headicon' }, h(BellIcon, { size: 14, strokeWidth: 1.8 })),
              h('span', { className: 'tb-panel-title' }, tt('recentTitle')),
              h('span', { className: 'tb-count', 'aria-label': tt('recentCount', { n: alerts.length }) }, String(alerts.length)),
              h('button', { type: 'button', className: 'tb-clear', onClick: function () { void clearAll(); } }, tt('recentClear'))
            ),
            rows,
            h('div', { className: 'tb-panel-foot' }, tt('recentFooter'))));
          }

          if (undoShown) {
            children.push(h('div', { key: 'undo', className: 'tb-undo', role: 'status', 'aria-live': 'polite', style: { left: geo.left, top: geo.top, width: geo.width } },
              h('span', { className: 'tb-undo-text' }, tt('clearToast', { n: s.undo.count })),
              h('button', {
                type: 'button',
                ref: function (el) {
                  if (el && undoFocusWanted) {
                    undoFocusWanted = false;
                    try { el.focus({ preventScroll: true }); } catch (e) {}
                  }
                },
                onClick: function () { undoClear(); }
              }, tt('clearUndo'))
            ));
          }

          return h('div', { ref: rootRef, className: 'tb-overlay-root' }, children);
        }

        const form = ctx.configForms.get(NS);
        const formSubscribe = function (listener) { return form.subscribe(listener); };
        const formGetSnapshot = function () { return form.getSnapshot(); };

        ctx.effect(function () {
          return ctx.locale.register(NS, { zh: ZH, en: EN });
        }, 'taskbell: client locale');
        ctx.effect(function () {
          return ctx.configForms.whileServed([NS], function () {
            const s1 = ctx.slots.inject('settings.section', function () {
              return ctx.slots.register({ name: 'settings.section', id: NS, order: 60, label: function () { return t('nav'); }, locale: NS }, SettingsPage);
            });
            const s2 = ctx.slots.inject('settings.section.icon', function () {
              return ctx.slots.register({ name: 'settings.section.icon', id: NS, order: 60 }, SettingsIcon);
            });
            return function () {
              try { s1(); } catch (e) {}
              try { s2(); } catch (e) {}
            };
          });
        }, 'taskbell: settings section');
        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({ name: 'shell.overlay', id: 'taskbell.overlay', order: 100, locale: NS }, OverlayRoot);
        });
        ctx.slots.inject('sidebar.session.row.trailing', function () {
          return ctx.slots.register({ name: 'sidebar.session.row.trailing', id: 'taskbell.rowtag', order: 50, locale: NS }, RowTag);
        });

        ctx.effect(function () {
          const disposers = [];
          function add(target, type, fn, options) {
            try { target.addEventListener(type, fn, options); disposers.push(function () { target.removeEventListener(type, fn, options); }); } catch (e) {}
          }
          function noteInteraction(event) {
            try {
              if (event && event.isTrusted === false) return;
              if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
              const viewedNow = currentViewedSessionId();
              if (!viewedNow) return;
              lastInteractionAt = Date.now();
              lastInteractionSessionId = viewedNow;
              nudge();
            } catch (e) {}
          }
          add(document, 'visibilitychange', nudge);
          add(window, 'focus', nudge);
          add(window, 'blur', nudge);
          add(document, 'pointerdown', noteInteraction, true);
          add(document, 'keydown', noteInteraction, true);
          try { disposers.push(ctx.sessions.list.subscribe(nudge)); } catch (e) {}
          try { disposers.push(ctx.uiSession.pendingInteractions.subscribe(nudge)); } catch (e) {}
          try { disposers.push(form.subscribe(nudge)); } catch (e) {}
          const tick = window.setInterval(function () { void syncNow(); }, 1500);
          scheduleSync(0);
          return function () {
            window.clearInterval(tick);
            if (syncTimer) { clearTimeout(syncTimer); syncTimer = 0; syncTimerAt = 0; }
            if (undoTimer) { clearTimeout(undoTimer); undoTimer = 0; }
            for (const d of disposers) { try { if (typeof d === 'function') d(); } catch (e) {} }
          };
        }, 'taskbell: client report loop and subscriptions');
      },
    };
  },
});

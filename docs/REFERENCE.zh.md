# 任务铃实现说明 | Taskbell

> 本文说明任务铃的实现方式。安装、截图与面向使用者的规则请先看 [README](../README.zh.md)。

任务铃是一个双端 DSH bundle：Host 端负责计时、判定、播放系统提示音、保存「刚刚提示」清单；客户端只负责设置页、侧栏卡片和浏览器 Notification。

## 触发规则

- 以会话为单位的连续忙碌期计时：从 turn/start 开始，跨 goal 自动续轮累计，直到 turn/end。turn/end 后先静默 3 秒，确认不会自动续轮，再比较阈值。默认阈值 60 秒。
- 完成（completed）为成功；error、interrupted，以及账号登出的 hook abort 为失败；用户主动取消、blocked、max-tokens、forked 不提醒。
- 只看顶层会话：子代理不单独提醒。
- 工具审批、等待用户回答、计划审阅由客户端 pendingInteractions 上报；Host 等 1.5 秒仍存在才提醒，不受阈值限制，一次请求只提醒一次。开启「连续确认只响一次」（默认）时，同一会话的待确认按确认串合并：安静一段时间后出现的第一条待确认会响一声并生成一条系统通知，同一串里的后续待确认仍会生成提醒（进入「刚刚提示」），但静音，并复用该串的 attentionBurstId 更新同一条系统通知（同一个 Notification tag），通过递增的 attentionBurstCount 显示「本串第 N 次确认」，不新建通知横幅。只要仍有待确认就一直算同一串；最后一次看到待确认后，超过 attentionOnceSec（默认 60，10–600 秒）没有新的待确认，确认串才结束。因「正在查看该会话时不响」被压掉的请求不占用这一声。该状态按会话独立，不影响成功、失败提示音。
- 同一会话只保留最新一条提醒。800 ms 内的结果合并成一批，只播放最高优先级的声音（需要你处理 > 运行失败 > 成功完成），系统通知会列出这一批的全部会话。
- 系统通知的分组：成功、失败，以及关闭「连续确认只响一次」时的 attention 提醒按 batchId 合并；属于确认串的 attention 提醒按 attentionBurstId 独立成组，不与别的批次混在一起。同一串内复用 Notification tag，所以后续确认替换并更新原通知，而不是叠加新通知。
- 客户端每 1.5 秒上报可见性、可见且聚焦的 main view 会话，以及在该会话中最近一次可信的 pointerdown 或 keydown 时间；Host 用 8 秒 TTL 的 presence 保存。提醒所在批次 flush 后，若它的生效时间（createdAt、batchedAt、restoredAt 的最大值）早于该会话的最近操作时间或 viewedSince，就自动已读。稍后打开会话仍会清掉旧提醒；如果提醒出现时会话已经在看，则只有实际点击或按键后才会清除。自动已读只移除任务铃自己的提醒，不会处理 DSH 的待确认。
- 关闭总开关或小于阈值：不生成提醒也不播放声音。总开关关闭期间的审批静默忽略，重新开启不会补响。

## 设置（设置 → 任务铃）

| 字段 | 默认值 | 说明 |
| --- | --- | --- |
| enabled | 开 | 总开关 |
| thresholdSec | 60 | 5–3600 秒，成功和失败共用 |
| quietWhenViewing | 开 | 正在查看会话时不响 |
| attentionOnce | 开 | 连续确认只响一次：同一串中只让第一声提示音响起 |
| attentionOnceSec | 60 | 10–600 秒；最后一次看到待确认后，多久没有新的待确认就算确认串结束 |
| systemNotifications | 开 | 同时发送静音系统通知 |
| successSound / failureSound / attentionSound | Glass / Basso / Ping | 14 个 macOS 系统提示音，可试听 |

设置通过 Volatile 热更新，立即生效，不重载插件，也不丢失进行中的计时。设置页由 settings.section 提供；配置 namespace 是 taskbell。

## 界面与读状态

- 侧栏顶部「刚刚提示」卡片由 shell.overlay 浮层渲染（使用侧栏 grid 宽度与 scrollport 位置定位；侧栏折叠或抽屉模式隐藏）。每行是标题、结果状态与耗时（需要你处理显示具体类型）。点击某行会打开该会话并清除该条提醒。
- 卡片右上「全部清除」会清空全部条目，侧栏内显示 3 秒「已清除 N 条提示 · 撤销」；点击撤销恢复条目（Host 撤销有效期 15 秒）。清空后若新提醒到来，撤销条会消失。
- sidebar.session.row.trailing 提供一个不改变 DSH 原有状态的小标签：刚刚完成 / 运行出错 / 需要你处理。它会随提醒被阅读、清除或清除撤销而消失。
- 原有绿色未读点与审批/待回答的黄色状态由 DSH 自己维护，本插件不修改它们。
- 系统通知通过浏览器 Notification 构造，silent: true 不发声。多条同批提醒合并为一条通知并逐行列出；点击通知会打开对应会话（优先最高优先级的条目）。开启「连续确认只响一次」时，同一确认串的 attention 提醒复用 `taskbell-<instanceId>:burst:<id>` 的 Notification tag，并通过递增的 attentionBurstCount 更新同一条通知（如「本串第 2 次确认」）；其它提醒仍按 batchId 合并。已见状态按 Host instanceId + batchId（确认串用 burstId#count）存在 localStorage，避免 reload 和 Host 重启后重复或漏发。

## Host ↔ 客户端通道

Host 通过 ctx.connection.fetch.register 注册 exact 路由 /api/taskbell。客户端不维护另一套数据源，使用以下操作：

- report: clientId、viewVisible、viewedSessionId、lastInteractionAt、pending=[]；返回最新 state。state 包含 config、alerts、platform、supportsSound、instanceId；attention 类型的提醒还带 attentionBurstId 与 attentionBurstCount。
- read id：标记单条已读。clear：清空当前 alert，并返回 undoId 与 undoExpiresAt。undo undoId：恢复刚清掉的 alert（带 restoredAt）。preview sound：试听系统提示音。

请求按发送序号记录，只接受序号不早于已应用 state 的响应，防止并发 in-flight 报告覆盖清空或已读后的新状态。

## 主题

- Taskbell 没有自己的调色板。CSS 从 DSH 的语义 token 取文字、表面、边框、hover、成功／失败／警告状态、开关、焦点圈、浮层和撤销条的颜色。
- 强调色取 `--dsw-alias-state-business-primary`（缺失时退回链接色）。淡强调底是 accent 的 10% color-mix，强调边框是 26%。状态文字由状态色 60% 与 `label-primary` 混合，保证浅色／深色底上的对比度；状态圆点和填充保留原始状态 token。
- 开关使用宿主 token `border-l3`、`brand-primary`、`label-primary-foreground`、`switch-thumb`；焦点用 `--dsw-focus-ring-width` / `--dsw-focus-ring-color`；面板和撤销条用宿主的 elevation 与 toast token。
- 没有单独的深色主题覆盖块：明暗和强调色变化都通过 token 流动。固定色值只作为宿主未提供 token 时的 var() 回退。
- 通过 DSH 语义 token 给色的主题都能自动跟随（内置浅色／深色、Wallpaper Engine 的玻璃／浅色／深色模式、自定义强调色），无需逐个主题适配。绕过 token 系统、直接注入 CSS 的主题不在保证范围内。

## 版本边界

- 首版只在 macOS 上用 /usr/bin/afplay 播放 /System/Library/Sounds/<Name>.aiff；其它平台 supportsSound=false，会显示不支持提示。
- 声音由运行 Host 的电脑播放，而不是执行渲染的远程客户端；通知则来自浏览器端。
- 未实现系统级 DND/Focus 检测（后续版本可加）。仍会尽量遵守系统通知权限；通知权限未授予时在设置页显示说明与允许按钮。
- 提醒与计时状态只在 Host 内存中；Host 重启或插件重新加载后清空，已读状态则沿用 DSH 自身的 session 状态。
- 任务铃不向外部网络发请求。客户端只与本机 `/api/taskbell` 路由通信，系统通知使用浏览器的 Notification API。

## 兼容性与包结构

- 需要 DSH 0.3.0-rc.2 或更高版本；`package.json` 的 `engines.dsh` 为 `^0.3.0-rc.2`。
- `index.js` 是 Host 入口，`client.js` 是 Web 客户端，`cordis.patch.yml` 负责加载插件。客户端注入 DSH 的 locale、settings、workspace、session、session-status 与 API session-controller 服务。
- 面向使用者的设置与规则说明集中在 **设置 → 任务铃**；公开概览见 [README](../README.zh.md)。

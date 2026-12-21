# 项目轨迹（ProjectTrail）

[English](README.md) · 简体中文

![Project Trail。一条小径串起三次对话，在播放器处分岔。保存播放进度已敲定，是否自动续播仍待决定。](docs/images/project-trail-banner.webp)

**项目轨迹（ProjectTrail）是一项能读取本地 Codex 和 Claude Code 聊天记录的智能体技能（Agent Skill）。** 它能跨会话、跨代码仓库追踪同一个目标，帮你回顾做过的决定、找出还没解决的问题，并查到每个决定背后的原话。

项目轨迹把每个目标称为一个「**意图**」（intention）。比如，你可能已经决定让应用记住播放进度，但还没决定下次打开应用时要不要自动续播。

## 使用前提

要导入项目历史，你需要在该 Git 项目中使用过以下**至少一种**工具。

- **ChatGPT 桌面应用**，使用其中的 Codex，且本地 Codex App Server 正在运行
- **Claude 桌面应用**，已在本地保存 Claude Code 会话记录
- **Codex CLI**
- **Claude Code CLI**

项目轨迹只读取本地的 Codex 和 Claude Code 会话记录，不会导入普通的 ChatGPT 或 Claude 聊天。

## 安装技能

选择支持 Agent Skills 且能在本地运行 Node.js 脚本的智能体，把下面这句话发给它。

> Install project-trail from GitHub yysun/project-trail.

## 继续上次的工作

在想回顾的项目中，和智能体开启新会话。

> 用 ProjectTrail 帮我回顾一下这个项目。上次做到哪儿了？我做过哪些决定？请列出对应的原话。

如果是第一次在这个项目中使用项目轨迹，可以先[让智能体分析过往聊天](#分析过往聊天)。

## 打开 Studio

Studio 是技能自带的本地界面，可以用来查看时间线、记录决定和打印报告。

> 用 ProjectTrail 在 Studio 中打开当前项目。如果还没登记，请先把当前文件夹添加为项目。

打开智能体返回的本地链接。在 **Projects** 页面按名称搜索项目。绿色卡片表示该项目已有保存的意图。

1. **找到目标。** 打开项目，搜索“自动续播”等关键词。要一起查看相关项目，可以点 **Add group** 创建项目组。
2. **回顾变化。** 时间线上的实心圆标出最近一次讨论该目标的时间段。打开意图可以查看它的演变过程。如果已保存聊天消息，还可以在 **Source prompts** 中搜索原话。
3. **记录决定。** 点 **Edit intention**，选择接受、暂停、放弃或重新开启该目标。写下下一步打算，再点 **Save**。

### PeekPal 报告中的三个意图

PeekPal 加入了网格视图，方便同时查看多个会话。副屏显示功能则独立成了一个项目。第三行记录了 ProjectTrail 的由来——聊了好几轮，怎么才能追踪每个需求的去向？

[![PeekPal 的 PDF 报告节选，列出三个目标的时间线、现状和演变过程。前两个目标尚无用户验收记录，第三个目标的延续是 AI 根据对话推断的。](docs/images/peekpal-intentions.png)](docs/images/peekpal-intentions.png)

## 为什么能看到聊天数量，却看不到意图？

即使还没保存任何意图，Studio 也能显示聊天数量。浏览项目不会导入消息，也不会触发 AI 分析。

你可以点 **New intention** 手动添加目标，也可以[让智能体从过去的聊天中找出目标](#分析过往聊天)。

## 试试这些提示词

把 **Client** 和 **Server** 换成你的项目名称。

### 创建项目组

> 用 ProjectTrail 把 Client 和 Server 归到 Playback 项目组，然后在 Studio 中打开这个组。

### 打印或导出 PDF

> 用 ProjectTrail 把 PeekPal 项目组导出为 PDF。

把 **PeekPal** 换成你已保存的项目组名称。也可以[直接从 Studio 打印](docs/reference.md#export-a-project-or-group)。打开项目或项目组，依次点 **Export PDF** → **Print / Save as PDF**。选择 A4 纸张，关闭浏览器的页眉和页脚。

看板上的筛选条件不会缩小导出范围。报告包含所选项目或项目组的全部正式意图，不附带备选草稿和原始消息。Studio 根据完整时间跨度自动选择时间线刻度，按天、周、月、季度或年展示。跨度超过八个日历年时，会按年份区间分组。

### 分析过往聊天

项目轨迹可以分别从两个来源[导入聊天记录](docs/reference.md#import-history)。

- **Codex** — 优先连接本地正在运行的 Codex App Server。连接或读取失败时，再通过 Codex CLI 重试。
- **Claude Code** — 直接读取本地聊天记录文件，无需安装 Codex 或 Claude Code CLI。

如果一个来源不可用，项目轨迹会从另一个来源导入，并注明缺少哪个来源。如果两个来源都不可用，已保存的记录会保持不变。

请求[分析意图](docs/reference.md#what-an-intention-analysis-reads)时，智能体从聊天和可用的 `.docs/reqs/` 需求文档中发现目标。即使没有对应的个人聊天，明确的团队需求也会纳入分析。团队独有的目标按意图语言标注，如【团队】或 [Team]。个人意图与认可仍须有本人的消息为据。

**演变过程**要讲清最初的想法、每次重要转变的原因、助手在哪里理解偏了，以及你如何纠正。即使想法没有写成需求，也没有落地，仍值得保留。**意图走向**和**当前进展**都只需根据现有记录尽力说明。走向不明时标为「待定」，进展可以只写最后一次请求或决定。复核时仍须检查标签与正文是否一致。需要确认是否落地时，可以另行要求查阅 Done 报告和 Git 提交记录。同一主题内，个人意图和团队意图按首次提问或需求日期一起排序。也可以明确要求只分析聊天。

**单个项目**

> 用 ProjectTrail 阅读 Client 的聊天记录，整理出可能的意图，并列出每个意图对应的原始消息。

**整个项目组**

> 用 ProjectTrail 逐个分析 Playback 组里的项目，再总结整个组的进展。当初为什么想保存播放进度？我们对自动续播的看法后来发生了哪些变化？

### 追问已保存的内容

不用导入更多聊天，也可以接着问。

- Playback 上次做到哪儿了？哪些事还没定下来？
- 我最早是什么时候提出让 Client 自动续播的？给我看当时的原话。
- 我已经验收了启动时自动续播的功能，还是只同意了设计方案？请列出依据。
- 我暂停了 Server 里的哪些目标？当时为什么暂停？

**隐私提醒**　Studio 默认将导入的消息以明文保存在 `~/.project-trail/`。请求分析项目时，你使用的智能体会收到选中的消息。

[历史记录与缺失日期](docs/reference.md#import-history) · [项目记忆提取研究](docs/memory-extraction.md) · [存储与锁定恢复](docs/reference.md#storage-and-recovery) · [完整参考文档](docs/reference.md) · [设计稿 PDF](docs/design/Project-Intentions.pdf)

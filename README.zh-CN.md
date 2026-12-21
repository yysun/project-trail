# 项目轨迹（ProjectTrail）

[English](README.md) · 简体中文

用 AI 智能体做 vibe coding 时，需求是在一轮轮对话里长出来的。你提一个想法，试一版，再改主意。等到开下一段会话，最初的要求、后来为什么要改、最后怎么定的，可能散在三段不同的聊天里。该让智能体按哪一版继续？还有什么没验证？

**项目轨迹（ProjectTrail）把每个目标的来龙去脉留给下一次会话。** 它把这些目标称为「**意图**」，从本地 Codex、Claude Code 会话和项目需求中梳理它们的演变。比如，播放器最初想「打开就自动续播」，后来定成「记住进度，让我自己点继续播放」。在 Studio 里，你可以看为什么改、找到促成改动的原话，再按最后定下的方案继续。

先选一个项目，找一个你平时得翻聊天记录才解释得清的目标。

## 开始之前

请确保你的项目使用过以下**至少一种**本地工具：

- **ChatGPT 桌面应用**（使用 Codex，且本地 Codex App Server 正在运行）
- **Claude 桌面应用**（已在本地保存 Claude Code 会话记录）
- **Codex CLI**
- **Claude Code CLI**

*（不支持普通的 ChatGPT 或 Claude 网页聊天。）* 另外需要一个支持 Agent Skills 且能运行本地 Node.js 脚本的智能体（Node.js 22.18+ 或 24+）。

## 第 1 步：安装技能

把下面这句话发给你的智能体：

> Install project-trail from GitHub yysun/project-trail.

不需要手动构建，也不需要安装全局命令行工具。

## 第 2 步：登记项目，预览并保存一条意图

在想回顾的项目文件夹里打开智能体。如果是 Git 项目，请从检出的仓库根目录开始。先让智能体登记项目并给出预览：

> 用 ProjectTrail 登记当前文件夹（如果还没登记），并导入本地聊天记录。梳理各个目标是怎么演变的，先给我看意图预览，列出对应的原始消息或需求。等我选好后再保存意图。

项目轨迹会参考你的消息和 `.docs/reqs/` 中的相关需求。如果一个聊天来源不可用，它仍可从另一个来源导入，并说明缺少了什么。如果只想使用聊天记录，在提示词中加上**“只分析聊天”**。

从预览里挑一个你熟悉的目标。确认原话能支持这段回顾，再让智能体保存：

> 用 ProjectTrail 保存我审阅过的「手动续播」意图。保存后读回这条意图，给我看标题和引用的原始消息。

把示例里的标题换成你预览中看到的标题。下一步就在 Studio 里找它。

## 第 3 步：在 Studio 里追一条决定

**Studio** 是项目轨迹的本地界面，用来查看时间线、搜索原话和记录决定。

> 用 ProjectTrail 在 Studio 中打开当前项目。

打开智能体返回的本地链接。

1. 在 **Intentions** 里找到刚保存的标题。条目多时，可以搜关键词。
2. 点开意图，看看**演变过程**，再到同一页的 **Source messages** 回查原话。
3. 要记录决定，点 **Edit intention**，选择**接受**、**暂停**、**放弃**或**重新开启**，按需写下备注，再点 **Save**。

*看到聊天数量，却看不到意图？* 如果你已经看过预览，按第 2 步让智能体保存你选中的意图。[其他情况见参考文档](docs/reference.md#why-do-i-see-chat-counts-but-no-intentions)。

### 看 PeekPal 的真实案例

[![带三处红色标注的 PeekPal 报告。1 指向已保存的意图，2 指向当前进展，3 指向从轮播改为网格的变化。](docs/images/peekpal-intentions-annotated.zh-CN.jpg)](docs/images/peekpal-intentions-annotated.zh-CN.jpg)

1. **已保存的意图。** PeekPal 想让用户「一眼同时查看多个实时会话」。
2. **当前进展。** Mac 应用已能并排显示八个会话。用户能否一眼跟进全部八个会话，还没有经过实测。
3. **方案怎么变了。** PeekPal 用网格视图取代了轮播。

想读到促成改动的原话，回到 Studio 的项目看板，点 **Source prompts**，搜索与意图有关的词。比如这条可以搜「网格」。

## 进阶用法

[读懂看板和排查空看板](docs/reference.md#read-the-board) · [回顾决定和核验交付](docs/reference.md#trace-a-decision) · [跨项目分组](docs/reference.md#group-related-projects) · [导出 PDF](docs/reference.md#export-a-project-or-group) · [隐私、存储和恢复](docs/reference.md#storage-and-recovery)（英文）

## 许可证

[MIT 许可证](LICENSE)

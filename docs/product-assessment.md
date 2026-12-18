# Should ProjectTrail become a standalone product?

*Product assessment · December 18, 2026*

**Keep building ProjectTrail. Give the standalone app two weeks to prove its value.** When work spreads across chats and repositories, a returning reader needs to know **“What did we ask for, what actually happened, and what should we do next?”** The answer depends on the decision in front of them.

ProjectTrail follows intentions across time. A reader can use those histories to explain a product pivot, check whether a feature works end to end, or investigate why an engineering tradeoff was made. The [evolution of PeekPal](idea-evolution.md) is one example.

The strongest case against a standalone app comes from its own development. A conversation with Codex already produced useful histories of Agent World, Shiqu and PeekPal. If a reader can get an equally reliable answer by asking again, a lightweight skill and local library may be enough.

## What the first three projects taught us

The project owner asked for several accounts of how ideas evolved. That demonstrates demand for one kind of story. It leaves open which questions will bring readers back most often. Each history exposed a different way a reader could make the wrong next decision.

| Project | What a list of changes can obscure | Decision the history helps someone make |
| --- | --- | --- |
| Agent World | Agents could hand work to a teammate by @mention. That behavior survived the desktop app. Runner retained routing code that Skill later removed. | Inspect Runner before restoring a router in Skill. |
| Shiqu | A way to discover and read classical stories became a way for readers to make their own 连环画. Authors wanted to keep finished illustrations through revisions. | When correcting the source text, preserve the work and its editions instead of creating another copy. |
| PeekPal | Live storytelling continued in PeekPal. The prototype for following intentions moved into ProjectTrail. The server could publish stories while the second monitor still played a sample. | Check the display connection. Continue intention tracking in ProjectTrail. |

Three projects from one owner are a useful design signal. They establish neither repeat use by other people nor willingness to pay.

## One project can tell several stories

**Exploration, Features and Engineering organize the evidence. The reader’s question determines the story.** A single topic can draw on all three aspects, and each aspect can support several questions.

| Starting point | A question from PeekPal | What the history tells the reader |
| --- | --- | --- |
| Exploration | Why did intention tracking become a separate product? | Nine combinations of purpose and scope made the design hard to navigate. Tracking independent goals became an alternative prototype and moved to ProjectTrail. Live storytelling continued in PeekPal. |
| Exploration | Did we give up on the desktop cat? | The owner explicitly paused it to prioritize live work. A pause leaves the idea available for reconsideration. |
| Features | Can I leave PeekPal running on a second monitor today? | The server can publish stories. The display still replays a sample. The next check is whether a real change reaches the screen. |
| Features | Which parts of project filtering did the user accept? | The owner chose tabs. The Mac app implements filtering. Acceptance of the delivered behavior remains unconfirmed. |
| Engineering | Why did we introduce a watcher after rejecting one? | The original concern was scanning large repository trees. The later design listens for session activity. The constraint survived even though the implementation changed. |
| Engineering | Did faster story generation sacrifice accuracy? | The server started with recent chat and consulted Git or documents selectively. A faster replay leaves typical latency and evidence quality unmeasured. |

Consider a release question that crosses all three aspects. **Can we promise a live project briefing on a second monitor?** Exploration explains why a glance should be enough. Features identifies what the reader must see. Engineering shows where the tested path ends. Together they point to a concrete test. Make a meaningful change in a real session and check whether someone watching the screen can explain what changed without opening the chat.

## What already exists?

**The closest competitor depends on the question and where the evidence lives.** The earlier assessment emphasized decision memory because the first examples traced product ideas. Feature and engineering questions bring issue trackers, release records, code search and test tools into the comparison. A reader can already ask several of these tools for different stories about the same work.

This comparison covers published product documentation and repository descriptions. It is a review of advertised capabilities. No competing implementation was tested hands-on.

### What would the reader use instead?

| Reader’s question | Strong alternative | Where ProjectTrail would have to earn a place |
| --- | --- | --- |
| **Exploration** · Why did we change direction? | [Motif](https://www.getmotif.dev/) preserves conflicting and superseded claims. [Claude Product Decision Log](https://github.com/cg1326/claude-product-decision-log) records alternatives and reversals. | Recover an earlier goal from existing chats, then show which part survived a change in approach or ownership. |
| **Features** · Which version delivered the requested behavior? | [Linear Code Intelligence](https://linear.app/docs/code-intelligence) answers implementation questions. [Linear Releases](https://linear.app/docs/releases) tracks issues through release pipelines. | Start with a request that never became a ticket, or one ticket that concealed several independent outcomes. Use release records to check what reached users. |
| **Engineering** · Why does the implementation work this way? | [Entire](https://entire.com/blog/introducing-agentic-search-for-code-and-context) searches code and session history across repositories. [GitHub Copilot Spaces](https://docs.github.com/en/copilot/concepts/prompting-and-context/spaces) can bring repositories, pull requests, issues and transcripts into one conversation. | Recover the original constraint, then test whether a later change really violated it. PeekPal rejected scanning the repository tree and later accepted watching session activity. |
| **Engineering** · What must a fix preserve? | [Kiro](https://kiro.dev/docs/specs/correctness/) connects specification requirements to executable properties and tests. | Surface a constraint buried in an earlier correction so the engineer can decide what to test. A chat record alone cannot establish that the fix works. |
| **Across aspects** · What shipped, what is still open and why? | [Atlassian Rovo](https://www.atlassian.com/blog/context/rovo-github-software-teams) demonstrates this exact question with Jira, Confluence and GitHub evidence. | Show how the request changed before it entered those systems. Distinguish the part the user approved from what was built, tested and released. |

**Rovo is the strongest challenge to the broad positioning.** A team already documenting work in Jira, Confluence and GitHub may have a good answer without another product. For a solo developer whose most important corrections live in local coding chats, the practical competitor is asking Codex again.

### Other overlapping capabilities

| Product | Documented capability | What that means for ProjectTrail |
| --- | --- | --- |
| [Manage Project Intent](https://github.com/seolbbb/manage-project-intent) | Preserves intent, rationale, implementation status and the next task in repository records for a fresh agent. | Test whether ProjectTrail can recover earlier decisions when nobody maintained those records. |
| [Session Trail](https://github.com/jsk4581/session-trail) | Connects prompts, decisions, rejected alternatives and work that continues across sessions in a visual timeline. | A useful comparison for how well readers can follow branching work. |
| [Contexer](https://contexer.ai/) | Versions engineering decisions, routes proposals for human approval and checks changes against approved decisions. | Approval of a rule and acceptance of a delivered feature answer different questions. Show which one the evidence supports. |
| [Waypoint](https://docs.getwaypoint.dev/) | Builds a searchable team decision history from agent sessions, including work that went uncommitted. | Capturing abandoned approaches is already part of the market. |
| [Codex Memories](https://learn.chatgpt.com/docs/customization/memories?surface=app) | Carries useful context from eligible earlier chats into future work. | The everyday alternative is a fresh conversation in the tool the developer already uses. |

### Where to compete first

Start with developers who repeatedly change or split requests in conversation across several repositories. The strongest hypothesis is that a **corrected history of each requested outcome** saves the reader from piecing it together again. That record should retain the user’s correction and show when later evidence changes the answer.

Use PeekPal as a test. The server published a story in a controlled test, the display still played a sample, and the intention tracker moved to ProjectTrail. A useful answer directs the reader to the untested connection and the new home of the tracker. If ordinary Codex can do that just as reliably on the next visit, more story formats add little reason to open Studio.

## What could make ProjectTrail worth returning to?

A developer who manages several related projects needs to find the original request, follow changes in direction and decide what to do now. A founder building with AI faces a similar problem when dozens of reasonable feature requests slowly change the product. Start with these readers. Team onboarding and shared governance introduce separate questions about access, ownership and review.

The most valuable record may be a correction the reader has already made. Agent World’s first analysis cited relevant messages and still missed @mention routing. A returning reader should be able to see why that behavior mattered, where it survives and whether later evidence changed the conclusion. If every refresh requires the same correction, the library has failed to earn its upkeep.

### What to try first

Keep the intention board as the starting point. Let the reader select a project, group or topic, then ask a question in their own words. Use the existing skill to try this before adding a dedicated screen for any one story.

For Shiqu, the same revision history can answer three different questions.

- **How did readers become authors?** Trace the invitation to make a personal 连环画 and the later insistence that edits preserve the work.
- **Can I fix the source text without losing illustrations?** Explain which version supports the workflow and whether the six older duplicate stories were reunited with their originals.
- **What must a regression test protect?** Check that the edit creates a version of the same story, preserves reusable image bytes and avoids new drawing calls during text review.

Lead with the answer, show the evidence that changes the decision and put uncertainty beside the claim it qualifies. Let readers open the underlying intentions. A short answer may be enough for a release check. A longer narrative earns its space when the sequence of decisions matters.

## A two-week decision test

Use the existing skill, CLI and Studio with isolated copies of five projects, including two the reader has not reviewed recently. Use the existing Codex subscription. Ask three questions together in each run, one starting from each aspect. Allow one ProjectTrail run and one ordinary Codex comparison per project, ten runs in total. Add no dedicated story screens, background monitoring, storage migration or separate model service.

Before generating either answer, write down the expected decision, decisive evidence and remaining uncertainty for each question. Designate one question per project that requires evidence from multiple aspects. Check the answer key against dated requests and delivery records. Give both approaches the same source material and questions. Alternate which answer the reader sees first. Record first-answer time, errors, corrections and the questions readers voluntarily return to ask. Seeing the same project twice can help the second answer, so retain the order with the results.

| Measure | Proposed threshold |
| --- | --- |
| Coverage | Answer at least four of five questions correctly in each aspect. Report the three scores separately. |
| Evidence | Recover at least 80% of the preselected facts that change a decision. Record invented or misleading ones separately. |
| Trust | Make zero unsupported claims of delivery or user acceptance. |
| Resuming work | Identify the correct next action within 30 seconds on at least four of the five questions that span aspects. |
| Repeat use | The reader returns voluntarily at least three times in two weeks, excluding scheduled tests. |
| Advantage over Codex | Win at least two of three questions on at least four projects. A correct answer beats an incorrect one. When both are correct, the faster answer wins. |

For each question, record where the decisive evidence lived. Could a ticket, release record or test result settle it alone? Did an earlier chat or a saved correction change the answer? Report those cases separately. A win confined to chat-heavy work would support a narrower audience. This comparison against Codex cannot establish an advantage over an integrated team workflow.

This proposed comparison measures the value of reopening a saved history. The [original 15-second reader trial](product.md#what-to-validate-next) separately tests whether someone can interpret an individual ending. Neither test has been run.

At the deadline, use the questions readers actually repeated to decide which experience deserves a prototype. If the analysis invents acceptance or delivery, fix that failure before expanding the interface. If ordinary Codex performs as well or the reader rarely returns, keep the skill and local library. A successful trial justifies testing with independent developers. Pricing and team features can wait for evidence from those users.

## Positioning to test

**ProjectTrail — Pick up where you left off.**

Ask why a decision changed, which parts of a feature work, or what a fix still needs to prove. Follow the answer back through the conversations and repositories where the work happened.

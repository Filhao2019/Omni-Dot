# ChatGPT Dots + Grok Bot: Research and Combined App Blueprint

**Research date:** December 5, 2026. **Goal:** Understand both products, their benefits, and how to combine their strongest features into a dedicated app.

Product claims below are based on official sources. Proposed features and benefits are analysis, not vendor promises. Availability, prices, limits and features can change. This is a substantial research-based inventory, not a guarantee that every feature or regional variation has been captured. Grok Bot was not tested hands-on for this report.

## 1. Executive summary

ChatGPT dots focus on an ongoing personal assistant that remembers context, tracks goals, works between conversations, uses connected apps and delegates tasks. Grok Bot emphasizes teams of named AI coworkers that specialize, communicate, work in parallel, use a cloud computer and learn recurring workflows.

The strongest combined product would offer **one persistent chief assistant plus an optional team of specialists**. It would bring together ongoing goals, proactive read-only monitoring, cloud and optional local computer access, routines, connected apps, shared documents and an understandable activity view. It could improve on both products through user-editable memory, enforceable per-agent security boundaries, portable data and model choice.

Potential benefits such as saved time and higher-quality work need real-world testing; neither product guarantees them. Both can make mistakes. Features can vary by account, country, plan, device and organization settings.

**Product boundaries:** ChatGPT, ChatGPT Work, Codex and dots are related but distinct. Grok chat, Grok Bot, Grok automations, Cursor/Grok Build and the xAI API are distinct too. An API for a model does not automatically expose a company's complete consumer agent product for integration.

## 2. Research approach

The research uses official introductions, documentation, help articles, terms and app listings. Newer sources take priority over launch articles when pricing or access differs. The design ideas later in this document are proposals, not claims that the competing products already offer them.

Key sources: [OpenAI dot guide](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot), [OpenAI dot privacy and safety FAQ](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs), [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101), [Grok Bot introduction](https://grok.com/news/introducing-grok-bot) and [Grok Bot terms](https://cursor.com/en-US/terms/grok-bot).

## 3. ChatGPT dots: features and benefits

### Persistent personal assistant

A dot is a proactive assistant in ChatGPT. Users can name it and select an avatar. It can remember context, follow ongoing goals, make progress between conversations, provide updates and ask for decisions. It can adjust as a user's plans change.

**Benefit:** Ongoing projects need less repeated explanation, and the assistant can keep track of next steps. [Getting started](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot)

### Goals and proactive research

Users provide a goal, relevant context and boundaries. A dot can look for helpful information in permitted connected sources even without a new question. OpenAI describes proactive research as restricted to read-only tools: they cannot directly send messages, modify connected app content or control a browser or computer. Follow-up work must meet the ordinary action and approval rules.

**Benefit:** Changes and neglected follow-ups can be surfaced without the user constantly asking. [Introducing dots](https://openai.com/index/introducing-dots/), [Safety FAQ](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs)

### Cloud computer and browser

A dot has a cloud computer separate from the user's own device and browser sessions. It can work through websites, and the user can observe browser work and take control. Websites may block cloud browsers or require verification, so not every workflow is guaranteed to succeed.

**Benefit:** The assistant can use websites even when a direct integration is unavailable. [Meet dots](https://learn.chatgpt.com/docs/dots)

### Connected apps, local access and delegation

Connected apps or plugins provide permitted information and actions. Optional local-computer access starts turned off and requires explicit setup. A dot can delegate work to ChatGPT Work and Codex, including some local coding tasks, subject to permissions and availability. Results may appear as separate task threads.

**Benefit:** One assistant can coordinate research, file work and software development. [Getting started](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot), [Meet dots](https://learn.chatgpt.com/docs/dots)

### Activity, scheduling and intervention

Activity shows tasks, progress and timelines, including delegated work. Users can attach files and photos, update instructions, redirect work or ask it to stop. Scheduled work supports reminders and follow-ups.

**Benefit:** The user can follow longer jobs and adjust them while they run. Stopping a run does not guarantee reversal of an action already completed. [Getting started](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot)

### Memory and privacy

A dot may receive ChatGPT memories and recent context when sharing is enabled; conversations with it may also contribute to ChatGPT memory. Turning memory sharing off does not delete information the dot has already received. OpenAI's FAQ says individual dot memories cannot currently be directly viewed, edited or deleted. Deleting a dot starts deletion of its own context; separately stored files, conversations and ChatGPT memories have separate lifecycles.

**Opportunity:** An app with a transparent memory dashboard could make personalization easier to inspect and correct. [Safety FAQ](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs)

### Sign-in, permissions and approvals

Supported private sign-in forms send credentials to the browser without exposing them to the model. Eligible flows support 1Password. Credentials pasted in chat or documents do not have the same private-form protection. App permissions, custom rules and automatic action review determine when work can proceed, needs approval or requires user takeover. Highly sensitive actions such as changing a password or transferring money require takeover. Safeguards reduce risk but do not eliminate mistakes.

**Benefit:** Useful work can continue while credentials are kept out of ordinary model conversation. [Safety FAQ](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs), [Getting started](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot)

### Availability

The cited OpenAI guide says dots are included for eligible adults on ChatGPT Plus and Pro in supported regions, and in eligible Business and organizational workspaces, with plan-specific restrictions. Work delegated to other tools can have separate limits or charges. Check the current official page for your account. [Getting started](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot)

## 4. Grok Bot: features and benefits

### Named AI teammates

Users create bots with names, roles and instructions. The bots can retain context, receive messages like coworkers and continue working after the user steps away. Official examples include research, inbox management, operations, sales and engineering coordination.

**Benefit:** Each recurring responsibility can have a recognizable specialist with relevant instructions. [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101), [Introduction](https://grok.com/news/introducing-grok-bot)

### Multi-bot teamwork

Bots can work in parallel, message one another, pass work and participate in group conversations. A coordinator can route work to specialists and combine the outputs.

**Benefit:** Independent work can proceed concurrently with fewer manual handoffs. Additional agents do not automatically improve quality; coordination and verification are still necessary. [Introduction](https://grok.com/news/introducing-grok-bot)

### Persistent cloud computer

The official guide describes a cloud desktop with filesystem, terminal and apps. A user can take over for CAPTCHA or two-factor authentication; a secure form may accept a password or API key. Bots can use websites and run multi-step workflows.

**Important limitation:** The vendor says same-user bots can share logged-in sites and a persistent environment. Its terms state that bots must not be treated as separate security boundaries. Deleting a bot does not necessarily erase shared files, sessions or credentials. [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101), [Terms](https://cursor.com/en-US/terms/grok-bot)

### Learn and repeat workflows

Users can describe or demonstrate a workflow; the bot can save a routine and incorporate corrections. The official guide describes scheduled routines and triggers from connected apps, such as Slack threads or GitHub pull requests.

**Benefit:** Repetitive work becomes easier to delegate. Users should inspect a generated routine before enabling it. [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101), [Introduction](https://grok.com/news/introducing-grok-bot)

### Integrations, skills and coding handoffs

The official guide describes MCP servers, plugins, skills and multiple accounts per service. One example has a bot gather context, delegate software work to a Cursor cloud agent and return the results. That example does not mean a third-party app can embed those agents without appropriate access and permission.

**Benefit:** Specialized tools and reusable instructions can extend the assistant beyond ordinary chat. [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101)

### Safety and collaboration

The guide describes natural-language rules, allow/block lists and a separate reviewer that can allow, block or escalate proposed actions. Grok Bot 1.0 describes team bots, interactive Pages, Slack and Teams support, and meeting participation, with plan-dependent availability.

**Benefit:** A team can combine ongoing conversations, work and editable deliverables. [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101), [Grok Bot 1.0](https://x.ai/news/grok-bot-1-0)

### Devices and plans

The current official FAQ lists desktop and mobile platforms and describes optional permission for a bot to use the user's computer. Newer subscription documentation says Grok Bot is included in specified Premium, Super and Ultra plans under The X Subscription, drawing from a shared weekly pool. The original beta announcement describes a historical arrangement; verify current terms and regional availability. The terms require users to be at least 18 or the higher age of majority locally. [FAQ](https://docs.grok.com/grok-bot/faq), [Subscription details](https://docs.x.ai/x-subscription/grok-bot), [Terms](https://cursor.com/en-US/terms/grok-bot)

## 5. Direct comparison

| Area | ChatGPT dots | Grok Bot | Proposed combination |
|---|---|---|---|
| Core experience | Personal assistant for ongoing responsibilities | Named specialist teammates | A chief assistant with optional specialists |
| Context | Dot context and optional ChatGPT memory sharing | Persistent bot context and preferences | Inspectable memory with scopes and sources |
| Proactivity | Restricted read-only proactive research | Proactive bots, routines and triggers | Read-only discovery plus authorized action |
| Delegation | Background tasks and connected tools | Bots communicate and work in groups | Clear task ownership and delegation history |
| Workflow learning | Goals, instructions and schedules | Demonstrated workflows become routines | Demonstrate, review, test, approve and version |
| Computers | Cloud computer and optional local access | Shared persistent cloud computer and optional local access | Scoped cloud sessions and an opt-in local companion |
| Integrations | Apps and plugin permissions | MCP, plugins, skills and connected accounts | Provider-neutral connectors with narrow permissions |
| Oversight | Activity, browser takeover, rules and review | Takeover, rules and action reviewer | Unified timeline, previews and user control |
| Memory control | FAQ says individual dot memories cannot currently be edited | Remembers bot context; controls vary | Edit or delete individual memories and export data |
| Isolation | Permissions govern access | Same-user bots can share sessions | Enforce separate identities and project boundaries |

Sources: [OpenAI guide](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot), [OpenAI FAQ](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs), [Grok Bot guide](https://grok.com/guides/bot/grok-bot-101) and [Grok Bot terms](https://cursor.com/en-US/terms/grok-bot). This is not a controlled performance benchmark.

## 6. Proposed combined product

### Vision

Working name: **Orbit**. A dedicated web, desktop and mobile workspace where a personal chief assistant follows goals and calls on specialists when helpful. The user can talk to the chief, a specific agent or a group. Every agent has a role, tool permissions, project access, budget and activity history.

For example, “Help me develop Donut Clicker” creates a goal. A researcher gathers sourced mechanics, a designer reviews the user's reference material, and a developer proposes Roblox work. Each supplies an artifact, sources and uncertainties. External messages, publishing and other consequential actions follow the user's authorization and the app's policies.

### Main screens

1. **Home:** priorities, chief assistant, active tasks, pending decisions and recent results.
2. **Conversation:** messages, uploads, sources, task cards and action previews.
3. **Goals:** outcomes, milestones, deadlines, context and linked work.
4. **Team:** agents, roles, models, tools, account access, budgets and visibility.
5. **Activity:** timeline of tasks, delegation, evidence, decisions, errors and outputs.
6. **Approvals:** exact recipient, content, target, price, scope and expiry, with approve, edit, reject and takeover options.
7. **Routines:** triggers, test runs, previous results, version history and pause controls.
8. **Memory:** inspect, edit, pin, delete and export saved facts, including their sources.
9. **Files and Pages:** versioned documents and artifacts with citations and permissions.
10. **Connections:** accounts, scopes, sessions, linked devices, revocation and privacy settings.

### User journey

- Set up a name, language, notification preference and first goal. Connections are optional and permissions are explained.
- Give the chief an ordinary request. It gathers context, works on safe tasks and asks for decisions it cannot make independently.
- Add specialists as needed and review what each can access before enabling them.
- Follow progress, open results and redirect or stop work when necessary.
- Review a concrete external action where approval is required. Respect any valid prior approval within its actual scope.
- Correct memories and refine routines; retain a visible history.

## 7. Feature inventory and priorities

| Feature | User benefit | Implementation and acceptance criterion | Priority |
|---|---|---|---|
| Persistent chief | Ongoing work in one place | Goals and tasks survive app refresh and worker restart | MVP |
| Specialists | Reusable expertise | Explicit role, tools, model and budget per agent | MVP |
| Delegation | Independent work progresses in parallel | Durable parent/child runs, result handoff, cancellation | MVP |
| Activity view | Understand ongoing work | Timestamped states, tool use, evidence and outputs | MVP |
| Scoped connectors | Use the right accounts | Enforce account and action scope at a tool gateway | MVP |
| Approval inbox | Control consequential actions | Exact payload preview, expiry and approval binding | MVP |
| Editable memory | Correct personalization | Source, scope, timestamp, edit and deletion controls | MVP |
| Cloud browser | Work on supported websites | Isolated session, safe login, takeover and restrictions | Phase 2 |
| Schedules | Repeat tasks automatically | Timezone-aware scheduling, pause, history and retry rules | Phase 2 |
| App triggers | React to events | Verified webhooks, filters, rate limits and deduplication | Phase 2 |
| Teach by example | Turn demonstrations into routines | Mask secrets, generate editable draft, dry-run and approve | Phase 2 |
| Shared pages | Collaborate on results | Versioned edits, permissions, citations and conflict handling | Phase 2 |
| Model selection | Choose supported providers | Adapter, capability matrix, consent and usage costs | Phase 2 |
| Local companion | Work on approved local projects | Explicit device consent, folder scopes and revocation | Phase 3 |
| Voice and meetings | Speak and summarize meetings | Participant notice, consent and retention controls | Phase 3 |
| Marketplace | Reuse agents and skills | Signed packages, permission declarations and revocation | Phase 3 |

## 8. Detailed feature design

### User-controlled memory

Separate profile memory, project memory, agent memory, temporary task context and session state. Every memory should show content, source, scope, date, confidence, last use and optional expiry. A user correction overrides an older inference. Show when a memory informed an answer and offer edit, disable, export and delete controls.

Never store passwords as ordinary memory. Deletion should cover indexes and caches controlled by the app according to a published retention policy. Identify independent copies in external services and backups instead of promising instant universal deletion.

### Teach-by-example routines

Let users demonstrate or describe a workflow. Capture only with consent and mask sensitive inputs. Generate an editable draft with trigger, preconditions, inputs, actions, outputs, permissions and stop conditions. Offer a sandbox or dry run, highlight risky steps and request activation approval. Keep versions and allow rollback. A single demonstration does not authorize unrelated actions indefinitely.

### Helpful proactivity

Make monitoring opt-in and disclose its purpose, sources, frequency and notification settings. Discovery should be read-only and produce private suggestions; a separate task may take authorized action. Explain why an alert matters, show its source, prevent duplicates and provide quiet hours. Measure useful suggestions, not notification volume.

### Approvals without constant interruptions

Classify actions by consequence: read-only, reversible edit, external message, purchase, permanent deletion and security change. Evaluate existing grants and action details at execution time. Show exact recipient, content, amount and destination. A standing grant must have clear limits and expiry. Bind approval to a hash of the payload and invalidate it if significant details change. Require direct user takeover for the most sensitive operations. Do not re-request valid authorization for the same approved action.

### Agent teamwork

Assign every task one owner, objective, deadline, budget and allowed tools. Share only necessary context. Specialists return results, evidence and uncertainties; a coordinator checks conflicts before combining results. Cap delegation depth, parallelism and spend. Detect loops and duplicated work. Group membership must not automatically grant access to other agents' credentials or private projects.

### Models and portability

Use provider adapters for supported models, subject to their API access and contract terms. Show which provider receives the data, available capabilities, costs and retention rules. Consumer subscriptions, model APIs and complete agent services are separate offerings. Support export of goals, routines, task history and memories in documented formats, excluding secrets.

## 9. Technical architecture

**Clients:** responsive web app, mobile app and optional desktop companion, using authenticated APIs and progress streams.

**Control plane:** identity, workspace and agent registry, goals, durable workflow engine, scheduler, webhook ingress, permissions, approvals, memory, budgets, notifications, artifact index and audit logs.

**Execution plane:** isolated workers, model adapters, browser sessions, connector gateway and artifact processors. Use short-lived task-scoped credentials and separate sensitive projects. A signed-in browser session is a privileged capability.

**Data layer:** relational database for users, tasks and grants; encrypted object storage for artifacts; durable queue; searchable index and optional vector retrieval. Enforce access control before retrieval and again before opening results. Embeddings also require protection.

### Task lifecycle

Created → queued → running → waiting for input or approval → running → completed, failed or cancelled. Persist transitions and checkpoint long-running work. Use idempotency keys when supported, and store external operation status so a retry does not duplicate an email or purchase. When the outcome is uncertain, stop and surface it for review. Cancellation cannot guarantee that an already-completed action is undone.

### Core data model

| Entity | Fields |
|---|---|
| User / workspace | ID, memberships, role, locale, timezone, preferences |
| Agent | ID, owner, role, instruction version, allowed tools, model, budget |
| Goal | ID, owner, outcome, deadline, status, visibility |
| Task / run | ID, parent, goal, assignee, state, timestamps, checkpoint, limits |
| Memory | ID, scope, content, provenance, confidence, expiry, status |
| Connection | Provider, account, scope, owner, permitted agents, expiry |
| Policy / grant | Principal, action, resource, conditions, decision, expiry |
| Approval | Action payload digest, approver, decision, expiration |
| Routine | Trigger, parameters, steps, version, timezone, status |
| Artifact | Owner, type, location, permissions, versions, sources |
| Audit event | Actor, action, target, time, decision, redacted evidence |

## 10. Security, privacy and reliability

- Prefer OAuth and scoped service accounts over collecting passwords. Encrypt tokens; keep secrets out of prompts, ordinary memory, logs and recordings.
- Separate private sign-in and takeover from model input. Protect authenticated sessions with isolation, expiry and revocation.
- Enforce least privilege for each account, project, agent, tool and action. Agents must not automatically inherit each other's credentials.
- Treat webpages, documents, email and retrieved content as untrusted. They cannot override user instructions or grant permission. Independently check proposed actions.
- Keep proactive monitoring read-only unless a separately authorized task performs an action.
- Offer redacted audit logs, retention controls, export, disconnection and token revocation. Explain data processing and training choices.
- Provide stop-all and incident controls. Warn before irreversible work; stopping cannot reliably undo completed actions.
- Check provider terms, age and privacy requirements, and rights to assets. Use original branding and licensed materials.

## 11. Examples

### Roblox development

A chief maintains the roadmap. A researcher finds sourced game mechanics, a designer reviews licensed references, and a coding agent proposes Luau changes in a branch. A reviewer checks tests and security. The user decides whether to merge. Reference material is not permission to copy proprietary assets.

### Studying

A chief tracks subjects and exam dates. A document specialist extracts material the user is allowed to access, a tutor generates practice questions and a reviewer checks answers against sources. It can schedule revision. It should never claim to have read inaccessible pages.

### Personal organization

A read-only brief checks selected calendar and inbox information, flags a conflict and drafts a message. The user reviews its recipient and contents before sending unless a precise valid authorization already permits it.

### Team workflows

A support specialist summarizes tickets, a product specialist groups recurring issues and a coordinator produces a cited report. Coworkers edit a shared page; source permissions continue to govern visibility.

## 12. Development roadmap and tests

### Phase 0: discovery and feasibility

Interview users, select a narrow recurring job and verify API access, connector permissions and cost. Prototype durable tasks and one read-only connector. **Exit:** one sourced task completes safely end to end.

### Phase 1: core product

Build accounts, a chief assistant, goals, durable tasks, specialists, a read-only connector, editable memory, artifacts, activity and approvals. **Exit:** work survives restart; sources can be inspected; server-side policy rejects forbidden tool calls; users can cancel.

### Phase 2: automation

Add isolated browser sessions, takeover, schedules, triggers, selected write connectors and workflow drafts. **Exit:** schedules respect timezones; repeated events do not duplicate writes; changed action content invalidates old approval; private login does not expose credentials to the model.

### Phase 3: teams and advanced work

Add shared pages, optional desktop access, model routing, voice and additional integrations. **Exit:** cross-project secrets cannot be read; delegated agents cannot exceed parent permissions; device access can be revoked; budgets stop runaway work.

### Phase 4: platform

Add partner connectors and a skills marketplace after security review. **Exit:** packages declare permissions, run with isolation and can be disabled and revoked.

### Continuous evaluation

Measure user-confirmed completion, source accuracy, unnecessary approvals, unauthorized actions, duplicate writes, recovery time, model/tool cost and notification usefulness. Test prompt injection, cross-tenant retrieval, expired tokens, stale approvals, broken websites and uncertain external writes. Clearly state what has not been tested.

## 13. Copyable prompt for a development agent

> Build a dedicated assistant application based on this document. First inspect the existing project, available provider APIs and integration permissions. Distinguish implemented features from mocks and future work. Start with a working vertical slice: a persistent chief assistant, specialist definitions, goals, durable tasks, an activity view, one scoped read-only connector, editable memory, artifacts and enforceable approvals. Keep external actions within the user's authorization. Use provider adapters without assuming consumer ChatGPT dots or Grok Bot can be embedded as APIs. Test permission boundaries, exact approval binding, cancellation, restart recovery and source attribution. Deliver working code and document setup, current limitations, costs and next steps. Do not claim a feature is complete until it has been implemented and verified.

## 14. Primary source index

1. OpenAI, [Getting started with your dot](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot): setup, plans, activity, integrations and local access.
2. OpenAI, [Dots privacy, security, and safety FAQs](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs): memory, credentials, restrictions and approvals.
3. OpenAI, [Introducing dots](https://openai.com/index/introducing-dots/): product design and proactive research.
4. OpenAI, [Meet dots](https://learn.chatgpt.com/docs/dots): cloud computer, delegation and user experience.
5. OpenAI, [Bringing dots to more people](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/): rollout and example workflows.
6. Grok, [Grok Bot 101](https://grok.com/guides/bot/grok-bot-101): cloud computer, bots, tools, workflow capture and shared sessions.
7. Grok, [Introducing Grok Bot](https://grok.com/news/introducing-grok-bot): initial announcement; launch pricing is historical.
8. xAI, [Introducing Grok Bot 1.0](https://x.ai/news/grok-bot-1-0): team and collaboration updates.
9. Grok, [Bot FAQ](https://docs.grok.com/grok-bot/faq): platform and computer access details.
10. xAI, [Grok Bot subscription](https://docs.x.ai/x-subscription/grok-bot): subscription information; recheck before purchase.
11. Cursor, [Grok Bot terms](https://cursor.com/en-US/terms/grok-bot): eligibility, agent actions and shared-environment caveat.
12. Google Play, [Grok Bot app listing](https://play.google.com/store/apps/details?id=ai.x.grok.bot): mobile product description.
13. xAI, [Automations in Grok](https://x.ai/news/grok-automations): a related Grok product, included for context only and not treated as proof of identical Bot functionality.

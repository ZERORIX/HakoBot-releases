# HakoBot User Manual

For version 0.7.7 (Windows 10/11 x64)　[简体中文](manual.md)

HakoBot is the AI-native operations layer for Amazon sellers, delivered as a Windows desktop app. It brings AI agents (Claude Code, Codex and others), bots and automations, store data and operating rules into one app on your computer: **bots patrol and propose, you approve**. Your business data stays on your computer.

---

## Contents

1. [Principles](#1-principles)
2. [Install, update and uninstall](#2-install-update-and-uninstall)
3. [Getting started](#3-getting-started)
4. [The window at a glance](#4-the-window-at-a-glance)
5. [Home](#5-home)
6. [Amazon business](#6-amazon-business)
7. [Store check rules](#7-store-check-rules)
8. [Patrols and gates](#8-patrols-and-gates)
9. [Action pool: approve, apply and review](#9-action-pool-approve-apply-and-review)
10. [Lingxing](#10-lingxing)
11. [Bots and the Amazon templates](#11-bots-and-the-amazon-templates)
12. [Canvas](#12-canvas)
13. [Automations](#13-automations)
14. [Local triggers](#14-local-triggers)
15. [Giving agents your business data (MCP)](#15-giving-agents-your-business-data-mcp)
16. [Agents, workspaces and terminals](#16-agents-workspaces-and-terminals)
17. [Skills](#17-skills)
18. [Plugins and MCP servers](#18-plugins-and-mcp-servers)
19. [Browser, computer use and other tools](#19-browser-computer-use-and-other-tools)
20. [Settings at a glance](#20-settings-at-a-glance)
21. [Command line](#21-command-line)
22. [Data, privacy and security](#22-data-privacy-and-security)
23. [Troubleshooting](#23-troubleshooting)
24. [Getting help](#24-getting-help)

---

## 1. Principles

| Principle | What it means |
| --- | --- |
| Runs on your computer | Signing in only checks your access. Stores, products, reports, patrols and approvals live in a database on your computer and are never uploaded. |
| Agents draft, you decide | Bots and agents read data and propose. Only you approve, reject or authorize changes. |
| Your own agent accounts | Claude Code, Codex and the rest sign in with their own accounts; HakoBot never handles your model usage. |
| "Not configured" until you set it up | Features that need a third-party token (Slack, Discord, Lingxing…) stay off until you add it. |
| Simplified Chinese by default | Switch to English in **Settings › Appearance**. |

HakoBot leaves out: team accounts, the phone app, cloud relay and push, cloud VMs, share-link uploads and telemetry.

---

## 2. Install, update and uninstall

### Install

1. Download `hakobot-windows-setup.exe` from [Releases](https://github.com/ZERORIX/HakoBot-releases/releases/latest).
2. (Optional) Check it: in PowerShell run `certutil -hashfile hakobot-windows-setup.exe SHA256` and compare with the SHA-256 in the release notes.
3. Run it. The installer is not signed yet; if Windows SmartScreen stops it, choose **More info → Run anyway**.
4. Check the install folder in the wizard and click **Install**. The default is fine; if the folder you pick already holds other files, HakoBot makes its own `HakoBot` folder inside it.

It installs for the current user and needs no administrator rights:

| Item | Location |
| --- | --- |
| Program | `%LOCALAPPDATA%\Programs\hakobot` by default; you can change it when installing |
| User data | `%APPDATA%\HakoBot` |
| Business database | `%APPDATA%\HakoBot\hakobot\hakobot.sqlite` |
| Agent hooks and global skills | `%USERPROFILE%\.hakobot` |
| Default place for new projects | `%USERPROFILE%\hakobot\projects` (from 0.7.0; earlier projects stay where they are) |
| Command | `hakobot` |
| Link protocol | `hakobot://` |

### Update

Bottom-left **Help menu › Check for Updates**. When a new version is out, an update card lists what changed; click it to download and restart. Updates go to the folder HakoBot is already in, without asking again. HakoBot reads updates only from the public `ZERORIX/HakoBot-releases` repository and says "no update" when there is none.

### Uninstall

Uninstall HakoBot from Windows **Settings › Apps**. You can choose whether to delete your data; only HakoBot's own folders are removed.

### Alongside Orca

HakoBot is a modified version of the open-source Orca. Both can be installed together without sharing data, ports or commands. While Orca is installed, HakoBot's agent hooks and global skills step aside and leave Orca's in place.

---

## 3. Getting started

0. **Sign in or sign up**: the first time you open HakoBot, enter your email, click **Send code** and type the 6-digit code from the email. A new address signs up automatically: add a phone number to start a free 3-day trial (one trial per phone number and per computer). Each account works on 2 computers by default; HakoBot checks your access online from time to time and keeps working for at least 3 days without a connection. Plans are Free (what signing up gives you: a 3-day trial), Pro and Max; we grant Pro and Max with an end date (contact@hako.bot, WeChat CaptainZeqi). When a trial or access ends, the app tells you and returns to the sign-in window. **Settings › Usage & accounts › Profile** shows your email, phone, plan, end date and signed-in computers; you can change your name and picture there (they sync to your account) or sign out. The licence server keeps only your email, phone number and signed-in devices (name, system, version, IP).
1. **Profile**: **Settings › Profile** for your name and picture (kept on this computer).
2. **Connect agents**: sign in to Claude, Codex and others in **Settings › AI Provider Accounts**, or with their own commands in a terminal. **Settings › Agents** sets the default agent and launch options.
3. **Connect Lingxing**: paste your Lingxing MCP key into the **Lingxing data** card at the top of **Amazon business › Overview** and click **Connect**. Stores (with Seller ID, Lingxing SID and ad profile) and products are set up and synced for you (steps in 10.1). Without Lingxing, use **Add store** under **Stores** with a name and marketplace.
4. **Operations settings**: in the store's **Overview › Operations settings**, check the target ACoS and other settings. With Lingxing, each product's first ad order and head freight are read for you; where Lingxing has no head freight, enter a *Head freight per kg* to price it by gross weight, or set it per product in **Products**. The overview says what a patrol still lacks.
5. **Data**: with Lingxing, the last 30 days are synced when you connect and refreshed every day at 08:00 (see section 10); otherwise upload Seller Central reports in **Report imports**.
6. **Create a patrol bot**: **Patrol bot** on Home, or **Bots › Templates › Amazon operations › Patrol lead**.
7. Each day, work through the proposals on **Home** or in the **Action pool**.

To see the getting-started steps again, open **Onboarding** or **Milestones** from the Help menu.

---

## 4. The window at a glance

### Sidebar

| Item | Purpose |
| --- | --- |
| Search | Find bots, workspaces and browser tabs |
| Home | Amazon operations at a glance: to approve, to apply, reviews due, to act on, latest patrol |
| Amazon business | Stores, products, reports, checks, patrols, action pool, restock, audit and agent access |
| Canvas | An infinite board of notes, frames, images, links, arrows, store data cards and generated media that bots can edit with you (section 12) |
| Skills | View, edit, export and import agent skills |
| Plugins | Browse and manage plugins |
| Automations | Agent tasks on a schedule or on events |
| Tasks | Issues from GitHub, GitLab, Linear, Jira and more |
| Workspaces | Your projects, worktrees and folders, each running any number of agent sessions |
| Bots | Your bots and groups, plus the Amazon templates you haven't made yet; click one to create it |
| Stores | The bots and groups that look after each store; hover and click **+** to make one for that store |

Right-click an item and choose **Hide from sidebar** to hide what you don't use.

### Bottom-left corner

- **Reveal current** (crosshair): scrolls the workspace list to the open workspace or bot chat; says so when nothing is open.
- **Workspace board**: your workspaces by status (To do, In progress, In review, Done), to view and drag between columns.
- Both show whenever the workspace list does, including on Home, Amazon business and Canvas.
- **Avatar / Settings**: open Settings and your profile.
- **Help menu** (question-mark icon):

| Item | What it does |
| --- | --- |
| Keyboard Shortcuts | Opens **Settings › Shortcuts** |
| Send Feedback | Writes up a problem report to copy into an issue on the public repository |
| Milestones / Onboarding | The getting-started steps |
| **User manual** | Opens this manual |
| Releases and changelog | What changed in each version |
| HakoBot on GitHub | The public repository: installers, this manual, rules and issues |
| Check for Updates | Checks for a new version now |
| Restart HakoBot | Restarts the app |

---

## 5. Home

Home, titled "Amazon operations", is where the day starts.

- **Four numbers**: to approve (proposals waiting for you), to apply (approved, waiting for upload or a bot), reviews due (days 3, 7 and 14 after a change), act now (findings to act on in the latest check). Click one to go there.
- **A card per store**: its latest patrol, when it ran, and its open items.
- **Patrol bot**: creates a bot from the *Patrol lead* template.
- **Amazon business**: opens the business page.
- **Automation templates**: one click for *Daily store patrol*, *Review executed changes* and *Weekly ads summary*.

With no store yet, Home asks you to add one or create a patrol bot.

---

## 6. Amazon business

Sidebar **Amazon business** opens the business page. Pick a store (or *All stores*) at the top; the tabs are below. Everything here is marked "Only on this computer".

### 6.1 Stores

A store is one seller account in one marketplace. Reports and products belong to a store.

- **Connect Lingxing**: paste your Lingxing MCP key into the **Lingxing data** card at the top of **Overview**; every Lingxing store is set up (Seller ID, SID, ad profile) and synced (see section 10).
- **Add store**: name, marketplace, seller ID (optional, for your reference; HakoBot never signs in to Amazon).
- **Edit / Delete**: only a store with no products or reports can be deleted, and it can't be undone.

### 6.2 Operations settings

Open from **Overview › Operations settings**. Checks and patrols judge the store by these. The window follows the v6.2.1 store template: launch and costs, ACoS and bids, compliance and positioning, big-sale freeze. Enter percentages as plain numbers (20 means 20%). The overview says when a patrol still lacks a setting, and Fill in opens it.

| Setting | Meaning |
| --- | --- |
| Default first ad order date | A fallback you can leave empty. The launch clock starts at the first ad order, not the listing date; with Lingxing each product's first ad order is read for you and sets its own stage (see 6.4), and this date is used only without Lingxing. With neither, the store is judged as mature and gate G1 fails. |
| Inventory mode | **Steady supply**: pull back before a stock-out. **Maximum turnover**: sell while in stock, accept stock-outs. |
| Target / warning ACoS | ACoS target and warning line for a mature product. |
| Stage ACoS caps | By ad days from the product's first ad order: days 1–60 (50% by default), 61–90 (35%), 91–180 (25%), then the target ACoS. |
| TACOS target | Leave empty if you don't track TACOS. |
| Cooldown after a change (days) | How long a changed object stays locked. |
| Bid raise / cut per step | Step size for bid proposals. |
| Head freight per kg | When set, a product without its own head freight is priced at gross weight × this rate (the weight comes from Lingxing's product record). |
| Default head freight per unit | A fallback, used only when a product has neither its own head freight (from Lingxing or entered by hand) nor a weight-based price. Gate G5 passes once every active product has head freight. |
| Lingxing profile ID / SID | Set by the Lingxing connection and shown read-only; enter them only without the app connection. |
| Promotion freeze | Date ranges such as `2026-11-25~2026-12-02`, comma-separated. During a freeze only bleed stops (Tier 1/Tier 2, off-Amazon and product-page leaks), negatives and stock-out pauses are proposed. |
| Forbidden listing words | Words your category bans, comma-separated; a title that uses one (as a whole word) is flagged. |
| Coupons allowed | Off means the positioning rules out coupons; a patrol proposal adding one is refused. |
| Competitor ASINs to keep out | Mismatched cheap rivals. Live targets or search terms pointing at them are flagged; proposals may only negate or pause them. |
| Product positioning | Who it is for and its price tier, in a line or two; bots keep their proposals within it. |

**Pre-ad margin per unit (M)**: in **Products**, fill in each product's pre-ad margin (net price less cost, head freight, referral and FBA fees, storage and returns). Each target's bleed spend lines use the M of the SKU its ad group advertises (matched automatically with Lingxing), or the store's tightest M when that is unknown; with none set they use click lines only and show "Pre-ad margin not set".

### 6.3 Report imports

Eight report types, as tab- or comma-separated text exported from Seller Central:

| Type | Used for |
| --- | --- |
| Inventory | Fulfillable, inbound and reserved units; days of cover |
| Orders | Orders and sales |
| Business report | Traffic and conversion |
| Settlements | Revenue, fees and net |
| Returns | Returned units and reasons |
| Ads search terms | Clicks, spend and orders by search term |
| Ads targeting | Keyword and product target performance |
| Ads placement | Spend and orders by placement, on and off Amazon |
| Ad campaigns | Each campaign's daily budget, state, bidding strategy and recent spend |
| Listings and reviews | Each listing's review count and star rating |

Steps:

1. Pick the store, click **Choose file…**, choose the report type.
2. The preview shows the period, rows it can read, rows skipped and missing columns.
3. Click **Import N rows**. The same file is refused a second time; overlapping periods are counted once.

In **Imported reports** you can:

- **Roll back**: the data stops counting, and any earlier import of the same data counts again.
- **Delete permanently**: removes that data from the computer. This can't be undone.

The store check reruns by itself after an import, a rollback or a settings change.

### 6.4 Products

- With Lingxing connected, products come in from your listings, and advertised SKUs missing from that list are added too (see 10.2); the list shows each product's **FBA stock** (with inbound), **Last 30 days** units and sales, **Reviews** (star rating and count) and **Operators**.
- **Filter by operator**: the Lingxing sync brings each listing's operator (负责人); without Lingxing, enter operators when editing a product, comma-separated. Choose an operator at the top right of Amazon business and products, the Data tab's orders, returns and stock, and the dashboard's top ASINs show only their products, and findings in checks, patrols and the action pool follow the products they touch (see 6.12); the Data tab's search-term list and settlements stay store-wide. The choice is kept on this computer.
- Search by SKU, ASIN, title or brand.
- **Add / edit**: SKU, ASIN, title, brand, price, currency, status (active, inactive, draft), unit cost, supplier, note.
- **First ad order and head freight**: the list shows each product's first ad order and head freight per unit, and where each came from (Lingxing, set by hand, by weight, store default). With Lingxing both are read for you: the first ad order from the ad product report, never before the product's first order; head freight from Lingxing's product record for the marketplace, or by gross weight. Change either in **Edit product**; your value wins and a sync never overwrites it, and clearing it brings Lingxing's value back.
- **Cost and supplier are never shown to agents.**
- Deleting a product keeps its imported report data.

### 6.5 Data

Imported data by period: orders and sales, ads search terms (sort by spend, clicks, sales, highest ACoS, or spend with no orders), settlement net, return reasons, and **FBA low stock** (enter a threshold to list SKUs below it, with fulfillable, inbound and reserved).

### 6.6 Overview

- **Last 7 days**: sales, orders, ad spend, ad sales, ACoS and TACOS against target.
- **Launch stage**: each product's stage from its own first ad order (launch days 1–60, transition 61–90, growth 91–180, mature from 181), with the number of products in each stage and those with no ad order yet; with no product dates, "Ad day N" from the default date.
- **Data freshness**: the latest date of each report type; "Not imported" where missing.
- **Latest check**: findings grouped as act now / review / watch / data gap / info, each with the rule, what to do and the numbers behind it.
- **Check now**: rerun the check.
- After a bot patrols, decides, or an action is approved or applied, the overview, patrols and action pool refresh on their own.

### 6.7 Patrols

Every patrol a bot or agent ran on the store: status (open, passed, failed, abandoned), skills called in order, the decision on each finding (propose, dismiss, needs data, watch) and gates G1–G6. See [section 8](#8-patrols-and-gates).

### 6.8 Action pool

Proposals from passed patrols, for you to approve, export, authorize and review. Actions are laid out in tables by **campaign › ad group**, each with its clicks, spend, orders and ACoS, a plain reason and a suggestion. Click a row to unfold its evidence in place, then **All details** for the full proposal, the numbers behind it, the patrol that raised it, its history and what comes next. See [section 9](#9-action-pool-approve-apply-and-review).

### 6.9 Audit

Every change and every agent query: time, who (you or an agent), action, object and detail. Filter by all / me / agents.

### 6.10 Agent access

Copy-ready commands to connect your business data to agents. With an operator chosen at the top right, the commands add `--operator`, so that operator's agent sees only their products. See [section 15](#15-giving-agents-your-business-data-mcp).

### 6.11 Data integrations (MCP)

Connect your ERP and seller tools once, for every bot to use. Six come ready, at each vendor's published address, which you can change:

| Service | Kind | How to connect |
|---|---|---|
| Lingxing ERP | ERP | Paste the X-Mcp-Key (Lingxing OpenMCP page) |
| Sellfox ERP | ERP | Paste the X-MCP-Key (Sellfox AI > MCP), or leave it empty to sign in in the browser |
| SellerSprite | Data tool | Paste the secret-key (SellerSprite open platform) |
| Sorftime | Data tool | Paste the key (Sorftime enterprise centre) |
| Helium 10 | Data tool | Sign in in the browser (Diamond plan) |
| Xiyou Insight | Data tool | Sign in in the browser |

**Add your own MCP** connects any HTTP(S) MCP server.

**Several accounts on one platform**: choose **Add account** on the platform's card and give each account its own name.

- **ERPs (Lingxing, Sellfox)**: each store remembers the account it came from, and syncs and bots use that one. When a store's account is no longer connected, the store stops syncing and keeps its data.
- **Data tools (SellerSprite and others)**: put the accounts in order and bots use the first one that works. An account that is refused or fails its test is marked as skipped and the next takes over, until it passes a test or gets a new key.

**From a chat**: tell a bot to connect Lingxing and a card appears; choose **Add account** to fill it in. The key goes only into that form, never through the chat or its history. Please don't send keys to a bot.

- **Test connection** shows how long it took and the server's name.
- **Data types it offers** lists its tools, reads and writes apart; for services like Lingxing it lists every business tool (1,800+) with the vendor's own read/write type, searchable.
- **Let every bot use these integrations**: every bot, including ones you make later, can call them. Only you can change this, here; a bot can't turn it on.
- **Writing** (ERPs and your own servers) is off by default, i.e. read only; while it is off HakoBot stops a bot's write calls before they reach the vendor and tells the bot why. Turn it on when bots should change prices or ads or export data to the ERP; you confirm once more. Data tools such as SellerSprite only read.
- Integrations stay on this computer, keys sealed by the system, and survive app updates; **Settings › MCP servers** shows the same list. A key pasted earlier on the Lingxing card moves here after the update.

### 6.12 Filter by Listing operator

**Listing operator** at the top right works like Lingxing's filter of the same name: search, select all, select several (Shift selects a run), **(None)** for listings no one runs, and **Only this** on each row.

- On your own row choose **This is me** (once, kept on this computer); then **Show only my listings** is at the top, and **All operators** brings everything back.
- It narrows the overview (findings of the latest check), the dashboard (top ASINs), patrols (decisions and undecided findings), the action pool, Data (orders, returns, inventory) and Products.
- A finding in patrols and the action pool belongs to whoever runs a product it touches: its own SKU, the SKUs in its details, or the SKUs advertised in its campaign. Search-term findings (negate, harvest, word roots, competitor ASINs) belong to the SKUs in the ad groups that ran the term: a term run for several operators shows for each of them, and one with no SKU in the ad data shows for everyone. After updating from 0.7.6 or earlier, this applies once the store is checked again. Store-wide findings, such as a missing report, touch no product and always show.
- Operators come from Lingxing's listing operators and update with every sync.

### 6.13 Restock

The tab to the right of the action pool. For each product of a store it works out how long FBA stock lasts, how much to ship, how much to order, and the latest day to act. It only suggests: it never places an order or creates a shipment.

**First use**

1. Sync the store from Lingxing, or import its inventory and order reports.
2. Click **Restock rules** at the top right and enter this store's own **Supplier lead time**, **Shipping to FBA**, **Safety days** and **Restock cycle**. Until you do, example times are used and the page says so.
3. Open a product, click **Stock and lead times**, and enter **Local stock** and **On order**. The Lingxing sync doesn't bring these two yet; left empty, the order suggestion comes out too high.

**Reading it**

- Products that are out of stock, or about to be, come first. Filter by **To do**, **Out or running out**, **Enough**, or **No sales or not restocked**.
- Open a row for the full sum:
  - **Daily sales**: the 7, 14 and 30 day averages at 50%, 30% and 20%, leaving out the last two days; you can change the weights;
  - **Ship**: (shipping to FBA + safety + restock cycle) × daily sales, less FBA stock and units in transit;
  - **Order**: the same with planning, supplier lead time and inspection days added, less local stock and units on order.
- After a sale event, a peak season or a stockout the averages mislead: enter **Fixed daily sales** for the product. For products you are clearing out, turn on **Do not restock**.

When the stock date is old the page says so; sync again before acting on it.

---

## 7. Store check rules

The check reads your imported reports and reports findings by the playbook. Every run and finding is saved.

| Rule | When | What to do |
| --- | --- | --- |
| Missing report | A required report type was never imported | Import it and check again; checks that need it didn't run |
| Stale report | Latest data is more than 7 days old | Import the new period and check again |
| Launch stage | Each target, search term and campaign counts from the first ad order of the products it advertises (the newest product when there are several) | In the launch window, judge by 50% ACoS |
| No first ad order date | No product has one and there is no default date | Sync with Lingxing, set it in Products, or enter the default date; until then the store is judged as mature |
| Pre-ad margin not set | Targeting data, but no product has M | Fill in each product's pre-ad margin; until then bleed checks use click lines only |
| Off-Amazon spend with no orders | Off-Amazon spend ≥ $5 with no orders over the last 3 days (Lingxing's SP placement report has no off-Amazon placement, so this comes only from imported reports) | Set the campaign's off-Amazon bidding to minimum (MINIMIZE_SPEND) before judging on-Amazon bids |
| Product pages taking the spend | Over the last 3 days, product pages ≥75% of a campaign's spend, ≥ $20, no orders | Set the product-page boost to 0%, lower the base bid, boost search placements instead |
| Zero-order watch band | No orders, 5–7 clicks | Keep watching, no action |
| Zero-order review band | No orders, 8+ clicks but under a bleed line | Review: negate early only if unrelated; pull a bid above the safe base back |
| Tier 1 bleed line | Broad, auto or product target with no order at ≥12 clicks or spend ≥0.50×M (Sponsored Display ≥25 clicks or ≥min($25, 0.50×M)) | Pause, or cap the campaign at $5 a day |
| Tier 2 step-down | Core exact or phrase with no order at ≥15 clicks or ≥0.60×M | Lower to a safe bid, cap at $10 a day |
| Tier 2 hard stop | Core exact or phrase with no order at ≥25 clicks or ≥1.00×M | Pause the target |
| Orders cost more than the margin | Ordered, but each order costs more than M after 15+ clicks | Check whether it has had no order for 7–14 days; if so pause or cap it |
| ACoS over the stage cap | ACoS above the stage cap (50/35/25%, then the target) | Remove off-Amazon clicks first, then cut bids by the step; keep converting terms converting |
| Search term at the negate line | No orders and clicks at the stage line (10 in the first 60 days, 15 to day 90, then 20) or spend ≥2× price; terms that ordered in 30 days are never listed | Negative exact |
| Search term worth harvesting | 2+ orders in 30 days within the stage cap, not yet targeted exact | Harvest to an exact group (reuse an existing one first); negate it in the source group once the new group runs |
| Low click-through on search | Search impressions ≥300 over 7 days, CTR under 0.3% | Rule out product-page traffic and price first, then fix the main image; don't raise bids meanwhile |
| Low ad conversion | Ad clicks ≥100, conversion under 5% | Fix the listing from review pain points and price; stop raising bids |
| Winner spending its budget | Ordered within the stage cap, 70%+ of the daily budget spent over the last 3 days, or Amazon marks it out of budget today | Change only the budget: double it at 3+ orders, add 50% at 1–2; leave bids for 168 hours |
| Winner not spending its budget | Ordered within the stage cap, under 70% spent | Keep the budget; raise the bid or the winning placement once (+25% to +50%), check in 48 hours |
| Unproven campaign with a high budget | No orders in 14 days, daily budget over $12 | Cap the daily budget at $12 until it orders |
| Bargain and indexing over 10% of budget | Campaigns named Bargain, Leak, 捡漏 or 收录 take over 10% of the store's daily budget | Bring them back under 10%; review weekly |
| Empty campaign | Enabled for at least 14 days, under 30 impressions and no clicks in that time | One finding for the whole store, listing every such campaign biggest budget first: starting from the top, merge their keywords into an L2 cluster group (5–8 words sharing a budget) or retire them |
| Cold campaigns on down-only bidding | Enabled campaigns under 15 clicks with no orders, bidding down only | One finding listing them all: switch to fixed bids starting at or above the market CPC; go back to down-only after 15 clicks if needed |
| A proven keyword stopped getting clicks | An exact or phrase keyword that ordered (in 14 days, or its search term twice in 30) had 5+ clicks over 14 days and none in the last 3; long-tail terms never count | Rule out stock-outs, a suppressed listing and a spent budget; otherwise switch to a fixed bid at or above the market CPC (within the cold-start cap) and check clicks in 48 hours |
| Placement boost lets clicks cost more than the SKU earns | Bid × largest placement boost (×2 more at the top, ×1.5 elsewhere on up-and-down bidding) above the SKU's per-click cap: M × conversion rate; cold targets 1.0×M at a 10% floor | One finding per campaign: cut the boost first, then the base bid |
| Zero-order word root across search terms | A 1–3 word root shared by several zero-order search terms that together reach the negate line and $5; roots in any ordering term are left out | Negate the listed search terms exactly, one by one, not the root |
| Budget too small to warm up | No orders, under 15 clicks, a daily budget of $6.50 or less nearly used up over 3 days | Raise the budget to the $12 unproven cap |
| Ads target a ruled-out competitor | A live target or a search term with spend points at a competitor ASIN to keep out | Pause the ASIN target, or negate it exactly in auto and category ad groups |
| Title uses a forbidden word | A title uses one of the store's forbidden listing words | Remove it, and check the bullets, highlights, backend search terms and attributes too |
| Under 15 reviews | The listing has fewer than 15 reviews | Hold off on top-of-search rank pushes; put about 35% of budget on L2/L3 long tail and grow reviews compliantly |
| Star rating dropped | Down 0.5+ stars within 7 days | Pause scaling and rank pushes; fix the listing from review pain points |
| Out of stock but selling | Fulfillable 0 with sales or ads | Pause or check the SKU's live ads, restock |
| Low days of cover (steady mode) | Under 14 days of cover | Don't scale; pull back broad terms and discounts until stock lands |

During a promotion freeze only negatives and stock-out pauses are proposed. Objects in cooldown after a change are not proposed again.

---

## 8. Patrols and gates

A patrol is one complete, recorded pass over a store by a bot or agent:

1. Record the reviews that are due.
2. Start the patrol (`start_patrol`).
3. Read the line's required skills one at a time, recording each: the profit yardstick first, placements and bleed stops before search terms and budget, the execution audit last.
4. Decide every act-now and review finding.
5. Check the gates (`patrol_status`), then finish (`finish_patrol`).

Patrols run on six lines (`line` on `start_patrol`), each with its own required skills:

| Line | For | Required skills |
| --- | --- | --- |
| L1 Daily (daily) | Every day: bleed stops, harvests, winners | Profit → placement and bleed → search terms → budget and scaling → execution audit |
| L2 Weekly (weekly) | Once a week | Profit → placement and bleed → budget → organic rank → listing indexing → reviews, stock and promotions → audit |
| L3 Launch (launch) | The first 90 days after the first ad order | Profit → placement and bleed → budget → structure and lifecycle → listing indexing → reviews, stock and promotions → audit |
| L4 Structure (structure) | Rebuilding campaigns, merging zombie groups | Profit → placement and bleed → budget → structure and lifecycle → listing indexing → audit |
| L5 Traffic (traffic) | Organic rank and Lingxing rank-lock | Profit → placement and bleed → budget → organic rank → listing indexing → audit |
| L6 Profit (profit) | Scaling a hero SKU | Profit → placement and bleed → budget → reviews, stock and promotions → audit |

A patrol passes only when every gate passes; only then do its proposals enter the action pool:

| Gate | Requirement |
| --- | --- |
| G1 | First ad order clock is set (products were looked up, or a default date is set) |
| G2 | Required skills recorded: profit first, placement before terms and budget, audit last |
| G3 | 100% of act-now and review findings decided |
| G4 | Based on the latest check |
| G5 | Every active product has head freight (Lingxing, by hand, by weight or store default) |
| G6 | Every proposal has all five parts (object, action, evidence, threshold, expected impact); every dismissal says why |

A failed patrol shows which gate failed and how many findings are undecided.

---

## 9. Action pool: approve, apply and review

Actions are grouped by **campaign › ad group**, highest spend first, with the first 3 groups open:

- **Campaign heading**: how many of which problems, and the campaign's spend, orders and ACoS over 14 days. Click it to fold or unfold, or use **Open all** / **Fold all**.
- **Each action**: clicks, spend, orders, ACoS and its limit, then the reason and the suggestion, with **Approve** / **Reject** on the right.
- **Click a row** to unfold the evidence, threshold, expected impact and rule in place; a search term also lists the campaigns and ad groups it came from.
- **Actions outside a single campaign** have groups of their own: search terms across campaigns, products and stock, and the whole store.

Actions move through:

| Section | What you do |
| --- | --- |
| Waiting for you | Read the object, action, evidence and expected impact; **Approve** or **Reject** (the agent sees your reason) |
| Approved, to upload | **Export DRAFT** to get `DRAFT_<store>_<date>_v1.csv` for Seller Central, or **Authorize bot to apply** |
| Authorized, waiting for the bot | A bot connected to Lingxing applies and reads back; each attempt (applied / failed / read back) shows here. Failures come back to you |
| Applied: cooldown and reviews | "Locked until <day>" and the day 3, 7 and 14 reviews |
| Reviews due | Enter the before/after numbers and dates, choose improved / no change / worse / roll back, **Save review** |
| Rejected and superseded | History, expandable |

**Mark applied** only once the change is live in Seller Central. The object then enters the store's cooldown and its reviews fall due on days 3, 7 and 14. No new proposal targets it during cooldown.

---

## 10. Lingxing

Once Lingxing is connected, HakoBot sets up every Amazon store you have in Lingxing, pulls their sales, stock, ads and listings every day, and puts the products in your catalog. It is **read-only**: HakoBot never changes anything in your Lingxing account.

### 10.1 Connect in three minutes

1. **Create an MCP key in Lingxing**: sign in to Lingxing ERP, open Lingxing's **MCP service management** page, and create (or copy) an MCP key. **Give the key read permission only.** Treat it like a password.
2. **Open the Lingxing card in HakoBot**: **Amazon business › Overview** in the sidebar; the **Lingxing data** card is at the top (it is also on **Dashboard**).
3. **Paste and connect**: paste the key into the card and click **Connect**. Any of these works; HakoBot finds the key:
   - the key on its own;
   - the line with the key, such as `X-Mcp-Key: your-key`;
   - the whole MCP config (JSON), for example:
     ```json
     {
       "mcpServers": {
         "lingxing": {
           "url": "https://openmcp.lingxing.com/mcp-servers/lingxing-mcp",
           "headers": { "X-Mcp-Key": "your-key" }
         }
       }
     }
     ```
4. **Let it finish**: HakoBot checks the key with Lingxing first (about 2 seconds) and says "Lingxing connected: N stores found. They sync every day at 08:00." Then it:
   - sets up every Amazon store in Lingxing (Seller ID, Lingxing SID, ad profile);
   - syncs each store's last 30 days (seconds for a small store, about 3 minutes for a big one) and runs the store checks;
   - adds the listings, on sale or not, to **Products**.

No bot is needed, and nothing goes under a bot's Connectors. The key is kept only after the check passes, sealed by Windows on this computer; it never appears on a page, in a log or in the installer.

### 10.2 What is synced

HakoBot calls only tools Lingxing marks as read, and pulls each store's last 30 days:

| Data | What |
| --- | --- |
| Daily totals | Sales, units, orders and ad totals |
| Stock | FBA fulfillable, reserved, unfulfillable, inbound |
| Orders and returns | Order lines, returns |
| Ads | Search terms (top 4,000 by spend), Sponsored Products targeting (keywords, auto and product targets, last 14 days), placements (by day, last 7), each campaign's daily budget, state, bidding strategy and start date, each target's current bid and state |
| Listings | SKU, ASIN, title, on-sale state, price, review count and star rating |
| Product records | Each product's first order, first ad order (from the ad product report, kept once found), head freight for the marketplace and gross weight (Lingxing's product record, refreshed weekly) |

The first lookup of first ad orders can take a few minutes for a store with many products and resumes on the next sync if unfinished; after that only new products are looked up. Each sync's ad reports replace the last, so nothing counts twice. A store with no ads or no sales shows "No ads running" or "No sales" in the overview instead of a missing report.

**Product catalog**: every sync adds the listings to **Amazon business › Products**. A new SKU is added; an existing product only gets its on-sale state and any empty ASIN, title or price filled in. Your cost, supplier, brand, notes and draft status are never changed. The product list also shows each product's **FBA stock** (with inbound), **Last 30 days** units and sales, and **Reviews** (star rating and count).

### 10.3 Daily sync

Connecting Lingxing for the first time turns on **Sync every day at 08:00**. HakoBot then syncs every Lingxing store and runs the checks on its own, with no bot and no model quota; a run missed while the computer was off runs when the app next opens. Change the time or turn it off in the Lingxing card. **Sync from Lingxing** syncs at any time.

### 10.4 Change or disconnect

- **Disconnect**: click **Disconnect** in the Lingxing card. The saved key is deleted; synced data stays.
- **New key**: just paste it. A key for the same seller replaces the old one; any other key is added as a new account.
- **Set up through a bot's Connectors before**: still works. The card says "Connected through <tool> on <bot>"; click **Connect directly** to paste the key and stop depending on that bot.

### 10.5 Manage the data by talking to a bot

Bots use Lingxing data through HakoBot's business tools and need no Lingxing key of their own. Say "sync all my stores from Lingxing" or "sync Demo Home US" and the bot runs the sync and reports what each store got; it can also turn the daily sync on or change its time. For store operating settings (target ACoS, stage ACoS caps, bid steps, big-sale freezes and so on) a bot can only **propose**: the proposal appears at the top of **Amazon business › Overview** with each value from and to, and the reason. It takes effect only when you click **Apply**; **Decline** leaves everything as it was. The Lingxing SID and ad profile come from the Lingxing sync only; bots can't change them.

While HakoBot is connected to Lingxing, new *Patrol lead*, *Ads optimizer* and *Profit analyst* bots no longer ask you to sign in to Lingxing separately.

### 10.6 Messages when connecting

| Message | What to do |
| --- | --- |
| MCP Key无效或已失效 (key invalid or expired) | Lingxing's own answer. Create a new key on Lingxing's MCP service management page and paste it |
| No Lingxing key found | The pasted text has no key. Paste the key, the `X-Mcp-Key` line or the whole config |
| That address is not Lingxing's | The config points somewhere else; for safety the key was not used. The address must be `openmcp.lingxing.com` |
| 0 stores found | The key can see no Amazon store. Give it access to your stores in Lingxing |
| Lingxing is busy; sync again in a minute | Lingxing limits how often it can be called and HakoBot already retried; click **Sync from Lingxing** a minute later |
| This computer cannot seal secrets | Windows' encrypted storage is unavailable, so the key is not saved in plain text; try another Windows account or contact us |

### 10.7 Letting bots apply changes

A bot applies changes through Lingxing only when your Lingxing key has write permission and you click **Authorize the bot** on an approved action in the action pool: it checks the current state, writes once, reads back and reports with `record_execution`. **The recommended read-only key cannot apply changes**; export the approved actions as a DRAFT and upload it in Seller Central yourself.

Without Lingxing everything else still works: import reports by hand and upload the exported DRAFT yourself.

---

## 11. Bots and the Amazon templates

A bot is a standing agent with a name, picture, skills, tools and schedules. Chat with one alone, or put several in a group chat.

### Create a bot

**Patrol bot** on Home, or **Bots › Templates**, category **Amazon operations**; the sidebar's **Bots** list also shows the templates you haven't made yet, and one click opens New bot already filled in:

| Template | What it does | Schedule | Skills |
| --- | --- | --- | --- |
| Canvas assistant | Works with you on listing images, scenes and short videos on the canvas, and helps plan them | On request | Canvas, bullets and A+, listing indexing |
| Patrol lead | Patrols every store each morning and brings you the actions to approve | Patrol daily 6:00; apply authorized actions 10:00 and 16:00 | Patrol, profit, placement and bleed, search terms, budget and scaling, structure and lifecycle, organic rank, listing indexing, reviews/stock/promotions, execution audit, execute |
| Ads optimizer | Works through ad findings: placements, the bleed tiers, negatives, harvests and scaling | Mondays 9:00 | Profit, placement and bleed, search terms, budget and scaling, execution audit |
| Keyword researcher | Finds keywords worth targeting and checks the listing covers them | On request | Listing indexing, search terms, execution audit |
| Listing copywriter | Drafts titles, bullets and backend terms within each marketplace's rules | On request | Bullets and A+, listing indexing, reviews/stock/promotions |
| Compliance reviewer | Checks listings and review requests against Amazon policy before they go out | On request | Reviews/stock/promotions, bullets and A+ |
| Profit analyst | Works out each product's profit after fees, freight and ads, and its days of stock | 1st of the month 9:00 | Profit, reviews/stock/promotions |

Templates connect the HakoBot business tools and install their skills. A new bot opens with a first chat telling you what it found. For search volume and rank, add a keyword tool (such as Xiyou) to the Keyword researcher.

**Bot pictures**: click the picture when making or editing a bot to pick one of 30 cartoon characters (cat, fox, panda, owl, unicorn, robot and more) and its background color (11 swatches or any color), or upload your own.

### Keep a bot to some stores

In New bot, choose **stores** and **operators** beside the project (all by default). Change them later under **Stores and operators** in the bot's settings; it takes effect at once.

- The bot's business tools then return only those stores and operators, and refuse queries, patrols and actions outside them.
- With Lingxing writing turned on, every write must name a store the bot looks after, or it is blocked.
- Such a bot can't call Lingxing's own read tools by default, because they answer for the whole account; **Allow direct Lingxing reads** in the same place turns that on.
- The sidebar's **Stores** group lists bots and groups by store; a bot made from a store's **+** starts with that store chosen.
- This guards against mixing up stores. It is not a security boundary: an agent that can run commands on your computer could still get around it.

### Let a bot tell you about store problems

Bots on Claude or Codex have **Look around** on by default: every 4 hours from 8 AM to 8 PM on weekdays, the bot checks for anything waiting on you. Turn it off, change how often it runs or say what to look for under **Look around** in the bot's settings. A bot with the HakoBot business tools also looks at its stores. When it finds one of these new problems it tells you in its main chat and sends a desktop notification:

- out of stock but still selling, or low days of stock;
- ad spend with no orders;
- ACoS over target.

A look only reads and tells; it never changes your stores. Each problem is told once, and again only if it goes away and comes back or is still open after 14 days.

The numbers come from the latest store check. A look doesn't sync by itself, so keep daily sync on. Each look uses your AI plan like a short chat, and HakoBot has to be open.

### Talk to a bot in Telegram or Feishu

Open the bot's **Connectors**, add **Telegram** or **Feishu / Lark**, and follow the steps to connect your own bot or app. For Telegram, create a bot with @BotFather, paste its token into the window, then send the bot the pair code shown there. You can then reach the bot in groups and direct messages. Your computer sends and receives the messages itself, without a HakoBot server, so HakoBot has to be open.

Slack, Discord, GitHub and Linear are not connectors. To let their events start a bot, use Local triggers in Settings.

### Using bots

- Ask or instruct a bot in its chat.
- Change its schedules, skills, tools and model in the bot's settings.
- Group chat: put several bots in a group and @-mention the one you want.
- Each bot has its own switches for **Use worker agents** (hands coding work to other agents in parallel) and **Track tasks and questions**.

### Sharing a bot as a file

- **Export**: in the bot's **More** menu (or the top right of its settings) choose **Export bot…**. Check what goes in (soul, skills, automations, tools; memory stays out unless you add it), add a setup note if you like, then **Save to file…** to get a `.hakobot` file. A bot whose content holds a secret can't be exported until the secret is removed.
- **Import**: **New bot › From a file…**, or **From a file** in the templates window, then pick the `.hakobot` file. Review what it contains, choose **Create bot…**, and name it and pick its agent in New bot. Imported schedules start off and tools need signing in again. A file changed after export is refused.
- A bot made from a file says "Imported from a file" under its name.

---

## 12. Canvas

Canvas in the sidebar is an infinite board for planning listing images, mapping ad structure, reviews, or loose ideas. Canvases are stored only on this computer.

**List page**: new canvas, import (`.hakocanvas` or JSON Canvas `.canvas`), export, delete. Deleting asks first and cannot be undone; export first to keep a copy.

**Editor**

- Tool strip on the left: text, sticky note (yellow / green / blue / red / grey), frame, image, link, store data, generate, plus undo, redo and fit to screen.
- Double-click a text or note to type; double-click a frame's title to rename it; double-click an arrow to label it.
- Drag from the dot on a node's right edge to another node to draw an arrow.
- Moving a frame moves the nodes that lie wholly inside it.
- Paste images, drag them in, or pick files from the tool strip (PNG, JPEG, GIF, WebP, up to 20 MB each).
- Shortcuts: Ctrl+Z undo, Ctrl+Y or Ctrl+Shift+Z redo, Ctrl+C / X / V, Ctrl+A select all, Delete (⌘ on a Mac).
- Export (top right) saves a `.hakocanvas` (with images, to import on another computer) or JSON Canvas (opens in Obsidian; images go in a folder beside it).

**Templates**: New canvas on the list page offers four templates (Listing image plan, Ad structure, Patrol review, Weekly review) or a blank canvas.

**Store data cards**

- Store data on the tool strip adds cards for a product, a store's last week, a check finding or a proposed action. Add to a canvas in Amazon business (products, overview, action pool and others) does the same.
- A card shows the store's data as it is now and keeps a copy for exports and bots; Update the saved copy refreshes it.
- Cards are for looking only: proposals are still approved in the action pool.

**Generating images, video and speech**

- Models on the list page opens the model setup. Add channel takes a name, the API address (an OpenAI-compatible service or aggregator, usually ending in `/v1`) and the API key. The key is sealed by the operating system on this computer; neither the page nor any bot can read it back.
- Get model list reads the service's models and sorts them by the endpoint types the service reports (image, image edit, video, speech, transcription); a model can have more than one use, such as gpt-image, which both makes and edits images. Where the service reports nothing, the name decides, marked guessed and open to change. For a service without a model list, add model ids by hand.
- Models offered only through a vendor's own task API (Kling, Vidu, Midjourney and others) are marked API format not supported and cannot be chosen. The Channels tab lists media models; Show the other … reveals the rest.
- **Tests**: Connection test and Test all are free. Real call test makes one real, charged call and asks first. A failure says why: a wrong key, `/v1` missing from the address, an invalid certificate, a timeout and so on.
- **By use** picks the model for each use. The default can come from any channel, so images can come from one aggregator and video from another. Picking a model turns it on; In generation nodes adds more models, from any channel, that nodes can switch to. The default has its Test menu and settings (size, count, seconds, voice and others).
- Speech voices follow the model: OpenAI models start with alloy, ElevenLabs models with its built-in Rachel; a voice you set yourself is kept.
- Export without keys saves the setup for another computer, where only the keys need entering again. A busy service (429) is reported as such, with a suggestion to try later or another model.
- Generate on the tool strip adds a generation node: choose a model, write the prompt and press Generate. Images connected into the node are used as references, and a video node opens on the first one; text and notes connected into it are put before the prompt (one brief can feed many nodes); a transcription node needs a node with audio connected into it. Put on the canvas as an image places a result on the board.
- Bots build the flow and run nothing: they place generation nodes with their prompts and settings (size, count, video length, voice) and wire them; you press Generate on each node, which calls the model service you connected. A node fed by another generation node starts only once that one has a result (generate the scene first, then the video that opens on it).
- Only when you tell a bot to generate now does it start one: by default it waits on its node until you confirm it there, and rejecting costs nothing; under Bots on canvases › When a bot makes images or video you can let bots run a number of generations a day without asking (0 by default). The service charges per call.
- If the app closes while a video is generating, it checks the same task again when reopened instead of submitting it twice; an interrupted image or speech request is marked failed and not resent.

**With bots**

- Bots (top right of the editor) opens the Bots panel: pick a bot, write what it should do and send; what you selected goes with it, and the bot answers in its own chat.
- A bot needs the canvas tool to read and edit canvases. Add it from the panel or from Bots on the list page; bots made from the Canvas assistant template (Bots › New bot › Browse templates › Amazon operations) have it already.
- **How a bot's edits land** is your choice. **Apply at once**: each batch (including the generation nodes and arrows it places) is listed under Bot changes and can be undone on its own. **Preview first**: edits wait under Waiting for you; Preview shows them on the board (added: dashed outline, changed: solid outline, removed: faded), then accept or reject. Set the default under Bots on the list page; each canvas can choose its own in its Bots panel.
- Bots can only read and edit canvases: they cannot approve actions or change store data.
- Canvases are kept on this computer, so only bots on this computer can use the canvas tool; bots running on an SSH host or a remote HakoBot server cannot yet, and the Bots panel says so.
- Other agents (Claude Code, Codex, Cursor and others) add `hakobot canvas mcp` with the commands under Bots; HakoBot must be running.
- The connection check under Bots checks, one by one, that the app serves canvases, that the tool can reach the app, and how many bots have the tool.

## 13. Automations

Sidebar **Automations** holds agent tasks that run on a schedule or on events.

### Amazon templates

| Template | When | What |
| --- | --- | --- |
| Daily store patrol | Daily 6:00 | Patrols every store and leaves the proposals in the action pool |
| Review executed changes | Daily 9:00 | Checks the day 3, 7 and 14 reviews that are due and flags rollbacks |
| Weekly ads summary | Mondays 9:00 | Each store's ads, sales and TACOS against target |

### Your own automations

- **Triggers**: schedule (daily, weekly, custom cron), manual, a mention in a group chat, an agent message, or the external events from [local triggers](#14-local-triggers) (webhook, GitHub, Linear, Slack, Discord).
- **Who runs it**: a bot or agent, and the workspace.
- **Prompt**: say what to do, which tools to use and where the result goes.
- Each run is kept with its output and any failure reason.

---

## 14. Local triggers

**Settings › Local triggers**. Events from webhooks, GitHub, Linear, Slack and Discord are read on this computer with your own tokens and start bot automations.

- Tokens are encrypted with the system's secure storage (DPAPI on Windows) and never logged.
- Incoming content is always treated as data, never as instructions.
- Results go to the bot's chat; replies are not yet sent back to Slack, Discord, GitHub or Linear.

| Source | Setup |
| --- | --- |
| Webhook | Listens on `127.0.0.1` only. Set the port (0 = automatic), calls per minute and body limit. Every call needs the webhook's secret and a valid signature (Standard Webhooks). To receive from the internet, run your own tunnel (Cloudflare Tunnel, ngrok…) and enter its https address. |
| GitHub | Repositories (`owner/name`, comma-separated) plus a fine-grained token, or a signed-in `gh` CLI. Reads repository events and finished Actions runs; poll interval at least 30 seconds. |
| Linear | Personal API key (`lin_api_…`). New issues, issues assigned to you, status changes and comments mentioning you. |
| Slack | Your own Slack app over Socket Mode: app-level token (`xapp-`, with `connections:write`) and bot token (`xoxb-`). No public address needed; allow-lists for workspaces, channels and people. |
| Discord | Your own bot token, with the Message Content privileged intent on. Allowed servers, channels and people, and whether to take direct messages. Messages from bots don't count. |
| Composio | Not available locally; stays "Not configured". Use a plain webhook instead. |

Each source shows its state (not configured, off, starting, running, retrying, stopped by an error), the last event and the last error.

---

## 15. Giving agents your business data (MCP)

HakoBot runs an MCP server so Claude Code, Codex, Cursor and other agents can read your store data. HakoBot must be running.

First add `hakobot` to PATH in **Settings › Command line**, then:

```powershell
claude mcp add hakobot-business -- hakobot business mcp
```

```powershell
codex mcp add hakobot-business -- hakobot business mcp
```

Agents configured with JSON:

```json
{
  "mcpServers": {
    "hakobot-business": { "command": "hakobot", "args": ["business", "mcp"] }
  }
}
```

Bots made from the Amazon templates are connected already.

### Tools

| Kind | Tools |
| --- | --- |
| Queries | `list_stores`, `search_products`, `get_inventory`, `order_summary`, `ad_search_terms`, `settlement_summary`, `returns_summary`, `traffic_summary`, `list_report_imports`, `store_overview`, `list_findings` |
| Patrols | `start_patrol`, `record_skill_call`, `decide_finding`, `patrol_status`, `finish_patrol`, `list_patrols` |
| Actions and reviews | `list_actions`, `record_review` |
| Lingxing | `save_report_rows` (saves pulled data), `record_execution` (reports an authorized action's result) |

Limits:

- Agents never see cost or supplier.
- Agents can't approve, reject or authorize actions, or change stores, products and settings.
- Every call is written to the **Audit** log.

---

## 16. Agents, workspaces and terminals

### Projects and workspaces

- **Add a project**: pick a folder, a Git repository or a plain folder.
- **Workspaces**: in a Git repository each task can get its own worktree; a plain folder is worked in directly.
- A workspace card shows its branch, status, linked tasks and pull requests.

### Agent sessions

- A workspace holds any number of sessions, either **chat** (native chat with Claude, Codex and ACP agents) or **terminal** (the agent's own CLI).
- Split panes, drag tabs, move tabs and panes to another workspace, or pop a workspace into its own floating window.
- In the chat box, **Shift+↑/↓** changes the reasoning effort.
- Terminals run in a separate daemon: close the window and sessions keep going; reopen to pick them up.
- **Orchestration**: a coordinator agent hands work to worker agents, with an inbox and dependencies.

### Accounts and usage

**Settings › AI Provider Accounts** for Claude, Codex, Cursor, Grok and others; **Settings › Stats & Usage** for usage. Each agent talks to its own provider directly.

### Also

- **Editor and diffs**: open files, review changes, preview Markdown and tables.
- **Source control**: commit, push, pull requests and reviews (GitHub, GitLab).
- **Session search**: search past agent sessions (indexed on this computer).
- **Quick commands**: save commands you run often as buttons.

---

## 17. Skills

A skill is a written procedure for agents (a folder with a `SKILL.md`). Sidebar **Skills** lists every skill installed for the agents on this computer.

- **View and edit**: open a skill to see its content and where it lives.
- **Install for agents**: choose which agents (Claude, Codex…) get it.
- **Export skills**: select one or more and click **Export skills** to save a `.hakoskill` file to send to a colleague.
- **Import from file**: click **Import from file**, pick a `.hakoskill` file and confirm; it installs for every agent on this computer. Results: installed, already up to date, kept your own version (same name, different content; choose **Replace** to overwrite), failed.
- Skills shared as files have no online version history; to update, import a newer file.

The Amazon templates install the v6.2 operations skills: patrol, profit, placement and bleed, search terms, budget and scaling, structure and lifecycle, bargain pool, organic rank, listing indexing, images, bullets and A+, Sponsored Brands, Sponsored Brands video, Sponsored Display, reviews/stock/promotions, execution audit and execute. Bots made before the upgrade get the new skills soon after HakoBot starts; old skills you never edited are replaced, and ones you edited stay.

---

## 18. Plugins and MCP servers

- **Plugins** (sidebar **Plugins** or **Settings › Plugins**): browse the catalog, install, turn on or off. Plugins add panels, commands or rules. HakoBot fetches the plugin revocation list anonymously and sends no install counts.
- **MCP servers** (**Settings › MCP servers**): add or remove MCP servers for agents, and sign in to those that need it.

---

## 19. Browser, computer use and other tools

| Feature | What it does |
| --- | --- |
| Built-in browser | Web pages inside the app; agents can read, screenshot and act on them. **Settings › Browser**. |
| Computer use | Lets agents operate app windows on this computer. Turn on and grant access in **Settings › Computer Use**. |
| Mobile emulator | Preview pages at phone size inside the app. |
| Voice | Dictate to agents; set up in **Settings › Voice**. |
| SSH hosts | Add hosts in **Settings › SSH Hosts** to open workspaces and terminals on remote machines. |
| Remote HakoBot servers | **Settings › Remote HakoBot servers**: Share this computer makes an access link (LAN, Tailscale or a custom address, directly, through no cloud service); on another computer, Add server › Paste access link works on this one from there. Whoever holds the link can run commands here as you, so revoke links you no longer use. |
| WSL | Run workspaces and agents in a WSL distribution. |
| Tasks | Connect GitHub, GitLab, Linear and Jira in **Settings › Task Sources**; browse them under **Tasks** and start a workspace from one. |

---

## 20. Settings at a glance

Open **Settings** from the bottom left; search settings from the top of the list.

| Group | Contains |
| --- | --- |
| Personal | Profile, onboarding checklist |
| General | Startup behaviour, workspace cleanup |
| Appearance | Language, theme, fonts, chat UI |
| Input & Editing | Editor and input |
| Notifications | Desktop notifications and sounds |
| Shortcuts | View and change shortcuts |
| Agents | Default agent, launch options, agent hooks |
| AI Provider Accounts | Sign-in and usage for Claude, Codex and others |
| MCP servers | MCP servers for agents |
| Orchestration | Multi-agent work |
| Bots and Automations | Bot defaults, automations |
| Local triggers | Webhook, GitHub, Linear, Slack, Discord |
| Integrations | Linear and other integrations |
| Git & Source Control | Commit, review and branch settings |
| Task Sources | GitHub, GitLab, Linear, Jira |
| Terminal / Quick Commands | Terminal look and saved commands |
| Browser / Mobile Emulator / Computer Use / Voice | Settings for those tools |
| SSH Hosts | Remote hosts |
| Remote HakoBot servers | Share this computer; connect to HakoBot on other computers |
| Agent Session Search | Whether to index session content |
| Stats & Usage | Agent usage |
| Command line | Add `hakobot` to PATH |
| Plugins | Plugin management |
| Advanced / Experimental | Advanced options and experiments |
| About HakoBot | Version, the Orca version it's based on and its MIT licence, third-party licences and notices, links |

---

## 21. Command line

After adding `hakobot` to PATH in **Settings › Command line**:

| Command | Purpose |
| --- | --- |
| `hakobot` | Open HakoBot |
| `hakobot pair` | Make an access link for the running HakoBot (`pair devices` lists, `pair revoke` removes) |
| `hakobot serve` | Run only HakoBot's server, without a window, for other computers to connect to |
| `hakobot business mcp [--operator <name>]` | Start the business-data MCP server for agents; with `--operator` the agent sees only that operator's products |
| `hakobot --help` | List all commands: workspaces, terminals, browser, automations and more |

---

## 22. Data, privacy and security

- The business database, your profile and your tokens stay on this computer. HakoBot has no telemetry.
- It goes online only for: your agents talking to their providers; anonymous reads of the public `HakoBot-releases` repository for updates and rules; the plugin catalog and revocation list; and the local triggers and Lingxing you set up.
- Once you share this computer, HakoBot listens on the local network (Windows may ask about the firewall the first time); every paired device can be revoked under **Settings › Remote HakoBot servers**.
- Slack, Discord, GitHub and Linear tokens are encrypted with Windows DPAPI and kept out of logs, diagnostics and the installer.
- Agents never see product cost or supplier; every agent call on business data is audited.
- Changes to Amazon need your approval; applying through Lingxing needs a separate authorization and is read back.

### Backup

Quit HakoBot and copy the `%APPDATA%\HakoBot\hakobot\` folder. A new version may upgrade the database, after which older versions can't open it, so back up before upgrading. 0.7.5 does this: once upgraded, 0.7.4 can't open the same data.

---

## 23. Troubleshooting

**The sidebar has no Bots section, and creating a bot says “Something went wrong. Try again.”**
Bots are turned off; in 0.7.0, clicking **Skip** on the Bots card does this. Updating to 0.7.1 turns them back on; or open **Settings › Bots** and turn on **Enable bots**. The Bots section comes back and you can create the bot.

**Windows says it protected your PC.**
The installer isn't signed yet. Check the SHA-256, then choose **More info → Run anyway**.

**Patrols keep failing.**
Open **Patrols** to see which gate failed. Usually there is no first ad order date (G1) or an active product lacks head freight (G5; the overview says how many), or a finding has no decision (G3).

**Overview says "Not checked yet" or shows data gaps.**
Import the missing reports or click **Check now**. Reports older than 7 days are flagged as stale.

**"This file was already imported for this store."**
The same file never imports twice. To replace it, roll back the old one first.

**An agent can't find the `hakobot` command.**
Add it to PATH in **Settings › Command line** and reopen the terminal. HakoBot must be running.

**Authorized actions never get applied.**
Check the Lingxing key has write permission (a read-only key cannot apply changes, see 10.7) and the store has its Lingxing profile ID / SID. It applies at 10:00 and 16:00; failures come back to you with the reason.

**A local trigger says "Stopped by an error".**
Read the last error. If the token was refused, save a new one; if secure storage failed, check your Windows user profile.

**Importing a skill says "Kept your own version".**
You have a different skill with the same name. Click **Replace** to overwrite it.

---

## 24. Getting help

- Report a problem: [GitHub Issues](https://github.com/ZERORIX/HakoBot-releases/issues)
- Versions and changes: [Releases](https://github.com/ZERORIX/HakoBot-releases/releases)
- Website: <https://hakobot.pages.dev>

HakoBot is a modified version of [Orca](https://github.com/stablyai/orca) (MIT licence). It is not affiliated with or endorsed by Stably AI.

# Page ideas

How real admin panels lay out pages that hold a lot of data. The ideas come from 91 screens of 74
products (listed in `docs/research/2026-12-22/mobbin-admin-panels.md`). They are ideas, not
templates: nothing here is a rule that `ravand check` tests, and a page that fits its data better
than any idea below is the right page. What the user asked for always wins. An idea without "Seen in"
is our own advice.

`ravand_get_page_ideas` serves this file one section at a time.

## Start here

What to settle before choosing a layout, and how to keep pages from all looking the same.

Answer these four in a sentence each. The layout follows from the answers.

1. **Who opens this page, and how often?** Someone who lives in it all day wants density and
   keyboard keys. Someone who looks once a week wants a conclusion.
2. **What do they do next?** Act on an item, find a record, compare, or only make sure nothing is
   wrong. The thing that serves this comes first and gets the most room.
3. **What shape is the data?** One number that moves, a ranking, stages, people over days, a
   hierarchy, a conversation, a document, places. Each has its own natural form.
4. **What is unusual about this business?** Rent has due dates, a clinic has rooms, a warehouse has
   shelves. Put that on the page. It is what a generic panel lacks.

Then sketch two different layouts in a few words each and pick one for a reason you can say. Combine
ideas freely, from any section.

**The default to question.** Four equal stat cards, a chart, then a table of recent rows is what
comes out when nobody answered the questions. It is a fair layout when the numbers share one period
and the chart explains them. Otherwise it gives everything the same weight and nobody a next step.

**Signs a page was copied, not designed:**

- Change the labels and it would serve any other business.
- Every card has the same size, though one matters far more.
- A number has no period, no comparison and no link, so nobody can act on it.
- A chart is there because dashboards have charts, with three points or one category in it.
- Two pages of the same panel have the same skeleton, though the work on them differs.

What should stay the same across a panel: the shell, page header, spacing, the names of statuses and
the place of the main action. What should differ: the content's shape, what leads, and how dense it
is.

## Dashboard

The first page of a panel or of an area. Pick what leads: work, a number, health, or areas.

- **Work first.** Open with what waits for this person: overdue, to approve, failed, unassigned.
  Each line links to the filtered list. Numbers come after. Fits daily operators. Seen in Etsy
  (tasks above stats); Airwallex and Copilot Money keep approvals and items to review beside the
  balances.
- **One number leads.** One large figure with its trend, its detail rows below and small context at
  the side. Fits a business with one figure everyone asks about. Seen in Rocket Money and Revolut,
  where the panels have clearly different sizes.
- **Health first.** A plain sentence ("all systems normal", "2 need attention"), then the parts and
  the history of problems. When all is well the page is quiet. Seen in OpenAI's service health,
  Customer.io (verdict beside the services table) and AWS (services by days, one mark per cell).
- **By area.** A block per area of the business, each with its own two or three numbers and a link in.
  Fits a panel with several teams. Seen in Cloudflare (security, performance, activity), Supabase
  and Semrush.
- **Tables are the dashboard.** Small tables by branch, category and item, each with a column for the
  change. Fits people who compare, and needs no chart. Seen in Square.
- **Structure beside the picture.** A tree of accounts or branches with totals, next to the chart of
  the whole. Seen in Quicken.
- **Widgets people arrange.** Only when roles really need different things; it hands the layout
  decision to the user and is a lot to build. Seen in QuickBooks and Hotjar.

Keep in mind: one period control for the page, or the period written on each block. Three numbers that
matter beat eight. Show a short list with "view all", not the whole table. Several numbers can share
one card, split by dividers, and take far less room than a card each.

Building blocks: `PageLayout` with the period in `actions`, `card`, `item` for work lists, `badge`,
`chart`, `table`; working code in the `dashboard-page` recipe. There is no stat card component on purpose:
compose it from `card` to fit the number.

## Report

A page for understanding one subject. The reader changes the question, and the page answers again.

- **The numbers switch the chart.** Pressing a number draws it below, so one chart serves five
  metrics. Seen in Amplitude and Lovable.
- **Chart over breakdown.** The table under the chart splits the same measure by a dimension the
  reader picks. Seen in Amplitude, Google Analytics and Grok.
- **Table first.** Totals in the first row, the chart as a second view. Fits comparing many campaigns
  or products. Seen in Customer.io; Zoho adds subtotals per group and a grand total.
- **Ranked bars.** Name, bar, value. Better than a pie for more than a few parts, and it reads well
  with long names. Seen in Hotjar, Base44 and YNAB.
- **Many filters, one result.** A block of filters above, then chart, a summary strip and the rows
  behind it. Seen in Better Stack.

Keep in mind: filters and period live in the URL, so a report can be sent to someone. Let a reader go
from a number to its rows. Put export near what it exports.

## List

Find records, compare them and act on several. The table is the page, so give it the room.

- **Plain list.** Search, a few filters, the table. Often enough. Everything below must earn its
  place.
- **Summary strip on top.** A thin row that says how the list is doing: Shopify's order numbers,
  Vanta's share assigned and complete. Best when pressing a part filters the table.
- **Views as tabs.** "Needs review 2", "All". Fits a list whose rows go through stages, and it opens
  on the stage that needs work. Seen in Acctual, Remote, PandaDoc and HubSpot.
- **Filter builder.** Field, operator, value, joined by and. For analysts and technical users; others
  do better with named filters. Seen in Neon and Substack.
- **Explorer.** A list of tables or folders at the start, a dense grid beside it. Fits raw data. Seen
  in Basedash, Neon and Airtable.
- **Rows under date headings.** With a total per day. Fits money and events. Seen in Monarch.
- **Cards instead of rows.** When a picture or a description decides, and there are few. Seen in
  Remote's roles. Poor for comparing numbers.

Keep in mind: the first column is what people call the record, and it links to it directly (don't
add an eye-icon "View" column; omit `actionsColumn` when there are no other row actions). Show the
five to seven single-line columns that decide something so nothing clips behind row actions, and
leave the rest to the Columns menu. A second muted line in a cell (name, then email) saves a column,
and tag lists stay on one line (2–3 chips + `+N`, never wrapping stacks). Bulk actions appear on
selection. A quick look can open in a `sheet` so the place in the list is kept; full work deserves
its own page.

Building blocks: recipes `offset-list`, `cursor-list`, `bulk-and-row-actions`. A view tab is a URL
filter hidden from the toolbar with `.meta({ hidden: true })`. `DataTable` turns rows into cards on
phones using `meta: { card: 'title' | 'subtitle' | 'badge' }` (or `renderCard`).

## Detail

One record: what it is, what state it is in, what happened, and what to do now.

- **Work in the middle, facts at the side.** The wide column holds what changes (activity, items,
  notes); the narrow one holds owner, status, dates and links. Fits records people work on for days.
  Seen in Jira, Plane, Attio and Outseta.
- **Tabs with counts.** "Emails 73, Notes 0" shows where the content is before a click. Fits a record
  with several large related lists. Seen in Attio.
- **Sections with an index.** One long page and a list of its related sections at the start. Fits a
  record with a dozen small relations. Seen in Zoho.
- **Panel over the list.** For a look, not for work. Seen in Navattic and ElevenLabs.
- **The state leads.** When a record moves through steps (order, claim, shipment), show the step, how
  long it has been there and the one next action, before any field.

Keep in mind: do not print the database row. Group facts by the question they answer, show each fact
(especially status) only once (edit status inline rather than repeating a badge and a separate status
card), and leave out empty ones. Opened from a list, a record should lead to the next and previous
row of that list, and the other records it names should be links. In a history, write the old and the
new value, and let people filter out system events. Keep the main action in the header and dangerous
ones in a menu.

Building blocks: `TabLayout` and the `tabs` and `record-page` recipes, `PageLayout` `actions`, `item` and `separator` for
a history, `ConfirmButton`.

## Work queue

One item after another: tickets, approvals, checks, moderation. Speed between items is the design.

- **List, item, context.** Three panes: the queue, the item with its action, and who it is about. The
  list stays, so the next item is one key away. Seen in Intercom, Plain, Gorgias and Whop.
- **Evidence beside the decision.** The document on one side; amount, facts, approval steps and
  approve or reject on the other, with the buttons always in view. Seen in Airwallex, Aboard and
  Mercury.
- **Approve from the list.** For small, similar items: select and approve together. Seen in Remote.
- **Focus.** One item on the page, a progress count and nothing else. Fits checks that need care.

Keep in mind: after an action, go to the next item. Rejecting asks for a reason. Show how long an item
has waited, and order by it. Fold the context pane into sections and open only the useful ones. When
an item has no document, do not keep an empty half page for it. On a phone, the panes become separate
screens.

Building blocks: `resizable` or a grid for panes, `scroll-area`, `item`, `sheet`, hotkeys (recipe
`keyboard-shortcuts`). Keep the open item in the URL.

## Board, schedule and map

When stage, time or place says more than a column in a table can.

- **Board.** Stages as columns, each with its count and sum. A card shows only what helps
  move it, and marks what is stuck. Fits up to about seven stages and rows that move by hand. Seen in
  Pipedrive, HubSpot, Bonsai and folk.
- **People over days.** Rows are people or rooms, columns are days, and totals sit at the edges. Seen
  in Square, Fresha, Workable and 7shifts; Deputy groups the rows by area instead.
- **Plan, then publish.** Changes stay a draft until "Publish 12 shifts", and problems are counted
  where the planner sees them. Seen in Deputy and 7shifts (conflicts at the top).
- **Map with a list.** The map answers where, the list answers which; selecting in one marks the other.
  Seen in Walmart's stores and Felt. When place does not change a decision, use a column.

Keep in mind: offer a table as the other view, since bulk work and search are easier there. Dragging
needs another way for keyboard and touch, such as a menu "move to".

Building blocks: `@bonyad/ui` has no board, scheduler or map. Ask `ui_find_component` for the nearest
parts, and add a drag or map library only when the page needs it.

## Settings

Changed rarely and with care. Clear words matter more than layout.

- **Second menu.** Groups at the start, one subject per page. Fits more than about five subjects; for
  fewer, tabs are enough. Seen in Vanta and Deel.
- **Stacked blocks.** Each with a title, one sentence and its own save. Seen in WorkOS.
- **Matrix of permissions.** Actions grouped in rows, roles in columns, and a word beside the mark
  ("view only"). Keep the first column and the header in view. Seen in Langdock and Vanta.
- **Roles as cards.** What the role may do in plain words, and how many people have it. Seen in Remote.

Keep in mind: centre a page with little on it (`PageLayout` `width="narrow"`). Say what a switch will do, and to whom. Show locked options with the reason. Keep
destructive actions apart, at the end.

Building blocks: `TabLayout` (`orientation="vertical"` and recipe `settings-with-menu` for a second menu), recipe `form`, `field`, `switch`, `table`.

## Phone

A phone page is the same work in another order, not the desktop page made narrow.

- One metric per row with a small trend (Shopify), or three small ones in a card with a heading
  (Squarespace).
- The legend can carry the values, so the chart needs no labels of its own (Turo).
- Earnings, then to-dos, then statistics: short sections that each fit a glance (Fiverr).
- Everything that opens over the page is a drawer at the bottom: menus, selects, date pickers, dialogs
  and sheets. `@bonyad/ui` does this by itself below 768px; use the normal components.
- The header keeps two things: search and the account picture, with a dot when something is unread. The
  rest (notifications, theme, language, help) goes into the account drawer: who you are, a 2×2 grid of
  tiles, choices in cards, and sign out alone at the end. The demo's `RoleSwitcher` is this.
- `MainLayout`'s `bottomNavigation` holds the four pages used most, and "More" opens the whole menu.
  `floating` (the default) looks lighter; `docked` is a full-width bar.
- Side panels become a page or a drawer. Side by side blocks stack by importance, not by where they
  stood on desktop.
- Decide what a phone user will not do here, and leave it out.

## States and numbers

Details that decide whether people trust the page.

- **Empty.** Say what will appear here and give the first action (Airwallex: "Add funds"). One empty
  block should not look like a broken page.
- **Loading and error, per block.** One failed query must not take the page down. Skeletons keep the
  final sizes.
- **Freshness.** Write when data was last updated if it is not live (Okta, Etsy, Zoho).
- **Unfinished period.** Draw today or this month differently, such as dotted (Amplitude), or it looks
  like a fall.
- **No comparison yet.** Say "no change" or show a dash. Never a made up percentage.
- **Direction is not good or bad.** More refunds is worse. Pair colour with a sign or a word.
- **Alignment.** Numbers in a column align at the end with the same decimals. Shorten large ones in a
  summary (`۱٫۲ میلیون`), show them exactly in rows.
- **Chart by question.** Over time: line, or bars for few periods. Ranking: horizontal bars. Parts of a
  whole: a bar, or a donut for up to about four. One value: just the number.
- **Colour.** One strong colour for what matters and grey for the rest. If every row has a coloured
  badge, none stands out.

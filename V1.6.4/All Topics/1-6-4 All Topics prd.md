---
title: "All Topics"
status: draft
created: 2026-12-24
updated: 2026-12-24
---

# PRD: TailTopia Pet App — All Topics (V1.6.4)

## 0. About this document

- **What this is:** a new App page, **Semua Topik / All Topics**, where a user can find any topic, not only the popular ones:
  1. The page shows topics two side by side. Each tile has the topic name and the topic's most popular post.
  2. A search field at the top finds a topic by name.
  3. New ways in: "Lihat semua" (See all) links on search and topic pages, and a new jump target ops can use.
  4. Admin: "All Topics" in the jump-target picker, and a new description in Topic management.
- **Who it is for:** product (Albar, Hex), backend and App developers, design, QA, ops.
- **Release:** V1.6.4 (date not set). App, backend and admin.
- **UI design:** `ui-1-6-4-all-topics-integrated-v1.html` (App, 21 screens) and `ui-admin-1-6-4-all-topics-integrated-v1.html` (admin, 5 screens), both next to this file.
- **Source:** Hex's handoff "All Topics page (V1.6.4)" (2026-12-23). Albar decided the open points on 2026-12-24.
- **Not confirmed by Hex yet:** this draft was written before Hex reviewed the logic. Albar's decisions are written as rules. Three of them change the handoff's direction (§8, Q1), so check those first.
- **Code baseline:** Hex checked `petgo-platform` `origin/dev_1.6.2` `8be940d14` (2026-12-22) and queried the production and analytics databases (2026-12-23). Albar can't read the code, so developers re-check the code facts on the 1.6.4 base branch.
- **Numbering:** FR-487 to FR-492, AB-144, AB-145, AC1 to AC46.
- **Markers:** `[DEV]` = dev to confirm. `[ASSUMPTION]` = filled in while drafting, not yet confirmed by Albar (listed in §8).

## 1. Why

The app shows users only the popular topics. Someone looking for a smaller topic, or for one they used themselves, has nowhere to look:
- **"Topik populer" (Popular topics)** on the search page shows at most 5.
- **The Sosial entry row** shows the topics ops choose. 5 of its 8 icons are topics today.
- **Sosial search** matches topic names, but it shows the posts, not the topics. The user has to find the right post and tap the hashtag in its text.
- **Typing `#`** while writing a post is the only place that lists topics by name, and only for logged-in users.

| Active topics (production, 2026-12-23) | Number |
|---|---|
| All | 63 |
| No activity in the last 7 days (heat = 0) | 30 |
| No visible post | 4 |
| Exactly 1 visible post | 34 |
| 2 to 4 visible posts | 15 |
| 5 or more visible posts | 10 |

On 2026-12-01 there were 35 topics, so 28 were added in about 3 weeks. The more topics there are, the smaller the share that a list of 5 can show.

Users do open topics that are put in front of them. From 2026-11-23 to 12-23, 301 people opened a topic page, 1,208 views in total, and 58% of those views came from the entry row icons.

**Goal:** a user can find any topic, including the ones that aren't popular.

## 2. User journeys

**UJ-1. Nadya looks for other sugar glider owners.**
1. Nadya has a sugar glider. She opens Sosial search, and "Topik populer" shows five topics, none about sugar gliders. She taps **Lihat semua** next to the title.
2. All Topics opens. She types "glider" in the search field, and two tiles are left.
3. One of them shows a sugar glider asleep in a sock. She can see it's what she wants, so she taps it and the topic page opens.

**UJ-2. Raka browses without a plan.**
1. Raka, a guest, taps the All Topics icon in the Sosial entry row.
2. He scrolls past the big topics and stops at a tile with a sleeping hedgehog. The topic has one post, and he had never seen it before.
3. He opens it, goes back, and All Topics is where he left it. He opens another one.
4. The next day the topics are in a different order.

**UJ-3. Budi follows an old link.**
1. Budi taps an old notification for a topic that ops have disabled. He sees "Topik tidak ditemukan" (Topic not found).
2. He taps **Lihat semua topik** and picks another topic.

**UJ-4. Sari from ops puts the page in the entry row.**
1. The entry row is full, so Sari takes one icon offline.
2. She adds a new icon and picks App page → **All Topics** as its jump target.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Visible post** | Published, public, not deleted, and its author is active. The same rule the hourly heat job uses. |
| **Listed topic** | A topic that can appear on All Topics: active, with at least 1 visible post (FR-488). |
| **Heat** | The topic's 7-day activity score: new posts × 1 + daily viewers × 0.1 + likes × 1 + comments × 1. From V1.6.2, likes count people, not combo likes. Updated every hour. |
| **Featured topic** | A topic ops picked in Topic management. At most 5. The admin calls this the "Home topic row". |
| **Top post** | The topic's most popular post, by the same rule as the Populer (Popular) tab on the topic page. |
| **Tile** | One topic on the page: its name and its top post. |
| **Order** | The order of the topics for one visit to the page (FR-488). |

## 4. What exists today

| Item | Today |
|---|---|
| Topics | Official or made by users. Status: active; hidden (not in lists, page still opens); disabled (page shows "Topic not found"). Names are 2–30 characters: letters, digits and underscore, no spaces. Upper and lower case count as the same name. |
| Topic page | Top bar: back, "#name", official badge. Official topics can have a description below it. Then the Terbaru (Latest) and Populer (Popular) tabs. No post count, on purpose: in V1.4.2 the numbers were small and would have made the page look quiet. Guests can open it. |
| Populer tab | Sorted by all-time likes + comments × the feed's comment weight (2 today). From V1.6.2, "likes" means the number of people who liked, so combo likes don't push a post up. |
| Topic page with no posts | A "Buat Postingan" (Create post) button, then "Topik populer lainnya" (Other popular topics) with up to 10 topics. |
| "Topic not found" page | Title, text and a "Kembali ke Sosial" (Back to Social) button. `[DEV]` The V1.4.2 design and Hex's code check show no topic list here; the V1.5.6 PRD says there are 10 recommended topics. FR-490 assumes there is no list. |
| Search page | "Topik populer" shows before typing, and again on any of the four result tabs that has no results. Up to 5 topics: featured first, the rest by heat. Hidden when there are none. |
| Jump targets | One shared list for ops push, ops popup, the campaign engine, the Sosial entry row and the Sosial banner. App pages are values in that list. Toko banners use a separate list. |
| Featured topics in admin | Still called "首页话题行 / Home topic row", although that row left the App in V1.5.6. Today they affect only "Topik populer" on the search page. |
| List of all topics | None, in the App or in the API. |

## 5. Features

### FR-487: All Topics page

**Layout, top to bottom:**
1. Top bar: back and the title **Semua Topik** (EN: All Topics).
2. Search field (FR-489). It stays at the top while the page scrolls.
3. Topics, two side by side, in the order set by FR-488. If the number of topics is odd, the last row has one tile on the left.

**Each tile shows:**

| Part | Rule |
|---|---|
| Top post | The post's first photo, filling the tile. If the post has no photo, its text in white on the app's violet. |
| Name | "#name" in the topic's display spelling, on one line in a white corner cut out of the tile's bottom left. |
| Official badge | "Resmi" (Official), only on official topics, on the line below the name. Always shown in full. |
| Post count | "{n} postingan" ({n} posts), after the badge, **only when the topic has 5 or more visible posts**. Always shown in full. |

**Tile layout** (sizes in dp; App deck A1 to A9)
- All tiles are the same size, 7:8 (width to height), with 16 at the sides of the page, 8 between columns and 16 between rows.
- **The white corner** is as wide as its content. If less than 24 of the tile would be left beside it, it becomes a strip across the full width. With no badge and no count, the second line isn't there and the corner is lower, so more of the picture shows.
- **Long names:** 15 first. If the name doesn't fit, 13. If it still doesn't fit, it's cut with "…". On a 360 dp screen about 17 characters fit after the "#"; a name can have up to 30.
- **Photo:** cropped to fill the tile, keeping the part slightly above the middle. Nothing is placed over the photo except the white corner.
- **Text post:** 18 for up to 40 characters, 15 for longer text. As many whole lines as fit above the corner, then "…".
- `[DEV]` The corner is a custom shape, and its width depends on the measured name. If this is too slow while scrolling, tell product before simplifying it.

- The tile doesn't show the post's author, likes or comments, and has no like or report action.
- Featured topics look the same as the others: no label and no section.
- **Post count** is the number the hourly job already stores. It includes posts by virtual accounts and can be up to 1 hour old. The topic page still shows no count.
- **Tapping anywhere on a tile** opens the topic page, not the post. The topic page opens on the **Populer** tab, so the post on the tile is the first in the list, below any pinned card. From every other place it opens as it does today.

**The top post:**
- It follows the same rules as the Populer tab, including for posts the viewer can't see: posts by people they blocked and posts they reported are skipped, and the next most popular post is shown.
- If the viewer can't see any of the topic's posts, that viewer doesn't get the tile.

**Loading:**
- Topics load in parts as the user scrolls. `[DEV]` sets the size of each part.
- Coming back from a topic page keeps the same order and the same scroll position.

**States:**

| State | What shows |
|---|---|
| First load | Grey placeholder tiles in the same size and shape, two side by side |
| Load failed | "Gagal memuat, silakan coba lagi" + "Coba lagi" (both already in the app) |
| The next part failed | The tiles already loaded stay, with "Coba lagi" below them |
| Photo failed | A grey tile with a "no image" icon. The name, badge and count still show and the tile still opens |
| No listed topics | "Belum ada topik" (No topics yet). Not expected in production |

**Guests** can open the page, search and open topics, with no login prompt.

**Acceptance**
- **AC1** Open All Topics with 59 listed topics → 30 rows; the last row has one tile on the left.
- **AC2** A topic with 39 visible posts shows "39 postingan". A topic with 5 shows "5 postingan". A topic with 4 shows no number.
- **AC3** An official topic shows "Resmi"; a user's topic doesn't.
- **AC4** A topic with a 30-character name, official, on a 360 dp screen → the name is in the smaller size and cut with "…", the badge and count are whole, and the tile is the same size as the one next to it.
- **AC5** A topic has posts A (10 people liked, 0 comments) and B (4 people liked, 4 comments), and the comment weight is 2 → the tile shows B (12 against 10).
- **AC6** Rina blocked the author of B → her tile shows A. Other users still see B.
- **AC7** Rina blocked the author of a topic's only post → she doesn't see that topic. Other users do.
- **AC8** The top post has only text → the tile is violet with the post's text in white, cut with "…" if it doesn't fit, at the same tile size.
- **AC9** Tap a tile → the topic page opens on the Populer tab, and the tile's post is the first post below any pinned card.
- **AC10** Scroll to row 12, open a topic, go back → row 12 is still on screen and the order is the same.
- **AC11** A guest opens the page, searches and opens a topic → no login prompt.
- **AC12** No connection on opening → the load-failed state; "Coba lagi" loads the page once the connection is back.
- **AC13** The connection drops while scrolling → loaded tiles stay, and "Coba lagi" loads the next part with no topic repeated or missing.

### FR-488: Which topics, and in what order

**Listed topics:** active, with at least 1 visible post. This applies to official and user topics.
- A new user topic whose only post is still in review or was rejected isn't listed, so its name can't leak into a public page.
- An official topic without posts (e.g. `Puppy` today) is listed once it has a visible post.
- Hidden and disabled topics are never listed.
- There is no limit on how many topics are listed.

**Order:** three groups, always in this sequence.

| Group | Topics | Order inside the group |
|---|---|---|
| 1 | Featured topics | Random |
| 2 | Other topics with heat above 0 | Random, but hotter topics have a better chance of coming first |
| 3 | Other topics with heat 0 | Random |

**How group 2 works:** places are filled one at a time. A topic's chance of getting the next place is its heat divided by the total heat of the topics still waiting. Example: with heats 30, 10 and 10, the first topic has a 60% chance of being first, and the others 20% each.

**When the order changes:**
- A new order is made when the user opens the page or pulls to refresh.
- One visit keeps one order while the user scrolls, searches, or opens a topic and comes back.
- If a topic is hidden or disabled during a visit, its tile can stay until the next order. Tapping it does what a link to that topic does today.

**Acceptance**
- **AC14** A user topic whose only post is in review → not listed. The post is approved → listed the next time the page is opened, once the hourly job has run.
- **AC15** An official topic with 0 visible posts → not listed.
- **AC16** Ops hide or disable a topic → it's gone the next time the page is opened.
- **AC17** 5 featured topics, some with heat 0 → all 5 come first, before every other topic. Open the page 10 times → their order isn't always the same.
- **AC18** Every topic with heat above 0 comes before every topic with heat 0, except featured topics.
- **AC19** Three topics in group 2 with heats 30, 10 and 10; make 1,000 orders → the first topic leads in 55% to 65% of them.
- **AC20** Scroll from top to bottom in one visit → every listed topic appears exactly once.
- **AC21** Pull to refresh → a new order. Open a topic and go back → the same order.

### FR-489: Search on All Topics

- The placeholder is "Cari topik" (Search topics).
- **What it finds:** listed topics whose name contains the typed text anywhere. "kucing" finds #kucing, #KucingLucu and #anakkucing.
- Upper and lower case don't matter. A `#` at the start and any spaces are ignored, because topic names have neither: "kucing lucu" finds #KucingLucu. `[ASSUMPTION]`
- **Results update while typing**, from the first character. `[DEV]` sets the short delay. A late answer to an older text never replaces a newer one. While waiting, the current tiles stay and a small spinner shows in the search field.
- **Order of results:** the exact name first, then names that start with the text, then the rest. Inside each part, higher heat first. `[ASSUMPTION]`
- Results use the same tiles.
- **Clearing the field** brings back the full page at the place where the user left it.
- **No match:** 'Tidak ada hasil untuk "{keyword}"' + "Coba kata lain." (both already on the search page), then "Topik populer" with up to 5 topics. There's no "Lihat semua" link here, because the user is already on that page.
- **Search failed:** the same load-failed state as FR-487. The typed text stays.
- Search covers all listed topics, not only the ones already loaded.

**Acceptance**
- **AC22** Type "kucing" with #kucing, #KucingLucu and #anakkucing listed → all three show, in that order.
- **AC23** "#KUCING", "kucing" and " kucing" give the same results.
- **AC24** Type "kucing lucu" → #KucingLucu shows.
- **AC25** Search for a topic far down the page that hasn't loaded yet → it shows.
- **AC26** Search the name of a hidden topic, or of one with no visible post → it doesn't show.
- **AC27** Type "xyzxyz" → the no-match text and "Topik populer", without "Lihat semua".
- **AC28** Scroll to row 12, search, then clear the field → row 12 is on screen again in the same order.
- **AC29** Type "kuc", then quickly "kura" → the final list matches "kura" only.

### FR-490: Links to the page

| Place | Link | Where it sits |
|---|---|---|
| Search page, before typing | "Lihat semua" (See all) | Right side of the "Topik populer" title |
| Search page, no results | "Lihat semua" | Right side of the "Topik populer" title |
| Topic page with no posts | "Lihat semua" | Right side of the "Topik populer lainnya" title |
| Topic page with posts | "Lihat semua topik" (See all topics) | Text link on its own line under the top bar, above the official description. It scrolls away with the header |
| "Topic not found" page | "Lihat semua topik" | Second button, below "Kembali ke Sosial" |

- "Lihat semua" next to a title appears only when that list appears. If there are no popular topics, the title and the link are both hidden, as the list is today.
- The topic page's text link pushes the first post down by one line. Albar chose it over an icon in the top bar because the words are clearer.
- The text link isn't shown when the topic page was opened from All Topics. The back button already leads there, and the first post moves up by one line.
- A topic page with no posts shows only the link next to the list, not both.
- While a topic page is loading, or when it failed to load, the text link isn't shown. It appears together with the topic's content.
- All links work for guests.

**Acceptance**
- **AC30** Search page before typing, with popular topics → "Lihat semua" next to the title opens All Topics. With no popular topics → no title and no link.
- **AC31** Search a word with no results → "Lihat semua" next to "Topik populer" opens All Topics.
- **AC32** Open a topic page from a hashtag in a post → "Lihat semua topik" shows under the top bar and opens All Topics.
- **AC33** Open a topic page from All Topics → the text link isn't there.
- **AC34** Open a topic page with no posts → "Lihat semua" next to "Topik populer lainnya", and no text link under the top bar.
- **AC35** Open a disabled topic from an old link → "Kembali ke Sosial" works as today, and "Lihat semua topik" opens All Topics, where the disabled topic isn't listed.

### FR-491: "All Topics" as a jump target (App)

- A new App page value, `ALL_TOPICS`, opens the page. It works for guests, with no login.

| Place | Allowed | On app versions below 1.6.4 |
|---|---|---|
| Ops push, and its row in the notification center | ✓ | The push arrives. Tapping it opens the app without a jump |
| Ops popup | ✓ | Not sent to them |
| Campaign engine | ✓ | Same as the push or popup it sends |
| Sosial entry row | ✓ | The icon shows and tapping it does nothing |
| Sosial banner | ✓ | The banner shows and tapping it does nothing |
| Toko banner | — | Separate target list |

- **Old versions on the entry row and banner:** accepted, with no new filter. Ops add the icon once most users have updated (§9, release note). `[DEV]` The V1.5.6 PRD (FR-350) says the app hides an icon whose App page it doesn't know; Hex's code check says the icon shows and does nothing. Either is fine for this release, but the release note must say which one is true.

**Acceptance**
- **AC36** On 1.6.4, tap an entry row icon, banner, push and popup that target All Topics → the page opens each time, for guests too.
- **AC37** A popup that targets All Topics isn't shown on 1.6.2.
- **AC38** On 1.6.2, tap a push that targets All Topics → the app opens, with no error.

### FR-492: Tracking

Self-built tracking. New events and values are added to the server's event list (`event-catalog.yaml`).

| Event | When | Fields |
|---|---|---|
| `all_topics_viewed` (new) | The page opens. Not when coming back from a topic, not on refresh | `source`, `is_guest` |
| `all_topics_topic_tapped` (new) | A tile is tapped | `topic_name`, `position` (from 1), `is_featured`, `from_search`, `is_guest` |
| `all_topics_searched` (new) | The user stops typing for 1 second, taps a result or leaves, once per text | `query`, `result_count`, `is_guest` |
| `topic_page_viewed` (existing) | As today | new `source` value `all_topics` |

`source` values for `all_topics_viewed`: `entry_row`, `banner`, `ops_push`, `ops_popup`, `notification_center`, `search_popular`, `search_no_result`, `topic_page`, `topic_empty`, `topic_not_found`.

Topics on the no-match screen count as taps on `all_topics_topic_tapped` with `from_search` = true.

**Acceptance**
- **AC39** Open the page from each of the 10 places → one `all_topics_viewed` with the right `source`.
- **AC40** Open the page, tap the third tile, go back → one `all_topics_viewed`, one `all_topics_topic_tapped` with `position` = 3, and one `topic_page_viewed` with `source` = `all_topics`.
- **AC41** Type "kura" without a pause longer than 1 second, then wait → one `all_topics_searched` with `query` = "kura", not one per letter.

### AB-144: "All Topics" in the jump-target picker

- App page gets a new last option: **全部话题 / All Topics / Semua Topik**. It's in the pickers for ops push, ops popup, the campaign engine, the Sosial entry row and the Sosial banner.
- Choosing it shows an old-app hint. The text depends on the place, by the same rule as V1.6.2 (AB-95):

| Picker | Hint | Why |
|---|---|---|
| Ops popup | "1.6.4 以下版本看不到" (Not visible on versions below 1.6.4) | Old versions don't receive the popup |
| Ops push, Sosial entry row, Sosial banner, campaign engine | "旧版 App（1.6.4 以下）点开不跳转" (Apps older than 1.6.4 open without a jump) | Old versions show it, but tapping doesn't open the page |

- V1.6.2 doesn't name the Sosial banner or the campaign engine separately. Here the banner follows the entry row, and the campaign engine keeps the hint it has today. `[ASSUMPTION]`
- Permissions don't change.

**Acceptance**
- **AC42** The option is in all five pickers, in all admin languages, and not in the Toko banner form.
- **AC43** Choose it in ops popup → "Not visible on versions below 1.6.4". Choose it in ops push, the entry row, the Sosial banner or the campaign engine → "Apps older than 1.6.4 open without a jump".
- **AC44** Save an entry row icon with this target → the list shows it by the page's name.

### AB-145: Topic management says where featured topics appear

- The page description in Topic management still describes the topic row on the Sosial home, which left the App in V1.5.6. It gets new text (§9): these topics come first in "Topik populer" on search and on All Topics, and **the order number affects search only**, because All Topics shuffles them.
- The label "首页话题行 / Home topic row / Baris topik Sosial" stays everywhere. Nothing else changes: the limit of 5, the order numbers, and the automatic removal of hidden or disabled topics.

**Acceptance**
- **AC45** Open Topic management in each admin language → the description says where these topics appear and that the order number affects search only.
- **AC46** Add a sixth topic to the home topic row → refused with the same message as today.

## 6. Non-goals

- Grouping by species or category. Topics have no category field, so it would need a new field and admin work.
- Following a topic, topic cover images, sharing a topic.
- Showing a topic as a result in Sosial search.
- Changing the heat formula or the limit of 5 featured topics.
- A post count on the topic page.
- Hiding the entry row icon or the banner from old app versions.
- Toko banner targets and the website.
- Bringing the topic row back to the Sosial home.

## 7. Success

**Popular topics** here means topics that were featured or were a Sosial entry row icon at any time in the period. Every other topic is a **less popular topic**. Heat isn't used, because opening a topic raises its heat. On 2026-12-23 the popular topics were 8 of 63: ligaanabul, kitten, kurakura, kelinci, anabulnatalan, 1001anomali, ular and burung.

`[DEV]` Is there a history of featured topics and entry row icons? If not, Albar writes down the list at the start of each period and whenever ops change it.

**Main metric**
- **SM-1 Reach of less popular topics:** people who opened at least one less popular topic page, in the 30 full days after release compared with the 30 full days before it (`topic_page_viewed`, tracking database, guests included, internal and virtual accounts left out). Report it as a number and as a share of the people who opened the app, because the number alone also rises when the app gets more users. The share should go up. **Baseline: to be pulled before release. Hex and Albar set the target from it.** For context, 301 people opened any topic page from 2026-11-23 to 12-23.

**Also watched**
- **SM-2 Useful visits:** the share of All Topics visits with at least one topic tapped.
- **SM-3 Searches without a match:** the most common `all_topics_searched` texts with `result_count` = 0. They show ops which topics people want.
- **SM-4 Posts with a topic:** the share of real users' posts with a topic, 3.4% in the 30 days to 2026-12-23. The page is for finding topics, so no change is expected; a rise is a bonus.

**Counter-metric**
- **SM-C1 Taps that go to popular topics:** the share of `all_topics_topic_tapped` that go to popular topics. Views of the page can rise while people only tap the featured topics at the top. If most taps go there, the page isn't doing its job, and the order in FR-488 is the first thing to revisit.

## 8. Open questions

**For Hex**

| # | Question | In this PRD |
|---|---|---|
| Q1 | Three changes to the handoff's direction: topic search on the page, the top post on each tile, and the post count only from 5 posts. OK? | All three are in |
| Q2 | Is 5 the right point to start showing the count? It's a suggestion; 10 topics reach it today | 5 |
| Q3 | Two extra places for the link that weren't in the handoff: search with no results, and a topic page with no posts. OK? | Both are in |
| Q4 | Is the definition of "less popular topic" OK for SM-1? | As in §7 |

**For Albar** (rules filled in while drafting)

| # | Assumption | Where |
|---|---|---|
| A1 | Search ignores spaces and "#" | FR-489 |
| A2 | Search results: exact name, then names that start with the text, then the rest | FR-489 |
| A3 | Old-app hint: the Sosial banner follows the entry row; the campaign engine keeps today's hint | AB-144 |

**For developers:** Appendix A.

## 9. Copy and release note

**App**

| Where | Indonesian | English | |
|---|---|---|---|
| Page title | Semua Topik | All Topics | New |
| Search placeholder | Cari topik | Search topics | New |
| Post count | {n} postingan | {n} posts | New |
| Official badge | Resmi | Official | Existing |
| Link next to a list title | Lihat semua | See all | Existing |
| Link on the topic page, button on "Topic not found" | Lihat semua topik | See all topics | New |
| No match | Tidak ada hasil untuk "{keyword}" / Coba kata lain. | No results for "{keyword}" / Try a different word. | Existing |
| No topics | Belum ada topik | No topics yet | New |
| Load failed | Gagal memuat, silakan coba lagi / Coba lagi | The existing English text of `detailNetworkError` / Try again | Existing |

**Admin** `[DEV]` Fill the fourth, default language file too.

| Where | Chinese | English | Indonesian |
|---|---|---|---|
| Jump target | 全部话题 | All Topics | Semua Topik |
| Old-app hint, popup | 1.6.4 以下版本看不到 | Not visible on versions below 1.6.4 | Tidak terlihat di versi di bawah 1.6.4 |
| Old-app hint, other places | 旧版 App（1.6.4 以下）点开不跳转 | Apps older than 1.6.4 open without a jump | Aplikasi versi di bawah 1.6.4 tidak membuka tujuan |
| Topic management description | 管理用户在帖子里用 # 创建的话题和官方话题。首页话题行最多 5 个：放入的话题优先显示在搜索页「热门话题」和「全部话题」页。序号只影响搜索页，搜索页剩余位置按近 7 天热度自动填充；「全部话题」页每次打开随机排列。隐藏、禁用的话题不能放入。 | Manage topics that users create with # in their posts, plus official topics. The home topic row holds up to 5: topics added here come first in Popular topics on the search page and on All Topics. The order number affects search only, where the remaining spots fill automatically by 7-day popularity; All Topics shuffles them each time it opens. Hidden and disabled topics can't be added. | Kelola topik yang dibuat pengguna dengan # di postingan dan topik resmi. Baris topik Sosial maksimal 5: topik di sini tampil lebih dulu di Topik populer pada halaman pencarian dan di halaman Semua Topik. Nomor urut hanya berlaku di pencarian, dan sisa slotnya terisi otomatis menurut popularitas 7 hari; di Semua Topik urutannya diacak setiap kali dibuka. Topik yang disembunyikan atau dinonaktifkan tidak bisa ditambahkan. |

**Release note to ops**
- All Topics can now be a jump target for push, popup, campaigns, the entry row and the Sosial banner.
- The Sosial entry row is full (8 of 8), so take one icon offline before adding All Topics. Jason makes the icon; its name is "Semua Topik" / "All Topics".
- Add the icon once most users are on 1.6.4. On older versions it does nothing.
- Topics in the "Home topic row" in Topic management come first on search and on All Topics. The order number affects search only.
- An official topic appears on All Topics only after it has a post.

## Appendix A. Notes for developers

**New endpoint for the list and search** (path and shape are yours to decide):
- Guests can call it. It never returns `topics.id`; the name is the public ID.
- Each topic: name, display name, official or not, featured or not, post count (left out below 5, or the App hides it), and the top post's photo or text.
- **One order per visit:** for example, the App makes a random seed when the page opens and sends it with every part. Heat changes every hour, so a seed alone can still repeat or skip a topic if the job runs during a visit. Please choose a way that keeps AC20 true.
- **Weighted order (FR-488):** one common way is to give each topic a random number u between 0 and 1 and sort by u^(1/heat), highest first. It gives exactly the chances described.
- **Don't reuse** `TopicQueryService.homeRow()`: it leaves out topics with heat 0 and has a fixed order.
- **Address:** `/topics/all` would block a topic named "all". A name with a hyphen is safe, because topic names can't contain one.

**To check on the 1.6.4 base branch**
1. The cost of finding the top post for every topic, with the viewer's blocks and reports applied. Can a stored top post be used, with a live lookup only for viewers who need another one?
2. Does the "Topic not found" page show a topic list today (§4)? If it does, use "Lihat semua" next to its title instead of the second button.
3. What does an old app do with an entry row icon whose App page it doesn't know (FR-491)?
4. Which tab does the topic page open on today, and can it be told to open on Populer (FR-487)?
5. Can posts contain media other than photos? If so, what is shown on a tile?
6. The page description in Topic management as it is today (AB-145). The V1.4.2 PRD has the original text.

**Code pointers from the handoff**
- Backend: `topic/` module (`TopicController`, `TopicRepository`, `TopicHeatJob`); `findSuggestions` already leaves out user topics without a visible post.
- Jump target: add the value at the end of `OpsAppPage`; version check in `OpsTargetPolicy` (`needsV164`) and `ClientAppVersion` (`isV164OrLater`); dropdown in `AdminOpsTargetOptions`; label key `admin.opsPopups.appPage.<VALUE>`. App: `ops_target.dart` and `ops_target_action.dart`. No database migration is needed.
- App: `topic_page.dart`, `topic_empty_view.dart`, `search_hot_topics.dart`; `TopicEntrySource` in `topic.dart`.
- Admin text: `admin.topics.*`.

## Appendix B. Handoff open points and answers

| Handoff §6 | Answer | Where |
|---|---|---|
| 1. Order of topics with heat 0 | Random on each visit | FR-488 |
| 2. Official topics with 0 posts | Not listed until they have a post | FR-488 |
| 3. Guests | Can view and search | FR-487, FR-489 |
| 4. Paging and search on the page | Loads in parts. **Search is in** (the handoff recommended none) | FR-487, FR-489 |
| 5. Grouping | Not in this version | §6 |
| 6. Post count | All visible posts, up to 1 hour old, shown only from 5 posts. The topic page stays without a count | FR-487 |
| 7. Featured topics | On top, look the same. Admin label stays "Home topic row", with a new page description. Limit stays 5 | FR-487, AB-145 |
| 8. Search page | Link before typing and with no results | FR-490 |
| 9. Topic page and "Topic not found" | Text link under the top bar; second button | FR-490 |
| 10. Old apps | Accepted on the entry row and banner; popups filtered | FR-491 |
| 11. Title and copy | Semua Topik / All Topics | §9 |
| 12. Success metric | People who open less popular topics | §7 |

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-24 | Albar | First draft, from the coaching session on the handoff's open points. Not yet reviewed by Hex. |
| 2026-12-24 | Albar | After the UI: tile layout, placeholder and photo-failed state (FR-487, AC4, AC8); old-app hints follow V1.6.2 (AB-144, AC43). |

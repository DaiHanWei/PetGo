---
title: "All Topics"
status: final
created: 2026-12-24
updated: 2026-12-30
---

# PRD: TailTopia Pet App — All Topics (V1.6.4)

## 0. About this document

- **What this is:** a new App page, **Semua Topik / All Topics**, that helps users understand topics, see what others post, join in, and start their own:
  1. Busy topics are cards with up to 4 post photos and a **Join** button. Smaller topics are tiles in two columns.
  2. A search field finds a topic by name.
  3. The topic page shows all posts in one list that mixes recently popular and new posts. A fixed button opens the post editor with the topic already filled in, and after publishing the user is back on the topic page.
  4. New ways in: "Lihat semua" (See all) links on search and topic pages, and a new jump target for ops.
  5. Admin: "All Topics" in the jump-target picker, and updated hints in the picker and in Topic management.
- **Who it is for:** product, backend and App developers, design, QA, ops.
- **Release:** V1.6.4. App, backend and admin.
- **Written by:** Albar (first draft, 2026-12-24); goal and page design revised with Hex on 2026-12-29.
- **UI design:** the two HTML decks next to this file, one for the App and one for admin.
- **Code baseline:** `petgo-platform` `origin/dev_1.6.2` `ab7c1a44f` (2026-12-29). Production and tracking data: 2026-12-29.
- **Numbering:** FR-487 to FR-492, FR-514, FR-518, AB-144, AB-145, AC1 to AC62.
- **Marker:** `[DEV]` = for developers to decide or confirm.

## 1. Why

People look at topics but few join them. In the 30 days to 2026-12-29:

| | Number |
|---|---|
| People who opened a topic page (guests and internal accounts included) | about 450 |
| Real users who published a public post | 1,173 |
| Of those, users who put a topic in a post | 34 |

Three things stand in the way:
- **Topics aren't explained.** Nothing in the app says what a topic is or that anyone can start one.
- **Most topics can't be seen.** "Topik populer" (Popular topics) on the search page shows at most 5, and the Sosial entry row shows only what ops choose.
- **There is no way to join from a topic.** Only a topic page *without* posts has a "Buat Postingan" (Create post) button. On a topic page with posts, the user has to leave, open the post editor and type the hashtag from memory.

| Active topics (production, 2026-12-29) | Number |
|---|---|
| All | 66 |
| No visible post | 7 |
| 1 visible post | 33 |
| 2 visible posts | 10 |
| 3 or more visible posts | 16 |

**Goal:** more users post with a topic, by joining one or starting one.

## 2. User journeys

**UJ-1. Nadya joins a topic.**
1. Nadya taps the All Topics icon in the Sosial entry row. On her first visit a small hint under the "＋" tells her what topics are and that she can start one.
2. The #Kitten card shows four kittens and a short description. She taps it and looks at the posts.
3. She taps **Ikutan posting** (Join with a post) at the bottom. The post editor opens with "#Kitten " already typed. She adds a photo and posts.
4. She is back on the #Kitten page, and her post is at the top (below the pinned post, if there is one).

**UJ-2. Raka, a guest, joins from a card.**
1. Raka scrolls the cards and taps **Ikutan** on #KucingOren.
2. He is asked to log in. He has an account, so the post editor then opens with "#KucingOren ". If he were new, he would go through onboarding first and then land on the #KucingOren page, with Ikutan posting at the bottom.

**UJ-3. Dewi starts her own topic.**
1. Dewi searches "iguana" and finds nothing. Below the message she sees **Buat Topik** (Create topic).
2. She taps it. The post editor opens with "#iguana" already typed and shows "Topik baru" (New topic), as it does today for a new name.

**UJ-4. Budi follows an old link.** The topic has been disabled. On "Topik tidak ditemukan" (Topic not found) he taps **Lihat semua topik** and picks another one.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Visible post** | Published, public, not deleted, and its author is active. The same rule the hourly heat job uses. |
| **Listed topic** | A topic that can appear on All Topics: active, with at least 1 visible post. |
| **Heat** | The topic's 7-day activity score, updated every hour by the existing job. This version doesn't change it. |
| **Featured topic** | A topic ops picked in Topic management. At most 5. The admin calls this the "Home topic row". |
| **Card** | The large form of a topic: name, post count, photos, Join button. |
| **Tile** | The small form of a topic: cover, name and post count. |
| **Recent popularity** | A post's score for the last 14 days, defined in FR-518. |
| **Popular order** | Posts by recent popularity, as defined in FR-518. It replaces the all-time order of today's Populer (Popular) tab. |

## 4. What exists today

| Item | Today |
|---|---|
| Topics | Official or made by users. Active; hidden (not in lists, page still opens); disabled (page shows "Topic not found"). Names are 2–30 letters, digits or underscores, not digits only, and not case-sensitive. |
| Descriptions | Only official topics can have one, in Indonesian and English. If one language is empty, the other is used. |
| Topic page | Top bar with "#name" and the official badge, description, then the Terbaru (Latest) and Populer tabs. Opens on Terbaru. Guests can open it. No post button when there are posts. |
| Topic page with no posts | "Buat Postingan" opens the post editor as a Momen (Moment) post with "#name " filled in; guests log in first. Below it, "Topik populer lainnya" (Other popular topics), up to 10. |
| "Topic not found" page | Title, text and one button, "Kembali ke Sosial" (Back to Social). No topic list. |
| Post editor | Typing `#` suggests topics. A valid name that matches nothing shows "Topik baru". A post can hold up to 5 topics. |
| Search page | "Topik populer", up to 5, before typing and on a result tab with no results. |
| Posts | Text and photos only, no video. |
| Unknown jump targets | Since V1.5.6 the App hides an entry row icon or Sosial banner whose App page it doesn't know. |
| List of all topics | None, in the App or in the API. |

## 5. Features

### FR-487: All Topics page

**Layout, top to bottom:**
1. Top bar: back, the title **Semua Topik** (EN: All Topics) and a "＋" on the right, which does the same as **Buat Topik** (FR-514).
2. Search field (FR-489). It stays at the top while the page scrolls.
3. **Cards**, one per row.
4. **Tiles**, under the title "Topik lainnya" (More topics), in two columns. With an odd number, the last row has one tile on the left. Title and tiles are hidden when there are none.
5. **Create block:** a title, one line of text and the **Buat Topik** button (FR-514).

**First-visit hint:** the first time the page finishes loading on a device, a dark bubble under the "＋" says what topics are and that anyone can start one (§8). It uses the App's existing bubble (`showAnchoredTooltip`). A tap anywhere closes it, and it never shows again on that device. Guests see it too. It doesn't show when loading failed; it waits for the next successful load.

**Card or tile:** a topic is a card if it is featured **or** has 3 or more visible posts. Every other listed topic is a tile. This uses the stored post count (below), so a topic can take up to 1 hour to become a card. On 2026-12-29 that gives 18 cards and 41 tiles.

**What a card shows**

| Part | Rule |
|---|---|
| Name | "#name" in the topic's display spelling. One line, then "…". |
| Official badge | "Resmi" (Official), only on official topics. Never cut. |
| Post count | "{n} postingan" ({n} posts), on every card. Never cut. From 1,000 it is shortened as elsewhere in the App (`formatCompactCount`: 1,234 → "1,2K"). |
| Description | Official topics that have one: up to 2 lines, then "…". Otherwise the space closes up. |
| Photos | Up to 4, from 4 different posts, using each post's first photo. With 4: three large ones, and the fourth in the upper half of a narrow column on the right. With 3, they fill the space left of Join. With 1 or 2, they fill the whole row and Join covers the bottom right corner. With none, the row isn't there. |
| How a photo fits | With 3 or 4 photos, a photo is cropped to fill its place, around the area the author chose for the post card (`imageCropOffsets`), or the center if none was chosen. With 1 or 2 photos, the places are much wider than a portrait photo, so the **whole photo** shows, centered, and a blurred copy of the same photo fills the rest of the place. No part of the pet is cut off by the crop. |
| Join button | "＋ Ikutan" (FR-514), as a dashed empty place at the end of the photo row: the next photo is yours. With 4 photos it is the lower half of the right column, as high as the fourth photo above it. With 3 it takes the whole column. With 1 or 2 it has the same size and place as with 4, but lies on top of the photo. With no photos it sits to the right of the name. |

**What a tile shows**
- **Cover:** the first photo of one post in the topic, cropped to fill like the photos on a card with 3 or 4. If no post has a photo, the text of its most popular post on a purple background, as written, hashtags included, cut with "…" when it doesn't fit.
- **Name and count,** in a white corner at the bottom left of the cover, as wide as its text. If less than 24 dp of the cover would be left beside it, it takes the full width. It holds "#name", below it the badge if official and "{n} postingan". A long name is handled in this order: size 15; the corner takes the full width; the name shrinks to size 13; it is cut with "…". The badge and count are not cut.
- There is no Join on a tile. The topic page has it.

**Post count** is the number the hourly job already stores, so it can be up to 1 hour old and includes posts by virtual accounts. A new topic that the job hasn't counted yet shows 1. The topic page itself still shows no count.

**Choosing the photos.** One post often carries several topics, so taking each topic's most popular posts would repeat the same pictures. The hourly job therefore picks them ahead of time:
1. Use only posts that have a photo, in Popular order.
2. Topics that are cards choose one after another, starting with the topic that has the fewest such posts. Ties go by name.
3. Each topic takes its 4 most popular posts that no earlier topic has taken.
4. If it still has fewer than 4, it fills up with its own most popular posts, even if already taken. These come last on the card.
5. Topics that are tiles choose their cover after the cards, again starting with the topic that has the fewest photo posts: the most popular photo post that no card or other tile shows; if there is none, one that no other tile shows; if there is none, their most popular. For search results, where they are cards, they get their own 4 most popular posts.

With the data of 2026-12-29, 18 cards have 64 photo places, and 14 of the cards have all 4 photos. Places that repeat a photo drop from 29 to 10: #ular and #burung (the same single post), #gemoy and #sulcata, #kucingfypppp and #gemac, and two photos in #Kitten and #sijagoan. Of the 41 tiles, 14 share their cover with another tile and 15 with a card, because most of these topics have a single post that carries several topics. All 41 have a photo today.

**Posts the viewer can't see:** posts the viewer reported, posts by people the viewer hid or blocked, and posts removed since the last job are left out. The topic's next most popular photo post takes the place; if there is none, the card shows one photo fewer. The same goes for a tile's cover; if the viewer can't see any photo post in the topic, the cover is the text of the most popular post they can see, on purple. If the viewer can't see any post in a topic, that viewer doesn't get the topic.

**Tapping**
- Anywhere on a card except Join, on a tile, or on a topic in the no-match list (FR-489): opens the topic page (FR-518).
- Coming back from a topic page or the post editor keeps the same order and scroll position.

**States**

| State | What shows |
|---|---|
| First load | Grey placeholder cards |
| Load failed | "Gagal memuat, silakan coba lagi" + "Coba lagi" (both already in the app) |
| Pull to refresh failed | The page stays as it was, with the same message as a toast |
| A photo failed | A grey box in its place. The card or tile still works, and its name and post count still show |
| No listed topics | "Belum ada topik" (No topics yet) and the create block |

**Guests** can open the page, search and open topics. Only Join and Create ask them to log in.

**Acceptance**
- **AC1** A topic with 3 visible posts is a card; one with 2 is a tile. A featured topic with 1 visible post is a card with one photo.
- **AC2** A card with 1 post shows "1 postingan"; with 40, "40 postingan". A tile with 2 posts shows "2 postingan".
- **AC3** An official topic with a description shows at most 2 lines of it. An official topic without one, and any user topic, has no empty gap.
- **AC4** App in Indonesian → the Indonesian description. App in English, English description empty → the Indonesian one.
- **AC5** A 30-character official topic on a 360 dp screen → the name is cut with "…"; badge and count are whole.
- **AC6** Topic A has photo posts 1, 2, 3, 4; topic B has 1 to 8 → A shows 1, 2, 3, 4 and B shows 5, 6, 7, 8. Both have Join below the fourth photo. A card with 3 photos has Join in the whole right column; with 1 or 2, Join covers the bottom right corner of the photo.
- **AC58** A tile topic has a photo post and a more popular text post → the cover is the photo. It has only text posts → the purple cover with the text of the most popular one.
- **AC60** A tile topic has one photo post and one text post, and Rina blocked the author of the photo post → she sees the purple cover with the text post. Others see the photo.
- **AC61** A 30-character official topic as a tile on a 360 dp screen → the corner takes the full width, the name is at size 13 and ends with "…" if it still doesn't fit; badge and count are whole.
- **AC62** A featured topic has 17 posts, 2 of them with a photo → the card shows 2 photos. Each one is portrait → the whole photo shows, with its blurred copy on both sides. A card with 3 photos has no blurred sides.
- **AC59** 5 tiles → three rows, the last with one tile on the left. No tiles → no "Topik lainnya" title.
- **AC7** Two featured topics share one single post → both show it.
- **AC8** All posts in a card topic are text only → the card has no photo row and still has name, count and Join.
- **AC9** Rina blocked the author of a photo on a card → she sees the topic's next photo post there. Others see no change.
- **AC10** Rina blocked the author of a topic's only post → she doesn't see the topic. Others do.
- **AC11** Tap a card or a tile, or open the same topic from a hashtag in a post → the same topic page with the same order.
- **AC12** Scroll to the tiles, open a topic, go back → same place, same order.
- **AC13** No connection on opening → load-failed state; "Coba lagi" loads the page once the connection is back.
- **AC47** First visit → the bubble shows once under the "＋"; tap anywhere → it closes. Open the page again, also after logging in → no bubble. First visit fails to load → no bubble; "Coba lagi" succeeds → the bubble shows.
- **AC48** Tap "＋" → the editor opens as from Buat Topik. It works while the page is loading and after loading failed.

### FR-488: Which topics, and in what order

**Listed topics:** active, with at least 1 visible post, official or not. There is no limit on how many.
- A user topic whose only post is in review or was rejected isn't listed, so its name can't leak into a public page.
- **A topic is listed as soon as its first post is visible**, the next time the page is opened, without waiting for the hourly job. Until the job runs it counts as 1 post with heat 0. Photos not picked yet are looked up from its own posts.
- An official topic without posts (`Puppy` today) is listed in the same way, once it has a visible post.
- Hidden and disabled topics are never listed.

**Order inside the cards**

| Group | Topics | Order inside the group |
|---|---|---|
| 1 | Featured | Random |
| 2 | Heat above 0 | Random, but hotter topics have a better chance of coming first |
| 3 | Heat 0 | Random |

**Order inside the tiles** (left to right, then down)**:** groups 2 and 3, by the same rules. Featured topics are always cards.

**How group 2 works:** places are filled one at a time. A topic's chance of getting the next place is its heat divided by the total heat of the topics still waiting. With heats 30, 10 and 10, the first topic has a 60% chance of being first and the others 20% each.

**When the order changes:** each time the user opens the page or pulls to refresh. Searching, opening a topic or using the post editor doesn't change it. When a guest logs in from this page, the order stays; topics and photos that person can't see are taken out. If a topic is hidden or disabled during a visit, it can stay until the next order; tapping it does what a link to it does today.

**Acceptance**
- **AC14** A user topic whose only post is in review isn't listed. After approval it's listed the next time the page is opened, without waiting for the hourly job. A user who creates a topic and publishes at 10:25 sees it as a tile with "1 postingan" on opening the page at 10:26.
- **AC15** Ops hide or disable a topic → it's gone the next time the page is opened.
- **AC16** All featured topics come before every other card, including those with heat 0. Open the page 10 times → their order isn't always the same.
- **AC17** Within the cards, and within the tiles, every topic with heat above 0 comes before every topic with heat 0, except featured topics.
- **AC18** Three cards in group 2 with heats 30, 10 and 10; make 1,000 orders → the first leads in 55% to 65% of them.
- **AC19** Every listed topic the viewer can see appears exactly once, as a card or as a tile.

### FR-489: Search on All Topics

- Placeholder: "Cari topik" (Search topics). Results update while typing, from the first character.
- **What it finds:** topics on the page whose name contains the typed text anywhere. Case, a `#` at the start and spaces are ignored, because names have no spaces: "kucing lucu" finds #KucingLucu.
- Only `#` or spaces in the field counts as empty.
- While the page is loading or failed to load, the field can't be used.
- **Order:** the exact name first, then names that start with the text, then the rest. Inside each part, higher heat first; equal heat goes by name.
- **Every result is a card**, also topics that are tiles on the page, so the user can see what is inside.
- While there is text in the field, the tiles and create block are hidden.
- **No match:** the search page's existing title and text (Tidak ada hasil untuk “{keyword}” / Coba kata lain.), including how it cuts a long keyword, then the create block, then "Topik populer" with up to 5 topics in the search page's style, without a "Lihat semua" link. Tapping one works like tapping a card and counts as coming from All Topics.
- **Clearing the field** brings back the page at the place where the user left it.

**Acceptance**
- **AC20** With #kucing, #KucingLucu and #anakkucing listed, "kucing", "#KUCING" and " kucing" all show the three in that order.
- **AC21** Search a topic that is a tile → it shows as a card with its photos and Join.
- **AC22** Search a hidden topic, or one with no visible post → it doesn't show.
- **AC23** "xyzxyz" → the no-match text, the create block and "Topik populer". Tap a topic there → the topic page opens without the "Lihat semua topik" link.
- **AC24** Scroll down, search, clear the field → same place, same order.

### FR-514: Join a topic, create a topic

| Button | Where | Post editor opens with |
|---|---|---|
| **Ikutan** (Join) | Every card on All Topics | "#name " |
| **Ikutan posting** (Join with a post) | Topic page with posts: a full-width button fixed at the bottom | "#name " |
| **Buat Topik** (Create topic), or the "＋" in the top bar | All Topics | "#", cursor after it |
| **Buat Topik** (Create topic) | Create block under a search with no match | "#" and the searched text, cursor after it. `#` and spaces are taken out first. If the rest isn't a valid topic name (§4), only "#" |

- The rules below also apply to the existing "Buat Postingan" on a topic page with no posts, unless they say otherwise.
- All of them open the post editor as "Buat Postingan" on an empty topic page does today: a Momen post with filled-in text that can be edited. Guests log in first.
- **After a guest logs in:** someone with an account lands in the editor. A new user goes through onboarding first, then gets the topic's page (from Ikutan, Ikutan posting or Buat Postingan) or All Topics (from Buat Topik or "＋"), and taps the button again. If the guest closes the login without logging in, nothing is remembered: signing up later for another reason doesn't lead to the topic.
- **No empty posts:** in an editor opened by one of these buttons, the publish button stays off while there is no photo and the text holds nothing but hashtags or "#". One photo or one other word turns it on. While it is off, a small line next to the character count says why: "Tambah foto atau tulis sesuatu" (Add a photo or write something).
- With "#" filled in, the editor's existing topic suggestions show at once. A new valid name shows the existing "Topik baru" row. The topic is created when the post is published, as today.
- Closing the editor returns to the page the user came from.
- **After publishing, the user goes to the topic page**, not to the "published" page. The existing text "Postingan berhasil dipublikasikan! 🎉" shows as a toast, and the new post is on top, below the pinned post if there is one (FR-518).
  - The page is the topic the button filled in. If the user removed that hashtag, or came from Buat Topik or "＋", it is the first topic in the published text. Only topics that the server attached to the post count, so a topic that was disabled in the meantime is skipped.
  - Back goes to the page where the user tapped the button. If that was this same topic page, it is reloaded, not opened a second time.
  - The current steps stay as they are when the post has no topic, is private, was rejected or failed, or when a milestone celebration follows.
- **Topic page button:** it shows together with the posts and stays while scrolling. The list has enough space at the end for the last post to be fully visible above it. It isn't there while the page first loads, when loading failed, on "Topic not found", or whenever "Buat Postingan" shows. Whether a topic has posts is decided for each viewer: if the only post is the viewer's own and still in review, the viewer sees it with Ikutan posting, and everyone else sees the page with no posts. "Buat Postingan" also shows for a topic whose only post is pinned, where today's page shows both the pinned post and "Buat Postingan". A hidden topic's page has the Ikutan posting button too, because the page still works today.

**Acceptance**
- **AC25** Tap Ikutan on the #Kitten card → the editor opens as Momen with "#Kitten " and the publish button is off. Add a photo → it turns on. Publish → the post is in the topic.
- **AC26** Open #Kitten from an entry row icon, scroll 3 screens → Ikutan posting is still at the bottom and works.
- **AC27** Scroll to the end of a topic page → the last post is not covered by the button.
- **AC28** A guest taps Ikutan on #Kitten. Logs in with an existing account → the editor opens with "#Kitten ". Signs up as a new user → after onboarding the #Kitten page opens. Cancels the login → back where they were. A new user who came from Buat Topik gets All Topics.
- **AC29** Topic page with no posts → only "Buat Postingan", no Ikutan posting.
- **AC30** Tap Buat Topik → the editor opens with "#" and the topic suggestions. Type a new name → "Topik baru" shows. Search "iguana hijau" with no match, tap Buat Topik → "#iguanahijau" and "Topik baru". Search "123" or "a!" with no match, tap Buat Topik → "#" only.
- **AC31** Tap Ikutan twice quickly → one editor opens.
- **AC49** Tap Ikutan on the #Kitten card and publish → the #Kitten page with the toast and the new post on top (below the pinned post, if there is one). Back → All Topics, same place and order. Do the same from the #Kitten page → that page, reloaded; one back leaves it.
- **AC50** Tap "＋", publish with "#iguana #reptil" → the #iguana page. Remove every hashtag, or make the post private → what happens today.

### FR-518: Topic page, one list

The Terbaru and Populer tabs go away. All posts are in one list that gives both popular and new posts a place.

**Recent popularity of a post**

| Activity | Counts |
|---|---|
| Last 7 days | 1 for each person who liked + 2 for each person who commented |
| The 7 days before that | Half of the same |
| Older | Nothing |

- In each of the two periods a person counts once for liking and once for commenting. A like or comment that was taken back or deleted doesn't count.
- Not counted: the author's own activity, virtual accounts, automatic likes, and comments that are hidden, in review or not visible to others.
- The 7, 14 days and 24 hours in this section count back from the current moment, not by calendar day.
- Old activity stops counting, so a post can't stay on top because of what it earned long ago.

**Popular order:** higher recent popularity first. Posts without any in the last 14 days come after all others, ordered by the same count over all time. Ties: newer post first.

**The list, from the top**
1. The pinned post or promotion, as today.
2. The viewer's own posts from the last 24 hours, newest first. Only the viewer sees them here; everyone else sees them at their normal place. A post still in review shows too, for its author only, as in the home feed. After 24 hours it moves to its normal place and stays visible to its author until the review ends.
3. All other posts in groups of three: two in popular order, then the newest post from the last 7 days that isn't in the list yet. If there is no such post, the place goes to the next one in popular order.

Every post appears once.

- **When the order changes:** each time the page is opened or refreshed, not while scrolling. No post repeats or goes missing between pages.
- Posts the viewer can't see are left out before the order is made, by today's rules.
- Loading, failed, empty and "not found" states stay as today, without the tabs.

**Example.** Popular order is A, B, C, D, E. C is 2 days old, F is 1 day old and has no likes, the rest are older than 7 days. The list is A, B, F, C, D, E: the third place goes to F, the newest. The sixth place would go to C, but C is already in the list, so E takes it.

**Production data, 2026-12-29.** In #ligaanabul a 29-day-old post with an all-time score of 68 goes from first to third. Of 59 topics with posts, 28 have no activity in the last 14 days; there the all-time count decides, and new posts still get every third place.

**Acceptance**
- **AC51** The topic page has no tabs. The posts of the example show as A, B, F, C, D, E.
- **AC52** Post X has 3 likes and 1 comment from 4 people yesterday (5); post Y has 8 likes from 10 days ago (4); post Z has 50 likes from 20 days ago (0) → popular order X, Y, Z.
- **AC53** The author likes and comments on their own post, and a virtual account likes it → its recent popularity doesn't change.
- **AC54** Rina publishes in #Kitten → her post is first for her, under the pinned one if there is one. Budi sees it at its normal place. After 24 hours it is at its normal place for Rina too.
- **AC55** Scroll a topic with 50 posts to the end while someone else likes some of them → every post shows exactly once.
- **AC56** Dewi's post in review is the only post in #iguana → she sees it with Ikutan posting; others see the page with no posts. After 24 hours she still sees it.

### FR-490: Links to the page

| Place | Link | Where it sits |
|---|---|---|
| Search page, before typing | "Lihat semua" (See all) | Right side of the "Topik populer" title |
| Search page, no results | "Lihat semua" | Right side of the "Topik populer" title |
| Topic page with no posts | "Lihat semua" | Right side of the "Topik populer lainnya" title |
| Topic page with posts | "Lihat semua topik" (See all topics) | Text link on its own line under the top bar, above the description. It scrolls away |
| "Topic not found" page | "Lihat semua topik" | Second button, below "Kembali ke Sosial" |

- "Lihat semua" next to a title appears only when that list appears.
- The topic page's text link isn't shown while loading, after a failed load, or when back leads to All Topics. That is the case when the page was opened from All Topics, also after publishing from a card, Buat Topik or "＋" there. The only question is whether back leads to All Topics; how the user got to the post editor doesn't matter.
- On a topic page with no posts, or "Topic not found", opened from All Topics, the link isn't shown either.
- All links work for guests.

**Acceptance**
- **AC32** Search page before typing, with popular topics → "Lihat semua" opens All Topics. With no popular topics → no title and no link.
- **AC33** Search page with no results → "Lihat semua" next to "Topik populer" opens All Topics.
- **AC34** Open a topic from a hashtag → "Lihat semua topik" opens All Topics. Open it from All Topics → no link.
- **AC57** Publish from a card on All Topics → the topic page has no "Lihat semua topik". Open #Kitten from a hashtag and publish with Ikutan posting → the link is still there. Open a topic page with no posts from a hashtag and publish with Buat Postingan → the topic page now shows the link.
- **AC35** Topic page with no posts → "Lihat semua" next to "Topik populer lainnya", and no text link under the top bar.
- **AC36** Open a disabled topic from an old link → both buttons show; "Lihat semua topik" opens All Topics.

### FR-491: "All Topics" as a jump target (App)

A new App page value, `ALL_TOPICS`, opens the page, for guests too.

| Place | On App versions below 1.6.4 |
|---|---|
| Ops push, and its row in the notification center | It arrives. Tapping opens the app without a jump |
| Ops popup | Not sent to them |
| Sosial entry row, Sosial banner | Not shown (existing App behavior, no new filter) |

Toko banners use a separate target list and don't get this value. The campaign engine has no jump targets.

**Acceptance**
- **AC37** On 1.6.4, an entry row icon, banner, push and popup with this target all open the page. The entry row icon, banner and popup also work for guests.
- **AC38** On 1.6.2 → the popup, entry row icon and banner aren't shown; tapping the push opens the app with no error.

### FR-492: Tracking

Self-built tracking. New events and values go into the server's event list (`event-catalog.yaml`). `topic_id` is the topic's standard name, as in today's events.

| Event | When | Fields |
|---|---|---|
| `all_topics_viewed` (new) | The page opens. Not when coming back, not on refresh | `source`, `is_guest` |
| `all_topics_topic_tapped` (new) | A card or tile is tapped, not Join | `topic_id`, `form` (`card` / `tile` / `popular`), `position` (from 1, within its form), `is_featured`, `from_search`, `is_guest` |
| `all_topics_searched` (new) | The user stops typing for 1 second, taps a result or leaves; once per text | `query`, `result_count`, `is_guest` |
| `topic_join_tapped` (new) | Ikutan, Ikutan posting, Buat Topik, "＋", or the existing "Buat Postingan" on an empty topic page is tapped | `entry`, `topic_id` (not for Buat Topik and "＋"), `is_guest` |
| `topic_inserted` (existing) | As today, once per topic after publishing | new `entry`, only when the editor was opened by one of these buttons |
| `topic_page_viewed` (existing) | As today, and also when the page opens after publishing. Not when the same page is reloaded | new `source` values `all_topics`, `after_publish`, `after_onboarding` |
| `topic_sort_switched` (existing) | Not sent from 1.6.4 on, because the tabs are gone. Older Apps still send it | – |

- `source` of `all_topics_viewed`: `entry_row`, `banner`, `ops_push`, `ops_popup`, `notification_center`, `search_popular`, `search_no_result`, `topic_page`, `topic_empty`, `topic_not_found`, and `after_onboarding` for a new user who came from Buat Topik or "＋".
- `entry`: `all_topics_card`, `topic_page`, `all_topics_create` (Buat Topik), `all_topics_plus` ("＋"), and `topic_empty` for the existing "Buat Postingan".
- `form` = `popular` is the "Topik populer" list on the no-match screen. It sends only `all_topics_topic_tapped`, not the search page's `search_hot_topic_tapped`.
- `entry_source` of the login guide uses the same values as `entry`, so sign-ups from each button can be told apart.

**Acceptance**
- **AC39** Open the page in each of the 11 ways → one `all_topics_viewed` with the right `source`.
- **AC40** Tap Ikutan posting on a topic page and publish → one `topic_join_tapped` and one `topic_inserted`, both with `entry` = `topic_page`. Publish with a typed hashtag from the "+" in the bottom bar → `topic_inserted` without `entry`.
- **AC41** Type "kura" without a pause longer than 1 second → one `all_topics_searched` with "kura".

### AB-144: "All Topics" in the jump-target picker

- App page gets a new last option, **全部话题 / All Topics / Semua Topik**, in the four pickers that share this list: ops push, ops popup, the Sosial entry row and the Sosial banner.
- Choosing it shows a hint about old App versions:

| Picker | Hint |
|---|---|
| Ops popup, Sosial entry row, Sosial banner | "1.6.4 以下版本看不到" (Not visible on apps older than 1.6.4) |
| Ops push | "旧版 App（1.6.4 以下）点开不跳转" (Apps older than 1.6.4 open without a jump) |

- Don't copy the split in `oldAppHintV162Code`: it puts the entry row and banner with push, but old Apps hide them.
- **Deal zone target:** in the entry row and Sosial banner pickers, its hint changes from "旧版 App（1.6.2 以下）点开不跳转" to the existing "1.6.2 以下版本看不到", because old Apps hide those icons and banners too. Push and popup stay as they are.
- **Ops popup form:** the text under the jump target lists every App page. Add the new page at the end of that list (§8).
- Permissions don't change.

**Acceptance**
- **AC42** The option is in all four pickers, in all admin languages, and not in the Toko banner form.
- **AC43** Each picker shows its hint from the table. Choose the deal zone page in the entry row or Sosial banner picker → "1.6.2 以下版本看不到".
- **AC44** Save an entry row icon with this target → the list shows it by the page's name.

### AB-145: Topic management hints

- **Page description:** it still describes the topic row on the Sosial home, which is no longer in the App. New text in §8: these topics come first in "Topik populer" on search and on All Topics, and the order number affects search only.
- **Description field hint:** it says the description shows only on the official topic page. It now also shows on the All Topics card. New text in §8.
- **Hints for the topic name and its spelling** (`admin.topics.nameHint`, `admin.topics.displayNameHint`): add All Topics to the places listed there. New text in §8.
- Nothing else changes: the label "首页话题行 / Home topic row / Baris topik Sosial", the limit of 5, the order numbers, and the automatic removal of hidden or disabled topics.

**Acceptance**
- **AC45** The page description, the description field hint and the two name hints are updated in each admin language.
- **AC46** Add a sixth topic to the home topic row → refused with the same message as today.

## 6. Non-goals

- Grouping by species or category: topics have no category field.
- Following a topic, cover images uploaded by the team or by users, sharing a topic.
- Creating a topic without a post.
- Descriptions for user topics.
- Changing the heat formula or the limit of 5 featured topics.
- A post count on the topic page.
- Changing the order of comments or of the home feed.
- The website: it has no topic pages.

## 7. What to watch

Real users only; internal and virtual accounts left out.

- **SM-1 (main) People who post with a topic:** real users with at least one public post with a topic in 30 days, as a number and as a share of all who published a public post (production database). Before: 34 of 1,173, 2.9%.
- **SM-2 From tap to post:** of the people who tapped Join or Create, the share who then published with a topic, by `entry` (`topic_join_tapped`, `topic_inserted`). Count people, not events: `topic_inserted` is sent once per topic, so one post can send several.
- **SM-3 New topics:** `topic_inserted` with `is_new` = true, in total and from `all_topics_create` and `all_topics_plus`.
- **SM-4 Useful visits:** of the people who opened All Topics on a day, the share who tapped a topic, Join or Create that day.
- **SM-5 Searches without a match:** the most common texts. They show ops which topics people want.
- **SM-C1 Taps on featured topics:** their share of `all_topics_topic_tapped`. If most taps go there, the order in FR-488 is the first thing to revisit.

## 8. Copy and release note

**App**

| Where | Indonesian | English | |
|---|---|---|---|
| Page title | Semua Topik | All Topics | New |
| Search placeholder | Cari topik | Search topics | New |
| First-visit hint, title | Bikin topikmu sendiri! | Start your own topic! | New |
| First-visit hint, text | Tulis # dan namanya di postingan. Postingan dengan # yang sama terkumpul di sini. | Write # and its name in a post. Posts with the same # come together here. | New |
| Post count | {n} postingan | {n} posts (1 post) | New |
| Join, on a card | Ikutan | Join | New |
| Join, on the topic page | Ikutan posting | Join with a post | New |
| Title above the tiles | Topik lainnya | More topics | New |
| Create block, title | Belum nemu topik yang pas? | Can't find the right topic? | New |
| Create block, text | Tulis # dan nama topikmu di postingan. | Write # and your topic's name in a post. | New |
| Create block, button | Buat Topik | Create Topic | New |
| Link next to a list title | Lihat semua | See all | Existing |
| Link on the topic page, button on "Topic not found" | Lihat semua topik | See all topics | New |
| No match | Tidak ada hasil untuk “{keyword}” / Coba kata lain. | No results for “{keyword}” / Try a different word. | Existing |
| Why the publish button is off | Tambah foto atau tulis sesuatu | Add a photo or write something | New |
| Toast after publishing | Postingan berhasil dipublikasikan! 🎉 | The existing English text of `publishDoneTitle` | Existing |
| No topics | Belum ada topik | No topics yet | New |
| Load failed | Gagal memuat, silakan coba lagi / Coba lagi | The existing English text of `detailNetworkError` / Try again | Existing |

**Admin** `[DEV]` Fill the default language file too.

| Where | Chinese | English | Indonesian |
|---|---|---|---|
| Jump target | 全部话题 | All Topics | Semua Topik |
| Hint: popup, entry row, banner | 1.6.4 以下版本看不到 | Not visible on apps older than 1.6.4 | Tidak terlihat di aplikasi di bawah 1.6.4 |
| Hint: push | 旧版 App（1.6.4 以下）点开不跳转 | Apps older than 1.6.4 open without a jump | Aplikasi versi di bawah 1.6.4 tidak membuka tujuan |
| Topic management description | 管理用户在帖子里用 # 创建的话题和官方话题。首页话题行最多 5 个：放入的话题优先显示在搜索页「热门话题」和「全部话题」页。序号只影响搜索页，搜索页剩余位置按近 7 天热度自动填充；「全部话题」页每次打开随机排列。隐藏、禁用的话题不能放入。 | Manage topics that users create with # in their posts, plus official topics. The home topic row holds up to 5: topics added here come first in Popular topics on the search page and on All Topics. The order number affects search only, where the remaining spots fill automatically by 7-day popularity; All Topics shuffles them each time it opens. Hidden and disabled topics can't be added. | Kelola topik yang dibuat pengguna dengan # di postingan dan topik resmi. Baris topik Sosial maksimal 5: topik di sini tampil lebih dulu di Topik populer pada halaman pencarian dan di halaman Semua Topik. Nomor urut hanya berlaku di pencarian, dan sisa slotnya terisi otomatis menurut popularitas 7 hari; di Semua Topik urutannya diacak setiap kali dibuka. Topik yang disembunyikan atau dinonaktifkan tidak bisa ditambahkan. |
| Description field hint | 说明显示在官方话题页和「全部话题」页的卡片上（卡片最多 2 行），选填；之后可随时修改。 | Shown on the official topic page and on its All Topics card (up to 2 lines there). Optional, and you can change it any time. | Tampil di halaman topik resmi dan di kartunya di Semua Topik (maksimal 2 baris di kartu). Opsional, dan bisa diubah kapan saja. |
| New topic, name hint, last sentence | 话题页标题、首页话题行、「全部话题」页按这里的写法显示。 | The topic page title, the home topic row and All Topics use the spelling entered here. | Judul halaman topik, baris topik beranda, dan halaman Semua Topik memakai penulisan di sini. |
| Edit topic, spelling hint, list of places | 改的是话题页标题、首页话题行、「全部话题」页和 # 联想里的写法 | this changes the spelling in the topic page title, the home topic row, All Topics and # suggestions | yang berubah adalah penulisan di judul halaman topik, baris topik beranda, halaman Semua Topik, dan saran # |
| Ops popup, jump target hint (`admin.opsPopups.form.targetHint`), end of the page list | …、优惠专区、全部话题） | …, Deal zone, All Topics) | …, Promo Hemat, Semua Topik) |

**Release note to ops**
- All Topics can now be a jump target for push, popup, the entry row and the Sosial banner.
- The entry row holds 8 icons. If it is full, take one offline before adding All Topics. Jason makes the icon; its name is "Semua Topik" / "All Topics". Apps below 1.6.4 don't show it.
- Suggestion: write short descriptions for #nemeninanabul, #sijagoan and #1001anomali. They have none today, so their cards can't say what they're about.
- Suggestion: #ular and #burung are both featured and have only the same single post, so two cards at the top show the same photo. Add a post to one, or feature another topic.
- An official topic appears on All Topics only after it has a post.
- The topic page has one list instead of two tabs: recently popular and new posts are mixed. A pinned post still comes first. Apps below 1.6.4 keep the two tabs.

## Appendix A. Notes for developers

- **New endpoint for the list** (path and shape are yours to decide). Guests can call it. It never returns `topics.id`; the standard name is the public ID.
- **Suggested: one response with every listed topic, already in order.** There are 59 today, each with a few short texts and up to 4 photos. Each photo needs its address, its width and height, and its `imageCropOffsets` value: without the size, `feedImageAlignment` always centers. Then one visit keeps one order, nothing repeats or goes missing, and search runs in the App. Photos load as they come into view.
- **Branch:** suggested `feat/1.6.4-all-topics` (App, backend and admin in one repository). Shared files to watch when merging with other 1.6.4 work: the search page, `OpsAppPage`, `ClientAppVersion`, `TopicHeatJob`.
- **Address:** `/topics/all` would block a topic named "all". A name with a hyphen is safe, because topic names can't contain one.
- **Weighted order (FR-488):** give each topic a random number u between 0 and 1 and sort by u^(1/heat), highest first. It gives exactly the chances described.
- **Don't reuse** `TopicQueryService.homeRow()`: it leaves out topics with heat 0 and has a fixed order.
- **Listed or not (FR-488):** check for a visible post live, as `TopicRepository.findSuggestions` does, not by the stored post count.
- **Photos (FR-487):** extend `TopicHeatJob`, which already updates the post count and heat every hour. The filters for what a viewer can see must match `ContentPostRepository.findTopicPopularIds`. The order is the popular order of FR-518, not the one in that query.
- **Topic page order (FR-518):** add a new value for `sort` in `GET /api/v1/topics/{name}/posts` and keep `latest` and `popular` unchanged for older Apps. `findTopicPopularIds` has the visibility filters and the comment rules to reuse; it doesn't leave out virtual accounts or the author, so add that. Both of today's queries return published posts only, so the author's own post in review needs an extra condition. Leave out the pinned post on every page, as `popular` does; `latest` does it on the first page only. For likes use the time of the first like (`content_post_likers.first_liked_at`), as `TopicHeatJob` does. `[DEV]` How to keep one order across pages, for example by keeping the list of IDs for the visit. The largest topic is small today, so making the whole order at once is fine.
- **After publishing (FR-514):** `PublishComposePage` pushes `/publish/done` today. It needs a way to go to the topic page instead, as it already does for `fromOnboarding`. The server returns the post's topics (`lastPublishedTopics`); take the first one by its place in the text. `isPrivate` and the celebration queue come first.
- **Join and Create (FR-514):** reuse the way `topic_empty_view.dart` opens `PublishComposePage` with `initialText`, including its login step. That step loses the action for new users, so also set `PostAuthPendingLocation` to the topic's page or All Topics, which opens after onboarding. Clear it when the login closes and the user is still a guest, as `id_card_link_visitor_page.dart` does. New work for "Buat Topik": today the `#` suggestions open only while typing, and filled-in text sets no cursor. After opening, focus the text field, put the cursor after "#" and open the suggestions once.
- **Jump target:** add the value at the end of `OpsAppPage`; version check in `OpsTargetPolicy` and `ClientAppVersion`; dropdown in `AdminOpsTargetOptions`; label key `admin.opsPopups.appPage.<VALUE>`. App: `ops_target.dart`, `ops_target_action.dart`. No database migration for the target itself.
- **White corner on tiles, and under Join on cards with 1 or 2 photos (FR-487):** the page background is plain white, so a white box on top of the photo is enough; the photo itself doesn't need to be cut. The two inward curves beside the box can be drawn with one small `CustomPainter`, mirrored for Join. For the full-width case, measure the name first (`TextPainter`).
- **Whole photo on cards with 1 or 2 photos (FR-487):** the same image twice in one place: below, `BoxFit.cover` with a blur; on top, `BoxFit.contain`. Decode the blurred one small, so that scrolling stays smooth.
- **App files:** `topic_page.dart` (tabs removed), `topic_empty_view.dart`, `search_hot_topics.dart`; `TopicEntrySource` in `topic.dart`.
- **Admin text:** `admin.topics.subtitle`, `admin.topics.descHint`, `admin.topics.nameHint`, `admin.topics.displayNameHint`, `admin.opsPopups.form.targetHint`.

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-24 | Albar | First draft. |
| 2026-12-29 | Hex | New goal: understand, look, join, create. Page changed to cards and tags; Join and Create added (FR-514); post count always shown; photos picked ahead to avoid repeats; success measured by people who post with a topic; behavior of old App versions corrected. Approved as final. |
| 2026-12-29 | Hex | Changes from the UI review. Join on the card is a dashed empty place, and cards show up to 4 photos; the tags are now tiles with a cover, in two columns; the explanation line is replaced by a "＋" and a first-visit hint; topic page without tabs, with a new mixed order by recent popularity (FR-518), also used for the card photos; cards with 1 or 2 photos show the whole photo with a blurred copy around it; its button is now "Ikutan posting"; after publishing the user returns to the topic page; the searched text is filled in; a line says why the publish button is off. |
| 2026-12-30 | Hex | PRD, App mockup and admin mockup approved as final. |

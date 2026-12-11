---
title: "Sosial Entry Row, Promo Banner, Topic Jump & Guest Landing — App and server"
status: final
created: 2026-12-01
updated: 2026-12-03
---

# PRD: TailTopia Pet App — Sosial Entry Row, Promo Banner, Topic Jump & Guest Landing (V1.5.6) — App and server

## 0. About this document

- **What this is:** four changes to what people see first in Sosial and where their taps lead:
  1. A configurable **entry row** of up to 8 icons (scrolls sideways) at the top of both Sosial tabs. On Jelajah it replaces the "Meet other pets" pet recommendation strip; on Mengikuti it replaces the following strip (avatars of people you follow).
  2. A slim **promo banner** of up to 3 cards on Jelajah, under the category tabs, in the place of today's topic row: the first item of the "All" feed. The Jelajah pinned slot becomes posts-only; topic pages keep promo pins.
  3. A **Topic** jump target for ops pushes, ops popups, the campaign engine, the entry row and the banner.
  4. **Guests** start on the Sosial feed instead of the Diary demo page.
- **Scope of this branch:** the app, and the server parts the app and push sending need: the jump-target model, the two new tables, the header endpoint, the pinned-slot rule, guest landing and tracking. **Admin pages are not built in this branch** (§5.0 lists exactly what is out).
- **Who it is for:** product (Albar, Hex), Dai's backend and app developers, design (Jason), QA, ops.
- **Release:** V1.5.6 (date not set). **It must ship before group-buy (O2O MVP)**, because group-buy gets its entry in this row.
- **Source:** Hex's direction (2026-11-30) for the Roadmap 1.5.6 items "Sosial 顶部入口配置区", "推送与运营弹窗可跳转到话题页" and "游客冷启动落到社区信息流", plus the promo banner Hex added the same day. Albar decided the open points (§9); Hex reviewed the PRD on 2026-12-01.
- **Code baseline:** Hex checked `petgo-platform` `origin/dev_1.5.4` `6934ec401` (2026-11-30). Hex re-checked the Sosial header, pet list, following strip, guest login events, pinned-slot events and topic rename on `origin/dev_1.5.4` `ea2aa2138` (2026-12-01). Height estimates in §4.3 come from Albar's local `main` `355a37dee` (2026-11-13). `[DEV]` re-check against `dev_1.5.6` when development starts.
- **Branch and merge order:**
  - Suggested branch `feat/1.5.6-sosial-app`. Merge after `dev_1.5.4` ships (12-02).
  - **This branch merges first.** The admin work for this feature is built on this branch's jump-target model, tables and shared checks (§5.0), so they must be in place before it.
  - Other 1.5.6 work (weight tracking, shop admin product management) shares only the event catalog with this branch.
  - Any later branch that adds a target type or app-page value (group-buy will) must rebuild every target CHECK, including the two new tables'.
- **Numbering:** FR-350 to FR-357, AC1 to AC49.
- **UI design:** starts after Hex marks this PRD final, then split into `拆页-App/`. Parts of screens this PRD doesn't change must match the live app exactly: the Sosial top bar, search box, category tabs and feed cards.
- **Markers:** decisions are Albar's from the coaching session (2026-12-01) unless marked otherwise. `[DEV]` = dev to confirm. `[DESIGN]` = decided in the UI design.

## 1. Why

**Ops can't point people anywhere useful in Sosial, and pushes can't open a topic.**
- Today ops have two ways to promote a topic:
  - featuring it in the Jelajah topic row
  - a single promo pin in the pinned slot, with one image and a free-text URL or deep link
- Ops pushes and popups can't open a topic at all, so the ops campaign engine (1.5.4) can only send campaign pushes to other app pages.
- Group-buy needs a permanent entry in Sosial when it launches.
- A topic jump target is also the groundwork for a later "daily theme": ops push one theme a day, users open the topic, see other posts and post their own. Daily theme itself isn't in this version.

**Guests start on a demo page, not on the community.** Data from Hex (2026-11-02; new users 10/20–10/30):
- 6,366 new users; next-day retention **11.8%**.
- **83%** of new users land on the guest Diary page, which shows hard-coded demo content first.
- **74%** never touch anyone else's content on day 1; only **5.7%** like or follow someone else.
- **31%** of new users stay guests on day 1, and their next-day retention is **6.0%**.
- Users who like or follow others retain much better, but this is correlation only.

**Goal:**
- One configurable place at the top of Sosial (the entry row and the banner), backed by one jump-target model that can open topics.
- Guests see real community activity first: "this is our growing community and what we do inside TailTopia" (Albar, 2026-12-01).

## 2. User journeys

**UJ-1. Rina opens TailTopia for the first time, without an account.**
Rina, 24, lives in Surabaya. She installs the app from a TikTok ad and opens it. She doesn't log in.

1. The app opens on **Sosial → Jelajah**, not the Diary demo page. The top bar (tabs, search, bell) looks exactly as it does today. No ops popup shows, because this is her first open.
2. At the top of the feed she sees the **entry row**: two icons with names, "#TidurLucu" and "Anabul Lain".
3. Below it are the category tabs (All, Moment, Diary, Knowledge & Tips), with All selected.
4. Under the tabs is the **banner**, a slim strip that moves to the next card every 4 seconds. Then come a pinned post and the feed with real posts.
5. She taps "#TidurLucu" and the topic page opens. Back on Jelajah she taps "Anabul Lain": the pet recommendation list needs an account, so the login dialog appears, and she closes it.
6. Back in the feed, she likes a post and the login dialog appears again (as today). On the 3rd page of the feed the soft sign-up sheet appears (as today).
7. She taps the **Diary** tab and sees the guest Diary page exactly as it is today.
8. The next day she opens the app again and lands on Jelajah. An "all users" popup may now show, by today's rules.

If Rina had opened the app from a shared post link, she would land on that post first, as today.

**UJ-2. Budi browses Sosial.**
Budi, 31, lives in Bekasi. He has a cat, Oyen, and follows 12 people.

1. He opens the app and lands on Diary, as today. He taps Sosial.
2. On Jelajah he sees the entry row, the category tabs, the banner, a pinned post, then the feed. The "Meet other pets" strip and the topic row are gone. He switches the category to Diary: the banner isn't there.
3. He taps "#TidurLucu" and the topic page opens.
4. He switches to **Mengikuti**. The same entry row is at the top, where the row of followed people's avatars used to be. There is no banner on Mengikuti. His following list is still on his profile.
5. Later, ops disable #TidurLucu. The next time the header reloads (FR-352), the icon is gone and "Anabul Lain" moves to the first position.

**UJ-3. Budi gets a topic push.**

1. Ops send a push: "Pamerin gaya tidur anabulmu di #TidurLucu 😴". Budi taps it and #TidurLucu opens.
2. A few days later an ops popup for the same topic shows after a cold start. He taps it, and the topic opens.
3. His friend Sari is still on the 1.5.4 app. She taps the same push, and the app just opens, with no jump and no error.
4. A week later, ops disable the topic. Budi taps the old push in his notification center and sees the existing "topic not found" page with 10 recommended topics.

## 3. Glossary

- **Sosial:** the bottom tab and page at route `/home` (called "Home" in code). It has two tabs:
  - **Jelajah** (Discover; the feed slot `HOME_FEED`)
  - **Mengikuti** (Following)
- **Sosial header:** everything between the Sosial top bar and the first feed post.
- **Entry row:** the new row of 1–8 icons, each with a name, scrolling sideways when they don't all fit, at the top of both Sosial tabs. Ops configure it in admin.
- **Following strip:** today's row of followed people's avatars at the top of Mengikuti (`FollowingStrip`). Replaced by the entry row.
- **Promo banner (banner):** the new slim card carousel on Jelajah, under the category tabs, shown only when "All" is selected. Each card is an image with its own jump target and schedule. Everyone sees the same cards.
- **Pinned slot:** the existing one-per-feed slot on Jelajah and on each topic page. After 1.5.6 the **Jelajah** slot holds **posts only**; topic-page slots still take a post or a promo pin.
- **Promo pin (promo card):** today's other pin type. Instead of a post, ops upload an image and a title and can add a link. It shows in the pinned slot like a feed card with the pinned badge. In 1.5.6 it is removed from Jelajah and stays on topic pages (FR-353).
- **Jump target:** the shared ops target model: a type (`NONE`, `PRODUCT`, `CATEGORY`, `APP_PAGE`, `EXTERNAL`, and the new `TOPIC`) plus a value.
- **Live topic:** a topic with status `ACTIVE` or `HIDDEN`. A `HIDDEN` topic's page still opens. A `DISABLED` or deleted topic is **gone**.
- **Gone target:** a jump target that can no longer open: its topic is gone, its product is off-shelf, or its category no longer exists. The rules are the same as for ops popups today `[DEV]`. One server check decides this for every place that uses targets (§5.0).
- **Guest:** a user who isn't logged in.
- **First open:** the first cold start after the app is installed on the device (FR-355).
- **Header load:** one request for the entry row and the banner. FR-352 says when it happens.
- **Visit (tracking):** a stretch of time during which one Sosial tab is visible (FR-357).

## 4. What exists today

### 4.1 Summary

| Area | Current state (`dev_1.5.4`) |
|---|---|
| Ops jump targets | **Types:** `NONE`, `PRODUCT`, `CATEGORY`, `APP_PAGE`, `EXTERNAL` (http/https).<br>**App pages:** `HOME`, `PUBLISH`, `TOKO`, `KNOW_YOUR_PET`, `HEALTH`, `STARTER_PACK`, `PET_SPECIES`.<br>**Stored as:** varchar with a DB CHECK per table. Append-only; a new value needs a migration for every CHECK, plus app parsing.<br>**Used by:** ops push, ops popup, the notification-center row of an ops push, the ops campaign engine.<br>**App:** an unknown type or bad value → no jump, no error (checked on 1.5.4). Guests tapping a page that needs login are sent to login. |
| System notifications | Likes, comments, gifts and other system notifications route through `resolveNotificationTarget`. It has no topic type. Not changed here. |
| Topics | **Names can't be renamed:** admin can only change letter case; the normalised name is fixed. **Types:** `OFFICIAL` / `USER`. **Status:** `ACTIVE`; `HIDDEN` (not in the topic row or # suggestions, but the page opens); `DISABLED` (page returns 404, pins end). **Route:** `/topics/{name}`, deep link `tailtopia://topic/{name}`. Guests can open topic pages. A 404 shows "topic not found" (`topicNotFoundTitle` / `topicNotFoundBody`) with 10 recommended topics. **`topic_page_viewed.source`:** `post_body` / `feed_card` / `home_row` / `pin`. |
| Jelajah topic row | `HomeTopicRow` shows up to 5 topics from `GET /api/v1/topics/home-row`. Featured topics come first in ops order; the rest are filled by 7-day heat. It sits between the category tabs and the pinned slot, on Jelajah only, under every category, and scrolls with the feed. Event `home_topic_row_tapped`. Search shows the same list as "Topik populer" (`search_hot_topic_tapped`). |
| Pet recommendation strip | `PetRecommendationStrip` ("Meet other pets" / "Kenalan sama anabul lain") sits above the category tabs and shows about 10 pet cards plus "See all", which opens the list page `/pet-recommendations` (`pet_recommendation_list_page.dart`). Not shown to guests, or when the pool is empty. The list page's route is open to guests, but its data comes from the logged-in endpoint `/me/pet-recommendations`, so a guest who opens it gets the global login dialog. (A guest endpoint `/public/pet-recommendations`, max 10, feeds the guest Diary's "real pets" row.) |
| Following strip | `FollowingStrip` at the top of Mengikuti: up to 20 followed people's avatars (sorted by the server) plus "More" → my following list. The ring is decoration only (no unread state). Shown only when the following feed has posts. Event `following_strip_tapped` (`target` = avatar / more). PostHog 10/14–12/01 (data missing after 11/8, ratios only): 879 people viewed Mengikuti, 57 (about 6.5%) tapped the strip, half of the taps on "More". |
| Mengikuti for guests | Guests can't see the Mengikuti tab: the app keeps them on Jelajah. |
| Place entry row | Hidden (`kPlaceEntryEnabled` = false). Stays hidden. |
| Pinned slot | **Where:** one per feed (`HOME_FEED`, `TOPIC:{id}`), configured in admin.<br>**Scheduling:** start and end times (WIB); at most one pin is live per slot.<br>**Types:** `CONTENT` (a post, shown with the pinned badge) or `PROMO` (promo card: image and title required, optional link as an external URL or `tailtopia://` deep link; one image, ratio 0.75–1.34, no ad label). The ops campaign engine creates promo pins on topic pages for campaign descriptions.<br>**Events:** `social_pinned_slot_viewed` / `_tapped` (`pin_config_id`, `pin_type`, `jump_target`), fired in `feed_view.dart`. |
| Toko banner (reference) | `shop_banners`: up to 6 cards, auto-play plus swipe, page dots, ratio 352:148, radius 16. Each card has its own online time and optional offline time. A card with an invalid target isn't shown. Its target list is separate (`NONE` / `PRODUCT` / `CATEGORY` / `EXTERNAL` / `COUPON`). |
| Guest landing | `user_state.dart` `landingLocation`: guest → `/profile` (the Diary guest page). Logged-in users with no pet → `/home`; with a pet → `/profile`. A pending deep link has priority over the landing rule. |
| Guest prompts | Likes, comments, follows and posting open a login dialog that can be closed. A soft sign-up sheet shows on the 3rd feed page, at most once per session. The Diary guest page shows demo content, then 6 "real pets" cards, then the sign-up button. **Events:** `login_guide_hard_dialog_shown` (`entry_source`), `social_soft_login_sheet_shown`, `login_guide_entry_blocked` (`entry`; an ops target that needs login reports its ops entry source). |
| Ops popups | Shown after a cold start, **guests included** (Albar confirmed, 2026-12-01). One per cold start, by priority. Frequency: once per person, or at most once per day. Guests only get popups targeted at "all users", with frequency counted per device. A popup whose target is invalid isn't shown. |
| Tracking | Self-built pipeline (`Analytics.capture`); PostHog is retired. There is no feed scroll-depth or feed-impression event, and posts viewed per session aren't measured. `app_launch_landed_on_tab` (`tab`, `user_state`) and `signup_succeeded` (`entry_source`) exist. |

### 4.2 Sosial header today and after 1.5.6

| | Today | After 1.5.6 |
|---|---|---|
| **Jelajah** | ① app update banner (only with an update) ② "Meet other pets" strip (not for guests) ③ category tabs ④ topic row (every category) ⑤ pinned slot (post or promo pin) ⑥ feed | ① app update banner (only with an update) ② **entry row** ③ category tabs ④ **promo banner** (All only) ⑤ pinned post ⑥ feed |
| **Mengikuti** (logged in only) | ① following strip (only when the feed has posts) ② feed | ① **entry row** ② feed |

The Sosial top bar above both tabs (tabs, search box, bell) doesn't change.

### 4.3 Where the first post lands

Each new block takes the place of an old one, but the new blocks are taller: larger entry-row icons with two-line names, and a 3:1 banner. Hex accepted the first post sitting lower than today in exchange (2026-12-03). Guests on Jelajah lose the most space, because they never had the pet strip. The estimates below come from the UI design at 360 dp: pet strip + topic row ≈ 180, topic row 44, following strip ≈ 100, entry row ≈ 93, banner with its spacing ≈ 105 (the feed's own top spacing shrinks under the banner; without a banner the gap from the category tabs to the first post shrinks from 24 to 12). `[DESIGN]` measures the final values; the budgets are in AC49.

| View | Removed | Added (estimate) | First post vs today |
|---|---|---|---|
| Jelajah "All", logged in | pet strip + topic row ≈ 180 px | entry row ≈ 93 px + banner ≈ 105 px | ≈ 20 px lower |
| Jelajah other categories, logged in | pet strip + topic row ≈ 180 px | entry row ≈ 93 px, tabs-to-post gap 12 less | ≈ 100 px higher |
| Jelajah "All", guest | topic row ≈ 44 px | entry row + banner ≈ 198 px | **≈ 155 px lower** |
| Mengikuti | following strip ≈ 100 px | entry row ≈ 93 px | ≈ 5 px higher |

The header **must stay one row of icons plus one banner strip**.

## 5. Features

### 5.0 Interface contract with the admin work

Admin pages for this feature are built separately and merge after this branch. This branch builds everything below; the admin work only reads and writes through it.

**Built in this branch:**
- **Jump-target model:** append `TOPIC` to `OpsTargetType` (value = topic ID) and `PET_RECOMMENDATIONS` to `OpsAppPage`; rebuild every target CHECK (FR-354).
- **Two new tables** (names `[DEV]`), each with a target CHECK:
  - **Entry-row icons:** `id`, `image_key`, `name_id`, `name_en`, `target_type`, `target_value`, `sort`, `online` (bool), `deleted_at`, timestamps.
  - **Banner cards:** `id`, `image_key`, `internal_name`, `target_type`, `target_value`, `start_at`, `end_at` (nullable), `sort`, `enabled` (bool), `deleted_at`, timestamps.
- **Shared server checks**, one function each, used by every caller:
  - **Target live?** Topic `ACTIVE` / `HIDDEN`, product on shelf, category exists.
  - **Target allowed here?** The per-place matrix in FR-354.
- **Header endpoint** that reads the two tables (FR-352).
- **Pinned-slot server rule:** `PROMO` rejected for `HOME_FEED` in the pin service; `HOME_FEED` promo pins ended or cancelled at deploy; new pin status `CANCELLED` (FR-353).
- **Push and campaign send-time topic check**, writing the failure reason "话题已禁用或不存在" on the send record (FR-354).

**Not built in this branch:** the admin pages for the entry row and the banner, the admin save validation that calls the checks above, the topic search in the admin target picker, the admin target-picker options and old-app hint, the pin admin change, and the admin permissions.

### FR-350: Sosial entry row

- **Where:** at the top of the feed on **both** Sosial tabs (Hex, 2026-12-01):
  - **Jelajah:** in the place of today's "Meet other pets" strip: below the app update banner (when shown) and above the category tabs. Shown under every category.
  - **Mengikuti:** in the place of today's following strip, at the top of the tab. It shows whether or not the following feed has posts; with no posts it sits above today's empty state. The grey divider band under today's following strip goes with the strip: the feed follows the row directly. Guests never see Mengikuti.
  - It **scrolls away with the feed** and is never pinned to the top.
- **Content:** the icons ops set online, in ops order. Both tabs use one shared copy of the row, so a refresh on either tab updates both.
- **Count:** at most **8** icons online (admin enforces the limit; Hex, 2026-12-03). With **1 to 8** icons to show, the row shows. With **0**, there's no row and no placeholder.
- **Layout** (Hex, 2026-12-03): icons start at the left and every column has the **same fixed width**, so about **5.3 icons** are visible and the partly shown icon at the right edge shows there is more. When the icons don't all fit, the row **scrolls sideways**; when they fit, the right side stays empty, with no centring or stretching. Column width = (screen width − 16 dp left margin) ÷ 5.3, about 65 dp on a 360 dp screen, with no extra gap between columns (the icon sits centred in its column), so every phone shows about 5.3; other sizes `[DESIGN]`.
- **Each icon:** an image (about 52 dp) with a name below it (11 sp, about 10 characters a line), in the app language (ID or EN). The name can take **two lines, and the row always reserves two lines**, so its height doesn't change with the names. Admin caps names at **14 characters** (ID and EN; Hex, 2026-12-03): measured at 360 dp, every name up to 13 characters fits in two lines, and at 14 only a rare name that starts with a long word doesn't. A name that still runs past two lines is cut with "…". No badge or counter. No dark mode (the app has none).
- **Spacing** (Hex, 2026-12-03): 4 dp above the row (below the existing 8 dp, so 12 from the top bar or the update banner) and 4 dp below it, then the category tabs or, on Mengikuti, the feed. Under the category tabs, when there is no banner, the first post starts 12 dp below the tabs (today 8 + 16 = 24). With a banner the spacing is as in FR-351.
- **App update banner** (existing, touched; Hex, 2026-12-03): the gap between "Perbarui sekarang" (update now) and ✕ is too wide today because ✕ sits centred in a 44 dp tap area with 6 dp before it. Remove the 6 dp gap and make the ✕ tap area 36 × 44 dp with the icon centred, so ✕ sits about 10 dp from the button and 10 dp from the banner edge. Nothing else in the update banner changes.
- **Tap:** opens the icon's jump target (FR-354).
  - A `TOPIC` target opens the topic page with `from=entry_row`.
  - A target that needs login sends a guest to the login dialog, as ops targets do today `[DEV]` (list which `APP_PAGE` values need login).
- **Who sees it:** everyone, guests included. Each target decides what a guest can do there. The pet recommendation list needs an account: a guest who taps "Anabul Lain" gets the login dialog (Hex, 2026-12-01: kept as a sign-up prompt; the list page doesn't switch to the guest endpoint).
- **Icons left out:** the server leaves out an icon with a gone target. The app also hides an icon whose target type or `APP_PAGE` value it doesn't recognize, and an icon whose image fails to load. The remaining icons move together to fill the gap.
- **Launch icons** (Jason makes the images):
  1. **A topic** chosen by ops (OQ-1).
  2. **"Anabul Lain"**: `APP_PAGE` = `PET_RECOMMENDATIONS`, which opens today's "Lihat semua" pet list (FR-354).
- **Launch checklist (owner: ops, with Albar):** the entry row and banner are set up in production admin **before the 1.5.6 app is submitted**. Otherwise early 1.5.6 users see neither the old rows nor the new ones.
- **Group-buy** can be added as an icon through admin with no app release **only if its target uses an existing type**. A new target type needs the app version that understands it. Older apps hide that icon.
- **Replaces three rows** (with the banner, FR-351):
  - **Jelajah: the pet recommendation strip (`PetRecommendationStrip`) is removed.** These stay: the list page `/pet-recommendations`, its endpoint, and its other placements (Diary, follow list, first day, guest Diary).
  - **Jelajah: the topic row (`HomeTopicRow`) is removed; the banner takes its place.** These stay as they are: `GET /api/v1/topics/home-row`, the featured-topic admin, and search's "Topik populer". Featured topics now only affect search; the release note to ops says so.
  - **Mengikuti: the following strip (`FollowingStrip`) is removed** (Hex, 2026-12-01; about 6.5% of Mengikuti viewers used it). The following list stays reachable from the user's profile. `GET /me/following-strip` can stay for old apps.

**AC1** Ops have 2 icons online. On Jelajah, Budi sees the row below the app update banner (if any) and above the category tabs. On Mengikuti he sees the same 2 icons at the top, and no following strip.
**AC2** Budi scrolls down the feed on either tab. The row scrolls away and doesn't stick to the top.
**AC3** Ops switch both icons offline. After the next header load, neither tab shows a row or any empty space for it.
**AC4** Ops have 1 icon online. The row shows with that single icon at the left. Ops have 7 icons online: about 5.3 show, Budi swipes the row sideways to reach icons 6 and 7, and the feed doesn't move while he swipes. Every name shows on up to two lines, and the row is the same height whether the names take one line or two.
**AC5** Rina (guest) sees the row. She taps "Anabul Lain" and the login dialog opens; she can close it and stay on Jelajah.
**AC6** An icon targets #TidurLucu, and ops disable the topic. After the next header load (FR-352) the icon isn't shown, and the other icons move together to fill the gap. Re-enabling the topic shows it again after the next load.
**AC7** On a 1.5.6 app, Jelajah shows no topic row and no "Meet other pets" strip, and Mengikuti shows no following strip. Search's "Topik populer" shows the `GET /api/v1/topics/home-row` response, as on 1.5.4.
**AC8** Budi taps the "#TidurLucu" icon. The topic page opens, and `topic_page_viewed` fires with `source` = `entry_row`.
**AC9** A logged-in user who follows nobody opens Mengikuti and sees the row above today's empty state. Budi switches Jelajah to the Diary category: the row is still there.
**AC10** The server returns an icon whose target type the 1.5.6 app doesn't know. The app doesn't show that icon, and the others show normally.

### FR-351: Sosial promo banner

- **Where:** **Jelajah only, and only when the "All" category is selected** (Hex, 2026-12-01). It sits under the category tabs, in the place of today's topic row, as the first item of the feed, above the pinned post. It scrolls with the feed. Not under the Moment, Diary or Knowledge & Tips categories, and not on Mengikuti or topic pages.
- **Cards:** up to **3** shown. Each card is **one image only**: the app draws no title or text, and the card's internal name is never sent to the app (Hex, 2026-12-01).
- **Size:** image ratio **3:1** (Hex, 2026-12-03; about 328 × 109 dp on a 360 dp screen), full width minus the screen margins (16 px each side), rounded corners. Still slimmer than the Toko banner (352:148). Corner radius **12 dp** (Hex, 2026-12-03; not Toko's 16). Spacing: 4 dp from the category tabs to the banner, and **8 dp** in total from the banner to the pinned post (4 below the banner + the feed starts 4 below it).
- **Motion:**
  - With 2 or 3 cards, the banner moves to the next card every **4 seconds** and loops from the last card to the first. The user can swipe at any time, and the 4-second timer restarts after a swipe.
  - It pauses while a finger is on it, while less than half of it is on screen, and while the app is in the background.
  - Page dots show the position.
  - With **1 card**, the image is static, with no dots and no movement.
  - For any banner motion not stated above, follow the Toko banner `[DEV]`.
- **Which cards:** every viewer, guest or logged in, gets the same cards. The server takes the cards that are enabled, not deleted and inside their schedule, in ops order, skips any with a gone target, and returns the first 3 (FR-352).
- **Tap:** opens the card's jump target (FR-354). A `TOPIC` target adds `from=banner`. A card with **No jump** (`NONE`) is display-only, and tapping it does nothing.
- **Image errors:** a card whose image fails to load is skipped. If none load, there's no banner.
- **Schedule:** each card has a start time and an optional end time (WIB). The server decides what's live by server time, never by the phone's clock.
- **No ad label and no pinned badge.**

**AC11** Ops have 3 live cards. On Jelajah with "All" selected, Budi sees the banner between the category tabs and the pinned post. It moves to the next card every 4 seconds and loops after card 3. Dots show 3 positions.
**AC12** Budi holds his finger on card 2, and it doesn't move until he lets go. He swipes to card 3; the next automatic move comes 4 seconds after his swipe.
**AC13** Only 1 card is live. It shows as a static image with no dots.
**AC14** Ops have 4 live cards. Rina (guest) and Budi (logged in) both get cards 1, 2 and 3, in ops order.
**AC15** A card has No jump. Tapping it does nothing, and nothing errors.
**AC16** The Moment, Diary and Knowledge & Tips categories, Mengikuti and topic pages never show a banner. Switching back to All shows it again.
**AC17** Ops order: card 1 (topic disabled), cards 2, 3 and 4. Budi gets cards 2, 3 and 4.
**AC18** Budi scrolls until the banner is off screen, then scrolls back. The banner is on the same card as when he scrolled away.

### FR-352: Header loading, refresh and stale items

- **One header load** fetches the entry row and the banner together, from one guest-readable endpoint.
- **When it loads:**
  - cold start
  - pull-to-refresh on either tab
  - the app returns to the foreground after 5 minutes or more
  - a Sosial tab becomes visible 5 minutes or more after the last load

  Dev to confirm the 5-minute value `[DEV]`.
- **Server:** filters by schedule, enabled / online, not deleted, and target validity. It caches for **at most 60 seconds** `[DEV]` (exact time), so an admin change reaches the app within 60 seconds plus the next header load. Guests and logged-in users get the same response.
- **Loading:** the app requests the header together with the first feed page. If the header response arrives after the feed is already on screen, the app doesn't insert the entry row and banner until the next header load, so posts never move down `[DEV]`. Design may instead reserve a fixed-height placeholder `[DESIGN]`. If the request fails, it is retried once silently. After that, the entry row and banner are absent until the next header load, and the feed works normally.
- **Stale items:** an icon or card can become invalid after it was loaded. Tapping it behaves like any invalid ops target: a `TOPIC` opens the "topic not found" page, and any other type does nothing, with no error.

**AC19** Ops disable a topic used by an icon at 10:00. A user whose last header load was at 09:58 still sees the icon until the next load. At the first header load 60 seconds or more after the change, the icon is gone.
**AC20** On a slow network, the feed's first page arrives before the header response. The feed shows without the row and banner, and nothing is inserted above the posts while the user reads.
**AC21** Budi taps a banner card whose product went off-shelf after his last header load. Nothing happens, and no error shows. Tapping a stale topic icon opens "topic not found".
**AC22** The header request fails twice. The feed loads normally, the row and banner take no space, and they come back at the next header load.

### FR-353: Jelajah pinned slot becomes posts-only

- **Why:** today a pinned post and a promo pin compete for the same single slot on Jelajah, so ops must pick one. A promo pin also looks like a feed post but has no like, comment or save buttons. After 1.5.6 the promo's job on Jelajah moves to the banner, and a pinned post and promo content can run at the same time (Albar, 2026-12-01).
- **Server rule:** the pin service rejects `PROMO` for `HOME_FEED` from any caller (admin, API, campaign engine). The check is in the service, not only in a controller.
- **Topic pages don't change** (Hex, 2026-12-01): their pinned slot (`TOPIC:{id}`) still takes a post or a promo pin, from admin or from the campaign engine. The campaign engine keeps using topic-page promo pins for campaign descriptions, because the banner isn't on topic pages.
- **Content pins don't change:** one per feed, the same badge, scheduling, overlap rule and events.
- On Jelajah the pinned post sits directly under the banner ("All") or directly under the category tabs (other categories, or no banner).
- **Jelajah promo pins at release** (Albar, 2026-12-01; Albar found no promo pins running or scheduled on 2026-12-01). A one-off step at the **1.5.6 backend deploy**:
  - A `HOME_FEED` promo pin still live ends at that moment.
  - `HOME_FEED` promo pins scheduled for later get the new status **`CANCELLED`** (a status, not an end time before their start).
  - Topic-page promo pins aren't touched.
  - They aren't migrated into banner cards, because a 3:1 banner can't reuse a 0.75–1.34 promo image.
  - `[DEV]` Re-check the count right before release.
- **Campaign engine:** unchanged. `[DEV]` Confirm it never writes a `HOME_FEED` promo pin; if any code path does, the server rule rejects it.
- **1.5.6 app:** still renders promo pins on topic pages. On Jelajah it drops any pin item that isn't a post, and on any feed it drops a pin item of a type it doesn't know, still showing the other items in the pin response.

**AC23** A request to create a `HOME_FEED` promo pin through the API is rejected by the server. A topic-page promo pin created by the campaign engine still saves and shows.
**AC24** At the 1.5.6 backend deploy, a live `HOME_FEED` promo pin ends and a `HOME_FEED` promo pin scheduled for 20–26 Dec becomes `CANCELLED`. Neither shows in any app. A live topic-page promo pin keeps showing.
**AC25** On Jelajah "All" with a live banner, the pinned post shows directly under the banner with its pinned badge; with no live banner, directly under the category tabs.
**AC26** The pin response contains an item of an unknown type. The 1.5.6 app ignores that item, and a content pin in the same response still shows. A topic page's promo pin still shows on 1.5.6.

### FR-354: Topic jump target and a new app-page option

- **New target type `TOPIC`** in the shared ops jump-target model. It works everywhere the model is used: ops push (and its notification-center row), ops popup, the campaign engine, the entry row and the banner.
- **How a topic target is stored and opened:**
  - The stored value is the **topic ID**.
  - **Entry row, banner and popups:** the server sends the topic's current name. Items whose topic is gone are left out.
  - **Push:** the push payload carries `topic_id` **and** `topic_name` at send time.
  - **Notification-center row:** the server returns the target with the topic's last known name **even when the topic is gone**.
  - The app opens `/topics/{name}`, with the name URL-encoded. A gone topic shows the existing "topic not found" page with 10 recommended topics. No new copy.
  - Topic names can't be renamed (admin only changes letter case), so opening by name doesn't break pushes already sent.
- **One new `APP_PAGE` value** (append only): **`PET_RECOMMENDATIONS`** opens the existing pet recommendation list `/pet-recommendations` (the page "Lihat semua" on today's pet strip opens). The page itself doesn't change. It needs an account: a guest who opens it gets the login dialog, as today.
- **Which targets each place allows.** The server's "target allowed here?" check enforces this:

| Target | Ops push | Ops popup | Campaign engine | Entry row | Banner |
|---|---|---|---|---|---|
| `NONE` (no jump) | ✓ | ✓ | ✓ | — | ✓ |
| `PRODUCT`, `CATEGORY`, `EXTERNAL` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `APP_PAGE` (existing values + `PET_RECOMMENDATIONS`) | ✓ | ✓ | ✓ | ✓ | ✓ |
| `TOPIC` | ✓ | ✓ | ✓ | ✓ | ✓ |

- **Send-time check:** each push send, and each campaign step, checks the topic when it starts.
  - If the topic isn't live, that send or step becomes **failed**, with reason "话题已禁用或不存在" stored on the send record. It doesn't retry by itself.
  - Pushes already delivered aren't recalled. Tapping them opens "topic not found".
- **Rollout order** (to stay safe during a rolling deploy or rollback):
  1. First deploy backend code that skips unknown target values instead of failing.
  2. Then rebuild the CHECKs.
  3. Only then can admin offer `TOPIC` and `PET_RECOMMENDATIONS`.

  CHECK rebuilds go on every table that stores a target type or app page: `ck_ops_popups_target_type`, `ck_ops_notification_campaigns_target_type`, the campaign engine's tables, any notification-center table, and the two new tables. `[DEV]` (list the tables with row counts; add the constraint as `NOT VALID`, then validate it, to avoid long locks).

**AC27** Ops send a push with a `TOPIC` target for #TidurLucu. On a 1.5.6 app, Budi taps it and #TidurLucu opens. `topic_page_viewed` fires with `source` = `ops_push`.
**AC28** Budi opens the same push from the notification center. The topic opens with `source` = `notification_center`.
**AC29** An ops popup with a `TOPIC` target for #TidurLucu shows after a cold start. Tapping it opens the topic (`source` = `ops_popup`). A guest who taps it also lands on the topic page.
**AC30** Ops disable #TidurLucu after the push was delivered. Budi taps the push, or its notification-center row, and the "topic not found" page shows. A scheduled popup with that topic isn't shown to anyone.
**AC31** A push to #A is scheduled for 18:00, and #A is disabled at 17:00. At 18:00 nothing is sent, and the send record is failed with "话题已禁用或不存在".
**AC32** An "Anabul Lain" icon with `APP_PAGE` = `PET_RECOMMENDATIONS` opens the pet recommendation list, with pets in it, for a logged-in user. A guest gets the login dialog.

### FR-355: Guests land on the Sosial feed

- **Cold start for guests** lands on **Sosial → Jelajah** (`/home`), always on the Jelajah tab, instead of the Diary guest page `/profile`. `landingLocation` changes only for guests. Logged-in landing rules don't change.
- **Deep links keep priority:** a pending deep link (a shared post, pet card, topic and so on) opens its target first, as today.
- **The guest Diary page doesn't change:** demo content, the 6 "real pets" cards and the sign-up button. Guests reach it through the Diary tab.
- **Guest prompts don't change:** the closable login dialog on likes, comments, follows and posting, and the soft sign-up sheet on the 3rd feed page (at most once per session). Nothing new is added to the feed. The soft sheet will show more often than today, because more guests now scroll the feed. This is expected.
- **Ops popups for guests:**
  - **None on the first open.** From the second cold start on, today's rules apply: "all users" popups only, frequency counted per device.
  - A guest who already had the app before updating to 1.5.6 is **not** on a first open. A reinstall counts as a first open.
  - This rule is for guests only; logged-in users' popups don't change.
  - Guests already get ops popups today (Albar, 2026-12-01), so landing on Sosial adds no new popup exposure. The only change for guests is the first open.
- **It's a trial,** with a before/after comparison and a 4-week checkpoint with Hex (§7).

**AC33** Rina installs 1.5.6 and opens it without logging in. The app opens on Sosial, Jelajah tab. No ops popup shows.
**AC34** Rina opens the app the next day. She lands on Jelajah, and a live "all users" popup may show under today's frequency rules.
**AC35** Rina opens a shared post link without the app running. After launch she sees that post, not the Jelajah feed.
**AC36** Rina taps the Diary tab. The guest Diary page shows exactly as on 1.5.4.
**AC37** Budi (logged in, has a pet) still lands on Diary. A logged-in user with no pet still lands on Sosial.
**AC38** Rina likes a post: the login dialog opens and can be closed. On the 3rd feed page the soft sign-up sheet shows once in that session.
**AC39** A guest on 1.5.4 updates to 1.5.6 and opens the app. They land on Jelajah, and this open isn't treated as a first open: popups follow today's rules.
**AC40** A guest opens the app on 1.5.6. No Mengikuti tab is offered, as today. After the guest logs in, the logged-in landing rules apply (AC37).

### FR-356: Old app versions

- **Entry row and banner:** apps older than 1.5.6 don't get them. Their topic row and pet strip keep working, because `/topics/home-row` and the pet recommendation endpoints stay.
- **Pins:** old apps get content pins and topic-page promo pins as today. The pin response keeps its old shape for them `[DEV]` (contract test). After release they get no Jelajah promo pin (FR-353).
- **`TOPIC` and `PET_RECOMMENDATIONS`:**
  - Old apps parse them as `OpsNoAction`. A push opens the app with no jump; a popup tap closes the popup with no jump. No error.
  - `[DEV]`: check this on the oldest app version still in use, not only 1.5.4, and state that version.
  - If the popup request carries the app version, the server leaves `TOPIC` and `PET_RECOMMENDATIONS` popups out for apps older than 1.5.6, so they don't use up the "once per person" frequency `[DEV]`.
  - Pushes can't be filtered by app version, so some old-app users will land without a jump.
- **Guest landing** changes only in 1.5.6 apps, because it's app-side.

**AC41** Sari (1.5.4) taps a topic push. The app opens to its normal landing page, with no error and no crash. The same holds on the oldest app version dev lists.
**AC42** Sari's 1.5.4 app still shows the topic row and the pet strip on Jelajah, and shows content pins with their badge.
**AC43** After release, a 1.5.4 app never shows a promo pin on Jelajah, and still shows topic-page promo pins.
**AC44** If the popup request carries the app version: a `TOPIC` popup isn't returned to a 1.5.4 app, and is returned to a 1.5.6 app.

### FR-357: Tracking

All events go to our own server through `Analytics.capture`. For each event, register it in the event catalog, add the app constant, and make sure the test that compares the catalog with the app constants passes. Nothing depends on PostHog.

**Definitions used below:**
- **Visit:** starts when a Sosial tab becomes visible: after launch, after returning from the background, after switching bottom tabs, or after switching Jelajah ↔ Mengikuti. It ends when the tab stops being visible. Opening a post or page and coming back is the same visit. Scrolling doesn't start a new visit.
- **Shown:** at least 50% of the icon (or of the card) is on screen below the top bar, and inside the row's visible width, for at least 500 ms.
- **`position`:** the position as displayed (1-based), after hidden items are removed.
- **`target_value`:** for `TOPIC`, the topic ID, with `topic_name` as a separate property. For `EXTERNAL`, the URL without its query string.

| Event | When | Properties |
|---|---|---|
| `sosial_entry_row_icon_shown` | An entry-row icon shown, once per icon per visit (an icon reached by swiping the row counts when it comes into view; Hex, 2026-12-03) | `icon_id`, `position` (1–8), `target_type`, `target_value`, `topic_name`, `tab` (jelajah / mengikuti), `icon_count`, `is_guest` |
| `sosial_entry_row_tapped` | Icon tapped | `icon_id`, `position` (1–8), `target_type`, `target_value`, `topic_name`, `tab`, `is_guest` |
| `sosial_banner_card_shown` | A banner card shown, once per card per visit | `card_id`, `position` (1–3), `target_type`, `target_value`, `is_guest` |
| `sosial_banner_card_tapped` | Banner card tapped (No-jump cards included) | `card_id`, `position`, `target_type`, `target_value`, `topic_name`, `is_guest` |
| `topic_page_viewed` (existing) | Topic page opened | `source` gets `entry_row`, `banner`, `ops_push`, `ops_popup`, `notification_center`; new `campaign_id` when the jump came from a campaign |
| Ops push / popup events (existing) | Push opened, popup shown / tapped | `target_type` gets `TOPIC` `[DEV]` (confirm the existing event names) |
| Pet recommendation list events (existing) | List opened from an ops target | `from` gets `entry_row`, `banner`, `ops_push`, `ops_popup`, `notification_center` |
| `app_launch_landed_on_tab` (existing) | Cold start | No new properties. For guests, `tab` is now Sosial `[DEV]` (confirm the value, and how a deep-link launch is recorded). |
| `login_guide_hard_dialog_shown` (`entry_source`), `login_guide_entry_blocked` (`entry`), `social_soft_login_sheet_shown` (existing) | A guest is interrupted to log in | No new event. When the login dialog comes from an entry-row icon or a banner card, the entry value is `sosial_entry_row` / `sosial_banner` `[DEV]` (match how ops targets report their entry today). |
| `social_pinned_slot_viewed` / `_tapped` (existing) | Pinned slot shown / tapped | No change. On Jelajah `pin_type` is always `CONTENT` after 1.5.6; topic pages can still report `PROMO` |

**Events that stop on 1.5.6 apps:**
- `home_topic_row_tapped`
- `topic_page_viewed` with `source` = `home_row`, and with `source` = `pin` from the Jelajah pinned slot
- the pet strip's `from=explore_strip`
- `following_strip_tapped`
- promo values of the pinned-slot events on Jelajah

**AC45** Ops have 8 icons online. Budi opens Jelajah: `sosial_entry_row_icon_shown` fires for each icon at least half on screen, and not for icons 6 to 8. He swipes the row: it fires for icons 6 to 8 as they come into view. He scrolls the feed so the row leaves the screen and comes back, swipes the row back and forth, and opens and closes a post: nothing fires again. He switches to Mengikuti and back to Jelajah: each tab fires again for the icons it shows.
**AC46** Rina (guest) taps a banner card and then an entry-row icon. Both tap events carry `is_guest` = true and the displayed `position`.
**AC47** Each new event is in the event catalog. Staging builds report to the staging data store, and debug builds report nothing, as for all events today.

### Cross-cutting checks

**AC48** The Sosial top bar, search box, category tabs and feed cards look and behave exactly as on 1.5.4.
**AC49** In the UI design, measured at 360 dp width, the first post sits no more than 60 px lower than today on logged-in Jelajah "All", 200 px on guest Jelajah "All" and 20 px on Mengikuti `[DESIGN]` (budgets raised by Hex, 2026-12-03, for the larger icons and the 3:1 banner). If a view goes over its budget, design flags it to Hex before handoff.

## 6. Non-goals

- **Not in this version:**
  - Daily theme (ops push one theme a day). It stays in the Roadmap idea pool.
  - Group-buy's icon and content. They are added through admin when group-buy ships.
  - An all-topics page.
  - System notifications (likes, comments, gifts) opening a topic.
  - A guest welcome or sign-up card, a sticky sign-up bar, per-audience banner cards (guests only / logged-in only) or a sign-up jump target (Hex, 2026-12-01).
- **Not changing:**
  - The guest Diary page or its "real pets" cards.
  - The place entry row. It stays hidden.
  - Promo pins on topic pages.
- **Not adding:**
  - An A/B testing framework. The guest trial is before vs after.
  - A banner on Mengikuti or on topic pages.
  - A coupon target in the Sosial banner. Toko's `COUPON` isn't part of the ops target model.
  - Scheduling, badges or counters on entry-row icons.
  - Migrating today's Jelajah promo pins into banner cards.
  - Pinning the entry row or banner to the top while scrolling.
  - Paid third-party ads in the banner. They would need a store-policy review first.

## 7. Success

| Metric | Baseline | Target |
|---|---|---|
| **Entry-row tap rate per icon:** `sosial_entry_row_tapped` ÷ `sosial_entry_row_icon_shown`, by icon, position, tab, guest / logged in | — (new) | Report |
| **Banner tap rate per card:** taps ÷ cards shown, by card and position | Jelajah promo pin tap rate over the 4 weeks before launch, only if its "viewed" event fires on a comparable rule `[DEV]` | Report |
| **Topic jump:** topic push and popup opens; `topic_page_viewed` by new source | — (new) | Report |
| **Guest → sign-up:** guests who sign up within 7 days of their first open ÷ guests with a first open | 4 weeks before launch | Report only (Albar, 2026-12-01) |
| **New users who interact on day 1:** new users (guest or logged in) who like, comment on or follow someone else's content on their first day, counting guests' login-interrupted attempts | 5.7% liked or followed someone else (10/20–10/30; comments not counted) | Report only |
| **Next-day retention of new sign-ups** | New sign-ups in the 4 weeks before launch (all new users 10/20–10/30: 11.8%) | Report only |
| **Guest login interruptions:** guests with at least one login dialog or soft sheet on day 1 ÷ guests; prompts per guest by entry source | The same events, 4 weeks before launch | Report only |

**How we compare:**
- "After" means installs on app 1.5.6 or later, in the 4 weeks after release. "Before" means installs in the 4 weeks before release `[DEV]` (how a first open is identified for the "before" group).
- Guest landing ships together with the entry row, the banner, the removal of the topic row and pet strip, and the first-open popup rule. A change in the numbers can't be credited to the landing alone.
- **Checkpoint:** 4 weeks after release, Albar brings these numbers to Hex, who decides whether to keep guest landing on Sosial (FR-355).

**Counter-metrics (guardrails):**
- **Topic discovery:** total `topic_page_viewed` per active user. It shouldn't drop now that the topic row is gone.
- **Pet discovery:** follows made from pet recommendation placements per active user. They shouldn't drop now that the strip is gone.
- **Following list visits:** opens of the user's own following list per active user. Watch after the following strip (and its "More") is gone.
- **Content pin tap rate** after the pin moves under the banner. It shouldn't drop much.

## 8. Open questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| OQ-1 | Which topic is the launch entry-row icon? | Ops (Hex) | Before release |

Checked in code (`dev_1.5.4`, 2026-12-01) and no longer open: guests can't see Mengikuti and don't get the pet strip; the pet list needs an account; the pinned-slot events are `social_pinned_slot_*`; topic names can't be renamed; guest login events exist (FR-357); posts viewed per session aren't measured, so there is no feed-depth guardrail.

## 9. Decision log

| # | Point | Decision | Who |
|---|---|---|---|
| 1 | Placement | Entry row replaces the "Meet other pets" strip (Jelajah) and the following strip (Mengikuti); banner replaces the topic row under the category tabs, "All" only. | Hex, 2026-12-01 |
| 2 | Icon count and layout | Cap of 8 online; fixed-width columns from the left, about 5.3 visible, the row scrolls sideways; icons about 52 dp, no extra gap between columns; names on two lines, admin cap 14 characters; shown from 1 icon. Impressions counted per icon. | Albar; Hex, 2026-12-03 (was 5, no scroll) |
| 3 | Guests and the row | Guests see it; login-only targets send them to login. The pet list stays login-only (a sign-up prompt). | Albar; Hex, 2026-12-01 |
| 4 | Topic gone at tap time | "Topic not found" page; gone items hidden; sends fail. | Albar |
| 5 | System notifications → topic | Out of 1.5.6. | Albar |
| 6 | Guest landing | Guest Diary page and prompts unchanged; no popup on first open; 4-week checkpoint. | Albar |
| 7 | Metrics | Tap rates, topic jumps, guest metrics report only. No feed-depth guardrail (not measured). | Albar; Hex, 2026-12-01 |
| 8 | Banner layout | 3:1, up to 3 cards, auto-advance plus swipe; No-jump cards allowed. No screen-reader / reduce-motion handling in 1.5.6. | Albar; Hex, 2026-12-03 (3:1, was 4:1) |
| 9 | Banner content | Image only, no title. | Hex, 2026-12-01 |
| 10 | Banner audience | None: everyone gets the same cards; no sign-up target. | Hex, 2026-12-01 |
| 11 | Promo pins | Removed from Jelajah only; topic pages keep them (campaign descriptions). Jelajah ones end at deploy, not migrated. | Hex, 2026-12-01 |
| 12 | Following strip | Replaced by the entry row; about 6.5% of Mengikuti viewers used it. | Hex, 2026-12-01 |
| 13 | Header height | Larger icons and a taller banner accepted; the first post sits lower (AC49 budgets 60 / 200 / 20). | Hex, 2026-12-03 |

## Appendix A. Copy

All copy approved by Albar (2026-12-01). The app gets almost no new strings: icon names and banner images come from ops.

| Place | Bahasa Indonesia | English |
|---|---|---|
| Launch icon: pets | Anabul Lain | Other Pets |
| Launch icon: topic | {topic name, set by ops} | {set by ops} |

"Topic not found" (`topicNotFoundTitle` / `topicNotFoundBody`), the login dialog and the soft sheet reuse existing strings.

## Appendix B. Notes for developers

Code baseline: see §0.

- **Files touched:**
  - **Target model:** backend `com.tailtopia.ops.target.OpsTargetType`, `OpsAppPage`; CHECKs `ck_ops_popups_target_type`, `ck_ops_notification_campaigns_target_type`; push sending and `NotificationCenterService`; app `ops_target.dart`, `ops_target_action.dart`, `FetchOpsTarget`.
  - **Sosial header:** `home_page.dart`, `following_tab_view.dart`, `following_strip.dart` (no longer used); new header endpoint and the two new tables (§5.0).
  - **Pinned slot:** `feed_view.dart`, `pinned_slot.dart`, `promo_pinned_card.dart`, `promo_target.dart`, `AdminContentPinService` (server rule only).
  - **Guest landing:** `features/auth/domain/user_state.dart`.
- **Target model:**
  - Append `TOPIC` to `OpsTargetType`, and `PET_RECOMMENDATIONS` to `OpsAppPage`.
  - Rollout order: tolerant reads first, then the CHECK rebuilds (FR-354).
  - Update `ops_target.dart` (parse) and `ops_target_action.dart` `resolveOpsTarget`: routes `/topics/{name}?from=…` (name URL-encoded) and `/pet-recommendations`. An unknown type or value stays `OpsNoAction`.
  - Push payloads carry `topic_id` and `topic_name`. Notification-center rows return the last known name even when the topic is gone.
- **Shared checks:** "target live?" and "target allowed here?" are one server function each (§5.0); expose them as service methods the admin code can call.
- **Header endpoint:** guest-readable, returns the entry row and the banner already filtered (FR-351, FR-352). The response is the same for every viewer.
- **App header:**
  - In `home_page.dart` `_BerandaTop`: replace `PetRecommendationStrip` with the entry row (above `FeedTabRow`; a horizontal list with fixed-width columns, FR-350); replace `HomeTopicRow` with the banner, rendered only when the selected category is All; spacing per FR-350 / FR-351: with the banner, no extra 8 after the tabs, banner padding 4 / 4 and `cardsTopPadding` 4; without it, keep the 8 after the tabs and set `cardsTopPadding` to 4 (was `AppSpacing.screenEdge` 16), so the first post sits 12 below the tabs. Entry row padding 4 top / 4 bottom.
  - In `app_update_banner.dart`: drop the `SizedBox(width: 6)` before ✕ and make the ✕ box 36 × 44 (FR-350). Nothing else in the update banner changes.
  - In `following_tab_view.dart`: replace `header: const FollowingStrip()` with the entry row, and show it in the empty state too.
  - Use one shared provider for both tabs. Reload triggers and loading follow FR-352.
- **Banner widget:** reuse the Toko banner carousel (auto-play, swipe, dots) with a 3:1 ratio, 3 cards and 4 s. It restarts the timer after a swipe and pauses on touch, while less than half of it is on screen, and in the background.
- **Pins:**
  - Reject `PROMO` for `HOME_FEED` in `AdminContentPinService`. `TOPIC:{id}` slots still accept it (campaign engine included).
  - Add the `CANCELLED` pin status; the one-off release step is in FR-353.
  - The 1.5.6 app ignores unknown pin types per item. Keep `PromoCard` / `promo_pinned_card.dart` / `promo_target.dart`: topic pages still use them.
- **Guest landing:**
  - In `features/auth/domain/user_state.dart` `landingLocation`: guest → `/home`, Jelajah tab selected. The pending-deep-link priority doesn't change.
  - Ops popup: a device-level first-open flag for guests only. An existing install that updates is not a first open; a reinstall is.

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-01 | Albar | First draft. |
| 2026-12-01 | Hex | Review. Decisions: promo pins removed from Jelajah only, topic pages keep them; banner image only; no banner audience and no sign-up target; header height accepted; admin default roles 运营主管 + 运营专员. Fixed §1 data (31% is the share of new users who stay guests) and the day-1 interaction baseline (5.7%). Made this a standalone App-and-server PRD for its own branch: real numbers FR-350 to FR-357 and AC1 to AC49, admin items removed, interface contract added (§5.0), open questions renumbered. |
| 2026-12-01 | Hex | Placement changed: entry row replaces the "Meet other pets" strip (Jelajah) and the following strip (Mengikuti); banner replaces the topic row under the category tabs, "All" only. Pet list stays login-only for guests. Checked in code: guests can't see Mengikuti; pinned-slot events `social_pinned_slot_*`; topics can't be renamed; existing guest login events reused (no new event); no feed-depth guardrail. Open questions down to the launch topic. |
| 2026-12-01 | Hex | Final check: AC40 rewritten (guests never see Mengikuti); code re-check noted in §0. **Marked final.** |
| 2026-12-03 | Hex | UI review changes: entry row up to 8 icons, fixed-width columns from the left, about 3.5 visible, scrolls sideways, icons about 64 dp, names on two lines (FR-350, AC4); banner 3:1 (FR-351); per-icon impression event `sosial_entry_row_icon_shown` replaces `sosial_entry_row_shown` (FR-357, AC45); §4.3 and AC49 budgets updated; horizontal scrolling removed from non-goals; decision log 2, 8, 13. |
| 2026-12-03 | Hex | Second UI pass: about 4.5 icons visible (column width ÷ 4.5, ≈ 69 dp at 360), icons about 56 dp (FR-350, AC4, AC45); §4.3 estimates updated (the feed's top spacing shrinks under the banner). Banner corner radius stays 12. |
| 2026-12-03 | Hex | Third UI pass: about 5.3 icons visible (column width = (screen − 16) ÷ 5.3, ≈ 65 dp at 360, no extra gap), icons about 52 dp, names 11 sp (FR-350, AC4); no grey divider band under the row on Mengikuti (FR-350); §4.3 estimates updated. |
| 2026-12-03 | Hex | Fourth UI pass: row spacing 4 above / 4 below; tabs-to-first-post 12 without a banner; app update banner ✕ moved closer to the button; names capped at 14 characters (FR-350); §4.3 estimates updated. |
| 2026-12-03 | Hex | Final check: banner radius 12 and spacing written into FR-351 (was "follow Toko"); developer notes updated for the new spacing and the update-banner change. |

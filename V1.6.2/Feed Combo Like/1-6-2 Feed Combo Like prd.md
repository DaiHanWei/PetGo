---
title: "Feed Combo Like"
status: draft
created: 2026-12-11
updated: 2026-12-15
---

# PRD: TailTopia Pet App — Feed Combo Like (V1.6.2)

## 0. About this document

- **What this is:** on Feed cards, users can **press and hold** to send likes non-stop ("combo likes"), like tapping the screen in a live stream. Combo likes sit **on top of** the normal like:
  - The heart still gives 1 normal like per user, which can be undone.
  - Combo likes can't be taken back.
  - Each user can send at most **50** combo likes per post.
  - The like count on a post shows normal likes + combo likes.
  - Ranking and heat keep counting **people**, not combo likes.

  New users learn the gesture from a full-screen discovery overlay. Where long-press opens Report today (Home and Following cards), it now starts a combo instead; Report stays in the card's "⋯" menu.
- **Who it is for:** product (Albar, Hex), backend and app developers, design (Ihsan, for the combo animation and the overlay), QA.
- **Release:** V1.6.2 (planned 2026-12-31).
- **Source:** Hex's handoff "Feed Combo Like (V1.6.2)" (2026-12-10, `Tailtopia-cowork/Task/1-6-2 Feed Combo Like handoff.md`), from Roadmap 1.6.2 "Feed 长按连击点赞" ("Feed long-press combo like"). The agreed direction (handoff §2) is kept as is. Albar decided the handoff's 10 open points and added the discovery overlay (coaching session, 2026-12-11 to 12-14). Appendix D maps each open point to its answer.
- **Code baseline:** Hex checked `petgo-platform` `origin/dev_1.5.6` (`d988164e3`, 2026-12-10). Albar has no code access: every code fact in §4 comes from Hex's handoff or the PetGo docs (main `13a7d2e`). `[DEV]` re-check against `dev_1.6.0` if it exists when development starts.
- **Numbering:** **FR-456 to FR-466**, **AB-130**, **AC1 to AC85** (ACs added after the numbering was fixed carry a letter, e.g. AC4a). Reserved but unused: FR-467 to FR-469 and AB-131 to AB-134. At final, grep the repo for these IDs and write back the next free number.
- **Same-release dependency:** the V1.6.2 home feed ranking change also ships in this release. It scores engagement as likes + comments **counted once per person**. For that count, "people who liked" = **likers** as defined in §3: users with a normal like, plus users with at least 1 combo like (even if they later un-liked). Combo likes themselves never add to it (FR-464).
- **Data meaning changes:** from V1.6.2, `content_likes` rows = normal likes only, and the post's like count = normal + combo. Any query or report that counts `content_likes` rows counts normal likes, not the like count users see (FR-459, FR-464).
- **Algorithm docs:** this PRD changes what "likes" means for every ranking. Appendix C has the lines to add to `PetGo/2.数据算法/`; Hex commits them, because Albar can't push.
- **Markers:**
  - `[DEV]` = dev to confirm.
  - `[DESIGN]` = decided in the UI or animation design.
  - `[Hex]` = waiting on Hex.
  - `[ASSUMPTION]` = inferred and not yet confirmed (indexed in §9; none open as of 2026-12-14).
  - `[DATA]` = a number still to pull.

## 1. Why

Users want a way to say "I *really* like this" (external feedback, added to the Roadmap by Hex on 2026-12-10; no count of requests is recorded). Today a Feed post allows one like per user (double tap or the heart button), so there's no way to show *how much* someone likes a post. Live-stream apps solve this with a tap-and-hold stream of hearts. The gesture is fun on its own, and the hearts show the author how strongly people reacted.

Two risks shape the design:
1. **The count must stay honest.** If one user can add likes, the shown number grows while the number of people stays the same. So:
   - ranking keeps counting people (FR-464);
   - normal likes and combo likes are kept separate, so un-liking removes exactly the 1 normal like (FR-457);
   - users are told once that combo likes can't be taken back (FR-461);
   - the liker list always explains the number, because its "×N" badges add up to the count (FR-463).
2. **A hidden gesture goes unused.** Nobody discovers press-and-hold on their own. So a discovery overlay teaches it (Albar, 2026-12-14).

**Rejected alternative (Hex, 2026-12-10; don't bring it back):** a single like type where a user sends 30 combo likes, then un-likes, and the count drops by 1 while the other 29 stay silently. It was rejected for three reasons:
- users would think they had cancelled when they hadn't;
- the count and the liker list wouldn't match;
- it's a reputation risk if someone screenshots it.

This PRD keeps the 29 combo likes too, but never silently: the two like types are separate, the notice warns before it matters, and the liker list shows "×N".

**Baseline to pull before launch** `[DATA]`, for **2026-12-07 to 12-30** (the self-built tracking DB starts on 12-07):
- **Liking reach:** active users who liked at least one post ÷ active users. "Active" = a logged-in, non-automated user with at least 1 app session event in the period (tracking DB). Likers come from the business DB `content_likes`, excluding `is_automated`.
This number frames SM-1 and SM-4.

## 2. User journeys

**UJ-1. Putri finds combo like and showers a corgi with hearts.**
- **Persona:** Putri, 24, a cat owner in Bandung who scrolls TailTopia most evenings.
- **Entry:** she updates to V1.6.2 and opens Home.
- **Path:**
  1. On her first Home Feed visit the screen dims. One card lights up, and a hand animation shows a press-and-hold with hearts streaming up, with the line "Suka banget? Tahan aja! Tekan lama foto atau ❤️ buat kirim like beruntun". She taps "Oke" (FR-460).
  2. A few cards later she sees Dimas' corgi wearing a tiny raincoat, with 21 likes. She presses and holds the photo.
  3. The heart button lights up (her 1 normal like), and hearts stream from her finger while a counter climbs +1, +2 … +30. The like count on the card climbs with it.
  4. She lifts her finger. A small bubble by the heart says "+30 like terkirim" and "Like beruntun nggak bisa ditarik lagi ya", and fades by itself (FR-461).
- **Climax:** the card now shows 52 likes, 31 more than before she started. She can see that she gave a lot, not just one.
- **Resolution:** her 31 likes (1 normal + 30 combo) are saved, even if she closes the app right away (FR-459).
- **Edge cases:**
  - If she keeps holding until 50, nothing more is sent, and the animation tells her she's at the maximum (FR-458, OQ-2).
  - If she presses and holds her **own** post, nothing happens (FR-456).

**UJ-2. Putri changes her mind about the heart, not the combo.**
- **Setup:** a week later Putri taps the heart on the corgi post to un-like it.
- **Path:**
  1. The heart turns off and the count drops by exactly 1.
  2. Her 30 combo likes stay. In the liker list she still appears, with "×30".
- **Resolution:** she can like again with the heart (+1). She can never take the 30 back. That is exactly what the bubble told her (FR-457, FR-463).

**UJ-3. Dimas, the author, sees who went wild for his corgi.**
- **Path:**
  1. Dimas gets one notification: "Putri dan 2 lainnya mengirim 33 like ke postinganmu". It merges the same way like notifications merge today, so he doesn't get one per heart (FR-462).
  2. He taps the like count. The liker list shows each person once, and Putri has a "×31" badge (FR-463).
- **Resolution:** he knows who his biggest fans are. The post's place in the feed still reflects how many **people** reacted (FR-464).

**UJ-4. Rina, a guest, gets nudged to log in.**
- **Path:**
  1. Rina browses without an account, sees the discovery overlay, and tries it on a kitten photo.
  2. The login prompt opens. There's no animation, and nothing is sent or applied after login, the same as a guest double tap today (FR-456).

**UJ-5. Budi on an old app version sees the same number.**
- **Path:**
  1. Budi is still on V1.5.6. On the corgi post he sees the same like count as Putri, 52.
  2. Long-press still opens Report for him.
  3. If he un-likes, the count drops by 1, as it does for everyone (FR-465).

**UJ-6. Sari from Ops checks whether a post's likes are real.**
- **Path:**
  1. Sari opens a post in admin Content management.
  2. The detail drawer shows "Likes: 312 (normal 9 · combo 303) · People: 9" (AB-130).
- **Resolution:** she can tell a popular post from one pushed up by a few fans.

**Edge case (Report habit):** some Home and Following users long-press a card to report it. After the update, that gesture sends combo likes instead, and they can't be taken back. If the post is one they wanted to report, the author also gets "X mengirim N like ke postinganmu" for it. Reporting the post afterwards doesn't remove those combo likes. Albar accepted this cost: no notice is added, because Report is rare and "⋯" is on Home and Following cards (2026-12-14). SM-C1 and SM-C2 watch it.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Normal like** | The existing like: 1 per user per post, toggled with the heart button, added by double tap, or turned on by a long-press (a combo start, or a hold at the cap). Can be undone. Stored as a `content_likes` row, as today. |
| **Combo like** | One like sent by pressing and holding. Per user per post, combo likes only go up, never down. Stored outside `content_likes` (FR-459). |
| **Combo** | One continuous press-and-hold that sends **at least 1** combo like, from the first combo like to finger up (or cancel). A hold that sends 0 combo likes (released before the first one, or started at the cap) isn't a combo: it doesn't stop the overlay, show the notice or count for SM-1. "Sent" means the server accepted at least 1. |
| **Combo cap** | The most combo likes one user can send to one post: **50**. Normal likes don't count toward it. |
| **My combo total** | The viewer's own combo likes on a post (0–50). |
| **Like count** | The number shown on the card and post = normal likes + combo likes. Same field old apps read. |
| **Liker** | A person who has a normal like **or** at least 1 combo like on the post. Ranking and heat count likers. |
| **New liker in a window** | A user whose **earliest** like on the post (normal or combo) falls inside the window. Re-liking after an un-like doesn't make someone new. Per-topic figures add up over the topic's posts. |
| **Active user** | A real (non-automated), logged-in user with at least 1 app session event in the period (tracking DB). |
| **Combo counter** | The running "+N" shown during a combo: the user's total combo likes on this post so far. |
| **Discovery overlay** | Full-screen dimmed guide that teaches the gesture (FR-460). |
| **Combo notice** | One-time bubble after the first combo: how many combo likes the user has sent to this post, and that they can't be taken back (FR-461). |
| **Supported surface** | A card type where combo works (FR-456). |

## 4. What exists today

Sources: Hex's handoff §3 (code, `dev_1.5.6`) and PetGo docs (main `13a7d2e`).

| Item | Today |
|---|---|
| Like model | Liked / not liked per user per post (`post_like_state.dart`, `PostLikeStore.toggle`). The API is `POST/DELETE /api/v1/content-posts/{id}/like` and is idempotent. Rows live in `content_likes`; automated likes are flagged `is_automated`. There's no per-user count. |
| Double-tap like | Works on Home Discover, Home Following, topic feed, search result and Diary cards, image area only (PetGo docs). Not on promo cards, text-only cards, post detail or the lightbox. Double tap only likes, never un-likes. The tap window is 220 ms (`post_image_tap_area.dart` + `feed_tap_arbiter.dart`). Liking your own post sends no notification. |
| Long-press | Code (handoff): only `home_page.dart` and `following_tab_view.dart` pass `onLongPressItem: openReport(...)` through `feed_view.dart` and `masonry_card.dart` down to `post_image_tap_area.dart`. So long-press opens Report on **Home and Following** cards. "⋯" opens Report via `onMoreItem` on those two tabs. Long-press cancels a pending single tap. `[DEV]` What long-press does today on topic, search and Diary cards, and whether they have "⋯" (OQ-4). |
| Like animation | `like_effect_overlay.dart`, `assets/rive/like.riv`: artboard `LikeOverlay`, state machine `Like`, trigger `burst`, event `landed`. A heart flies from the finger to the heart button, the button bounces, and there's a light haptic. |
| iOS memory lesson | V1.5.4 crash: each `RiveWidget` holds about 3 card-sized GPU surfaces. 23 likes ≈ 533 MB, and iOS killed the app. Fix: create the Rive scene only while playing, and release it about 1 s after. |
| Guest | Guest double tap opens the login prompt, with no animation and no haptic. The like isn't applied after login (`entrySource = double_tap_like`). |
| Like count format | ≥ 10,000 shown abbreviated with "K" (e.g. 12,345 → "12.3K"; `[DEV]` confirm today's exact rounding). The like state is held once per post and written back to every list. |
| Liker list | Tap the count to open it. One row per person. Automated likers appear in it. |
| Like notification | Merges while unread: "{0} menyukai postinganmu" / "{0} dan {1} lainnya menyukai postinganmu" (key `LIKE:POST:{id}`). Once read, a new like starts a new notification. At most 1 push per post per 10 min. Un-liking doesn't roll back notifications. The "Suka" push switch (type `CONTENT_LIKED`) controls push only; the in-app list still updates. |
| Ranking and heat | Home feed: the interaction score, the quality old-post pool and the 3-day "already interacted" filter all use likes (today a like-row count). The V1.6.2 change counts likes + comments once per person. Topic heat and Topic Populer count like rows. Pet recommendation and ops-activity heat count real people. Follow suggestions rank by likes received in the last 30 days. |
| Other like counters | Growth points `LIKE_GIVEN` / `LIKE_RECEIVED`: once per person per post, for life. Others: the first-like milestones, newbie tasks ② and ④, the daily report like row, and profile "Suka" (the total likes a user's posts have **received**). |
| Admin | The Content management list has a like-count column. The detail drawer shows likes / comments / views. |
| Website | Shows no posts and no like counts (shop only). |
| Old apps | `minSupportedVersion` is never raised except for security or data-incompatibility problems. The server knows each user's app version from `users.last_app_version`. |

## 5. Features

### FR-456: Combo gesture

**Where it works (supported surfaces):** Home Discover, Home Following, topic feed, search result and Diary cards. These are the card types where double tap works today, and on them combo also works on text-only cards via the heart (Albar, 2026-12-14). Not on promo cards, post detail or the lightbox. `[DEV]` Topic, search and Diary cards may have no long-press handler today. If so, it's added there for combo. `[DEV]` List the card media types in these feeds (single photo, multi-photo, video if any); video cards follow the image-area rule unless dev flags a conflict.

**How a combo starts:**
- Long-press the card's **image area**, or long-press the card's **heart button**.
- On text-only cards (which have no double tap), only the heart button starts a combo. A long-press on the text body does nothing (Albar, 2026-12-14).
- Tap and double tap work as today: tapping the heart toggles the normal like, and double-tapping the image adds a normal like. Lifting the finger after a long-press on the heart is **not** a tap: it never toggles the heart.
- **No minimum visible size** (Albar, 2026-12-15): a combo starts on any visible part of the image or heart button, however little of the post is on screen, the same as double tap. `[DEV]` Confirm that today's double tap has no minimum.
- The long-press threshold is the platform default. `[DEV]` Give the value. If it differs between iOS and Android, use one value on both.

**While holding:**
1. **Heart:** when the long-press is recognised, if the heart is off it turns on. That is the user's 1 normal like (count +1).
2. **Combo likes:** the first combo like is added the moment the long-press is recognised (t0), then one every **125 ms** (8 per second) while the finger stays down, until the combo cap. After holding t seconds past t0, the combo has sent floor(t × 8) + 1. From 0, the cap of 50 is reached about 6 s after t0 (Albar, 2026-12-14). 50 was chosen so a full combo is a short, satisfying hold while one fan can't move a post's count without limit (SM-C3). For scale: real users' posts get 1.39 likes on average in their first 48 hours (11-23 to 12-04, Feed Ranking PRD), so one fan can add up to 51 to a post that usually gets 1 or 2.
3. **On screen:** the combo animation plays, the combo counter shows "+N" (my combo total on this post, continuing from earlier combos), and the card's like count rises in real time.
4. **Haptics:** a haptic pattern plays, following the system haptics setting. `[DESIGN]` Ihsan suggests the pattern with the animation (Appendix B); not one strong pulse per like.

**A combo ends when:**
- the finger lifts
- the finger moves enough to start a scroll (vertical feed scroll or a horizontal swipe on a multi-photo card). `[DEV]` Set the distance, the same on iOS and Android, and no smaller than the platform's own scroll threshold, so a small wobble during a 6-second hold doesn't end the combo.
- the post moves and the finger is no longer on its image or heart button, e.g. a photo above it finishes loading and pushes it down (Albar, 2026-12-15). If the finger is still on the image or heart button, the combo continues.
- the app goes to the background or a system dialog appears

Combo likes already added stay.

**Love meter position** (Albar, 2026-12-15; sizes from UI step 3, `[DESIGN]` may fine-tune them):
- **Holding the image** (meter 76 dp wide): its centre is about 84 dp above the finger. If it doesn't fit between the top bar and the finger, it shows the same distance below the finger.
- **Holding the heart button** (meter 60 dp wide): its centre is about 112 dp above the heart button and 24 dp to its right. On a text-only card it is about 64 dp above and 102 dp to the right, so it doesn't cover the author row.
- **Near a screen edge:** the meter and the at-cap line always stay whole, at least 8 dp from the left and right edges. They shift sideways when the finger is too close to an edge.

**When only part of the post is visible** (Albar, 2026-12-15):
- **Layer:** the combo animation and the love meter (the counter; see Cross-cutting) are drawn above the feed, so the edge of the image or card never cuts them. They stay between the top bar and the bottom bar and never cover either.
- **Heart button not visible** (e.g. under the bottom bar): the stream only rises. Nothing flies into the heart button.

**Who can't combo:**
- **Own post:** long-pressing your own post's image or heart does nothing. The heart still toggles your 1 normal like (Albar, 2026-12-14).
- **Guests:** long-press opens the login prompt. There's no animation or haptic, and nothing is applied after login, the same as guest double tap today (Albar, 2026-12-14). Tracking `entrySource = combo_like`.
- **Automated (virtual) accounts** never send combo likes. The server rejects combo requests from them.
- **Screen reader on** (TalkBack / VoiceOver): long-press doesn't start a combo. The heart and "⋯" work as today, and no combo notice is shown (Albar, 2026-12-14).

**Deleted, banned or blocked users:** their combo likes follow whatever happens to their normal like today (kept or removed, and the same for the count and the liker list) (Albar, 2026-12-14). `[DEV]` State today's rule.

**Gestures:** only one combo at a time. A second finger on another card is ignored (PRD rule, to keep one animation and one request stream at a time).

**Report** (Albar, 2026-12-14):
- Wherever long-press opens Report today (Home and Following per the code), it now starts a combo instead. Report stays in "⋯".
- Clicks to report on Home and Following: before, long-press → Report (1 gesture). After, "⋯" → Report (2 taps).
- `[DEV]` Before development, list each supported card type's Report entry (long-press, "⋯", post detail). If removing long-press would leave a card type with no Report entry on the card, Report on that type stays reachable from post detail only. No new "⋯" button is added in this release (OQ-4).

**Acceptance**
- **AC1** Not-liked post (count 10). Hold the image for 2 s after the long-press is recognised → heart on; combo counter +17 (±1); count 28 (±1) (10 + 1 normal + 17 combo).
- **AC2** Already-liked post. Hold the heart button → heart stays on; only combo likes are added; lifting doesn't toggle the heart.
- **AC3** Not-liked post. Hold the heart button 2 s, then lift → heart stays on; no un-like request is sent.
- **AC4** Hold, and the post moves so the finger is no longer on its image or heart button, or a system dialog appears → combo ends; likes already added stay.
- **AC4a** Hold, and the post moves a little but the finger is still on its image → combo continues.
- **AC4b** Only a thin strip of the image shows below the top bar. Hold it → combo starts; the love meter shows whole, below the finger; nothing covers the top bar.
- **AC4c** Only a thin strip of the image shows above the bottom bar, with the heart button hidden. Hold it → combo starts; the love meter shows whole, above the finger, not cut at the image edge; the stream rises and nothing flies down to the heart button.
- **AC4d** Hold the image 10 dp from the left or right screen edge → the love meter and the at-cap line show whole, at least 8 dp from the edge.
- **AC5** Tap the heart → normal like toggles exactly as today; no combo starts.
- **AC6** Hold on own post → nothing is sent and no animation plays; tapping own heart still toggles the normal like.
- **AC7** Guest holds a card → login prompt; after logging in the post is not liked.
- **AC8** Hold, then start scrolling → combo stops; likes added before the scroll stay.
- **AC8a** Hold for 6 s while the finger wobbles less than the scroll distance dev set → the combo continues to the cap.
- **AC9** Long-press on a Home or Following card → combo, not Report; "⋯" → Report still works.
- **AC10** Long-press on a topic, search or Diary card image → combo. Report is still reachable for that card type, from "⋯" or post detail, as listed by dev.
- **AC11** Text-only card: hold the heart → combo; hold the text → nothing.
- **AC12** Two fingers on two cards → only the first card gets combo likes.
- **AC13** A combo request from an automated account → rejected; nothing stored.
- **AC14** Screen reader on, double-tap-and-hold a card → no combo; nothing is sent.
- **AC15** A user with 1 normal + 30 combo likes deletes their account → the post's count and liker list change the same way they do for a deleted user's normal like today, and still add up (AC60).

### FR-457: Like count and heart rules

- **Like count** = normal likes + combo likes, everywhere the app shows a post's like count, in the same format as today (≥ 10,000 → e.g. "12.3K").
- **Un-like** (tap the heart while it's on) removes only the 1 normal like. Count −1. Combo likes stay.
- **Like again** after un-liking adds 1 normal like (count +1). Combo likes are unchanged.
- **One shared state:** after a combo, every list showing that post (Home, Following, topic, search, Diary, post detail) shows the same heart state, count and my combo total, the same way the like state is shared today.
- **What the app gets from the server:** every post payload that carries the like state also carries **my combo total** (0 for guests). The combo cap comes from the server (in the like-state response or app config), never hard-coded in the app. `[DEV]` Choose where.
- **Profile "Suka":** the total includes combo likes, because it adds up the like counts users see (Albar, 2026-12-14).

**Acceptance**
- **AC16** Putri has 1 normal + 30 combo on a post with count 52. She un-likes → heart off, count 51.
- **AC17** She likes again → heart on, count 52. Her combo likes stay 30.
- **AC18** After a combo on Home, open the same post from her profile → same count, heart state and my combo total.
- **AC19** Putri has 30 combo likes from yesterday. She reopens the app and holds the same post → the counter starts at +31.
- **AC20** Dimas' profile "Suka" before Putri's combo is 100 → after her 1 normal + 30 combo, it shows 131.

### FR-458: Combo cap (50)

- The server enforces **at most 50 combo likes per user per post**. The 1 normal like is separate, so a user's maximum on one post is 51.
- **The cap is atomic:** it holds per (user, post) across every hold, every device and every overlapping request. Stored total = min(cap, stored + accepted). Two phones holding at once can't go past 50.
- The app stops locally at the cap it got from the server (FR-457); the server stays the judge.
- **At the cap during a hold:** no more combo likes are sent and the counter stops at "+50". What the animation does is **OQ-2** `[Hex]`. Albar recommends the animation keeps playing as the designer intends, as long as the user can tell nothing more is being added (designer brief "Mencapai batas").
- **Starting a new hold at the cap:**
  - No combo likes are added.
  - The same "at cap" state shows briefly.
  - If the heart was off, it still turns on, because the normal like isn't part of the cap.
- **Changing the cap:** it isn't editable in admin. Changing it needs a server config change (OQ-3 `[Hex]`; Albar recommends keeping it fixed at 50). If the cap is ever lowered, existing totals above it are kept; those users just can't add more.

**Acceptance**
- **AC21** Hold until the counter reaches 50 → the counter stays at +50; the server holds exactly 50 combo likes for that user on that post.
- **AC22** Combo at 50, heart off → hold → heart turns on (count +1); my combo total stays 50; the at-cap state shows.
- **AC23** Combo at 50, heart on → hold → the at-cap state shows; nothing is sent.
- **AC24** A forged request asks for 70 combo likes → the server stores 50.
- **AC25** Five parallel forged requests with different hold ids, each claiming 50 → the server stores 50.
- **AC26** Two devices on the same account hold the same post at the same time for 6 s → server total ≤ 50, and both devices settle to the same count.

### FR-459: Storing and sending combo likes

**Storage**
- Combo likes are stored **outside `content_likes`**, as a per-user-per-post total. `content_likes` keeps meaning normal likes only. The post's like count (the field apps read) = normal + combo.
- **One record per hold** (Albar, 2026-12-15): besides the total, the server keeps for each hold the user, the post, the hold id, the combo likes accepted, and the time of the first and last accepted batch (server time). The total alone can't say *when* combo likes were sent, and these need it: the 3-day "already interacted" filter (counts from the **latest** interaction), the notification's `{n}` (FR-462), and SM-1 to SM-3. `[DEV]` Choose the format.
- `[DEV]` (OQ-5) **Reader list, before dev sign-off:** list every reader of `content_likes` and of the post like-count field (server jobs, ranking, admin, daily report, data exports, AI query) and give each one a rule from FR-464. A reader not on the list is a bug.

**Sending**
- The app adds combo likes up locally and sends them **when the finger lifts**, and also **every ~2 s during a long hold**. It doesn't send one request per like (Albar, 2026-12-14).
- **Each request carries a hold id + the running total for that hold.** The server applies only what's new for that hold id: max(0, running total − already applied for that hold). So a request sent twice, or a periodic send overlapping the lift send, is counted once.
- **Speed check:** the server caps a hold's running total at 8 × hold time in seconds + 3, using the hold time the app reports (measured from t0), and never above the cap. It's a sanity filter, not a security control. The cap is the only hard guarantee.
- **App killed mid-hold:** at most the last ~2 s of combo likes are lost. This is accepted.
- **Offline or request failed:** the app retries unsent combo likes **once**, while the app is still running: when the connection comes back if it was offline, or right after the failure if it was online. If that fails, it drops them silently. There's no error toast.
- **What the screen shows:**
  - While unsent combo likes exist, count and counter = the latest server value + local unsent likes, so the number never jumps back mid-hold.
  - A response older than one already applied for that post is ignored.
  - When nothing is unsent, the app shows the server's values. If something was dropped, the count corrects itself.
- **Deleted or hidden post:** if the post was deleted or hidden mid-combo, unsent likes are dropped silently.
- **The heart turning on during a combo** uses the normal-like call (or the same batch call, `[DEV]`). It goes through even if every combo like fails. Offline, it follows today's offline like behaviour.
- **Order per post:** like, un-like and combo calls for one post are sent in the order the user made them (queued per post). Every response carries the server's liked state and my combo total, and the app applies it under the "older response is ignored" rule above.
- **Updating lists during a hold:** only the held card updates on each tick. Other lists showing the post update when a batch response arrives (keeps low-end Android smooth).

**Acceptance**
- **AC27** Hold 6 s with network on → at most 4 combo requests (one about every 2 s, plus one on lift); the server total equals the counter.
- **AC27a** Putri holds the same post for 2 s on Monday and 3 s on Thursday → the server has two hold records with their own amounts and times, and they add up to her combo total.
- **AC28** Hold 6 s on a throttled network → the count and counter never go down, during or after the hold.
- **AC29** Hold 5 s, then kill the app 1 s after the last periodic send → on reopen the count is at most ~2 s of likes lower than the counter showed, and never higher.
- **AC30** Airplane mode, hold 3 s, turn the network back on within the same session → all likes arrive once; the count matches the server.
- **AC31** Airplane mode, hold 3 s, kill the app → on reopen the count shows the server value with no duplicate likes.
- **AC32** The same request (same hold id, same running total) is sent twice → counted once.
- **AC33** A request claims 40 likes with a reported hold time of 1 s → the server stores 11 for that hold.
- **AC34** The post is deleted mid-combo → no error toast; unsent likes are dropped.
- **AC35** Offline hold; the one retry after reconnecting fails → the likes are dropped silently and the count shows the server value; no second retry.
- **AC36** Every combo request fails while online → the heart still turns on (normal like stored).
- **AC37** Lift, then immediately un-like on a slow network → the server ends with the heart off; every list shows the heart off.

### FR-460: Discovery overlay

Teaches the gesture to people who would never find it (Albar, 2026-12-14).

**When it shows**
- On the **first Home Feed visit** (Discover or Following tab) after updating to V1.6.2 or installing it. A **visit** = the Home tab becomes visible: opening the app on Home, or switching back to the Home tab.
- **Up to 3 times**, at most **once per calendar day** (device clock converted to WIB, UTC+7), each time on a later day, at the first Home Feed visit where it can show. Three showings give a user who skipped it a second and third chance without nagging every day.
- It stops for good once the user sends their first combo anywhere.
- Logged-in users **and guests** see it.
- **Where the count lives:** the showing count is kept on the device. "Has sent a combo" comes from the server, so a logged-in user who already sent a combo on another device doesn't see it (Albar, 2026-12-14). If that server state can't be loaded, the overlay doesn't show and the visit isn't counted. Accepted side effects of the device count: reinstalling gives up to 3 more showings, and on a shared phone a second account may see fewer.
- **When it checks** (Albar, 2026-12-15): once per visit, as soon as the feed's first posts and the lit card's photo are on screen and, for logged-in users, the server state above has loaded. On a fresh start this is a moment after Home opens, not the instant it opens. If the user scrolls or taps anything before that, the overlay doesn't show on this visit and the visit isn't counted, so it never interrupts someone already using the feed.
- **Needs a card:** it lights up the **topmost eligible card** (Albar, 2026-12-15). If there's no eligible card, it waits for the next Home Feed visit, and the visit isn't counted. A card is eligible when all of these are true:
  - It has a photo, and it isn't the user's own post or a promo card.
  - Its whole author row is visible, and at least **160 dp** of its photo's height is visible above the bottom bar. The rest of the card may be under the bottom bar. 160 dp is enough to show the whole hand demo; requiring the full card would rule out most square and tall photos when the entry row and banner are on Home.
- **Screen reader on:** the overlay isn't shown, because combo is off for screen-reader users (FR-456).
- **Other popups:** if another popup (ops popup, newbie task, gift notice and so on) shows on the same visit, what happens is **OQ-1** `[Hex]`. Albar recommends the overlay **waits its turn**: it never stacks, it shows on the next Home Feed visit with nothing else showing, and only real showings count toward the 3.

**What it looks like** (form decided by Albar; visuals `[DESIGN]`)
- The screen dims, and the chosen card stays bright down to the bottom bar. The bottom bar is dimmed too.
- A hand animation presses and holds the visible part of that card's photo. Hearts (or the chosen combo element) stream up, and a counter ticks up.
- One line of text, plus an "Oke" button (copy in Appendix A).
- Tapping "Oke" or anywhere closes it.
- The overlay is a demo: it **sends no likes** and doesn't change any count. The user doesn't practise inside it (Albar chose "watch, then close").
- It doesn't mention that Report moved (Albar, 2026-12-14).
- With Reduce Motion on, a still image with the same text replaces the hand animation.

**Acceptance**
- **AC38** New install, first Home Feed visit → overlay shows; "Oke" closes it; no like is sent.
- **AC39** User closes it on day 1 and never combos → it shows again on day 2 and day 3 (first Home Feed visit each day), then never.
- **AC40** User closes it on day 1 and sends a combo on day 1 → it never shows again.
- **AC41** Two Home Feed visits on the same day → it shows at most once that day.
- **AC42** Logged-in user who already sent a combo on another device installs on a new phone → no overlay.
- **AC43** Guest → sees the overlay (up to 3 times); holding a card afterwards opens the login prompt.
- **AC44** An ops popup shows on the first Home Feed visit → the overlay doesn't stack on it (follows the OQ-1 answer).
- **AC45** First Home Feed visit, but no eligible card is visible (only own posts, promo cards, or text-only cards) → no overlay; the visit isn't counted.
- **AC45a** The topmost photo card by someone else shows its author row and 200 dp of a tall photo, and its like row is under the bottom bar → the overlay lights that card; the whole hand demo is visible.
- **AC45b** The only photo card by someone else shows its author row but only 100 dp of its photo → no overlay; the visit isn't counted.
- **AC45c** Fresh start on a slow network: Home opens, the feed loads after 3 s, and the user hasn't touched the screen → the overlay shows once the feed is on screen.
- **AC45d** Same start, but the user scrolls before the overlay shows → no overlay on this visit; it isn't counted, and the next visit can show it.

### FR-461: Combo notice ("can't take back")

- After a user's **first combo that ends with a lift**, a small bubble appears next to that card's heart button (copy in Appendix A).
- **Only after the server confirms** (Albar, 2026-12-15): the bubble says "terkirim" (sent), so it shows once the server has accepted that hold's likes. If that takes more than 2 s after the lift (e.g. offline), it doesn't show, and the next combo that ends with a lift shows it instead.
- The bubble has two lines (Albar, 2026-12-14, UI step 3): first "+{n} like terkirim", where `{n}` = **my combo total** on this post as confirmed by the server (normal like not included; at most 50), so it always matches the number in the love meter (Albar, 2026-12-15); then the "can't take back" sentence.
- It doesn't block the card: scrolls pass through it, and taps next to it reach the card. A tap on the bubble itself only closes it (so it can't toggle the heart beside it).
- It closes by itself after about 3 s, or when the user taps it or scrolls.
- **Counts as seen only after it has been visible for at least 1 s** (Albar, 2026-12-14). If the first combo ends without a lift (scroll, post moving away from the finger, app in background), or the bubble closes within 1 s, it shows again after the next combo that ends with a lift.
- **Shown once per account.** Guests never send combos, so they never see it. Whether the account has seen it is stored on the server, so it doesn't repeat on a new phone (Albar, 2026-12-14).

**Acceptance**
- **AC46** First combo → bubble by the heart on lift; it fades after ~3 s.
- **AC46a** Putri's first combo sends 1 normal + 30 combo likes and ends with a lift → the bubble reads "+30 like terkirim" / "Like beruntun nggak bisa ditarik lagi ya".
- **AC46b** Airplane mode, first combo, lift → no bubble. Back online, the next combo that ends with a lift → the bubble shows.
- **AC46c** Putri's first hold adds 24 and ends by scrolling; she holds the same post again, adds 6 and lifts → the love meter shows +30 and the bubble reads "+30 like terkirim".
- **AC47** Second combo, on any post, after the bubble has been seen → no bubble.
- **AC48** First combo ends because the user scrolls → no bubble is counted as seen; the next combo that ends with a lift shows it.
- **AC49** Bubble seen for 3 s on phone A → never shows on phone B for the same account.

### FR-462: Author notification

Combo likes use the **existing like notification and its merge rules**. The text adds the total (Albar, 2026-12-14).
- **Merging:** combo likes merge into the same notification as normal likes (key `LIKE:POST:{id}`) while it's unread. Once it's read, new likes (normal or combo) start a new notification. This is today's rule, with one exception (next bullet).
- **Exception: one hold = one notification** (Albar, 2026-12-14): every batch of the same hold goes into the notification that hold's first like went to, even if the author has read it in the meantime. That notification updates and shows as unread again.
- **Text:**
  - If no combo likes are in the merged notification, today's text stays.
  - If any are, the text names the number of likes: `{0} mengirim {n} like ke postinganmu` / `{0} dan {1} lainnya mengirim {n} like ke postinganmu`.
  - `{n}` = for each person in this notification, their normal like **if they gave it since this notification started** (counted **at most once**, however often they un-like and like again) + their combo likes received since this notification started. Likes already reported in an earlier notification aren't counted again (Albar, 2026-12-15).
  - For a notification created before V1.6.2 and still unread, `{n}` starts from its current number of likers.
  - `{1}` keeps counting **people**, as today. Automated likes count toward `{n}` and `{1}` the same way they count toward `{1}` today.
  - `{n}` uses the like-count format (≥ 10,000 → e.g. "12.3K"). English uses "1 like" when `{n}` = 1.
  - The rest of the copy is in Appendix A.
- **Push:** at most 1 push per post per 10 min, under the existing "Suka" switch. No new switch. The push text is a snapshot of the notification when the push is sent; the in-app notification keeps updating.
- **Never rolled back:** un-liking doesn't change notifications, as today.
- **Old apps:** `[DEV]` (OQ-6) check whether the text is rendered by the server or by an app template. If it's an app template, old apps keep showing "menyukai postinganmu" without `{n}`. That's accepted.

**Acceptance**
- **AC50** Dimas has an unread like notification with 2 new likers (1 normal like each). Putri, heart off, holds his post until the counter shows +30 → one notification "Putri dan 2 lainnya mengirim 33 like ke postinganmu" (2 + 1 + 30); no new notification row.
- **AC51** Within that unread notification, Putri un-likes and likes again 3 times → `{n}` doesn't change.
- **AC52** Putri holds for 12 s → Dimas gets at most 1 push for it.
- **AC53** Dimas has the "Suka" push switch off → no push; the in-app notification still updates.
- **AC54** Unread notification with 2 normal likes and no combo → today's text "… menyukai postinganmu".
- **AC55** Dimas opens the notification 1 s after Putri's hold starts → the rest of that hold still goes into the same notification, which shows unread again; no second row.
- **AC56** Dimas has read the notification; Rina sends a normal like later → a new notification row, as today.
- **AC56a** Putri liked the post last week and Dimas has read that notification. Today she sends 30 combo likes → a new notification "Putri mengirim 30 like ke postinganmu", not 31.
- **AC57** Putri un-likes after her combo → Dimas' notification doesn't change.

### FR-463: Liker list

- **One row per liker**, ordered as today.
- A **"×N" badge** on the row of anyone with combo likes, where N = their normal like (0 or 1) + their combo likes.
- No badge for someone with only a normal like.
- The badge is visible to whoever can see the liker list today.
- **Un-liked but has combos:** they stay in the list with "×N" (combo only), and their heart state isn't shown (Albar, 2026-12-14).
- **Position:** each liker keeps the position of their **first** like, normal or combo. Un-liking or sending more combo likes doesn't move them, so the list never reshuffles (Albar, 2026-12-14). `[DEV]` Today an un-like deletes the `content_likes` row and its time. Store the first-like time per (user, post) and keep it while the user is still a liker, so the position survives.

**Acceptance**
- **AC58** Putri with 1 normal + 30 combo → one row "Putri ×31".
- **AC59** Putri un-likes → still one row, "Putri ×30", in the same position.
- **AC60** The list's ×N values plus 1 for each badge-less row add up to the like count.

### FR-464: Ranking, heat and other counters count people

Combo likes add to the **like count** only, plus the two things that read it (profile "Suka" and the auto-like check). Everything else that ranks, scores, rewards or counts uses **likers** (people), or ignores combo likes entirely (Hex, 2026-12-10; Albar 2026-12-14 for the un-like case). Windowed counts use **new likers in the window** (§3).

| Consumer | Rule after V1.6.2 |
|---|---|
| Home feed interaction rate (Feed Ranking PRD FR-376) | "People who liked" = real new likers since the later of V1.6.2's backend launch and the post's publish time, the author excluded, as that PRD defines. Combo likes never add. |
| Home feed interaction score (still used until 200 posts are verified, FR-376) | Likes part = likers. |
| Home feed quality pool (FR-379) and backfill pool 补位池 (FR-381) | By interaction rate as above. Where they still rank by total interactions, likes part = likers. |
| Home feed 3-day "already interacted" filter | A combo counts as a like interaction. The 3 days run from the user's **latest** like, comment or combo on the post. |
| Topic heat (7-day interactions) | Likes part = people who **became** likers inside the window (their first like, normal or combo, falls in the window). Not like rows. |
| Topic Populer sort | Likes part = likers. |
| Pet recommendation | No change: already counts real people. |
| Ops activity heat | No change: already counts people. |
| Follow suggestions (likes received in 30 days) | Counts new likers in the window. |
| Growth points `LIKE_GIVEN` / `LIKE_RECEIVED` | Only the normal like earns points, as today (once per person per post). Combo likes earn nothing. |
| First-like milestones, newbie tasks ② and ④ | Triggered by the normal like (including the heart turning on from a long-press). Combo likes add nothing. |
| Auto-like (fewer than 5 likes at 36–60 h) | No change: it still checks the like count users see (Albar, 2026-12-14). A post with combo likes looks liked to its author, so auto-like is less needed. |
| Profile "Suka" | Includes combo likes (FR-457). |
| Daily report | The like row counts new likers that day (real users). No new row (Albar, 2026-12-14). |
| Any other reader found by dev (FR-459 reader list) | Counts likers unless this table says otherwise. |

- **A liker** = a person with a normal like **or** ≥ 1 combo like. A user who un-likes but has combo likes stays a liker (AC62).

**Acceptance**
- **AC61** A post with 3 likers, one holding 50 combo likes → home interaction score, quality pool, topic heat and Populer use 3, not 53.
- **AC62** Putri un-likes but keeps 30 combo likes → she still counts as 1 liker in every consumer above.
- **AC63** Putri sends 50 combo likes → no growth points beyond the normal like's, for her or the author.
- **AC64** Putri combo-likes a post on Home → it's filtered from her Home feed for 3 days, the same as after a normal like.
- **AC64a** Putri liked a post 10 days ago and combo-likes it today → it's filtered from her Home feed for 3 days from today.
- **AC65** A new user's first post gets its first like from a combo (heart turns on) → the "first like received" milestone and newbie task ② fire once; the sender's newbie task ④ fires once.
- **AC66** Dimas gets 1 liker with 50 combo likes in 30 days → follow suggestions count 1 like received, not 51.

### FR-465: Old app versions

"Old app" means any version below 1.6.2.
- The existing like-count field returns the **total** (normal + combo), so old and new apps show the same number (Albar, 2026-12-14).
- Old apps can't send combo likes. On old apps, long-press still opens Report.
- Un-like on an old app removes only that user's normal like, the same as on new apps. Their combo likes (sent earlier from V1.6.2+, on any device) stay.
- No forced update. `minSupportedVersion` doesn't change.
- **Old-app liker lists:** old apps get the same rows and simply don't show the "×N" badge. `[DEV]` Check that an extra field doesn't break old parsing: add fields, never change existing ones. `[DEV]` Check whether the old liker list shows a count in its header. If it does, it shows the total above fewer rows; that's accepted for old apps.

**Acceptance**
- **AC67** The same post on V1.5.6 and V1.6.2 → same like count.
- **AC68** Un-like on V1.5.6 for a user with 30 combo likes → count −1; combo stays 30.
- **AC69** The V1.5.6 liker list opens without errors.
- **AC70** Long-press a Home card on V1.5.6 → Report opens, as today.

### FR-466: Tracking

Self-built tracking (not PostHog). Every event carries the user id (or guest device id), post id and surface.

| Event | When | Extra fields |
|---|---|---|
| `post_like_tapped` (existing) | The heart turns on because of a long-press (combo start or a hold at the cap) | new `trigger` value `combo` |
| `post_combo_like_sent` | Each combo ends | `entry` (`content` = image area / `heart`), `count_this_hold`, `user_total_after`, `reached_cap` (bool), `hold_ms` (from t0), `end_reason` (`lift` / `scroll` / `post_moved` = the post moved away from the finger / `background`, which includes a system dialog) |
| `combo_guide_shown` | Discovery overlay shown | `nth` (1–3), `is_guest` |
| `combo_guide_closed` | Overlay closed | `method` (`ok` / `tap_outside` / `back` / `system`), `visible_ms` |
| `combo_notice_shown` | Combo notice shown | none |
| `login_prompt_shown` (existing) | Guest long-press | `entrySource = combo_like` |

All fields are the app's own values. Counts that matter (SM-1, SM-3) come from the business DB. If the app is killed mid-hold, no `post_combo_like_sent` fires.

**Acceptance**
- **AC71** A hold of 3 s past t0 → exactly one `post_combo_like_sent` with `count_this_hold` = 25 (±1).
- **AC72** Guest long-press → `login_prompt_shown` with `entrySource = combo_like`.

### AB-130: Admin content detail shows the split

- **Content management list:** the like-count column keeps showing the **like count** (total, the same as the app). Sorting by it sorts by the total.
- **Detail drawer:** the likes row shows `Likes: {total} (normal {nl} · combo {c}) · People: {p}`. "Likes" is the row's label and appears once. Shown in the admin's current language (zh / EN / ID; copy in Appendix A).
  - `normal` + `combo` always add up to `total`.
  - `normal` = normal likes, including automated ones.
  - `combo` = total combo likes.
  - `People` = likers who are real users (automated accounts excluded), including people who un-liked but still have combo likes. So `People` can be lower than `normal` (auto-likes) or higher (combo-only likers).
- No new page and no new permission: whoever can open the detail drawer today sees it.
- The combo cap isn't shown or editable in admin (OQ-3).

**Acceptance**
- **AC73** 9 real likers, all with a normal like, and 303 combo likes → the list shows 312; the drawer shows "Likes: 312 (normal 9 · combo 303) · People: 9".
- **AC74** A post with no combo likes and 12 real normal likes → "Likes: 12 (normal 12 · combo 0) · People: 12".
- **AC75** 1 normal liker + 1 user who un-liked but has 30 combo likes → "Likes: 31 (normal 1 · combo 30) · People: 2".
- **AC76** 5 auto-likes + 2 real normal likes → "Likes: 7 (normal 7 · combo 0) · People: 2".
- **AC77** Sort the Content management list by likes → ordered by the total.

### Cross-cutting: animation, performance and accessibility

- **Feel** `[DESIGN]`: continuous positive feedback for the whole hold, so holding longer feels rewarding. It should feel like the same family as the existing double-tap like (a heart flies from the finger to the heart button), with clearly more going on. The double-tap animation itself doesn't change.
- **One Rive scene per card**, emitting many elements. **Never one Rive instance per heart** (the V1.5.4 iOS crash). Create the scene when the combo starts and release it about 1 s after the combo ends, the same way the double-tap animation is handled now.
- **Visual direction** `[DESIGN]`: hearts, claps, paws or something else that suits a pet community. The designer brief is in Appendix B.
- **Chosen still design (UI step 3, Albar 2026-12-14; stays open until Ihsan's animation arrives):** the "love meter".
  - The combo counter sits inside a heart above the finger (or above the heart button) that fills by area as the combo grows. It is full at the cap, with a halo the moment it gets there.
  - The stream mixes hearts and paw prints. Part of it flies into the heart button, which glows (same direction as the double-tap heart).
  - Suggested split: the love meter is a native view, and Rive only does the stream and the heart-button catch. This keeps the meter with Reduce Motion on or when the asset fails. Settle it with Ihsan and dev in Appendix B.
- **Reduced motion:** with the system Reduce Motion setting on, a simpler version plays (no particle stream; the love meter and heart state only). `[DESIGN]`
- **Fallback:** if the `.riv` asset fails to load, the combo still works with no animation. The counter and count still update.
- **If the animation isn't ready for 12-31:** OQ-8 `[Hex]`.
- **Smoothness:** stays smooth while it fires 8 times a second on low-end Android. `[DEV]` Before dev starts, name the low-end test device and the frame budget (share of frames over 16 ms during a 10 s hold, measured with Flutter DevTools).
- **Rive handoff:** once the design is chosen, fill in Appendix B's table in this PRD before dev starts.

**Acceptance (QA cases from the handoff)**
- **AC78** Hold 10 s or more on the named low-end device → frames over 16 ms stay within the budget dev set; the counter stops at the cap.
- **AC79** Scroll mid-combo → the combo ends cleanly; no leftover animation on other cards.
- **AC80** Send the app to the background mid-combo → the combo ends; sent likes are kept; no animation is stuck on return.
- **AC81** Combo on two cards one right after the other → each card's animation plays and is released.
- **AC82** Named low-end Android device → share of frames over 16 ms during a combo is no worse than during the double-tap animation.
- **AC83** iOS: 50 combos across different posts in one session → memory (Xcode memory gauge; baseline = after 10 s idle on Home) returns to baseline ± 50 MB after the animations release; no crash.
- **AC84** Reduce Motion on → the simple version plays; the overlay shows a still image.
- **AC85** Rive asset missing → combo likes still send; the counter and count update.

## 6. Non-goals

- **Web:** the website shows no posts or like counts (Albar, 2026-12-14).
- Combo likes on comments, post detail, the lightbox or promo cards.
- Taking back combo likes, in any form.
- The rejected single-like-type design in §1.
- An admin setting for the combo cap (OQ-3).
- A notice that Report moved to "⋯" (Albar, 2026-12-14).
- A new "⋯" button on card types that don't have one (OQ-4).
- Practising inside the overlay, or the overlay sending likes.
- A new notification type, a new push switch, or a separate "combo" notification.
- Top-fan rankings, badges for fans, or any reward for sending combo likes.
- Changing the double-tap like or its animation.

Ideas raised for later go to the Roadmap backlog, not this PRD.

## 7. Success

All figures use the full calendar month after release (January 2027) unless the metric names its own dates. Only real (non-automated) logged-in accounts count. **Active** = a logged-in user with at least 1 app session event in the period (tracking DB). The baseline period is 2026-12-07 to 12-30 (§1).

**Primary**
- **SM-1 Combo reach:** the share of active users on V1.6.2+ who sent ≥ 1 combo like in January 2027. **Target ≥ 10%** (Albar, 2026-12-14; provisional until the §1 baseline is in). Numerator: distinct users with at least 1 hold record in January (business DB, FR-459). Denominator: active users in January on V1.6.2+ (tracking DB, `users.last_app_version`). Validates FR-456 and FR-460.

**Secondary** (watched, no target)
- **SM-2 Overlay → try:** of the users first shown the overlay from Jan 1 to 24, the share who sent a combo within 7 days of that first showing (`combo_guide_shown` → business DB hold records). Validates FR-460.
- **SM-3 Repeat use:** of users who sent their first combo from Dec 31 to Jan 24, the share who send another combo between 7 days after their first and Jan 31 (business DB hold records). Shows whether it's fun or a one-off.
- **SM-4 Liking reach:** the share of active users who liked anything (normal or combo) from **January 1 to 24**, compared with the §1 liking-reach baseline (December 7 to 30). Both periods are 24 days, because a longer period always reaches more people. It should not drop. (The baseline can't be split by app version; compare all versions in both periods.)
- **Author side:** whether authors value combo likes isn't measured in V1.6.2.

**Counter-metrics (do not optimise)**
- **SM-C1 Reports:** Feed reports per 1,000 active users per day, January vs the baseline period, all app versions in both (business DB report records). A drop of more than 30% suggests the Report move hurt and should be revisited. Always show the raw report counts next to the rate: about 140 people browse Home a day, so a few reports can move it by 30%. Counterbalances FR-456's Report change.
- **SM-C2 Combo then report:** the share of combos where the same user reports the same post within 10 min (`post_combo_like_sent` × business DB report records). These are most likely "I meant to report". Watch the trend.
- **SM-C3 Count inflation:** of posts created in January with ≥ 3 likers (posts average 1.39 likes in 48 hours, so ≥ 10 would leave almost none), the share where combo likes are more than 3× the likers, as of Jan 31 (business DB). A high share means the shown count says little. Counterbalances SM-1: don't push combo by raising the cap.
- **SM-C4 Overlay annoyance:** the median `visible_ms` of `combo_guide_closed`. Under 1 s means people dismiss it without looking. Counterbalances SM-2.

## 8. Open questions

| # | Question | Owner | Albar's recommendation |
|---|---|---|---|
| OQ-1 | Overlay vs other popups on the same Home Feed visit: which wins? | `[Hex]` | Overlay waits its turn; never stacks; only real showings count. |
| OQ-2 | At the cap, what does the user see while still holding? | `[Hex]` `[DESIGN]` | Animation keeps playing per the designer; the counter shows +50 and the user can tell nothing more is added. UI step 3 draws the full love meter with a halo plus the at-cap line; a full heart reads without the line if Hex drops it. |
| OQ-3 | Should the combo cap be editable in admin? | `[Hex]` | No: fixed at 50 in server config. Hex to know when confirming 50: posts average 1.39 likes in 48 hours, so one full combo is far above a normal post's count (FR-456, SM-C3). |
| OQ-4 | For topic, search and Diary cards: what does long-press do today, and where is Report? | `[DEV]` | Combo works on all 5 card types. A card type left without Report on the card keeps Report via post detail; no new "⋯" this release (Albar, 2026-12-14). |
| OQ-5 | Backend: where combo totals are stored, the reader list, and where my combo total and the cap are delivered. | `[DEV]` | Store combo likes outside `content_likes` as a per-user-per-post total plus one record per hold with its time; return my combo total and the cap with the like state (FR-457, FR-459). |
| OQ-6 | Is the like notification text rendered by the server or by an app template (old-app behaviour)? | `[DEV]` | Either is fine (FR-462). |
| OQ-7 | Animation direction and Rive details (Appendix B). | `[DESIGN]` Ihsan | Brief sent from Appendix B. |
| OQ-8 | If the full animation isn't ready for 12-31: ship combo with the simple (Reduce Motion) version, or hold the whole feature? | `[Hex]` | Albar left this to Hex (2026-12-14). |

## 9. Assumptions index

None open. All 7 draft assumptions were confirmed by Albar on 2026-12-14:
- Text-only cards: only the heart starts a combo (FR-456).
- Rate: 8 per second (FR-456).
- Profile "Suka" includes combo likes (FR-457).
- Overlay showing count per device ("has sent a combo" from the server) (FR-460).
- Combo notice seen-state per account (FR-461).
- Liker list: first like time (FR-463).
- Auto-like: checks the like count shown (FR-464).

## Appendix A. Copy (approved by Albar, 2026-12-14)

App screens are in Indonesian. The app's English UI uses the EN column.

| Where | Indonesian | English | Meaning (zh) |
|---|---|---|---|
| Overlay line | Suka banget? Tahan aja! Tekan lama foto atau ❤️ buat kirim like beruntun | Really love it? Just hold! Press and hold the photo or ❤️ to send combo likes | 特别喜欢？长按照片或 ❤️ 连续点赞 |
| Overlay button | Oke | Got it | 知道了 |
| Combo notice, line 1 (Albar, 2026-12-14) | +{n} like terkirim | +{n} likes sent ({n} = 1: "+1 like sent") | 已送出 +{n} 个赞 |
| Combo notice, line 2 | Like beruntun nggak bisa ditarik lagi ya | Combo likes can't be taken back | 连击点赞不能撤回哦 |
| At cap (only if OQ-2 needs text) | Udah maks {cap} like nih | That's the max: {cap} likes | 已经到 {cap} 个上限了 |
| Notification, 1 person | {0} mengirim {n} like ke postinganmu | {0} sent {n} likes to your post ({n} = 1: "sent 1 like") | {0} 给你的帖子点了 {n} 个赞 |
| Notification, several | {0} dan {1} lainnya mengirim {n} like ke postinganmu | {0} and {1} others sent {n} likes to your post | {0} 和其他 {1} 人给你的帖子点了 {n} 个赞 |
| Liker list badge | ×{N} | ×{N} | ×N |
| Admin drawer (admin UI in zh / EN / ID; Albar 2026-12-15) | Suka: {total} (biasa {nl} · kombo {c}) · Orang: {p} | Likes: {total} (normal {nl} · combo {c}) · People: {p} | 点赞：{total}（普通 {nl} · 连击 {c}）· 人数：{p} (this is the admin's Chinese UI text) |

## Appendix B. Animation: designer brief and Rive handoff

**Brief for Ihsan (Indonesian, ready to forward).** This is Hex's brief from the handoff, updated with the rate, the cap of 50, where the press works, and the discovery overlay.

> ### 1.6.2 Like Beruntun di Feed: Brief Animasi
>
> **Latar Belakang**
> Kami dapat masukan dari pengguna: mereka ingin cara nge-like yang bisa ditekan terus untuk menunjukkan rasa "suka banget", mirip seperti tap layar terus-menerus di live streaming sampai muncul banyak hati. Saat ini Feed hanya punya like dengan double tap, dan setiap orang hanya bisa memberi 1 like, jadi tingkat sukanya tidak tersampaikan.
>
> **Fiturnya Seperti Apa**
> - Tekan dan tahan foto di kartu Feed, atau tekan dan tahan tombol hati, untuk memberi like secara beruntun (kartu tanpa foto: hanya tombol hati). Semakin lama ditahan, semakin banyak like-nya: sekitar 8 like per detik, maksimal 50 per orang per postingan.
> - Like beruntun adalah tambahan di luar like biasa:
>   - Like biasa (tombol hati): 1 per orang, bisa dibatalkan.
>   - Like beruntun: sekali terkirim, tidak bisa ditarik kembali.
>   - Angka like yang tampil di postingan = total keduanya.
> - Kalau pengguna belum menekan tombol hati lalu langsung like beruntun, tombol hati juga ikut menyala.
>
> **Tujuan Animasi Ini**
> 1. **Seru dan memuaskan**: selama ditahan, harus ada feedback positif yang terus-menerus, supaya pengguna betah menahan lebih lama.
> 2. **Tahu sudah kasih berapa**: pengguna bisa merasakan bahwa dia sedang mengirim banyak like, dan bisa melihat jumlahnya.
> 3. **Serasi dengan like double tap**: animasi like double tap yang sekarang tidak diubah (hati terbang dari jari ke tombol hati). Like beruntun harus terasa satu keluarga dengannya, tapi jelas lebih "banyak" dan lebih meriah.
> 4. **Tahu tidak bisa ditarik kembali**: setelah pertama kali like beruntun, beri tahu pengguna dengan cara yang tidak mengganggu bahwa "like beruntun tidak bisa ditarik kembali". Cukup muncul sekali.
>
> **Saran Bentuk Visual**
> Yang muncul tidak harus hati. Bisa tepuk tangan, jejak kaki (paw), atau animasi kecil lain yang cocok dengan komunitas hewan peliharaan. Silakan bebas berkreasi. Boleh juga eksplorasi beberapa arah, nanti kita pilih bareng.
>
> **Kondisi yang Wajib Ada**
> - Mulai like beruntun, selama ditahan, dan saat dilepas.
> - Mencapai batas: setiap orang maksimal 50 like beruntun per postingan. Saat mencapai batas, pengguna harus paham bahwa "sudah tidak bisa ditambah lagi". Kalau sudah di batas lalu menekan lama lagi, keadaan "sudah maks" muncul sebentar.
> - Petunjuk "tidak bisa ditarik kembali" setelah like beruntun pertama.
> - Kalau pengaturan sistem "Kurangi Gerakan / Reduce Motion" aktif, perlu versi yang lebih sederhana.
> - **Baru:** saran pola getaran (haptic) selama ditahan dan saat mencapai batas. Ringan saja, jangan satu getaran kuat untuk setiap like.
> - **Baru:** kalau tombol hati tidak terlihat di layar (misalnya tertutup bar bawah), efeknya hanya naik ke atas, tidak ada yang terbang ke tombol hati.
> - **Baru:** overlay panduan untuk pengguna yang belum tahu fitur ini: layar jadi gelap, satu kartu tetap terang, animasi tangan menekan lama kartu itu sampai like beterbangan, satu kalimat pendek dan tombol "Oke". Kalau Reduce Motion aktif, overlay pakai gambar diam.
>
> **Batasan Teknis** (batasan wajib dari tim developer)
> - Dibuat dengan Rive, sama seperti like double tap yang sekarang.
> - Semua efek harus dalam satu animasi. **Tidak boleh membuat instance animasi terpisah untuk setiap elemen.** Sebelumnya di iOS pernah terjadi memori grafis penuh dan aplikasi crash.
> - Selama ditahan, animasi akan dipicu terus-menerus dengan cepat (sekitar 8 kali per detik). Pastikan tetap lancar di HP Android kelas bawah.
>
> **Yang Kami Harapkan Darimu**
> - Konsep animasi: boleh kirim arah atau beberapa opsi dulu, kita lihat bareng lalu dikembangkan.
> - Setelah konsep fix, baru diskusi dengan developer soal penamaan dan parameter Rive untuk integrasi.

**Rive handoff (fill in once the design is chosen)** `[DESIGN]` `[DEV]`

| Item | Value |
|---|---|
| `.riv` file | TBD |
| Artboard / state machine | TBD |
| Runtime inputs (name, type, default, range) | TBD, e.g. a trigger per combo like, a bool for "at cap", a bool for "heart button visible" (off = stream only rises, FR-456) (UI suggests the love meter and its number stay native; see Cross-cutting) |
| Safe to fire triggers repeatedly at 8/s? | TBD |
| Events out (e.g. "landed") | TBD |
| Reduced-motion variant | TBD |
| Overlay hand animation | TBD (same file or separate) |
| Haptic pattern (holding, at cap) | TBD: Ihsan suggests, dev confirms what iOS and Android support (FR-456) |
| Fallback if the asset fails | No animation; counter and count still work (Cross-cutting, AC85) |

## Appendix C. Lines for `2.数据算法/` (Hex to commit)

The folder is `PetGo/2.数据算法/` in the PetGo repo (the handoff calls it `TailTopia/2.数据算法/`).

- **首页推荐算法.md:**
  - 「1.6.2 起：互动率 E 里的「不同的真人点赞人数」= 从 max(T0, 发帖时间) 起新增的真人点赞人数（第一次普通赞或连击落在这段时间内的去重用户，不含作者本人），连击赞的个数不计入；取消普通赞但仍有连击赞的用户仍算 1 人。冷启动期间的旧互动量公式同理，「赞」= 点赞人数。」
  - 「1.6.2 起：优质池（FR-379）和补位池（FR-381）按互动总量补的部分，「赞」同样 = 点赞人数。」
  - 「1.6.2 起：3 天互动冷却里，连击赞算一次点赞互动，从最近一次点赞、评论或连击起算。」
- **话题热度算法.md:** 「1.6.2 起：互动量中的点赞 = 窗口内新增的点赞人数（该帖第一次点赞或连击落在窗口内的去重用户；取消后再点不算新增；话题按帖子加总），不再按点赞行数；连击赞不计入。」
- **宠物推荐算法.md:** 「1.6.2：连击赞不计入，仍按真人点赞人数。」
- **Topic Populer sort:** 「1.6.2 起：累计点赞 = 点赞人数」. Hex to decide which doc records it.
- **Data definitions (for anyone who queries likes):** 「1.6.2 起：`content_likes` 行 = 普通赞；帖子点赞数 = 普通赞 + 连击赞；连击赞另存，不在 `content_likes`。」

## Appendix D. Handoff open points (handoff §4) → answers

| # | Open point | Answer | Where |
|---|---|---|---|
| 1 | Combo cap | 50 per user per post, atomic; at-cap behaviour OQ-2 | FR-458 |
| 2 | Sending to the server | Batch on lift + every ~2 s with hold id + running total; retry once; drop silently | FR-459 |
| 3 | Author notifications | Existing merge + total "mengirim {n} like"; same push limit and switch | FR-462 |
| 4 | Liker list | One row per person, "×N" badge | FR-463 |
| 5 | Where combo works | Everywhere double tap works | FR-456 |
| 6 | Guests | Login prompt, as with double tap; guests see the overlay | FR-456, FR-460 |
| 7 | Old apps | Same field shows the total; un-like removes 1; no forced update | FR-465 |
| 8 | Admin | Drawer split (AB-130); cap not editable (OQ-3); no new permission | AB-130 |
| 9 | Web | Out of scope: the website shows no posts | §6 |
| 10 | Notice copy | Approved by Albar 2026-12-14 | Appendix A |
| + | Discovery (Albar) | Full overlay on the first Home Feed visit; up to 3 showings, at most 1 a day, until the user sends a combo | FR-460 |

## Change log

| Date | Change |
|---|---|
| 2026-12-14 | First draft (Albar, coaching session 12-11 to 12-14). |
| 2026-12-14 | Review round 1 (handoff check, rubric, engineer/QA review): combo likes stored outside `content_likes` + dev reader list; my combo total and cap from the server; atomic cap; hold id + running total; count never jumps back; speed check defined; Report wording limited to Home/Following per code, other card types per OQ-4; notification `{n}` counts each person's normal like once; home quality pool and 3-day filter rules; admin split "normal · combo · People"; baseline Dec 7–30 and "active" defined; rejected alternative restored; Hex's brief restored; new OQ-8 (animation late); ACs renumbered. |
| 2026-12-14 | Review round 2 (Albar): combo notice counts as seen only after 1 s visible, else repeats after the next lifted combo; no combo, overlay or notice with a screen reader on; deleted, banned or blocked users' combo likes follow today's normal-like rule; overlay lights the topmost eligible photo card, "visit" defined; ACs renumbered. |
| 2026-12-14 | Review round 3 (Albar + clear fixes): one hold = one notification; reporting doesn't remove combo likes (known cost in §2); daily-report "Combo likes sent" row cut; no decision dates on OQs. Also: t0 and combo-count formula (AC1 now +17); heart lift isn't a tap; per-post call order; only the held card updates per tick; overlay server-state, WIB clock, accepted reinstall quirk; "new liker in a window" defined; badge visibility; lowered cap keeps totals; `{cap}` in copy, EN singular; SM-2/SM-3/SM-C3 cohorts, SM-C1 per day all versions, SM-C2 redefined as combo-then-report, author side not measured; performance measurement method; demand source stated; §1 likes-per-post baseline dropped; ~20 new ACs; ACs renumbered to AC1–AC85. |
| 2026-12-14 | Polish (structure + prose): terms aligned with §3 ("Home Feed visit", "my combo total", "new likers", heart turned on by a long-press); count-format example fixed (12.3K, rounding `[DEV]`); overlay repeat timing, notification exception and notice-first-lift wording clarified; a tap on the notice only closes it; failed online request retries once right away; speed check measured from t0; "Active user" in §3; SM-4 renamed "Liking reach"; OQ-5 states its recommendation. No rule changes beyond these wording choices. |
| 2026-12-14 | After UI step 3 (Albar picked the bold version for all three key screens, receipt OK): the combo notice gains a first line "+{n} like terkirim" (FR-461, Appendix A, UJ-1, new AC46a); the chosen still design is the love meter, with a suggested native-meter / Rive-stream split (Cross-cutting, Appendix B); Reduce Motion keeps the love meter; OQ-2 notes the full-heart cap state. The animation itself stays open until Ihsan delivers (OQ-7). |
| 2026-12-15 | Admin drawer copy in all three admin languages (Appendix A): Indonesian uses "kombo" for combo (Albar), Chinese "连击". |
| 2026-12-15 | Posts only partly on screen (Albar): no minimum visible size to start a combo; "the card leaves the screen" replaced by "the post moves and the finger is no longer on its image or heart button"; animation and love meter drawn above the feed, between the two bars; love meter goes below the finger when there's no room above; stream only rises when the heart button is hidden (FR-456, AC4 changed, new AC4a–AC4c). Wording aligned in FR-461; Appendix B gets one brief line and one Rive input. |
| 2026-12-15 | Discovery overlay card rule (Albar): "topmost fully visible card" replaced by "author row + at least 160 dp of the photo visible above the bottom bar", because square and tall photos don't fit below the entry row and banner (FR-460, AC45 reworded, new AC45a–AC45b). |
| 2026-12-15 | Review round 4 (cross-check of PRD, both decks and Hex's Feed Ranking PRD; Albar took all recommendations): one record per hold with its time (FR-459, OQ-5, AC27a); overlay checks once the feed has loaded and skips the visit if the user is already scrolling (FR-460, AC45c–AC45d); combo notice shows only after the server confirms, and `{n}` = my combo total (FR-461, AC46b–AC46c, AC47 wording); `{n}` in notifications leaves out likes already reported (FR-462, AC56a); love meter position when holding the heart and near screen edges (FR-456, AC4d); scroll distance for dev to set (AC8a); ranking rows and Appendix C use the Feed Ranking PRD's terms and add the backfill pool (FR-464, AC64a); SM-4 compares equal 24-day periods, SM-C1 shows raw counts, SM-C3 from 3 likers; like averages noted for the cap (OQ-3); haptics added to Ihsan's brief; `end_reason` `offscreen` → `post_moved`; admin row label once, in three languages. |

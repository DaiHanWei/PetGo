---
title: "Feed Combo Like"
status: final
created: 2026-12-11
updated: 2026-12-20
---

# PRD: TailTopia Pet App — Feed Combo Like (V1.6.2)

## 0. About this document

- **What this is:** on Feed cards, users can **press and hold** to send likes non-stop ("combo likes"), like tapping the screen in a live stream. Combo likes sit **on top of** the normal like:
  - The heart still gives 1 normal like per user, which can be undone.
  - Combo likes can't be taken back.
  - There's **no limit** on how many combo likes a user can send to a post (Hex, 2026-12-17).
  - The like count on a post shows normal likes + combo likes.
  - Ranking and heat keep counting **people**, not combo likes.

  New users learn the gesture from a full-screen discovery overlay. Where long-press opens Report today (Home, Following, topic and search cards), it now starts a combo instead; Report stays in the card's "⋯" menu.
- **Who it is for:** product (Albar, Hex), backend and app developers, design (Ihsan, for the combo animation and the overlay), QA.
- **Release:** V1.6.2 (planned 2026-12-31).
- **Source:** Hex's handoff "Feed Combo Like (V1.6.2)" (2026-12-10, `Tailtopia-cowork/Task/1-6-2 Feed Combo Like handoff.md`), from Roadmap 1.6.2 "Feed 长按连击点赞" ("Feed long-press combo like"). The agreed direction (handoff §2) is kept as is. Albar decided the handoff's 10 open points and added the discovery overlay (coaching session, 2026-12-11 to 12-14). Appendix D maps each open point to its answer.
- **Code baseline:** `petgo-platform` `origin/dev_1.6.0` (`3f3609643`, checked 2026-12-17). Facts in §4 marked "code" were checked there; the first draft used `dev_1.5.6` and the PetGo docs.
- **Numbering:** **FR-456 to FR-466**, **AB-130**, **AC1 to AC85** (ACs added after the numbering was fixed carry a letter, e.g. AC4a). Reserved but unused: FR-467 to FR-469 and AB-131 to AB-134. At final, grep the repo for these IDs and write back the next free number.
- **Merge order:** the home feed ranking branch merges **first**. This branch then changes its "people who liked" count to likers (FR-464), because that branch counts `content_likes` rows only and would miss people who un-liked but still have combo likes.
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
   - the liker list always explains the number, because its "×N" badges show where the extra likes come from (FR-463).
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
  1. On her first Home Feed visit the screen dims, and a hand animation in the middle shows a press-and-hold with balloons lifting off, with the line "Suka banget? Tahan aja! Tekan lama foto atau ❤️ buat kirim like beruntun", and a second line saying combo likes can't be taken back. She taps "Oke" (FR-460).
  2. A few cards later she sees Dimas' corgi wearing a tiny raincoat, with 21 likes. She presses and holds the photo.
  3. The heart button lights up (her 1 normal like). A heart charges under her finger, then balloons start lifting off, one per like, and gather into a bouquet tied to her finger; a counter pops "10 like", "20 like", "30 like". The like count on the card climbs with it.
  4. She lifts her finger. The balloons fly into the heart button, and a "+30 like" bubble rises from it and pops. Then a small bubble by the heart says "Like beruntun nggak bisa ditarik lagi ya" and fades by itself (FR-461).
- **Climax:** the card now shows 52 likes, 31 more than before she started. She can see that she gave a lot, not just one.
- **Resolution:** her 31 likes (1 normal + 30 combo) are saved, even if she closes the app right away (FR-459).
- **Edge cases:**
  - However long she holds, likes keep being added; there's no maximum (FR-458).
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
  2. The detail drawer shows "312", "normal 9 · combo 303", "People: 9" (AB-130).
- **Resolution:** she can tell a popular post from one pushed up by a few fans.

**Edge case (Report habit):** some users long-press a card to report it. After the update, that gesture sends combo likes instead, and they can't be taken back. If the post is one they wanted to report, the author also gets "X mengirim N like ke postinganmu" for it. Reporting the post afterwards doesn't remove those combo likes. Albar accepted this cost: no notice is added, because Report is rare and "⋯" is on every card that loses it (2026-12-14). SM-C1 and SM-C2 watch it.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Normal like** | The existing like: 1 per user per post, toggled with the heart button, added by double tap, or turned on by a long-press (a combo start). Can be undone. Stored as a `content_likes` row, as today. |
| **Combo like** | One like sent by pressing and holding. Per user per post, combo likes only go up, never down. Stored outside `content_likes` (FR-459). |
| **Combo** | One continuous press-and-hold that sends **at least 1** combo like, from the first combo like to finger up (or cancel). A hold from which the server accepts nothing isn't a combo: it doesn't stop the overlay, show the notice or count for SM-1. "Sent" means the server accepted at least 1. |
| **My combo total** | The viewer's own combo likes on a post (0 or more, no maximum). |
| **Like count** | The number shown on the card and post = normal likes + combo likes. Same field old apps read. |
| **Liker** | A person who has a normal like **or** at least 1 combo like on the post. Ranking and heat count likers. |
| **New liker in a window** | A user whose **earliest** like on the post (normal or combo) falls inside the window. Re-liking after an un-like doesn't make someone new. Per-topic figures add up over the topic's posts. |
| **Active user** | A real (non-automated), logged-in user with at least 1 app session event in the period (tracking DB). |
| **Combo counter** | The label that pops every 10 combo likes during a hold ("10 like", "20 like" …): the combo likes of **this hold** so far. Drawn by the animation file. |
| **Release bubble** | The "+N like" bubble that rises from the heart button after a hold ends: N = the combo likes of that hold. Drawn by the animation file. |
| **Discovery overlay** | Full-screen dimmed guide that teaches the gesture (FR-460). |
| **Combo notice** | One-time bubble after the first combo, saying that combo likes can't be taken back (FR-461). |
| **Supported surface** | A card type or page where combo works (FR-456). |

## 4. What exists today

Sources: Hex's handoff §3 (code, `dev_1.5.6`) and PetGo docs (main `13a7d2e`).

| Item | Today |
|---|---|
| Like model | Liked / not liked per user per post (`post_like_state.dart`, `PostLikeStore.toggle`). The API is `POST/DELETE /api/v1/content-posts/{id}/like` and is idempotent. Rows live in `content_likes`; automated likes are flagged `is_automated`. There's no per-user count. |
| Double-tap like | Code: works on the image area of feed cards (Home Discover, Home Following, topic feed, search results), Diary cards **and post detail** (added in V1.5.4; a single tap there opens the lightbox). Not on promo cards, text-only cards or the lightbox. No minimum visible size. Double tap only likes, never un-likes. The tap window is 220 ms (`post_image_tap_area.dart` + `feed_tap_arbiter.dart`). Liking your own post sends no notification. |
| Long-press | Code: long-press opens Report on **Home Discover, Home Following, topic feed and search result** cards, on both the image and the text below it (`masonry_card.dart`). All four also have "⋯" → Report. Diary cards and post detail images have no long-press action today. Long-press uses Flutter's default, 500 ms, the same on iOS and Android, and cancels a pending single tap. The browsing-history list ("Riwayat") has its own long-press menu and no double tap; it isn't touched. |
| Like animation | `like_effect_overlay.dart`, `assets/rive/like.riv`: artboard `LikeOverlay`, state machine `Like`, trigger `burst`, event `landed`. A heart flies from the finger to the heart button, the button bounces, and there's a light haptic. |
| iOS memory lesson | V1.5.4 crash: each `RiveWidget` holds about 3 card-sized GPU surfaces. 23 likes ≈ 533 MB, and iOS killed the app. Fix: create the Rive scene only while playing, and release it about 1 s after. |
| Guest | Guest double tap opens the login prompt, with no animation and no haptic. The like isn't applied after login (`entrySource = double_tap_like`). |
| Like count format | A post's like count is shown in full, not shortened (code). The app already has a shortener, `formatCompactCount`, used for profile numbers: below 1,000 the full number; from 1,000 "K", from 1,000,000 "M"; one decimal, rounded down; decimal comma in Indonesian ("1,2K"), point in English ("1.2K"). The like state is held once per post and written back to every list. |
| Liker list | Tap the count to open it. One row per person, newest first. Automated likers appear in it. Deactivated users and users the viewer has blocked are left out, but their likes stay in the count (code). |
| Like notification | Merges while unread: "{0} menyukai postinganmu" / "{0} dan {1} lainnya menyukai postinganmu" (key `LIKE:POST:{id}`). Once read, a new like starts a new notification. At most 1 push per post per 10 min. Un-liking doesn't roll back notifications. The text is rendered by the server in id / en / zh. The "Suka" push switch (type `CONTENT_LIKED`) controls push only; the in-app list still updates. |
| Ranking and heat | Home feed: the interaction score, the quality old-post pool and the 3-day "already interacted" filter all use likes (today a like-row count). The V1.6.2 change counts likes + comments once per person. Topic heat and Topic Populer count like rows. Pet recommendation and ops-activity heat count real people. Follow suggestions rank by likes received in the last 30 days. |
| Other like counters | Growth points `LIKE_GIVEN` / `LIKE_RECEIVED`: once per person per post, for life; un-liking takes them back. Others: the first-like milestones, newbie tasks ② and ④, the daily report like row, and profile "Suka" (the total likes a user's posts have **received**). |
| Admin | The Content management list has a like-count column. It can't be sorted by likes. With "按点赞时间" (by like time) selected, the column shows likes given inside the chosen dates instead, without automated likes, and rows are ordered by it. The CSV export has the same numbers. The detail drawer shows likes / comments / views. |
| Website | Shows no posts and no like counts (shop only). |
| Old apps | `minSupportedVersion` is never raised except for security or data-incompatibility problems. The server knows each user's app version from `users.last_app_version`. |

## 5. Features

### FR-456: Combo gesture

**Where it works (supported surfaces):** Home Discover, Home Following, topic feed, search result and Diary cards, and **post detail** (Hex, 2026-12-17), i.e. everywhere double tap works today. On the cards, combo also works on text-only cards via the heart (Albar, 2026-12-14). Not on promo cards or the lightbox.
- **Post detail:** long-press the photo, or the heart in the bottom bar. Tapping the photo still opens the lightbox, and swiping between photos works as today. The rules are the same as on cards; detail pages of text-only posts use the heart only.

Diary cards have no long-press today; it's added there for combo. `[DEV]` List the card media types in these feeds (single photo, multi-photo, video if any); video cards follow the image-area rule unless dev flags a conflict.

**How a combo starts:**
- Long-press the card's **image area**, or long-press the card's **heart button**.
- On text-only cards (which have no double tap), only the heart button starts a combo. A long-press on the text body does nothing (Albar, 2026-12-14).
- Tap and double tap work as today: tapping the heart toggles the normal like, and double-tapping the image adds a normal like. Lifting the finger after a long-press on the heart is **not** a tap: it never toggles the heart.
- **No minimum visible size** (Albar, 2026-12-15): a combo starts on any visible part of the image or heart button, however little of the post is on screen, the same as double tap.
- The long-press threshold is 500 ms on iOS and Android, as today (Flutter's default).
- **Heart button touch area:** on feed cards the heart's touch area is only about 20 × 20 dp today, too small to hold comfortably. Enlarge the long-press area to about 44 × 44 dp without moving anything on the card; it must not cover the like count, which opens the liker list. `[DEV]`

**While holding:**
1. **Heart:** when the long-press is recognised, if the heart is off it turns on. That is the user's 1 normal like (count +1).
2. **Combo likes:** when the long-press is recognised (t0), a heart charges for **0.8 s**; the first combo like is added at t0 + 0.8 s, then one every **125 ms** (8 per second) for as long as the finger stays down (timing from the animation file, Hex, 2026-12-18). Lifting before t0 + 0.8 s adds no combo like (the heart stays on, as the normal like). There's no maximum (Hex, 2026-12-17). After holding t seconds past t0 (t ≥ 0.8), the combo has sent floor((t − 0.8) × 8) + 1: 10 after 2 s, 42 after 6 s, 474 after 1 minute. For scale: real users' posts get 1.39 likes on average in their first 48 hours (11-23 to 12-04, Feed Ranking PRD), so one fan can lift a post's shown count far above other posts. That's accepted, because ranking counts people (FR-464); SM-C3 watches it.
3. **On screen:** the combo animation plays (balloons, 1 balloon = 1 combo like), the combo counter pops every 10 combo likes with this hold's total ("10 like", "20 like" …), and the card's like count rises in real time. On lift the balloons fly into the heart button and the release bubble shows "+N like" for this hold. Each hold starts the counter from zero; my combo total on the post still adds up across holds (FR-457).
4. **Haptics** (Hex, 2026-12-20), following the system haptics setting: one medium pulse at the first combo like, then one light pulse each time the combo counter pops (every 10 combo likes, about every 1.25 s). No pulse per like, none on lift.
5. **Counting:** the app counts combo likes with its own clock on the same grid (t0 + 0.8 s, then every 125 ms), so counting works even if the animation fails to load. The animation's `likeLaunched` / `likesStep` events are used only for haptics and to keep the picture in step.

**A combo ends when:**
- the finger lifts
- the finger moves enough to start a scroll (vertical feed scroll or a horizontal swipe on a multi-photo card). `[DEV]` Set the distance, the same on iOS and Android, and no smaller than the platform's own scroll threshold, so a small wobble during a long hold doesn't end the combo.
- the post moves and the finger is no longer on its image or heart button, e.g. a photo above it finishes loading and pushes it down (Albar, 2026-12-15). If the finger is still on the image or heart button, the combo continues.
- the app goes to the background or a system dialog appears

Combo likes already added stay.

**Combo counter and bouquet position:** decided by the animation file (Hex, 2026-12-18). The bouquet sits above the finger (or the heart button) and stays where the press started, even if the finger wobbles. The counter appears just above the bouquet, and the file keeps everything at least 16 dp inside the animation area.

**When only part of the post is visible** (Albar, 2026-12-15):
- **Layer:** the combo animation (counter and release bubble included) is one overlay above the feed, so the edge of the image or card never cuts it. `[DEV]` Size the overlay to the area **between the top bar and the bottom bar** (not the full screen); the file adapts to that size, so nothing covers either bar.
- **Heart button not visible** (e.g. under the bottom bar): on lift the balloons float up and fade, nothing flies into the heart button, and there's no release bubble.

**Who can't combo:**
- **Own post:** long-pressing your own post's image or heart does nothing. The heart still toggles your 1 normal like (Albar, 2026-12-14).
- **Guests:** long-press opens the login prompt. There's no animation or haptic, and nothing is applied after login, the same as guest double tap today (Albar, 2026-12-14). Tracking: FR-466.
- **Automated (virtual) accounts** never send combo likes. The server rejects combo requests from them.
- **Screen reader on** (TalkBack / VoiceOver): long-press doesn't start a combo. The heart and "⋯" work as today, and no combo notice is shown (Albar, 2026-12-14).

**Deleted, banned or blocked users:** their combo likes follow whatever happens to their normal like today (kept or removed, and the same for the count and the liker list) (Albar, 2026-12-14). `[DEV]` State today's rule.

**Gestures:** only one combo at a time. A second finger on another card is ignored (PRD rule, to keep one animation and one request stream at a time).

**Report** (Albar, 2026-12-14; list checked in code 2026-12-17):
- On Home Discover, Home Following, topic and search cards, long-press no longer opens Report. On the image it starts a combo; on the text below the image it does nothing. Report stays in "⋯", which all four have.
- Diary cards have no long-press Report today, so nothing is lost there.
- Steps to report: before, long-press → Report (1 gesture). After, "⋯" → Report (2 taps).
- People who are used to long-pressing to report may send likes by mistake. Accepted, with no extra hint (Hex, 2026-12-17).

**Acceptance**
- **AC1** Not-liked post (count 10). Hold the image for 2 s after the long-press is recognised → heart on; the combo counter popped "10 like"; count 21 (±1) (10 + 1 normal + 10 combo); after lift the release bubble shows "+10 like" (±1).
- **AC1a** Not-liked post. Lift 0.5 s after the long-press is recognised → heart on (count +1); no combo like, no balloon, no release bubble, no combo notice.
- **AC2** Already-liked post. Hold the heart button → heart stays on; only combo likes are added; lifting doesn't toggle the heart.
- **AC3** Not-liked post. Hold the heart button 2 s, then lift → heart stays on; no un-like request is sent.
- **AC4** Hold, and the post moves so the finger is no longer on its image or heart button, or a system dialog appears → combo ends; likes already added stay.
- **AC4a** Hold, and the post moves a little but the finger is still on its image → combo continues.
- **AC4b** Only a thin strip of the image shows below the top bar. Hold it → combo starts; the bouquet and counter show whole, inside the area between the bars; nothing covers the top bar.
- **AC4c** Only a thin strip of the image shows above the bottom bar, with the heart button hidden. Hold it → combo starts; the bouquet and counter show whole, above the finger, not cut at the image edge; on lift the balloons float up and fade, nothing flies down to the heart button, and no release bubble shows.
- **AC4d** Hold the image 10 dp from the left or right screen edge → the bouquet and counter show whole, at least 16 dp from the edge.
- **AC5** Tap the heart → normal like toggles exactly as today; no combo starts.
- **AC6** Hold on own post → nothing is sent and no animation plays; tapping own heart still toggles the normal like.
- **AC7** Guest holds a card → login prompt; after logging in the post is not liked.
- **AC8** Hold, then start scrolling → combo stops; likes added before the scroll stay.
- **AC8a** Hold for 6 s while the finger wobbles less than the scroll distance dev set → the combo continues.
- **AC9** Long-press the image of a Home, Following, topic or search card → combo, not Report; long-press its text → nothing; "⋯" → Report still works on all four.
- **AC10** Long-press a Diary card image on someone else's Diary → combo.
- **AC10a** Post detail: long-press the photo → combo, and lifting doesn't open the lightbox; tap the photo → lightbox as today; hold the bottom-bar heart → combo; swipe to the next photo → no combo.
- **AC11** Text-only card: hold the heart → combo; hold the text → nothing.
- **AC12** Two fingers on two cards → only the first card gets combo likes.
- **AC13** A combo request from an automated account → rejected; nothing stored.
- **AC14** Screen reader on, double-tap-and-hold a card → no combo; nothing is sent.
- **AC15** A user with 1 normal + 30 combo likes deletes their account → the post's count and liker list change the same way they do for a deleted user's normal like today, and still add up (AC60).

### FR-457: Like count and heart rules

- **Like count** = normal likes + combo likes, everywhere the app shows a post's like count.
- **Format:** shorten it with the existing `formatCompactCount` (§4), because combo likes make big numbers common: 1,306 → "1,3K" in Indonesian, "1.3K" in English. Today it isn't shortened, so this changes every place that shows it. The "×N" badge (FR-463) and `{n}` in notifications (FR-462) use the same format. **The combo counter and the release bubble show the full number** with the language's thousands separator ("1.280 like", "+1.284 like"; EN "1,280 likes", "+1,284 likes"). `[DESIGN]` `[DEV]` The file must show the separator (or take the text from the app); see Appendix B.
- **Un-like** (tap the heart while it's on) removes only the 1 normal like. Count −1. Combo likes stay.
- **Like again** after un-liking adds 1 normal like (count +1). Combo likes are unchanged.
- **One shared state:** after a combo, every list showing that post (Home, Following, topic, search, Diary, post detail) shows the same heart state, count and my combo total, the same way the like state is shared today.
- **What the app gets from the server:** every post payload that carries the like state also carries **my combo total** (0 for guests).
- **Profile "Suka":** the total includes combo likes, because it adds up the like counts users see (Albar, 2026-12-14).

**Acceptance**
- **AC16** Putri has 1 normal + 30 combo on a post with count 52. She un-likes → heart off, count 51.
- **AC17** She likes again → heart on, count 52. Her combo likes stay 30.
- **AC18** After a combo on Home, open the same post from her profile → same count, heart state and my combo total.
- **AC19** Putri has 30 combo likes from yesterday. She reopens the app and holds the same post for 2 s → the counter pops "10 like" (this hold only); her combo total on the post becomes 40.
- **AC20** Dimas' profile "Suka" before Putri's combo is 100 → after her 1 normal + 30 combo, it shows 131.
- **AC20a** A post with 1,306 likes shows "1,3K" in Indonesian and "1.3K" in English; 999 shows "999". After a hold of 1,284 combo likes, the release bubble shows "+1.284 like" (EN "+1,284 likes").

### FR-458: No combo limit, server-side speed limit

- **No limit:** a user can send any number of combo likes to one post, in one hold or many (Hex, 2026-12-17). The app never stops a hold by itself, and there is no "maximum reached" state or text.
- **Speed limit (against scripts):** the server accepts on average at most **8 combo likes per second per account**, measured with **server time** across all posts, holds and devices. A hand holding the screen never reaches this limit.
  - It works as an allowance that refills at 8 per second and holds at most **4,800** (10 minutes of holding), so likes held back while offline still arrive in one go. `[DEV]` Both numbers are server config; confirm the second one.
  - Likes above the allowance are dropped silently, and the count corrects itself (FR-459).
- **Adding is atomic:** overlapping requests for the same (user, post) all count, and none is lost or counted twice.
- `[DEV]` Store combo totals and the post's like count in a type that can't overflow.

**Acceptance**
- **AC21** Hold for 60 s → balloons and counter pops keep coming the whole time; the last counter pop is "470 like"; the release bubble shows about "+474 like" (±8); the server's added total equals the release bubble.
- **AC22**, **AC23** (removed 2026-12-17 with the limit of 50)
- **AC24** A forged request with a new hold id claims 100,000 combo likes over a reported hold of 4 hours, from an account with a full allowance → the server stores 4,800.
- **AC25** A script sends forged combo requests non-stop for 10 minutes from an account with a full allowance → at most 9,600 are stored in total (4,800 allowance + 600 s × 8).
- **AC26** Two devices on the same account hold the same post at the same time for 6 s → the server total is the sum of both holds, and both devices settle to the same count.

### FR-459: Storing and sending combo likes

**Storage**
- Combo likes are stored **outside `content_likes`**, as a per-user-per-post total. `content_likes` keeps meaning normal likes only. The post's like count (the field apps read) = normal + combo.
- **One record per hold** (Albar, 2026-12-15): besides the total, the server keeps for each hold the user, the post, the hold id, the combo likes accepted, and the time of the first and last accepted batch (server time). The total alone can't say *when* combo likes were sent, and these need it: the 3-day "already interacted" filter (counts from the **latest** interaction), the notification's `{n}` (FR-462), and SM-1 to SM-3. `[DEV]` Choose the format.
- `[DEV]` (OQ-5) **Reader list, before dev sign-off:** list every reader of `content_likes` and of the post like-count field (server jobs, ranking, admin, daily report, data exports, AI query) and give each one a rule from FR-464. A reader not on the list is a bug.

**Sending**
- The app adds combo likes up locally and sends them **when the finger lifts**, and also **every ~2 s during a long hold**. It doesn't send one request per like (Albar, 2026-12-14).
- **Each request carries a hold id + the running total for that hold.** The server applies only what's new for that hold id: max(0, running total − already applied for that hold). So a request sent twice, or a periodic send overlapping the lift send, is counted once.
- **Speed check per hold:** the server caps a hold's running total at 8 × hold time in seconds + 3, using the hold time the app reports (measured from t0). It's a sanity filter; the guarantee against scripts is the server-time speed limit in FR-458.
- **App killed mid-hold:** at most the last ~2 s of combo likes are lost. This is accepted.
- **Offline or request failed:** the app retries unsent combo likes **once**, while the app is still running: when the connection comes back if it was offline, or right after the failure if it was online. If that fails, it drops them silently. There's no error toast.
- **What the screen shows:**
  - While unsent combo likes exist, the like count = the latest server value + local unsent likes, so the number never jumps back mid-hold.
  - A response older than one already applied for that post is ignored.
  - When nothing is unsent, the app shows the server's values. If something was dropped, the count corrects itself.
- **Deleted or hidden post:** if the post was deleted or hidden mid-combo, unsent likes are dropped silently.
- **The heart turning on during a combo** uses the normal-like call (or the same batch call, `[DEV]`). It goes through even if every combo like fails. Offline, it follows today's offline like behaviour.
- **Order per post:** like, un-like and combo calls for one post are sent in the order the user made them (queued per post). Every response carries the server's liked state and my combo total, and the app applies it under the "older response is ignored" rule above.
- **Updating lists during a hold:** only the held card updates on each tick. Other lists showing the post update when a batch response arrives (keeps low-end Android smooth).

**Acceptance**
- **AC27** Hold 6 s with network on → at most 4 combo requests (one about every 2 s, plus one on lift); the server's added total equals the release bubble.
- **AC27a** Putri holds the same post for 2 s on Monday and 3 s on Thursday → the server has two hold records with their own amounts and times, and they add up to her combo total.
- **AC28** Hold 6 s on a throttled network → the like count never goes down, during or after the hold.
- **AC29** Hold 5 s, then kill the app 1 s after the last periodic send → on reopen the count is at most ~2 s of likes lower than the card showed, and never higher.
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
- **Once per device** (Hex, 2026-12-17): on the first Home Feed visit (Discover or Following tab) where it can show, after updating to V1.6.2 or installing it. A **visit** = the Home tab becomes visible: opening the app on Home, or switching back to the Home tab.
- It counts as shown only when it was really on screen. A visit where it couldn't show isn't counted, and the next visit tries again.
- It never shows to a user who has already sent a combo anywhere.
- Logged-in users **and guests** see it. A guest who has seen it doesn't see it again after logging in on the same device.
- **Where this is stored:** "already shown" is kept on the device. "Has sent a combo" comes from the server, so a logged-in user who already sent a combo on another device doesn't see it (Albar, 2026-12-14). If that server state can't be loaded, the overlay doesn't show and the visit isn't counted. Accepted side effects: reinstalling shows it once more, and on a shared phone a second account may not see it.
- **When it checks** (Albar, 2026-12-15): once per visit, as soon as the feed's first posts are on screen and, for logged-in users, the server state above has loaded. On a fresh start this is a moment after Home opens, not the instant it opens. If the user scrolls or taps anything before that, the overlay doesn't show on this visit and the visit isn't counted, so it never interrupts someone already using the feed.
- **No post is needed or lit** (Hex, 2026-12-17): the overlay doesn't depend on which posts are on screen. This replaces the earlier "topmost eligible card" rule.
- **Screen reader on:** the overlay isn't shown, because combo is off for screen-reader users (FR-456).
- **Other popups** (Hex, 2026-12-17): if another popup (ops popup, newbie task, gift notice and so on) shows on the same visit, the overlay **waits its turn**: it never stacks on another popup, and it shows on the next Home Feed visit with nothing else showing.

**What it looks like** (form decided by Albar; visuals `[DESIGN]`)
- The whole screen dims (80%), top and bottom bars included. The hand animation, the text and the button sit in the middle, not inside a card (Hex, 2026-12-17).
- A hand animation presses and holds in the middle of the screen. Hearts (or the chosen combo element) stream up, and a counter ticks up.
- A short text, plus an "Oke" button (copy in Appendix A). The text teaches the gesture and says that combo likes can't be taken back (Hex, 2026-12-17).
- Tapping "Oke" or anywhere closes it.
- The overlay is a demo: it **sends no likes** and doesn't change any count. The user doesn't practise inside it (Albar chose "watch, then close").
- It doesn't mention that Report moved (Albar, 2026-12-14).
- With Reduce Motion on, a still image with the same text replaces the hand animation.

**Acceptance**
- **AC38** New install, first Home Feed visit → overlay shows; "Oke" closes it; no like is sent.
- **AC39** User closes it on day 1 and never combos → it never shows again on that device.
- **AC40** User closes it on day 1 and sends a combo on day 1 → it never shows again.
- **AC41** The overlay showed on the first visit; the user leaves Home and comes back → it doesn't show again.
- **AC42** Logged-in user who already sent a combo on another device installs on a new phone → no overlay.
- **AC43** Guest → sees the overlay once; holding a card afterwards opens the login prompt; after logging in on the same device it doesn't show again.
- **AC44** An ops popup shows on the first Home Feed visit → the overlay doesn't show on it; it shows on the next visit with no other popup.
- **AC45** First Home Feed visit with only own posts, promo cards or text-only cards on screen → the overlay still shows.
- **AC45a**, **AC45b** (removed 2026-12-17: no card is lit any more)
- **AC45c** Fresh start on a slow network: Home opens, the feed loads after 3 s, and the user hasn't touched the screen → the overlay shows once the feed is on screen.
- **AC45d** Same start, but the user scrolls before the overlay shows → no overlay on this visit; it isn't counted, and the next visit can show it.

### FR-461: Combo notice ("can't take back")

- After a user's **first combo that ends with a lift**, once the release animation is over (the release bubble has popped; if the heart button was hidden, once the balloons have faded), a small bubble appears next to that card's heart button (copy in Appendix A). It never shows at the same time as the release bubble (Hex, 2026-12-20).
- **Heart button not visible** (e.g. under the bottom bar): the same bubble appears next to the post instead, with its arrow on the visible part of the photo (Hex, 2026-12-17). On post detail it sits above the bottom bar, with its arrow on the bar's heart. It stays at least 8 dp from the screen edges.
- **Only after the server confirms** (Albar, 2026-12-15): it shows only if the server has accepted that hold's likes within 2 s of the lift. If not (e.g. offline), it doesn't show, and the next combo that ends with a lift shows it instead.
- The bubble has **one line**, the "can't take back" sentence. The number is already shown by the release bubble, so the "+{n} like terkirim" line is gone (Hex, 2026-12-20).
- It doesn't block the card: scrolls pass through it, and taps next to it reach the card. A tap on the bubble itself only closes it (so it can't toggle the heart beside it).
- It closes by itself after about 3 s, or when the user taps it or scrolls.
- **Counts as seen only after it has been visible for at least 1 s** (Albar, 2026-12-14). If the first combo ends without a lift (scroll, post moving away from the finger, app in background), or the bubble closes within 1 s, it shows again after the next combo that ends with a lift.
- **Shown once per account.** Guests never send combos, so they never see it. Whether the account has seen it is stored on the server, so it doesn't repeat on a new phone (Albar, 2026-12-14).

**Acceptance**
- **AC46** First combo → after the release bubble pops, the notice shows by the heart; it fades after ~3 s.
- **AC46a** Putri's first combo sends 1 normal + 30 combo likes and ends with a lift → the release bubble shows "+30 like" and pops; then the notice reads "Like beruntun nggak bisa ditarik lagi ya"; the two are never on screen together.
- **AC46b** Airplane mode, first combo, lift → no bubble. Back online, the next combo that ends with a lift → the bubble shows.
- **AC46c** Putri's first hold adds 24 and ends by scrolling (no notice); she holds the same post again, adds 6 and lifts → the release bubble shows "+6 like"; then the notice shows; her combo total on the post is 30.
- **AC46d** First combo on a strip of photo at the bottom, heart under the bottom bar → after the lift the balloons fade with no release bubble; then the notice shows next to the post, arrow on the photo.
- **AC47** Second combo, on any post, after the bubble has been seen → no bubble.
- **AC48** First combo ends because the user scrolls → no bubble is counted as seen; the next combo that ends with a lift shows it.
- **AC49** Bubble seen for 3 s on phone A → never shows on phone B for the same account.

### FR-462: Author notification

Combo likes use the **existing like notification and its merge rules**. The text adds the total (Albar, 2026-12-14).
- **Merging:** combo likes merge into the same notification as normal likes (key `LIKE:POST:{id}`) while it's unread. Once it's read, new likes (normal or combo) start a new notification. This is today's rule, with one exception (next bullet).
- **Exception: one hold = one notification** (Albar, 2026-12-14): every batch of the same hold goes into the notification that hold's first like went to, even if the author has read it in the meantime. While the finger is down, only its number updates. **When the hold ends, it shows as unread again, at most once per hold** (Hex, 2026-12-17), so a long hold doesn't keep bringing the red dot back. If the app is killed mid-hold, the server treats the hold as ended when no batch arrives for about 10 s `[DEV]`.
- **Text:**
  - If no combo likes are in the merged notification, today's text stays.
  - If any are, the text names the number of likes: `{0} mengirim {n} like ke postinganmu` / `{0} dan {1} lainnya mengirim {n} like ke postinganmu`.
  - `{n}` = for each person in this notification, their normal like **if they gave it since this notification started** (counted **at most once**, however often they un-like and like again) + their combo likes received since this notification started. Likes already reported in an earlier notification aren't counted again (Albar, 2026-12-15).
  - For a notification created before V1.6.2 and still unread, `{n}` starts from its current number of likers.
  - `{1}` keeps counting **people**, as today. Automated likes count toward `{n}` and `{1}` the same way they count toward `{1}` today.
  - `{n}` uses the like-count format (FR-457), in the language of the text. The server needs the same rounding as the app. English uses "1 like" when `{n}` = 1.
  - The rest of the copy is in Appendix A.
- **Push:** at most 1 push per post per 10 min, under the existing "Suka" switch. No new switch. The push text is a snapshot of the notification when the push is sent; the in-app notification keeps updating.
- **Never rolled back:** un-liking doesn't change notifications, as today.
- **Old apps:** the server renders the text, so old apps show the new text too. No app change is needed for it.
- **Chinese:** the server also has a Chinese text; use the zh column in Appendix A.

**Acceptance**
- **AC50** Dimas has an unread like notification with 2 new likers (1 normal like each). Putri, heart off, holds his post until 30 combo likes are sent (release bubble "+30 like") → one notification "Putri dan 2 lainnya mengirim 33 like ke postinganmu" (2 + 1 + 30); no new notification row.
- **AC51** Within that unread notification, Putri un-likes and likes again 3 times → `{n}` doesn't change.
- **AC52** Putri holds for 12 s → Dimas gets at most 1 push for it.
- **AC53** Dimas has the "Suka" push switch off → no push; the in-app notification still updates.
- **AC54** Unread notification with 2 normal likes and no combo → today's text "… menyukai postinganmu".
- **AC55** Dimas opens the notification 1 s after Putri's hold starts → the rest of that hold still goes into the same notification; it stays read while Putri holds and turns unread once when she lifts; no second row.
- **AC55a** Putri holds for 60 s and Dimas opens the notification 3 times meanwhile → it turns unread again once, after she lifts.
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
- **AC60** On a post where nobody is hidden from the viewer, the list's ×N values plus 1 for each badge-less row add up to the like count, compared as full values, not as the shortened numbers on screen. (Deactivated users and people the viewer blocked are left out of the list but stay in the count, as today.)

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
| Growth points `LIKE_GIVEN` / `LIKE_RECEIVED` | Only the normal like earns points, as today (once per person per post), and un-liking takes them back as today, even if combo likes stay. Combo likes earn nothing. |
| First-like milestones, newbie tasks ② and ④ | Triggered by the normal like (including the heart turning on from a long-press). Combo likes add nothing. |
| Auto-like (fewer than 5 likes at 36–60 h) | Same rule, new code: it still checks the like count users see (Albar, 2026-12-14). The code counts `content_likes` rows today, so it must add combo likes. A post with combo likes looks liked to its author, so auto-like is less needed. |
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
- The existing like-count field returns the **total** (normal + combo), so old and new apps show the same value (Albar, 2026-12-14). From 1,000 new apps shorten it (FR-457) and old apps show it in full.
- Old apps can't send combo likes. On old apps, long-press still opens Report.
- Un-like on an old app removes only that user's normal like, the same as on new apps. Their combo likes (sent earlier from V1.6.2+, on any device) stay.
- No forced update. `minSupportedVersion` doesn't change.
- **Old-app liker lists:** old apps get the same rows and simply don't show the "×N" badge. `[DEV]` Check that an extra field doesn't break old parsing: add fields, never change existing ones. `[DEV]` Check whether the old liker list shows a count in its header. If it does, it shows the total above fewer rows; that's accepted for old apps.

**Acceptance**
- **AC67** The same post on V1.5.6 and V1.6.2 → same value: 503 on both; 1,306 shows as "1306" on V1.5.6 and "1,3K" on V1.6.2 (Indonesian).
- **AC68** Un-like on V1.5.6 for a user with 30 combo likes → count −1; combo stays 30.
- **AC69** The V1.5.6 liker list opens without errors.
- **AC70** Long-press a Home card on V1.5.6 → Report opens, as today.

### FR-466: Tracking

Self-built tracking (not PostHog). Every event carries the user id (or guest device id), post id and surface.

| Event | When | Extra fields |
|---|---|---|
| `post_like_tapped` (existing) | The heart turns on because of a long-press (combo start) | new `trigger` value `combo` |
| `post_combo_like_sent` | Each combo ends | `entry` (`content` = image area / `heart`), `count_this_hold`, `user_total_after`, `hold_ms` (from t0), `end_reason` (`lift` / `scroll` / `post_moved` = the post moved away from the finger / `background`, which includes a system dialog) |
| `combo_guide_shown` | Discovery overlay shown | `is_guest` |
| `combo_guide_closed` | Overlay closed | `method` (`ok` / `tap_outside` / `back` / `system`), `visible_ms` |
| `combo_notice_shown` | Combo notice shown | none |
| `login_guide_hard_dialog_shown` (existing) | Guest long-press | `entry_source = combo_like` |

New events and new field values must be added to the server's event list (`event-catalog.yaml`). All fields are the app's own values. Counts that matter (SM-1, SM-3) come from the business DB. If the app is killed mid-hold, no `post_combo_like_sent` fires.

**Acceptance**
- **AC71** A hold of 3 s past t0 → exactly one `post_combo_like_sent` with `count_this_hold` = 18 (±1).
- **AC72** Guest long-press → `login_guide_hard_dialog_shown` with `entry_source = combo_like`.

### AB-130: Admin content detail shows the split

- **Content management list:** the like-count column keeps showing the **like count** (total, the same as the app). With "by like time" selected, the column and the row order count **people who became likers** inside the chosen dates, without automated likes; combo likes don't add. The CSV export follows the same two rules. **The column name and the hints change to say so** (Hex, 2026-12-17; copy in Appendix A), in the list and in the CSV header.
- **Detail drawer:** the existing "Likes" cell keeps its label and total, and gains two small lines under the number: `normal {nl} · combo {c}` and `People: {p}` (Hex, 2026-12-17: two lines, no brackets, because the cell is narrow). Hovering over the `People` line shows what it counts, the same way "Viewers" does today (copy in Appendix A). Shown in the admin's current language (zh / EN / ID; copy in Appendix A).
  - `normal` + `combo` always add up to `total`.
  - `normal` = normal likes, including automated ones.
  - `combo` = total combo likes.
  - `People` = likers who are real users (automated accounts excluded), including people who un-liked but still have combo likes. So `People` can be lower than `normal` (auto-likes) or higher (combo-only likers).
- No new page and no new permission: whoever can open the detail drawer today sees it.

**Acceptance**
- **AC73** 9 real likers, all with a normal like, and 303 combo likes → the list shows 312; the drawer shows "312", "normal 9 · combo 303", "People: 9".
- **AC74** A post with no combo likes and 12 real normal likes → "12", "normal 12 · combo 0", "People: 12".
- **AC75** 1 normal liker + 1 user who un-liked but has 30 combo likes → "31", "normal 1 · combo 30", "People: 2".
- **AC76** 5 auto-likes + 2 real normal likes → "7", "normal 7 · combo 0", "People: 2".
- **AC77** "By like time" for this week: post A gets 1 new liker with 200 combo likes, post B gets 3 new likers → A shows 1, B shows 3, B is listed first. The CSV shows the same numbers.

### Cross-cutting: animation, performance and accessibility

- **The animation file** is Ihsan's balloon file, delivered 2026-12-18 (Hex: build it as the file does). Names, inputs and events are in Appendix B. While holding: a heart charges under the finger for 0.8 s, then one heart-shaped balloon lifts off per combo like and gathers into a bouquet tied to the finger (at most 20 shown; from the 21st the oldest floats away; no maximum). The counter pops every 10 combo likes. On lift the balloons fly into the heart button one by one and the release bubble "+N like" rises from it and pops. The "love meter" in the UI deck was only an example and is not built.
- **One Rive scene at a time**, emitting many elements. **Never one Rive instance per balloon** (the V1.5.4 iOS crash). One overlay between the top and bottom bars (FR-456), wrapped so it takes no touches; the app detects the long-press and drives the file. Create the scene when the combo starts and release it once the release animation is over (about 3–4 s after lift with a full bouquet). A new press clears the previous hold's animation at once.
- **Reduced motion** (from the file, Hex, 2026-12-18): with the system Reduce Motion setting on, the charge, the punch and the counter stay the same, but there's no bouquet and no strings: each balloon rises a short way and drops into the heart button. The release bubble fades in, rises a little in a straight line and fades out.
- **Fallback** (Hex, 2026-12-20): if the `.riv` asset fails to load, the combo still works with no animation and no counter: the heart turns on, the card's like count rises in real time, haptics still play, and combo likes are sent as usual. No native counter is built.
- **Font:** the counter and the release bubble use a referenced font. `[DEV]` Supply the app's font (Poppins) through the asset loader, not the Inter file that comes with it; `[DESIGN]` Ihsan checks that Poppins still keeps 16 dp from the edges.
- **Smoothness:** stays smooth at 8 balloons a second on low-end Android. `[DEV]` Before dev starts, name the low-end test device and the frame budget (share of frames over 16 ms during a 60 s hold, measured with Flutter DevTools). If it drops frames, ask Ihsan for a lighter export (fewer balloons in the bouquet, no soft shadows); don't change it in code.
- **First check on a real device** (`[DEV]`, before other integration work): the file uses Rive scripting, so it needs the latest rive 0.14.x and Flutter 3.32+. Load it, set the touch point and `holding = true`: balloons must appear from 0.8 s. If only the heart shows, the scripts aren't running.

**Acceptance (QA cases from the handoff)**
- **AC78** Hold 60 s on the named low-end device → frames over 16 ms stay within the budget dev set, and balloons and counter pops keep coming to the end.
- **AC79** Scroll mid-combo → the combo ends cleanly; no leftover animation on other cards.
- **AC80** Send the app to the background mid-combo → the combo ends; sent likes are kept; no animation is stuck on return.
- **AC81** Combo on two cards one right after the other → the first hold's animation clears at once when the second press starts; the second plays and is released.
- **AC82** Named low-end Android device → share of frames over 16 ms during a combo is no worse than during the double-tap animation.
- **AC83** iOS: 50 combos across different posts in one session → memory (Xcode memory gauge; baseline = after 10 s idle on Home) returns to baseline ± 50 MB after the animations release; no crash.
- **AC84** Reduce Motion on → no bouquet or strings; each balloon rises a little and drops into the heart; the counter still pops; the discovery overlay shows a still image.
- **AC85** Rive asset missing → combo likes still send; no animation and no counter; the heart turns on and the like count updates; haptics play.
- **AC85a** Hold with the heart button visible, lift after 3 s → balloons fly into the heart one by one; the release bubble shows "+18 like" (±1) and pops; the like count on the card matches.

## 6. Non-goals

- **Web:** the website shows no posts or like counts (Albar, 2026-12-14).
- Combo likes on comments, the lightbox or promo cards.
- Taking back combo likes, in any form.
- The rejected single-like-type design in §1.
- A limit on combo likes per user per post, or an admin setting for one.
- A notice that Report moved to "⋯" (Albar, 2026-12-14).
- A new "⋯" button on Diary cards.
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
- **SM-C3 Count inflation:** of posts created in January with ≥ 3 likers (posts average 1.39 likes in 48 hours, so ≥ 10 would leave almost none), the share where combo likes are more than 3× the likers, as of Jan 31 (business DB). A high share means the shown count says little. Counterbalances SM-1. Combo likes have no limit, so check this one first; if it's high, revisit the limit.
- **SM-C4 Overlay annoyance:** the median `visible_ms` of `combo_guide_closed`. Under 1 s means people dismiss it without looking. Counterbalances SM-2.

## 8. Open questions

| # | Question | Owner | Albar's recommendation |
|---|---|---|---|
| OQ-5 | Backend: where combo totals are stored, the reader list, and where my combo total is delivered. | `[DEV]` | Store combo likes outside `content_likes` as a per-user-per-post total plus one record per hold with its time; return my combo total with the like state (FR-457, FR-459). |
| OQ-7 | Animation file follow-ups (Appendix B): remove the unused Maximum state, show "like" / "likes" from the app's language and the thousands separator, check Poppins, add the discovery overlay's hand animation and still image. | `[DESIGN]` Ihsan | Balloon file delivered 2026-12-18; these follow-ups go back to Ihsan. |

Closed by Hex on 2026-12-17: OQ-1 (overlay waits its turn, FR-460), OQ-2 and OQ-3 (no limit, so no at-cap state or setting, FR-458), OQ-8 (the animation will be ready; no fallback plan needed). Closed by a code check the same day: OQ-4 (every card type that loses long-press Report has "⋯", FR-456) and OQ-6 (the server renders the text, FR-462).

## 9. Assumptions index

None open. All 7 draft assumptions were confirmed by Albar on 2026-12-14:
- Text-only cards: only the heart starts a combo (FR-456).
- Rate: 8 per second (FR-456).
- Profile "Suka" includes combo likes (FR-457).
- Overlay shown-state per device ("has sent a combo" from the server) (FR-460).
- Combo notice seen-state per account (FR-461).
- Liker list: first like time (FR-463).
- Auto-like: checks the like count shown (FR-464).

## Appendix A. Copy (approved by Albar, 2026-12-14; overlay second sentence added 2026-12-17)

App screens are in Indonesian. The app's English UI uses the EN column.

| Where | Indonesian | English | Meaning (zh) |
|---|---|---|---|
| Overlay line 1 | Suka banget? Tahan aja! Tekan lama foto atau ❤️ buat kirim like beruntun | Really love it? Just hold! Press and hold the photo or ❤️ to send combo likes | 特别喜欢？长按照片或 ❤️ 连续点赞 |
| Overlay line 2 (new, Hex 2026-12-17) | Like beruntun nggak bisa ditarik lagi ya | Combo likes can't be taken back | 连击点赞不能撤回哦 |
| Overlay button | Oke | Got it | 知道了 |
| Combo notice (one line; the "+{n} like terkirim" line was removed by Hex on 2026-12-20) | Like beruntun nggak bisa ditarik lagi ya | Combo likes can't be taken back | 连击点赞不能撤回哦 |
| Combo counter, in the animation file (Hex, 2026-12-20) | {n} like | {n} likes ({n} = 1 never happens: it pops at 10, 20 …) | {n} 个赞 |
| Release bubble, in the animation file (Hex, 2026-12-20) | +{n} like | +{n} likes ({n} = 1: "+1 like") | +{n} 个赞 |
| Notification, 1 person | {0} mengirim {n} like ke postinganmu | {0} sent {n} likes to your post ({n} = 1: "sent 1 like") | {0} 给你的帖子点了 {n} 个赞 |
| Notification, several | {0} dan {1} lainnya mengirim {n} like ke postinganmu | {0} and {1} others sent {n} likes to your post ({1} = 1: "1 other", as in today's text) | {0} 和另外 {1} 人给你的帖子点了 {n} 个赞 |
| Liker list badge | ×{N} | ×{N} | ×N |
| Admin drawer, line 1 under the total (Hex, 2026-12-17) | biasa {nl} · kombo {c} | normal {nl} · combo {c} | 普通 {nl} · 连击 {c} |
| Admin drawer, line 2 | Orang: {p} | People: {p} | 人数：{p} |
| Admin drawer, hover note on line 2 (Hex, 2026-12-17) | Hanya pengguna asli, tanpa suka otomatis. Orang yang membatalkan suka biasa tetapi masih punya suka kombo tetap dihitung, jadi angkanya bisa berbeda dari "biasa". | Real users only, without auto-likes. People who un-liked but still have combo likes count, so this can differ from "normal". | 只算真实用户，不含自动点赞；取消了普通赞但还有连击赞的人也算，所以可能和「普通」的数字不同。 |
| Admin list and CSV, column name with "by like time" (was "Likes in range"; Hex, 2026-12-17) | Orang yang menyukai dalam rentang | People who liked in range | 区间内点赞人数 |
| Admin list, hint with "by like time" | Dihitung berdasar kapan suka terjadi: menampilkan konten yang disukai dalam rentang ini; angkanya adalah jumlah orang yang baru menyukai dalam rentang (bukan total sejak awal), diurutkan menurut angka itu. Dihitung per orang; suka kombo tidak dihitung berulang. Tanggal kosong berarti 7 hari terakhir. Kolom spesies menampilkan “—” pada mode ini. | Counting by when likes happened: lists posts that were liked in this range; the number is how many people newly liked each post in the range (not the all-time total), sorted by it. Each person counts once; combo likes don't add. Empty dates default to the last 7 days. Species columns show “—” in this mode. | 当前按「点赞发生的时间」统计：列出这段时间里被点过赞的内容，数字是这段时间内新点赞的人数（不是至今累计），并按它从多到少排序。按人数算，连击不重复计。留空日期默认最近 7 天。⚠️ 这一档不做物种推导，物种两列显示「—」。 |
| Admin list, hint when the pool is full | Konten yang disukai pada rentang ini melebihi batas sekali ambil; hanya kelompok dengan orang yang menyukai terbanyak yang dihitung — ini bukan gambaran utuh. Persempit rentangnya. | More posts were liked in this range than one pass can take in; only those liked by the most people are counted — this is not the full picture. Narrow the range. | 这段时间里有赞的内容超过了单次纳入上限，只算了点赞人数最多的一批 —— 现在看到的不是全部。请收窄时间范围后再看。 |
| Admin CSV, note when the pool is full | Lebih dari {0} postingan disukai dalam rentang ini; hanya yang disukai orang terbanyak yang dihitung. Persempit rentang dan ekspor bertahap | More than {0} posts were liked in this range; only those liked by the most people are included. Narrow the range and export in batches | 这段时间里有赞的内容超过单次上限 {0} 条，只算了点赞人数最多的一批，请收窄时间范围后分批导出 |

## Appendix B. Animation: designer brief and Rive handoff

**Brief for Ihsan (Indonesian, ready to forward).** This is Hex's brief from the handoff, updated with the rate, where the press works, and the discovery overlay. **Changed 2026-12-17:** there's no limit any more, so the "mencapai batas" state is gone. If Ihsan already has the earlier brief (maximum 50), tell him.

> ### 1.6.2 Like Beruntun di Feed: Brief Animasi
>
> **Latar Belakang**
> Kami dapat masukan dari pengguna: mereka ingin cara nge-like yang bisa ditekan terus untuk menunjukkan rasa "suka banget", mirip seperti tap layar terus-menerus di live streaming sampai muncul banyak hati. Saat ini Feed hanya punya like dengan double tap, dan setiap orang hanya bisa memberi 1 like, jadi tingkat sukanya tidak tersampaikan.
>
> **Fiturnya Seperti Apa**
> - Tekan dan tahan foto di kartu Feed, atau tekan dan tahan tombol hati, untuk memberi like secara beruntun (kartu tanpa foto: hanya tombol hati). Semakin lama ditahan, semakin banyak like-nya: sekitar 8 like per detik, tanpa batas jumlah.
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
> - Tidak ada batas jumlah: selama jari masih menahan, animasi harus bisa terus berjalan (bisa 1 menit atau lebih) tanpa terasa monoton, dan angkanya terus naik.
> - Petunjuk "tidak bisa ditarik kembali" setelah like beruntun pertama.
> - Kalau pengaturan sistem "Kurangi Gerakan / Reduce Motion" aktif, perlu versi yang lebih sederhana.
> - **Baru:** saran pola getaran (haptic) selama ditahan. Ringan saja, jangan satu getaran kuat untuk setiap like.
> - **Baru:** kalau tombol hati tidak terlihat di layar (misalnya tertutup bar bawah), efeknya hanya naik ke atas, tidak ada yang terbang ke tombol hati.
> - **Baru:** overlay panduan untuk pengguna yang belum tahu fitur ini: seluruh layar jadi gelap, di tengah ada animasi tangan menekan lama sampai like beterbangan, lalu teks pendek dan tombol "Oke". Tidak ada kartu yang tetap terang. Kalau Reduce Motion aktif, overlay pakai gambar diam.
>
> **Batasan Teknis** (batasan wajib dari tim developer)
> - Dibuat dengan Rive, sama seperti like double tap yang sekarang.
> - Semua efek harus dalam satu animasi. **Tidak boleh membuat instance animasi terpisah untuk setiap elemen.** Sebelumnya di iOS pernah terjadi memori grafis penuh dan aplikasi crash.
> - Selama ditahan, animasi akan dipicu terus-menerus dengan cepat (sekitar 8 kali per detik). Pastikan tetap lancar di HP Android kelas bawah.
>
> **Yang Kami Harapkan Darimu**
> - Konsep animasi: boleh kirim arah atau beberapa opsi dulu, kita lihat bareng lalu dikembangkan.
> - Setelah konsep fix, baru diskusi dengan developer soal penamaan dan parameter Rive untuk integrasi.

**Rive handoff** (filled in 2026-12-20 from Ihsan's `SPEC.md` and `HANDOFF.md`, which dev gets with the file) `[DESIGN]` `[DEV]`

| Item | Value |
|---|---|
| `.riv` file | `superlike_balloon.riv` (125 KB), uses Rive scripting: rive Flutter latest 0.14.x, Flutter 3.32+ |
| Artboard / state machine / view model | `StreakLike` / `StreakLike` / `StreakLike`, default instance `Default`; `Fit.layout`; design size 390 × 844, adapts to the overlay's real size |
| Inputs the app sets | `holding` (bool, false): true at t0, false when the combo ends · `tapX`, `tapY` (number, 195 / 620): touch point, set before `holding` · `targetX`, `targetY` (number, 40 / 780): heart button centre · `targetVisible` (bool, true) · `fromButton` (bool, false): press started on the heart · `reduceMotion` (bool, false) · `likeCount` (number, 0): counter number, + `stepLikes` on each `likesStep`, 0 at a new hold · `totalLikes` (number, 0): release bubble number, set on lift to this hold's combo likes · `stepLikes` (number, 10): keep 10 · counter colours (optional) |
| Never set | `editorTouch` (false by default; editor test only) and `limit` (no maximum in this PRD, so the app never fires it). All other properties are internal |
| Events out | `likeLaunched` (each balloon = 1 combo like), `likesStep` (every 10th), `balloonArrived` (each balloon reaching the heart on release), `limitReached` (never, since `limit` is never fired) |
| Timing | Charge 0 – 0.8 s from `holding = true`; balloon n at 0.8 + (n − 1) × 0.125 s; release before 0.8 s = nothing |
| Safe to fire repeatedly at 8/s? | Yes: one clock inside the file, fixed reused pools, nothing created per frame |
| Reduced-motion variant | `reduceMotion = true` (Cross-cutting) |
| Overlay hand animation | Not delivered yet (OQ-7) |
| Haptic pattern (holding) | App side (Hex, 2026-12-20): medium at the first combo like, light at each counter pop (FR-456) |
| Font | Referenced font asset `AppFont`: supply Poppins through the asset loader |
| Fallback if the asset fails | No animation and no counter; count, heart and haptics still work (Cross-cutting, AC85) |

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
| 1 | Combo cap | No limit (Hex, 2026-12-17; was 50); server-side speed limit of 8 per second per account | FR-458 |
| 2 | Sending to the server | Batch on lift + every ~2 s with hold id + running total; retry once; drop silently | FR-459 |
| 3 | Author notifications | Existing merge + total "mengirim {n} like"; same push limit and switch | FR-462 |
| 4 | Liker list | One row per person, "×N" badge | FR-463 |
| 5 | Where combo works | Everywhere double tap works | FR-456 |
| 6 | Guests | Login prompt, as with double tap; guests see the overlay | FR-456, FR-460 |
| 7 | Old apps | Same field shows the total; un-like removes 1; no forced update | FR-465 |
| 8 | Admin | Drawer split (AB-130); no new permission | AB-130 |
| 9 | Web | Out of scope: the website shows no posts | §6 |
| 10 | Notice copy | Approved by Albar 2026-12-14 | Appendix A |
| + | Discovery (Albar) | Full overlay once per device, on the first Home Feed visit with no other popup (Hex, 2026-12-17; was up to 3 times) | FR-460 |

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
| 2026-12-17 | Hex reviewed the logic: no limit on combo likes (was 50), so at-cap states, copy and AC22–AC23 are gone and FR-458 becomes a server-time speed limit; overlay once per device instead of up to 3 times, waiting for other popups, with a second sentence saying combo likes can't be taken back; combo starts with no extra delay; people who long-press to report may send likes by mistake, accepted; the designer's file decides the look and the love meter is only an example; OQ-1, OQ-2, OQ-3 and OQ-8 closed. |
| 2026-12-17 | Code check against `dev_1.6.0`: long-press Report also exists on topic and search cards, and all of them have "⋯" (OQ-4 closed); double tap also works on post detail; long-press threshold 500 ms; heart touch area too small to hold; notification text comes from the server (OQ-6 closed); liker list leaves some people out, so AC60 gets a condition; un-liking takes growth points back; admin list can't be sorted by likes, so AC77 is replaced and "by like time" gets a rule; login event name corrected; merge order with the ranking branch added. |
| 2026-12-17 | Hex: combo also works on post detail (new AC10a); a notification the author already read turns unread at most once per hold, when the hold ends (AC55 changed, new AC55a). |
| 2026-12-17 | **Final** (Hex). IDs checked across the repo: FR-456 to FR-466 and AB-130 are used only here. Still open for dev and design: OQ-5, OQ-7. |
| 2026-12-17 | After final, from the UI check against code: today's like count isn't shortened (the PRD said ≥ 10,000 → "12.3K"). FR-457 now shortens it from 1,000 with the app's `formatCompactCount`; the combo counter and the notice keep the full number. FR-462 and §4 follow. FR-456: on a text-only card the counter sits 44 dp above the heart, not 64 (live cards show at most 2 lines of text, so 64 would cover the author row). |
| 2026-12-17 | From the UI review (Hex): notice position when the heart is hidden and on post detail (FR-461, AC46d); the overlay is a full-screen guide with nothing lit, so the eligible-card rule and AC45a–AC45b are gone (FR-460); the admin "People" line gets a hover note; admin drawer shows two lines without brackets; admin "by like time" column, hints and CSV header say "people" (AB-130, Appendix A). |
| 2026-12-20 | Ihsan's balloon file arrived (Hex: build it as the file does). First combo like at t0 + 0.8 s; the counter pops every 10 with this hold's total, and a release bubble shows "+N like" after lift; Reduce Motion and fallback follow the file (no native counter); the app counts with its own clock; overlay sized between the bars; haptics medium at the first like and light at each counter pop; the combo notice keeps only the "can't take back" line and waits for the release bubble to pop. Numbers recalculated (AC1, AC19, AC21, AC46–AC46d, AC50, AC71), new AC1a and AC85a; Appendix B table filled in; Appendix A counter and bubble copy added. Needs Hex's review again. |

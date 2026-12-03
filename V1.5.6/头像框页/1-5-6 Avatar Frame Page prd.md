---
title: "Avatar Frame Page and Diary Entry Cards"
status: final
created: 2026-12-03
updated: 2026-12-03
---

# PRD: TailTopia Pet App — Avatar Frame Page and Diary Entry Cards (V1.5.6)

## 0. About this document

- **Owner:** Hex. UI after this PRD is final.
- **Scope:** ① one new App page that lists the paid (exclusive) avatar frames, three ways into it, and one new ops jump target (App, server and a one-line admin change); ② a visual refresh of the four entry cards on the Diary page (App only, FR-373). One branch.
- **Numbering:** FR-369 to FR-373, AB-86 to AB-87. AC1 to AC25.
- **Code baseline:** `origin/dev_1.5.6` (2026-12-03).
- **Merge order:** after the 1.5.6 Sosial branches, which also append an `APP_PAGE` value (`PET_RECOMMENDATIONS`) and add the shared admin target picker. This branch appends `AVATAR_FRAMES` after it.
- Tags: `[DESIGN]` = decided in the UI deck; `[DEV]` = decided by developers.

## 1. Why

Paid avatar frames went on sale on 2026-11-26 (2 frames) and 7 more went online on 2026-12-02. Real users (internal accounts excluded) have bought **1** frame so far (2026-11-27, QRIS). The other 9 paid orders are internal accounts.

The frames are hard to find:

- They are sold only in the "Bingkai avatar" row on the Tailrent Level page. The only way into that page from the app is the small level pill under the nickname on "Saya" (plus the 1.5.2 push and order links).
- In that row, the paid frames come **after** "Tanpa bingkai" and the three level frames, behind a divider. The row shows about 3.5 cards, so on a phone **no paid frame is visible** until the user swipes past four free frames.
- The Level page is about EXP and level perks; nothing on it says frames are for sale.

**Goal:** make the paid frames easy to see and try, so more users buy them. A dedicated page shows every paid frame at once, lets the user preview each one on their own avatar, and is one tap away from "Saya" and the Level page.

## 2. User journeys

**UJ-1. Rina finds the frames from "Saya".** Rina (Lv6) opens "Saya". Next to her avatar she sees the frame entry. She taps it and lands on the avatar frame page: her own avatar at the top, the paid frames in a grid below. She taps "Little Santa"; her avatar at the top now wears it. She taps "Xmas Deer" to compare, goes back to "Little Santa" and taps **Beli · Rp2.000**. The existing purchase sheet opens; she pays with PawCoin. The frame is applied and the card now shows "90 hari lagi".

**UJ-2. Budi comes from the Level page.** Budi checks his EXP on the Level page. Next to "Bingkai avatar" he sees **Lihat semua ›**, taps it and gets the same page.

**UJ-3. Ops announce new frames.** Ops put three Christmas frames online and send an ops push whose target is the avatar frame page. Users who tap it land on the page.

## 3. Glossary

- **Paid frame (exclusive frame):** a frame bought with PawCoin or QRIS, valid 90 days from payment (1.5.2). Configured in admin "成长体系 → 专属头像框". Code: `ExclusiveFrameOption`.
- **Level frame:** "Dasar", "Lanjutan", "Animasi", unlocked by level, free. Not on this page.
- **Event frame:** a frame given by an ops campaign ("Khusus event"), not for sale, may be permanent (1.5.4).
- **Purchase sheet:** today's bottom sheet that opens when a paid frame is tapped on the Level page (`openAvatarFrameSheet`): buy / buy again / wear, with PawCoin and QRIS.

## 4. What exists today (`origin/dev_1.5.6`)

| Area | Today |
|---|---|
| Where frames are sold | Level page (`/me/growth`, `LevelPage`) → "Bingkai avatar" row (`FramePickerRow`): "Tanpa bingkai", Dasar, Lanjutan, Animasi, a divider, then the paid frames in admin order. Cards 100 wide, about 3.5 per screen. |
| Paid frame card | Preview + name; not owned → price via `compactBalance` (+ PawCoin price if set), which **rounds down to whole thousands**: Rp1.500 shows as "Rp1rb", Rp2.300 as "Rp2rb", while the sheet charges the full price (bug); owned → "{n} hari lagi" (coral at ≤ 7 days); event frames → "Khusus event" tag, "Permanen" if permanent; wearing → purple border + tick. |
| Tapping a paid frame | Opens the purchase sheet: not owned → buy; owned → "Pakai ini" / "Beli lagi · {price}"; wearing → "Dipakai" + "Beli lagi". Payment success → frame applied, toast "Bingkai terpasang ✓", the row scrolls to the card. |
| "Saya" header | Avatar (tap = change photo, camera badge), nickname, level pill (→ Level page), signature. |
| Deep links into frames | Expiry push `AVATAR_FRAME_EXPIRING` → Level page, scrolled to the frame, rebuy sheet open. Order list / detail "Beli lagi" → same; "Lihat di halaman Level" → Level page scrolled to the frame. Route params `?frame={token}&sheet=` (consumed once). |
| Ops jump targets | Types `NONE`, `PRODUCT`, `CATEGORY`, `APP_PAGE`, `EXTERNAL` (+ `TOPIC` in 1.5.6). `APP_PAGE` values: `HOME`, `PUBLISH`, `TOKO`, `KNOW_YOUR_PET`, `HEALTH`, `STARTER_PACK`, `PET_SPECIES` (+ `PET_RECOMMENDATIONS` in 1.5.6), checked by the server enum `OpsAppPage` (the DB CHECKs only cover the target type). An app that doesn't know a value does nothing on tap (no jump, no error). |
| Frames online | 9 paid frames, Rp1.000 – Rp2.500 (PawCoin 700 – 2,000). |

## 5. Features

### FR-369: Avatar frame page

A new page that lists the paid frames. Route `/me/growth/frames` or similar `[DEV]`, optional `?frame={token}` to open with that frame selected. Logged-in users in the growth system only (same rule as buying today: dummy, official and non-growth accounts don't see the page or its entries).

- **Title:** "Bingkai avatar" (existing `growthFrameSectionTitle`).
- **Top: my avatar preview** (Hex, 2026-12-03). The user's own avatar, large, wearing the **selected** frame, with the frame name under it (plus days left when owned). **No price here** (Hex, 2026-12-03); the price is on the card and the buy button. On opening, the selected frame is: the `?frame=` one if given; else the paid frame the user is wearing; else the first frame in the grid. One frame is always selected while the grid isn't empty.
- **Frame names show on one line** on the cards and in the top preview (Hex, 2026-12-03; admin limit in AB-87). An unusually wide name that still doesn't fit ends with "…".
- **Grid: paid frames only** (Hex, 2026-12-03). Three small cards per row (Hex, 2026-12-03), so the top preview stays the focus. Each card: the frame on the user's own avatar, the name, and one status line:
  - not owned → **only the PawCoin price**, full amount with a coin icon, e.g. "1.200" (Hex, 2026-12-03); a frame with no PawCoin price shows its full Rp price instead ("Rp1.500", `formatIdr`). The Rp price is on the "Beli · {price}" button;
  - owned → "{n} hari lagi" (coral at ≤ 7 days), or "Permanen";
  - wearing → "{n} hari lagi" (or "Permanen") plus a check mark in the corner; no "Dipakai" text on the card (Hex, 2026-12-03), the bar button says "Dipakai".
- **Which frames:** every frame that is online, in admin order. A frame that is offline, or an event frame, is shown only while the user owns an unexpired copy (it can be worn, not bought), after the online ones. On the card an event frame shows only "Permanen"; "Khusus event · Permanen" shows in the top preview when it is selected (Hex, 2026-12-03).
- **"Baru" tag:** a frame that went online in the last 7 days gets a small "Baru" tag on its card (Hex, 2026-12-03). "Online since" = the frame's first time online `[DEV]`.
- **Price display fix:** the Level page row's paid-frame cards show the full price and PawCoin price the same way (today `compactBalance` turns Rp1.500 into "Rp1rb" and 1.200 PawCoin into "1rb").
- **Tapping a card selects it:** the top preview changes to that frame. Nothing is bought or worn yet. Tapping is instant (no request).
- **Bottom action bar** (sticky), for the selected frame. When there are two actions they sit side by side, equal width (Hex, 2026-12-03):

  | Selected frame | Main button | Second action |
  |---|---|---|
  | Not owned, for sale | **Beli · {price}** → today's purchase sheet in buy mode | — |
  | Owned, not wearing | **Pakai ini** → wear it (today's `PUT /me/growth/frame`), toast "Bingkai avatar diganti" | "Beli lagi · {price}" → purchase sheet in rebuy mode (only while for sale) |
  | Wearing | "Dipakai" (disabled) | "Beli lagi · {price}" (only while for sale) |

  The purchase sheet, prices, PawCoin / QRIS, the two-dates notice, the "other frame still valid" notice, no-refund note and the 90-day rule are all unchanged. To take a paid frame off, the user picks a level frame or "Tanpa bingkai" on the Level page, as today.
- **After paying:** as today, the frame is applied and the toast "Bingkai terpasang ✓" shows; the page stays open, the card shows "90 hari lagi" and "Dipakai".
- **No frames for sale and none owned:** empty state "Belum ada bingkai yang dijual" (new copy) and no action bar.
- **Loading / failure:** the app's shared loading spinner and `EmptyState` error with retry, as on the Level page (cloud-off icon, title, "Periksa koneksi internet kamu dan coba lagi.", "Coba lagi").

**AC1** Rina has no paid frame and 9 are online. She opens the page: her avatar on top, 9 cards in admin order, each with its price; the bar shows "Beli · {price}" for the first frame.
**AC2** She taps "Xmas Deer": the top preview changes to Xmas Deer and the bar shows its price. Nothing is charged and her worn frame doesn't change.
**AC3** She taps "Beli · Rp2.000" and pays with PawCoin. The frame is applied, "Bingkai terpasang ✓" shows, the card shows "90 hari lagi" and the bar "Dipakai".
**AC4** Budi owns "Dreamy Cat" but wears the Dasar frame. He selects Dreamy Cat: the bar shows "Pakai ini" and "Beli lagi · Rp1.500". "Pakai ini" puts it on.
**AC5** A frame went online 3 days ago and shows "Baru"; one that went online 8 days ago doesn't.
**AC6** An offline frame Budi still owns appears after the online ones, with "{n} hari lagi" and no "Beli lagi". An offline frame he doesn't own doesn't appear.
**AC7** An event frame Rina owns permanently shows "Khusus event" and "Permanen"; selected, the bar shows "Pakai ini" only.
**AC8** Opening the frame page with `?frame={token}` selects that frame in the preview and scrolls the grid to it.
**AC25** A 13-character name ("Kuaci Hamster") shows in full on one line on a frame-page card on a 360-wide phone.
**AC9** "Dreamy Cat" (Rp1.500 / 1.200 PawCoin): its frame-page card shows "1.200" with a coin icon and the bar shows "Beli · Rp1.500"; the Level page row shows "Rp1.500" and "1.200"; the purchase sheet charges Rp1.500 or 1.200 PawCoin.

### FR-370: Entry points

- **"Saya" header** (Hex, 2026-12-03): one entry **to the left of the avatar**, in today's empty space; the right side stays empty. Nothing else in the header moves.
  - It shows the **first frame of the frame page** (same order as the page) around an empty dashed circle with a "+" in the middle ("put it on"), with the fixed label "Coba bingkai ›" under it. The user's own avatar is not repeated here.
  - Tapping it opens the frame page with that frame selected. Tapping the avatar photo still changes the photo.
  - No paid frame online → the entry is hidden.
  - No new-frame dot or "Baru" tag on the entry (Hex, 2026-12-03); new frames are marked with "Baru" on the page only.
- **Level page:** "Lihat semua ›" on the right of the "Bingkai avatar" title, opening the frame page. The row itself is unchanged apart from the price display fix in FR-369 (Hex, 2026-12-03).
- **Ops push, ops popup, Sosial entry row / banner and other ops targets:** the new `APP_PAGE` value (FR-371).
- **Existing frame links** move to the new page, with that frame selected:
  - expiry push `AVATAR_FRAME_EXPIRING` → frame page, frame selected, rebuy sheet open (today: Level page). Its body no longer names the Level page (Hex, 2026-12-03): "Beli lagi supaya tetap terpasang." / "Buy it again to keep it on." (`notify.AVATAR_FRAME_EXPIRING.body`; the title stays);
  - order "Beli lagi" → frame page, frame selected, buy / rebuy sheet open;
  - order detail "Lihat di halaman Level" → becomes "Lihat bingkai" (new copy) → frame page, frame selected.

**AC10** On "Saya", the entry left of the avatar shows the frame page's first frame on an empty dashed circle with "+", labelled "Coba bingkai"; tapping it opens the frame page with that frame selected. Tapping the avatar photo still opens the photo picker. With no paid frame online, the entry isn't shown.
**AC11** On the Level page, "Lihat semua ›" opens the frame page; the "Bingkai avatar" row works as today.
**AC12** Tapping an expiry push opens the frame page with that frame selected and the rebuy sheet open.
**AC13** In an avatar-frame order, "Beli lagi" opens the frame page with the purchase sheet; "Lihat bingkai" opens the page with that frame selected.

### FR-371: Ops jump target to the frame page

- **New `APP_PAGE` value `AVATAR_FRAMES`** (append only), opening the frame page. Allowed wherever `APP_PAGE` is allowed (ops push, ops popup, campaign steps, Sosial entry row and banner). Add it to the server enum `OpsAppPage` (append only) and the App's `OpsAppPage` / `resolveOpsTarget`; no DB migration is needed for the value.
- Optional value: `AVATAR_FRAMES` can carry a frame token (`AVATAR_FRAMES:{token}`) to open with that frame selected `[DEV]`; an offline or unknown token opens the page with nothing special selected.
- Guests: the login dialog, then the page (as other login-only targets).
- Apps older than 1.5.6 don't know the value: tapping does nothing (no jump, no error), as for any unknown target today. Ops should expect older apps to ignore it.

**AC14** An ops push with target "Avatar frame page" opens the frame page for a logged-in user; a guest gets the login dialog.
**AC15** A Sosial entry-row icon targeting the frame page opens it.
**AC16** A target with a frame token opens the page with that frame selected; an offline frame's token opens the page normally.

### FR-372: Tracking

Through `Analytics.capture` (own server).

| Event | When | Properties |
|---|---|---|
| `avatar_frame_page_viewed` (new) | Page opened | `source` (`me_entry` / `level_page` / `ops_target` (any ops push, popup, campaign step, entry-row icon or banner) / `expiry_push` / `order`) |
| `avatar_frame_previewed` (new) | A card selected (not on open) | `frame_id`, `owned` (bool), `is_new` (bool) |
| `avatar_frame_purchase_sheet_viewed` (existing) | — | add `entry` (`frame_page` / `level_page`) |
| `avatar_frame_purchased` (existing) | — | add `entry` (`frame_page` / `level_page`) |

**AC17** Opening the page from "Saya" sends `avatar_frame_page_viewed` with `source = me_entry`; a purchase there sends `avatar_frame_purchased` with `entry = frame_page`.

### AB-86: Admin label for the new target

- In the shared ops target picker, the `APP_PAGE` list gets **"头像框页 / Avatar frame page / Halaman bingkai avatar"**.
- Frames, prices, order and online status stay in "成长体系 → 专属头像框"; the only change there is the name length (AB-87).
- **Default role:** none new; the picker follows each page's existing permissions.

**AC18** In ops push, ops popup, campaign steps and the Sosial entry row / banner pickers, "App 页面" lists "头像框页".
**AC19** Saving a target with the new value works on every page that allows `APP_PAGE`.
**AC20** The admin text follows the admin language switch.

### AB-87: Frame name length

- In "成长体系 → 专属头像框", the new / edit frame drawer limits **Name EN** and **Name ID** to **13 characters** each (today 40). Typing stops at 13 and pasted text is cut to 13; the server rejects longer names too.
- Each field shows a hint and a counter under it: "最多 13 个字符 / Up to 13 characters / Maksimal 13 karakter" + "n/13".
- Why 13: on a 360-wide phone a frame-page card has about 96 px for the name (Poppins 12, semibold); normal names up to 13 characters fit on one line. The 9 live frames are 13 characters at most ("Kuaci Hamster"), so no existing name needs changing.
- **Default role:** none new; the drawer keeps its current permission.

**AC24** In the frame drawer, Name EN and Name ID can't go past 13 characters; each shows "n/13" and the hint in the admin language.

### FR-373: Diary entry cards

The row of four entry cards on the Diary page (owner view): **Health Records**, **Pet ID Card**, **Know Your Pet**, **Achievements**.

**Today** (`diary_header.dart`, since 1.5.2): one row of four equal cells, 6 apart; each a white card (radius 14) with a 32 light-purple square holding an 18 purple outline icon, and a 12 / w600 title below, all **left-aligned**. The four icons look alike, and the right part of each cell is empty. Achievements also shows "done / total" top right and a 4-high progress bar.

**Change** (Hex, 2026-12-03): keep one row of four cells, the same order, taps and the Achievements count and progress bar. Only the look changes:

- **Centred:** the icon on top, centred; the title centred under it (up to two lines, same shrink-to-fit rule as today).
- **Bigger icon:** about 40–44 instead of 32, icon about 22–24 `[DESIGN]`.
- **One colour per entry:** each entry has its own colour (icon colour plus a light tint behind it), taken from the app's palette so the four cards are told apart at a glance `[DESIGN]`. The colours should sit well with the new 1.5.6 health record colours (blue `#4A7BD8`, green `#22A06B`, purple `#845EC9`, rose `#E0527A`, orange `#E8833A`, teal `#1E9AA8`).
- **New icons where needed** `[DESIGN]`: clearer icons for each entry (e.g. ID card, sparkles, trophy, health check), one style for all four.
- The Achievements unread red badge and the guest / visitor rules stay as today (visitors don't see the row).

**AC21** On the owner's Diary page, the four cards show centred, larger icons, each in its own colour, with centred titles; no large empty area on the right.
**AC22** Each card opens the same page as today; Achievements still shows "13/30" and the progress bar, and the red badge when there are uncelebrated achievements.
**AC23** With the longest title in Indonesian and English, titles stay inside the card (two lines at most).

## 6. Non-goals

- A frame block or category in Toko (Hex, 2026-12-03: not doing).
- An automatic push when a frame goes online, and a new-frame dot on the "Saya" entry (Hex, 2026-12-03). Ops send a push by hand with FR-371 when they want.
- Changing the Level page row (apart from the "Lihat semua" link and the price display fix), the purchase sheet, prices, the 90-day rule or payment methods.
- Level frames on the new page.
- Discounts, bundles, gifting frames, sorting by sales.

## 7. Success

- **Main:** paid frames bought by real users per week (internal accounts excluded). Baseline: 1 real purchase from 2026-11-26 to 2026-12-03.
- **Funnel:** frame page views → frames previewed → purchase sheet opened → paid, split by `source`.
- **Reach:** share of weekly active logged-in users who open the frame page.
- **Guardrail:** level-page visits shouldn't drop (the "Lihat semua" link adds a path, it doesn't remove one).

## 8. Open questions

None.

## 9. Copy

| Place | Bahasa Indonesia | English | Note |
|---|---|---|---|
| Page title | Bingkai avatar | Avatar frame | existing `growthFrameSectionTitle` |
| Level page link | Lihat semua | See all | existing `growthExpSeeAll` |
| New tag | Baru | New | existing `giftNewBadge`, same gold pill as the Diary gift row |
| Buy button | Beli · {price} | Buy · {price} | new |
| Wear / wearing | Pakai ini / Dipakai | Wear this / Wearing | existing |
| Buy again | Beli lagi · {price} | Buy again · {price} | existing |
| Empty state | Belum ada bingkai yang dijual | No frames for sale yet | new |
| Load failed | Gagal memuat bingkai | Couldn't load frames | new; body and button reuse `feedErrorBody` / `notificationLoadRetry` |
| Expiry push body | Beli lagi supaya tetap terpasang. | Buy it again to keep it on. | changed `notify.AVATAR_FRAME_EXPIRING.body` (drops "di halaman Level") |
| Order detail link | Lihat bingkai | View frame | new (replaces "Lihat di halaman Level" for frame orders) |
| "Saya" entry label | Coba bingkai | Try frames | new |

Admin (AB-86): 头像框页 / Avatar frame page / Halaman bingkai avatar.
Admin (AB-87) name hint: 最多 13 个字符 / Up to 13 characters / Maksimal 13 karakter.

## Appendix A. Notes for developers

- **Reuse:** `openAvatarFrameSheet` (buy / rebuy / owned modes, `AvatarFramePayFlow`), the frame card status rules in `frame_picker_row.dart` (`_ExclusiveCard`), the frame list from the growth frames API, `PUT /me/growth/frame` for wearing. The sheet already works outside the Level page; pass the page's frame list as `exclusiveFrames` so the "other frame still valid" notice keeps working.
- **Preview:** render the user's avatar with the selected frame the same way as everywhere else (`InitialAvatar` with a `GrowthBadge`), large size.
- **"Online since":** needed for the "Baru" tag; add it to the frame list response if the API doesn't have it `[DEV]`.
- **Deep links:** change the targets of the expiry push and the order buttons from the Level page to the new route; keep the Level page `?frame=` working for old notifications.
- **Ops target:** append `AVATAR_FRAMES` to the server `OpsAppPage` (`ops/target/OpsAppPage.java`), the App's `OpsAppPage.fromWire` and `resolveOpsTarget` (`ops_target_action.dart`, push with `requiresLogin: true`), and the admin picker option list. The optional frame token rides in the target value `[DEV]`.
- **"Saya" entry:** the first frame comes from the same frame list as the page; no extra request if the list is already cached `[DEV]`.
- **Price display:** use the full-price formatter on the frame page and replace `compactBalance` in `_ExclusiveCard` (`frame_picker_row.dart`).

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-03 | Hex | First draft. Decisions: a dedicated page with paid frames only, my avatar preview on top, tap to preview; entries from "Saya" (avatar area, form in UI), Level page "Lihat semua", ops push / targets; Level page row kept; no Toko block. |
| 2026-12-03 | Hex | Confirmed: tap a card to preview, buy from the bottom bar; expiry push and order links move to the frame page; "Baru" tag only (no dot on the "Saya" entry, no automatic push). ACs renumbered. |
| 2026-12-03 | Hex | Added FR-373: Diary entry cards (centred, larger icons, one colour per entry); same PRD and branch. |
| 2026-12-03 | Hex | PRD check: prices corrected (frames cost Rp1.000 – Rp2.500; today's cards round them down, e.g. "Rp1rb" for Rp1.500, now fixed to show the full price on both pages); `APP_PAGE` values are checked by the server enum, not DB CHECKs; old-app behaviour stated; opening-selection rule simplified; tracking sources tidied; references to other PRDs removed. ACs renumbered (AC1 to AC23). |
| 2026-12-03 | Hex | **Marked final.** Number check: FR-369 ~ 373 and AB-86 used only here; next free FR-374 / AB-87. |
| 2026-12-03 | Hex | "Saya" entry decided (UI step 2): one entry left of the avatar, my avatar wearing the page's first frame, label "Coba bingkai"; hidden when no paid frame is online. OQ-1 closed. |
| 2026-12-03 | Hex | UI step 3: "Saya" entry shows the first frame on an empty dashed circle with "+" (no avatar); frame page shows no price in the top preview; two bottom buttons sit side by side. |
| 2026-12-03 | Hex | Frame page grid: cards show only the PawCoin price (Rp price if no PawCoin price set); three small cards per row. |
| 2026-12-03 | Hex | Added AB-87: frame names limited to 13 characters in admin (one line on the app card, measured on a 360-wide phone); app names on one line (AC24, AC25). Next free FR-374 / AB-88. |
| 2026-12-03 | Hex | Cards one height: wearing card shows a check mark only (no "Dipakai" pill); event-frame card shows only "Permanen", "Khusus event" moves to the top preview. |
| 2026-12-03 | Hex | UI step 4: expiry push body drops "on the Level page"; "Baru" and "Lihat semua" reuse existing strings; load-failed state follows the Level page `EmptyState` (new title "Gagal memuat bingkai"). |

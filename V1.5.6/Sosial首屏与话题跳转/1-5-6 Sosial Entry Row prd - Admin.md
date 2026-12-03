---
title: "Sosial Entry Row, Promo Banner & Topic Jump — Admin"
status: final
created: 2026-12-01
updated: 2026-12-03
---

# PRD: TailTopia Admin — Sosial Entry Row, Promo Banner & Topic Jump (V1.5.6) — Admin

## 0. About this document

- **What this is:** the admin side of four 1.5.6 changes to the top of Sosial:
  1. A configurable **entry row** of up to 8 icons (the row scrolls sideways) at the top of both Sosial tabs (Jelajah and Mengikuti), replacing the "Meet other pets" strip and the following strip.
  2. A slim **promo banner** of up to 3 cards on Jelajah, under the category tabs, shown only when "All" is selected, replacing the topic row.
  3. A **Topic** jump target for ops pushes, ops popups, the campaign engine, the entry row and the banner.
  4. The Jelajah pinned slot becomes posts-only; topic pages keep promo pins.

  Ops configure all of this in admin. This PRD covers the admin pages, the admin save rules and the admin permissions.
- **Scope of this branch:** admin pages, admin controllers and services, admin permissions. **The app, the header endpoint the app reads, the jump-target model, the two new tables and push sending are not built in this branch** (§5.0 gives what this branch can rely on).
- **Who it is for:** product (Albar, Hex), Dai's backend and admin developers, design (Jason), QA, ops.
- **Release:** V1.5.6 (date not set). Must ship before group-buy (O2O MVP), which gets its entry-row icon through this admin.
- **Source:** Hex's direction (2026-11-30) for the Roadmap 1.5.6 items "Sosial 顶部入口配置区", "推送与运营弹窗可跳转到话题页" and "游客冷启动落到社区信息流", plus the promo banner Hex added the same day. Albar decided the open points (§8); Hex reviewed the PRD on 2026-12-01.
- **Code baseline:** Hex checked `petgo-platform` `origin/dev_1.5.4` `6934ec401` (2026-11-30). `[DEV]` re-check against `dev_1.5.6` when development starts.
- **Branch and merge order:**
  - Suggested branch `feat/1.5.6-sosial-admin`.
  - **This branch merges second.** It builds on the jump-target model (`TOPIC`, `PET_RECOMMENDATIONS`), the two new tables and the two shared server checks described in §5.0. Start it from `dev_1.5.6` after those are merged, or rebase onto them before merging.
  - Other 1.5.6 work (weight tracking, shop admin product management) doesn't touch these admin pages.
- **Numbering:** AB-77 to AB-81, AC50 to AC67.
- **UI design:** starts after Hex marks this PRD final, then split into `拆页-后台/`. Parts of admin pages this PRD doesn't change must match the live admin exactly.
- **Markers:** decisions are Albar's from the coaching session (2026-12-01) unless marked otherwise. `[DEV]` = dev to confirm. `[DESIGN]` = decided in the UI design.

## 1. Why

- Ops can't point people anywhere useful at the top of Sosial. Today they can only feature topics in the Jelajah topic row or run a single promo pin in the Jelajah pinned slot, and a promo pin competes with a pinned post for that one slot. (Featured topics will still feed search's "Topik populer"; the topic row itself goes away.)
- Ops pushes and popups can't open a topic, so the ops campaign engine (1.5.4) can only send campaign pushes to other app pages.
- Group-buy needs a permanent entry in Sosial that ops can add without an app release.

**Goal:** one admin place for the entry row and one for the banner, and a Topic option in every ops jump-target picker.

## 2. User journey

**UJ-1. Nadia sets it all up in admin.**
Nadia is an ops specialist (运营专员).

1. On the new **Sosial 入口行** page she adds an icon: she uploads Jason's topic icon, types the names "#TidurLucu" (ID) and "#SleepyPets" (EN), and picks the jump target **话题 → #TidurLucu** from a search list. She drags it to position 1 and switches it online.
2. She tries to switch a 9th icon online and gets "最多 8 个在线图标；目标失效的图标也占位，请先下线".
3. On the new **Sosial Banner** page she adds 3 cards. Each has a 3:1 image, an internal name, a jump target and a start time. One card has "无跳转" (no jump), for an announcement. The list shows which position each card takes in the app.
4. In ops push she picks the target **话题** and searches for #TidurLucu. Disabled topics aren't in the list.
5. In 「顶置管理」 the 首页 Feed tab no longer offers a promo pin; pins there can only be posts. The 话题页 tab is unchanged.

## 3. Glossary

- **Sosial:** the app's community tab, with two tabs: **Jelajah** (Discover; pinned-slot key `HOME_FEED`) and **Mengikuti** (Following).
- **Entry row:** a row of 1–8 icons, each with a name, at the top of both Sosial tabs. About 5.3 icons fit on screen; the rest are reached by swiping the row sideways. Its Indonesian admin name is "Baris pintasan Sosial".
- **Promo banner (banner):** a slim card carousel on Jelajah, under the category tabs, shown only when "All" is selected; up to 3 cards shown. Each card is an image with its own jump target and schedule. Everyone sees the same cards.
- **Pinned slot:** the one-per-feed slot on Jelajah (`HOME_FEED`) and on each topic page (`TOPIC:{id}`), configured in 「顶置管理」.
- **Promo pin (promo card):** a pin type that shows an image and a title with an optional link instead of a post.
- **Jump target:** the shared ops target model: a type (`NONE`, `PRODUCT`, `CATEGORY`, `APP_PAGE`, `EXTERNAL`, and the new `TOPIC`) plus a value.
- **Live topic:** a topic with status `ACTIVE` or `HIDDEN`. A `DISABLED` or deleted topic is **gone**.
- **Gone target:** a jump target that can no longer open: its topic is gone, its product is off-shelf, or its category no longer exists.
- **Header load:** the app's request for the entry row and the banner. It happens on cold start, pull-to-refresh, and when the app or a Sosial tab comes back after 5 minutes or more. The server caches the response for at most 60 seconds.

## 4. What exists today

| Area | Current state (`dev_1.5.4`) |
|---|---|
| Ops jump targets | **Types:** `NONE`, `PRODUCT`, `CATEGORY`, `APP_PAGE`, `EXTERNAL` (http/https). **App pages:** `HOME`, `PUBLISH`, `TOKO`, `KNOW_YOUR_PET`, `HEALTH`, `STARTER_PACK`, `PET_SPECIES`. Picked in the admin for ops push, ops popup and the ops campaign engine (`AdminOpsNotifyService`, `AdminOpsPopupService`). |
| Topics | **Types:** `OFFICIAL` / `USER`. **Status:** `ACTIVE`; `HIDDEN` (not in the topic row or # suggestions, but the page opens; often hidden for moderation); `DISABLED` (page returns 404). Topic admin has its own permission. |
| Pinned slot admin | 「顶置管理」 (EN "Pinned slots", ID "Konten disematkan") has two tabs, 首页 Feed and 话题页. Each pin has start and end times (WIB); overlaps are blocked, so at most one pin is live per slot. **Types:** `CONTENT` (a post) or `PROMO` (image and title required, optional link as an external URL or `tailtopia://` deep link; ratio 0.75–1.34). The ops campaign engine creates promo pins on topic pages for campaign descriptions. |
| Toko banner admin (reference) | `shop_banners`: up to 6 cards, ratio 352:148, own online time and optional offline time per card, sorted by drag, a ratio warning that doesn't block saving. A card with an invalid target isn't shown. |
| Admin permissions | Each page gets its own view permission, and separate feature blocks get their own edit permission. Role presets: 运营主管, 运营专员, 客服 and others; 超级管理员 has every permission. |

## 5. Features

### 5.0 What this branch can rely on

Built before this branch merges, by the app-and-server work for this feature. This branch must not re-create any of it.

- **Jump-target model:** `OpsTargetType` has `TOPIC` (value = topic ID); `OpsAppPage` has `PET_RECOMMENDATIONS` (the app's pet recommendation list). All target CHECKs, including the two new tables', already accept them.
- **Two tables** (names `[DEV]`), each with a target CHECK:
  - **Entry-row icons:** `id`, `image_key`, `name_id`, `name_en`, `target_type`, `target_value`, `sort`, `online` (bool), `deleted_at`, timestamps.
  - **Banner cards:** `id`, `image_key`, `internal_name`, `target_type`, `target_value`, `start_at`, `end_at` (nullable), `sort`, `enabled` (bool), `deleted_at`, timestamps.
- **Two shared server checks** (service methods), which this branch calls instead of writing its own:
  - **Target live?** Topic `ACTIVE` / `HIDDEN`, product on shelf, category exists.
  - **Target allowed here?** This matrix:

| Target | Ops push | Ops popup | Campaign engine | Entry row | Banner |
|---|---|---|---|---|---|
| `NONE` (no jump) | ✓ | ✓ | ✓ | — | ✓ |
| `PRODUCT`, `CATEGORY`, `EXTERNAL` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `APP_PAGE` (existing values + `PET_RECOMMENDATIONS`) | ✓ | ✓ | ✓ | ✓ | ✓ |
| `TOPIC` | ✓ | ✓ | ✓ | ✓ | ✓ |

- **Pinned-slot server rule:** the pin service rejects `PROMO` for `HOME_FEED`. Pin status `CANCELLED` exists; at the 1.5.6 deploy, `HOME_FEED` promo pins still live are ended and scheduled ones are set to `CANCELLED`. Topic-page pins are unchanged.
- **Push and campaign send-time check:** a send or campaign step whose topic isn't live is marked failed with the reason "话题已禁用或不存在" on its send record.
- **App behaviour this admin controls:** the app shows online icons in `sort` order (gone targets left out) on both Sosial tabs, and the first 3 live banner cards in `sort` order (gone targets left out) on Jelajah "All"; changes reach the app at the next header load, within the 60-second server cache. "Anabul Lain" (pet recommendations) asks guests to log in.

### AB-77: Sosial entry row page

New admin page **「Sosial 入口行」/ "Sosial entry row" / "Baris pintasan Sosial"**, in the content menu next to 「顶置管理」 `[DESIGN]`.

| Field | Rule |
|---|---|
| Icon image | Required. PNG, square (1:1, ±1%), at least 192 × 192 px (the app shows it at about 52 dp), at most 500 KB, transparent background recommended. A non-square image gets an error. |
| Name (ID) | Required, at most **14** characters (counted as visible characters, so an emoji counts as 1; Hex, 2026-12-03). The field shows a live counter "n/14" and stops taking input at 14; pasted text over 14 is cut to 14. Under the field, a fixed hint (Appendix A, "Name hint") tells ops the app shows at most two lines of about 10 characters each. Why 14: measured on a 360 dp phone, every name up to 13 characters fits in two lines, and at 14 only a rare name that starts with a long word doesn't. |
| Name (EN) | Required, at most **14** characters, with the same counter and hint. |
| Jump target | Required. Shared picker (AB-79), entry-row column of the matrix in §5.0: no "No jump". |
| Order | Drag to sort. New icons go to the bottom. The order is shared by both Sosial tabs. About the first 5 are visible without swiping, so put the most important first. |
| Online / offline | Switch. At most **8** online (Hex, 2026-12-03). An online icon whose target is gone still counts. A 9th is blocked with "最多 8 个在线图标；目标失效的图标也占位，请先下线". The server checks the limit inside the save, so two admins can't both switch one on at the same moment. |

- **List columns:** icon, names, target (type plus a readable value, e.g. "话题 · #TidurLucu", showing the topic's current name), order, status. Status is one of:
  - 在线 (online)
  - 下线 (offline)
  - 目标失效 (online, but the target is gone, so the app hides it), from the "target live?" check
- **Saving:** the server validates the target with the "target allowed here?" check, so a request that bypasses the page is rejected too.
- **Changes:** there is no scheduling. Icons can be deleted (soft delete, kept in the audit log). All changes go to the admin audit log.
- **Launch setup (owner: ops, with Albar):** the launch icons (a topic chosen by ops, and "Anabul Lain" / "Other Pets" with target App page → 宠物推荐列表) are set up in production admin **before the 1.5.6 app is submitted**.

**AC50** Nadia adds an icon with all fields and switches it online. While typing the names, each field shows "n/14" and the name hint, and stops at 14 characters. The list shows it as 在线 at its position, and a 1.5.6 app shows it at the first header load more than 60 seconds later.
**AC51** Seven icons are online and an eighth is online with status 目标失效. Switching another icon online is blocked with the message above. Separately, with 7 icons online, two admins each switch a different offline icon online at the same moment: only one succeeds.
**AC52** Nadia uploads a 3:2 image. The upload is rejected with "图标须为 1:1 正方形".
**AC53** The topic behind an online icon is disabled. The list shows that icon as 目标失效 until ops change the target or switch it off.

### AB-78: Sosial banner page

New admin page **「Sosial Banner」/ "Sosial banner" / "Banner Sosial"**, next to the entry-row page. It follows the Toko banner admin.

| Field | Rule |
|---|---|
| Image | Required. JPG or PNG, ratio **3:1** (Hex, 2026-12-03), recommended 1200 × 400 px, at most 2 MB, or the Toko banner's upload limit if that differs `[DEV]`. A ratio more than ±3% off shows a warning but doesn't block saving, as in Toko. Keep text clear of the outer 5% on each side. The app shows the image only, with no title. |
| Internal name | Required, at most 40 characters. Shown in admin only, never in the app. |
| Jump target | Shared picker (AB-79), banner column of the matrix in §5.0. Includes **No jump** and Topic. |
| Start time | Required (WIB). A start in the past means live as soon as it is saved. |
| End time | Optional (WIB). Must be after the start. Empty = no end. |
| Order | Drag to sort. New cards go to the bottom. |
| On / off | Switch. A switched-off card isn't shown, whatever its schedule. Cards can be deleted (soft delete, kept in the audit log). |

- **Position:** for each live card, the list shows its position in the app: 1, 2, 3, or "超出" (beyond 3). Cards with a gone target, and cards not live now, aren't counted. Every viewer sees the same cards.
- **Status:** one per card, with the first that applies winning:
  1. 已下线 (switched off)
  2. 已过期 (ended)
  3. 待上线 (scheduled)
  4. 目标失效 (target invalid)
  5. 超出展示上限 (beyond 3)
  6. 生效中 (live)
- **Saving:** the server validates the target with the "target allowed here?" check.
- **Changes:** ops can switch a card off and back on at any time, and edit or extend an ended card. All changes go to the admin audit log.

**AC54** Nadia adds 3 cards starting now. All 3 show as 生效中 at positions 1–3.
**AC55** Nadia adds a 4th live card at the bottom. The list shows it as position "超出" with status 超出展示上限. She disables the topic of card 1; card 1 shows 目标失效, and card 4 moves to position 3.
**AC56** A card with start time tomorrow 09:00 WIB shows 待上线 until then, and 生效中 after.
**AC57** Nadia sets an end time earlier than the start time. Saving is blocked with "结束时间须晚于开始时间".
**AC58** Nadia switches a live card off. It shows 已下线 and no longer counts for positions.

### AB-79: Jump-target picker: Topic and pet recommendations

Applies to the target picker in ops push, ops popup, the campaign engine, the entry row (AB-77) and the banner (AB-78).

- **New type 「话题」/ "Topic":** a search box over live topics, official and user-created. There is no free text.
  - Search matches part of the name. Results list `ACTIVE` topics before `HIDDEN` ones, each group sorted by heat (7-day popularity), at most 20 results. `DISABLED` topics never appear.
  - Each result shows the name, type (官方 / 用户) and status.
  - Picking a `HIDDEN` topic shows a "已隐藏" warning chip, because a topic may be hidden for moderation reasons.
  - The value saved is the topic ID. Lists show the topic's current name.
  - If the picked topic is no longer live when the form is saved, saving is blocked with "该话题已禁用或不存在，请重新选择".
  - The topic search uses a dedicated admin endpoint, allowed for anyone with edit permission on the calling page, so ops don't also need topic-admin permission.
- **New App page option 「宠物推荐列表」/ "Pet recommendations"** (`PET_RECOMMENDATIONS`).
- **Allowed types per place** follow the matrix in §5.0, both in the picker and on the server (the "target allowed here?" check on save).
- **Old-app hint** in ops push, ops popup and campaign pickers only, shown when Topic or 宠物推荐列表 is picked: "旧版 App（1.5.6 以下）点开不跳转".
- **Failed sends:** in the ops push and campaign lists, a send that failed the topic check shows status failed with the reason "话题已禁用或不存在". Ops can change the target and send again.

**AC59** In the push, popup, campaign, entry-row and banner pickers, the topic search lists `ACTIVE` and `HIDDEN` topics, official and user-created, and never `DISABLED` ones. Picking a `HIDDEN` topic shows "已隐藏".
**AC60** In ops popup admin, Nadia (运营专员, without topic-admin permission) picks 话题, types "tidur" and sees matching live topics. She picks #TidurLucu and saves.
**AC61** A save request that bypasses the page and sets No jump on an entry-row icon is rejected by the server.
**AC62** Picking Topic in ops push shows the old-app hint. The entry-row and banner pickers don't show it.
**AC63** A push to #A is scheduled for 18:00 and #A is disabled at 17:00. After 18:00 the push list shows it as failed with "话题已禁用或不存在".

### AB-80: Pin admin: 首页 Feed pins are posts only

- In 「顶置管理」 the **首页 Feed** tab no longer offers the promo pin type. New pins there can only be posts.
- Past 首页 Feed promo pins stay in the list, read-only, with status ended or 已取消 (cancelled, new).
- The **话题页** tab is unchanged: posts and promo pins, as today. The campaign engine keeps creating topic-page promo pins for campaign descriptions.

**AC64** In 「顶置管理」, the 首页 Feed tab only offers a post for a new pin; the 话题页 tab still offers a post or a promo pin.
**AC65** Past 首页 Feed promo pins are listed as ended or 已取消 and can't be edited. In the 话题页 tab, Nadia can still create and edit a promo pin.

### AB-81: Admin permissions

| Code | 中文 | EN | ID | Scope |
|---|---|---|---|---|
| `sosial.entry_row_view` | 查看 Sosial 入口行 | View Sosial entry row | Lihat baris pintasan Sosial | Open the entry-row page |
| `sosial.entry_row_edit` | 编辑 Sosial 入口行 | Edit Sosial entry row | Ubah baris pintasan Sosial | Add, edit, sort, switch, delete icons |
| `sosial.banner_view` | 查看 Sosial Banner | View Sosial banner | Lihat banner Sosial | Open the banner page |
| `sosial.banner_edit` | 编辑 Sosial Banner | Edit Sosial banner | Ubah banner Sosial | Add, edit, sort, switch, delete cards |

- **Default roles at launch:** 运营主管 and 运营专员 get all four (Hex, 2026-12-01). 超级管理员 already has every permission. Role presets are added as data, not hard-coded.
- The Topic option in push, popup and campaign admin needs no new permission. It follows those pages' existing edit permissions.

**AC66** An account with 运营专员 opens both new pages and can edit them. An account with only 客服 doesn't see them in the menu.

### Cross-cutting checks

**AC67** All times on the new pages are entered and shown in WIB, with "WIB" next to the field. All new text follows the admin language switch.

## 6. Non-goals

- Per-audience banner cards (guests only / logged-in only) and a sign-up jump target (Hex, 2026-12-01).
- Scheduling, badges or counters on entry-row icons.
- A coupon target in the Sosial banner. Toko's `COUPON` isn't part of the ops target model.
- Migrating old 首页 Feed promo pins into banner cards.
- Removing promo pins from topic pages.
- Group-buy's icon and target type. They are added when group-buy ships.

## 7. Open questions

None open for the admin side.

## 8. Decision log

| # | Point | Decision | Who |
|---|---|---|---|
| 1 | Icon count | Cap of 8 online; the app row scrolls sideways; an online icon with a gone target still counts. Names up to 14 characters, with a counter and hint (measured in the app). | Albar; Hex, 2026-12-03 (was 5, no scroll, 12 characters; then 20) |
| 2 | Topic in the picker | Search and pick from live topics, no free text; hidden topics allowed with a warning. | Albar |
| 3 | Cards without a link | Allowed on the banner ("无跳转"), not on the entry row. | Albar |
| 4 | Banner content | Image only, no title; internal name is admin-only. | Hex, 2026-12-01 |
| 5 | Banner audience | None: everyone gets the same cards; no sign-up target. | Hex, 2026-12-01 |
| 6 | Promo pins | Removed from 首页 Feed only; 话题页 keeps them (campaign descriptions). | Hex, 2026-12-01 |
| 7 | Default roles | 运营主管 + 运营专员 get all four new permissions. | Hex, 2026-12-01 |

## Appendix A. Copy

Admin UI copy in 中文 and English; page and permission names also have Indonesian (AB-77, AB-78, AB-81). Where an AB quotes an admin string, this table is the source of truth if the wording differs.

| Place | 中文 | English |
|---|---|---|
| Page: entry row | Sosial 入口行 | Sosial entry row |
| Page: banner | Sosial Banner | Sosial banner |
| Target type | 话题 | Topic |
| Topic search placeholder | 搜索话题名称 | Search topics |
| Hidden topic chip | 已隐藏 | Hidden |
| App page: pets | 宠物推荐列表 | Pet recommendations |
| Old-app hint | 旧版 App（1.5.6 以下）点开不跳转 | Apps older than 1.5.6 open without a jump |
| Max icons | 最多 8 个在线图标；目标失效的图标也占位，请先下线 | Maximum 8 icons online. Icons with an invalid target still count, so switch one off first. |
| Name hint (under both name fields) | 最多 14 字。App 里名字最多显示两行、每行约 10 字，开头单词太长可能被截断 | Up to 14 characters. The app shows at most two lines of about 10 characters; a long first word may be cut. |
| Name counter | n/14 | n/14 |
| Icon ratio error | 图标须为 1:1 正方形 | Icon must be square (1:1) |
| Banner ratio warning | 图片比例不是 3:1，App 中会被裁切 | Image isn't 3:1 and will be cropped in the app |
| End before start | 结束时间须晚于开始时间 | End time must be after the start time |
| Topic not live (picker) | 该话题已禁用或不存在，请重新选择 | This topic is disabled or no longer exists. Pick another. |
| Send failed reason | 话题已禁用或不存在 | Topic disabled or no longer exists |
| Position column | 位置 / 超出 | Position / Beyond 3 |
| Entry-row icon status | 在线 / 下线 / 目标失效 | Online / Offline / Target invalid |
| Banner card status (AB-78 order) | 已下线 / 已过期 / 待上线 / 目标失效 / 超出展示上限 / 生效中 | Switched off / Ended / Scheduled / Target invalid / Over limit / Live |
| Pin status (new) | 已取消 | Cancelled |

## Appendix B. Notes for developers

Code baseline: see §0.

- **Files touched:** `AdminOpsNotifyService`, `AdminOpsPopupService`, the campaign engine's admin services, `AdminContentPinController` (pin admin UI), new admin controllers, services and templates for the two pages, `AdminPermissions`, `GROUPS`, `AdminPageCatalog`, `perm.*` and admin i18n properties.
- **Do not** add enum values, target CHECKs, the two tables, the shared checks or the pin service rule here; they come from §5.0. Call the shared checks; don't copy their logic.
- **Entry-row save:** check the 8-online limit inside the same transaction as the switch (e.g. a row lock or a conditional update), so concurrent switches can't exceed it.
- **Image upload:** reuse the admin image upload used by the Toko banner and the pin admin; icon PNG ≤ 500 KB, banner ≤ 2 MB (or the Toko limit).
- **Topic search endpoint:** new admin endpoint, authorised by the calling page's edit permission; returns ID, name, type and status; `ACTIVE` before `HIDDEN`, then by 7-day heat; at most 20.
- **Permissions:** add the 4 codes to `AdminPermissions` / `GROUPS` and `AdminPageCatalog`, with names in the `perm.*` properties. Preset 运营主管 and 运营专员 as data.
- **Audit log:** every create, edit, sort, switch and delete on both pages.

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-01 | Albar | First draft. |
| 2026-12-01 | Hex | Review. Decisions: promo pins removed from 首页 Feed only; banner image only; no banner audience and no sign-up target; default roles 运营主管 + 运营专员. Banner page: on / off switch and delete added. Made this a standalone admin PRD for its own branch: real numbers AB-77 to AB-81 and AC50 to AC67, app items removed, §5.0 lists what this branch relies on. |
| 2026-12-01 | Hex | Placement wording updated: entry row replaces the "Meet other pets" strip and the following strip; banner sits under the category tabs, "All" only. No change to the admin pages. |
| 2026-12-01 | Hex | **Marked final.** |
| 2026-12-03 | Hex | UI review changes: up to 8 icons online (AB-77, AC51, copy); icon names up to 20 characters, shown on two lines; icon image at least 192 × 192 px; banner image 3:1, 1200 × 400 px (AB-78, copy); decision log 1. |
| 2026-12-03 | Hex | Second UI pass: about 4.5 icons visible, icons about 56 dp; name-length note updated. |
| 2026-12-03 | Hex | Third UI pass: about 5.3 icons visible, icons about 52 dp. |
| 2026-12-03 | Hex | Fourth UI pass: names capped at 14 characters (measured on a 360 dp phone), with a counter "n/14" and a hint under the fields (AB-77, AC50, copy); decision log 1. |

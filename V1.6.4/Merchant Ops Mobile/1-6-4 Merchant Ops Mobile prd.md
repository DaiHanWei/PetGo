---
title: "Merchant Ops on Mobile"
status: final
created: 2026-12-28
updated: 2026-12-30
---

# PRD: TailTopia Merchant Platform — Merchant Ops on Mobile (V1.6.4)

## 0. About this document

- **What this is:** Merchant Ops (`mops.tailtopia.id/ops`) gets a phone layout for BDs and the BD team lead, so a store visit can be finished without a laptop. All BD pages are included. A few things change on the computer too, above all: ops can send merchant documents back with a reason, and incomplete documents can be saved. §8 lists them all.
- **Who it is for:** product (Albar, Hex), merchant platform and backend developers, design, QA, ops, the BD team lead.
- **Release:** V1.6.4. Merchant platform and backend. No App change and no main admin change.
- **UI design:** final (2026-12-30), in the same folder: `ui-merchant-ops-mobile-1-6-4-integrated-v1.html` (phone, 140 screens) and `ui-merchant-ops-desktop-1-6-4-integrated-v1.html` (computer, 18 screens). One file per screen in `拆页-手机/` and `拆页-电脑/`; start at `00-目录.html`.
- **Written by:** Albar (first draft, 2026-12-28); logic reviewed and changed with Hex on 2026-12-30.
- **Baseline:** the final V1.6.0 merchant PRD and UI, the BD handbook (App 1.6.0 version), and the backend on `origin/dev_1.6.2` `b5b9e7108` (2026-12-30). **The merchant platform code** (`tailtopia-merchant`) **hasn't been checked by product.** Facts about it come from the V1.6.0 development notes, so developers re-check them on the 1.6.4 base branch.
- **Numbering:** FR-493 to FR-498, FR-520, AC1 to AC93.
- **Markers:** `[DEV]` = developer to confirm. `[DESIGN]` = decided in the UI design.

## 1. Why

Merchant Ops is where a BD creates a store, links its place and enters its services. On a phone it only shows "please use a computer". The work around it happens in the shop:

| Step in the BD handbook | Where it happens |
|---|---|
| 3. Collect documents, sign the contract and power of attorney | In the shop |
| 4–6. Create the store, link the place, enter services | Merchant Ops, on a computer or tablet |
| 7. Verify the documents | TailTopia ops |
| 8. Train the owner, about 30 minutes: log in, turn on notifications, confirm the services | Best in the shop |

A BD without a laptop has to leave the shop to do steps 4–6, then probably come back for step 8. If a KTP photo is blurry or a form is unsigned, they only find out after leaving. This is our reading of the handbook; no BD has been interviewed yet.

**Goal:** a BD can finish a store visit without bringing a laptop.

**Test for the setup pages:** if one setup step doesn't work on a phone, the BD still needs the laptop. Follow-ups, Notices and Performance aren't setup steps. They are included so a BD can do all their work on the phone.

**Size today**

| What | Number | Source |
|---|---|---|
| BD team | About 6–7 outsourced BDs and 1 team lead | BD handbook, 2026-12-21 |
| Trial target, 2026-12-22 to 2027-01-18 | 3 signed and live stores per BD, 18–21 in total | BD handbook |
| Merchant Ops accounts in production | 2, both ops accounts. No BD account yet | Production, 2026-12-30 |
| Stores in production | 1, without a responsible BD. No services and no bookings | Production, 2026-12-30 |

There is no usage to learn from yet. The design follows the V1.6.0 pages and the handbook, and the BDs can test early versions.

## 2. User journeys

Written from the handbook, not from observed visits. Names and numbers are examples.

**UJ-1. Rizky sets up a store in one visit.**
1. Rizky is at Pawsome Grooming Kemang with only a phone. The owner, Budi, has signed the contract and the power of attorney.
2. Rizky opens Merchant Ops, taps **New store**, takes a photo of the storefront and one inside, and fills in the name, shipping address, login phone and first password. The next page shows the login details, and Rizky gives them to Budi.
3. Rizky links the place. Search finds nothing, so they create it: the name is already filled in, they type the address, stand at the door and tap **Use my location**, then move the pin a little.
4. Rizky fills in the pet-service details (Grooming, opening hours, store phone) and the payout account, then adds the KTP and the signed power of attorney to the merchant documents. The two shop photos from step 2 are already there.
5. Rizky adds two services and sends them to the store. Budi opens the Store Portal on their own phone, confirms both services and turns on notifications.
6. Before leaving, Rizky checks the list. The documents row says "Complete, waiting for TailTopia" and the services row says "Waiting to go live". Everything else is done. The services go live once TailTopia has verified the documents.

**UJ-2. The signal drops.**
1. Rizky has filled in a service with four variants and taps **Save and send to store**. The connection is gone.
2. Everything Rizky typed is still there, with a message and **Try again**. They walk to the door, tap it, and the service is saved once.

**UJ-3. Rizky chases a booking.**
1. Between two visits, Rizky sees a 1 on the Follow-ups tab. A booking at Happy Paws Pet Hotel has waited 13 hours.
2. Rizky taps **WhatsApp**, writes to the store, comes back, taps **Log contact**, picks WhatsApp and saves.

**UJ-4. A document is sent back.**
1. Ops open the store on a computer. The KTP photo is blurry, so they tap **Send back** and write "KTP photo is blurry, take it again".
2. Rizky gets a notice. On the store page, the documents row shows the reason. Rizky takes a new photo at the shop and saves.
3. The store is back in ops' **Waiting for verification** filter, and they verify it.

## 3. Glossary

| Term | Meaning |
|---|---|
| **BD** | Field sales, outsourced. Has a BD account and sees only their own stores. |
| **Ops account** | A TailTopia staff account with chosen permissions. |
| **Team lead** | Leads the BDs. Uses an ops account with the permission "Manage pet-service stores" and sees all stores. |
| **Store Portal** | The website for store owners and staff (`merchant.tailtopia.id`). Already works on phones. |
| **Place** | The page users see in the App for a shop: name, address, map position, photos. A store must be linked to one place. |
| **Pin** | The position of a place on the map: latitude and longitude. |
| **Setup checklist** | The six checks on a store page that must be done before setup is complete. |
| **Private documents** | KTP photo, power of attorney scan and licences. |
| **Phone layout** | The new layout, for screens under 640 px wide. |

## 4. The starting point: V1.6.0

This is how V1.6.0 works on a computer. The backend is in production. Merchant Ops shows the pet-service pages only when the switch in §9 is on.

| Item | V1.6.0 |
|---|---|
| Under 640 px | The whole app is hidden, with "please use a computer" |
| 640–1023 px | Works, with the menu in a slide-out drawer |
| 1024 px and up | Computer layout with a side menu |
| BD menu | Stores, Notices, Follow-ups, Performance. The unread notices number is on the bell in the top bar |
| Login | Username and password. Five wrong tries lock the account for 15 minutes. Logged out after 2 hours without activity |
| Language | Indonesian, English, Chinese. New BD accounts start in Indonesian |
| New store | One page: name, contact (optional), shipping address, login phone, first password, storefront and inside photos (optional, up to 5 MB each) |
| After creating | The store page shows the login phone, first password and invite code. After leaving or refreshing, **the password can't be seen again**. The link place window opens on top of this page |
| Store page | Two tabs: Store info and Services. Each section has its own edit form and saves on its own. **Basic info** opens **Edit store**: name, contact, shipping address and store photos. At the bottom are two lists: stock orders and linked users |
| Order of filling in | The store's pet-service record is created when **Pet-service details** (categories, opening hours, store phone) is saved for the first time. Before that, the payout account, merchant documents and services can't be saved. Linking a place is possible |
| Setup checklist | Linked place · at least one service · payout account · documents verified · licences for the signed categories · owner's phone has notifications on. Shown until setup is complete |
| Merchant documents | Owner and company details, KTP, at least 2 shop photos (storefront and inside), power of attorney, licences. When ops verify, the system refuses if one of these is missing: entity type, KTP name, company name (companies), NIK, KTP photo, power of attorney, account holder name. It doesn't check store photos or licences. The BD only sees "Not verified", and ops can't send documents back. The form is saved as a whole and refuses to save while something required is missing `[DEV]` |
| Photos | JPG, PNG or WebP, up to 10 MB each. Private documents can also be PDF. Anything else is refused with a message |
| Map | Starts at the browser's location, or in Jakarta if that isn't available. Hidden if the map provider isn't set up or the map pictures don't load. Search still works, and the position of a new place is typed as two numbers |
| Alerts for BDs | None outside the page |

## 5. Features

**Build order:** FR-493 to FR-497 first (setup), then FR-498 in this order: Follow-ups, Notices, Performance. Setup is what removes the laptop. The handbook has BDs check Follow-ups once or twice a day, Notices daily, and Performance weekly. FR-520 goes with FR-496.

**For every feature:** fields, checks, limits, statuses and permissions are the same as on the computer unless a rule below says otherwise. §8 lists every difference. All times are WIB.

### FR-493: Phone access, menu and form rules

**Who gets it**

| Account | On a phone |
|---|---|
| Not logged in | The login page, with the language switch |
| BD | The phone layout on every BD page |
| Ops account with "Manage pet-service stores", such as the team lead | The same phone layout, for all stores. Each tab and button follows the account's own permissions, as on the computer |
| Any other ops account | Can log in, then sees "please use a computer" and **Log out**, on every page |

**What the team lead sees on a phone**
- A tab the account has no permission for is hidden, as in the computer menu. **New store** also needs the existing permission "Manage stores".
- The store list shows all stores. Each card also shows the responsible BD and the pet-service status, with the same two filters as on the computer. A store without a responsible BD shows "—". The rebate rate column from the computer isn't shown `[DESIGN]`.
- **New store** has one more required field: the responsible BD.
- Performance opens on all BDs, one card per BD. Tapping a card opens that BD's page.
- Follow-ups shows all stores. Each card also shows the responsible BD, as on the computer.
- These stay on the computer: verifying documents or sending them back, transferring stores, export, commission and contract, pausing orders, stopping cooperation, lifting a code-lookup pause. On a phone their buttons don't show.

**Screen width**
- The phone layout is for screens under 640 px. From 640 px, the layout doesn't change for anyone. A phone turned sideways can be wider than that and then shows today's tablet layout. Turning the phone keeps what was typed `[DEV]`.
- It's a website at the same address, with the same login. There is nothing to install.

**Menu**
- Four tabs at the bottom: **Stores · Notices · Follow-ups · Performance**.
- They show on the four main pages and on the store page. Forms, the login details page and the link place pages hide them, so the main button has room.
- The Notices tab shows the unread number, and the bell isn't shown. The Follow-ups tab shows how many bookings are in the list. Both are hidden at 0 and show 99+ above 99. They update when a page loads.
- The profile icon at the top right opens language and **Log out**.

**Loading and no signal**
- While a page, list or search is loading, a loading state shows.
- If it can't load, the BD stays where they are, with a message and **Try again**. They never see the browser's own error page `[DEV]`.

**Forms**
- Windows and side panels from the computer become a full page (forms) or a bottom sheet (short choices and confirmations) `[DESIGN]`.
- **Every form and bottom sheet about a store shows that store's name at the top**, so a BD can't enter one owner's KTP or bank account under another store. The Leave warning doesn't repeat it, because the form behind it already shows the name.
- The main button stays visible at the bottom, also when the keyboard is open.
- If two people edit the same store and the other one saved first, saving shows the existing message that the information was changed by someone else. What the BD typed stays readable until they tap **Refresh** `[DEV]`. Refresh loads the latest content and clears what they typed, and the message says so before they tap. The same check applies when ops send documents back or mark them verified: if the BD saved a change in between, ops refresh first.
- If a check fails, the page moves to the first field with a problem.
- **Photos come first in every form that has them.** Opening the camera can make a phone with little memory reload the page. Taking photos before typing means little is lost.
- **Saving fails** (no signal, server error): everything typed and every uploaded photo stays on the page, with a message and **Try again**. Trying again never creates a second store, place or service, also when the BD changed something before trying again. In that case, if the first try had reached the server, the page opens the item that was already created, with a message, and the BD makes the change there `[DEV]`.
- **Leaving with unsaved changes** (back arrow or browser Back): a warning, with **Stay** and **Leave**. If the BD closes the browser itself, a warning can't be guaranteed.
- **No draft is kept.** Nothing the BD types is stored on the phone, because forms contain NIK and account numbers. If the page reloads or is closed, unsaved text is lost.

**Session**
- Still 2 hours without activity. After logging in again, the BD returns to the page they were on `[DEV]`.
- If the session ends while a form is open, saving goes to the login page and the unsaved content is lost. A message says so after login. This is the one exception to "Saving fails".
- Merchant Ops and the Store Portal share one login session in the same browser, and opening Merchant Ops shortens the Store Portal's session to 2 hours. BDs use Merchant Ops only on their own phone, and the owner uses the Store Portal on theirs. This goes into the BD handbook.

**Acceptance**
- **AC1** Rizky opens Merchant Ops on a 390 px wide phone and logs in: the store list opens in the phone layout, with four tabs, in Indonesian.
- **AC2** An ops account without "Manage pet-service stores" logs in on a phone held upright: it sees "please use a computer" and Log out. Opening a store address directly shows the same.
- **AC3** On a phone, Rizky opens the address of something that belongs to another BD: a store, a service, a booking, performance figures, or a KTP or licence file. The "no access" page shows, and the page source has none of that data. Saving to another BD's store is refused. Ops-only addresses are refused too (list in the appendix).
- **AC4** At 640 px and wider, every page looks and works as before, for BD and ops accounts, except the computer changes listed in §8.
- **AC5** With 3 unread notices and 1 waiting booking, the tabs show 3 and 1. With none, they show no number.
- **AC6** Rizky changes the language from the profile icon. It stays after a refresh and at the next login.
- **AC7** Logging in with a password set by an admin shows the "set your own password" reminder. It can be completed or postponed on a phone.
- **AC8** With the connection off, Rizky taps the Notices tab: they stay on the current page, with a message and Try again. With the connection back, Try again opens Notices.
- **AC9** The connection is off when Rizky taps Save: the content stays, with a message and Try again. With the connection back, Try again saves it once. The same is true if the first try had reached the server and only the answer was lost.
- **AC10** Rizky taps the back arrow or the browser's Back with unsaved changes: Stay keeps everything, Leave discards it. Without changes there is no warning.
- **AC11** Rizky types a NIK, closes the tab without saving and opens the form again: the NIK isn't there.
- **AC12** With the keyboard open on a 360 px wide phone, the main button and the store name are visible on the payout account form.
- **AC13** After 2 hours without activity, Rizky logs in again and lands on the store page they were on. If a half-filled form was open, a message says the unsaved changes were lost.
- **AC55** The team lead logs in on a phone: all stores show, each card with its responsible BD and pet-service status. Without "Manage stores", New store doesn't show.
- **AC56** The team lead creates a store without choosing a responsible BD: it can't be saved. After choosing Rizky, the store is created and Rizky sees it in their list.
- **AC57** The team lead opens Performance on a phone: one card per BD, no export. Tapping Rizky opens the same figures Rizky sees.
- **AC58** On a phone, the team lead sees no button to verify, send back, transfer, pause orders, stop cooperation, change commission or contract, or lift a pause.
- **AC59** Rizky and the team lead edit the same store, and the team lead saves first: Rizky's save shows the message, and nothing the team lead saved is overwritten. The message says that refreshing clears what Rizky typed. The same is true for merchant documents and the payout account.
- **AC75** Rizky saves a new service, the answer is lost, Rizky changes a price and taps Try again: there is one service. It opens with the first price, and Rizky can change it.

### FR-494: Store list, new store and store page

**Store list**
- Each store is a card: store name (up to two lines), contact, area, last four digits of the login phone, invite code and status. Tapping it opens the store. An active store shows a small dot and the word; only a store that is stopped, or about to be, gets a filled label `[DESIGN]`.
- Search, the status filter, the page size and **New store** work as on the computer.
- No stores: "No stores yet", with New store.

**New store**
- One page with the fields listed in §4, photos first.
- After tapping **Create**, the store is created first and its photos then upload one by one. The BD sees the progress on the login details page. A failed photo never undoes the store. How the chosen photos are kept until then is up to developers `[DEV]`.

**Login details page**
- Opens right after creating: store name, login phone, first password and invite code, each with **Copy**. Below them, **Link place** and **Skip for now**.
- Both buttons work once every photo is uploaded or removed, so no photo is lost by leaving. Meanwhile, the BD gives the owner the login details.
- A photo removed here can be added later in **Edit store**.
- It says the password won't be shown again. After the BD leaves or refreshes this page, that is final. If the password is lost, the BD uses **Reset password**.
- On the computer, link place opens straight away on top of these details. On a phone it would cover them.
- If the answer from the server was lost and the BD taps Try again, this page opens for the store that was already created. If that isn't possible, the store page opens with a message to use Reset password `[DEV]`.

**Store page**
- The setup checklist is at the top until setup is complete, with the number done (for example 3 / 6). If a finished row becomes undone later, for example after documents are sent back, the checklist shows again.
- **Pet-service details come first.** Until they are saved, the payout account, documents, licences and services rows can't be started: tapping them opens Pet-service details, and the row says "Fill in pet-service details first" (the licences row says "Choose categories first"). Linking a place works before that, and the Linked place row is done straight away `[DEV]`. After that, any order works, but services also need a linked place.
- A bar above the rows has six parts, one per row, in the same order. A row is done (tick), still to do (empty ring, with what is missing in bold) or waiting for TailTopia (clock). A service "Waiting to go live" gets the clock only when nothing is left for the BD to do; after documents are sent back it gets the empty ring. The clock is also new on the computer; there, the red cross and the plain bar stay as they are. The bar and the icons show the state by shape, not only by colour `[DESIGN]`.

| Checklist row | Done when | Tapping it opens |
|---|---|---|
| Linked place | A place is linked | Link place, or the place info if already linked |
| At least one service | At least one service is live in the App, on the phone and on the computer. Before, any service counted. Until then the row shows the status of the service closest to going live, with the V1.6.0 status texts: "Waiting to go live", then "Awaiting store", then "Returned by store". If every service was delisted, it shows the delisted status | The Services tab |
| Payout account | It is saved | The payout account form |
| Merchant documents verified | Ops have verified them | The merchant documents |
| Licences for signed categories | Every licence the categories need is in. NIB counts when its number is filled in. The three vet licences each need number and scan, and SIP-DRH also its expiry date. An expired SIP-DRH isn't done. Shortly before and after it expires, the row uses the text of the expiry notice, for example "SIP-DRH expires 8 Jan 2027". None needed counts as done, as today. While no category is chosen, it isn't done and shows "Choose categories first" | The licences part of the merchant documents |
| Owner's phone has notifications on | The owner turned them on | Nothing. It is done on the owner's phone |

- **The documents row says what is still to do**, on the phone and on the computer. Before, it only said "Not verified".

| Situation | The row shows |
|---|---|
| Something is missing | "Missing:" and the items, for example "Missing: store photos, power of attorney" |
| Ops sent the documents back (FR-520) | "Sent back:" and the reason in full |
| Everything is there, not verified yet | "Complete, waiting for TailTopia" |
| Verified | "Verified" |

- **What counts as missing:** entity type, owner name, company name (companies only), NIK, KTP photo, at least 2 store photos, power of attorney (ticked as signed, with the scan) and payout account. They show in this order. "Complete" therefore means ops can verify now.
- **Missing licences don't stop verification.** They show in the licences row only and hold back only the services of that category. Example: a store with Grooming and Vaccination can be verified and sell grooming while the vet licences are still missing. In the window for **Mark documents verified**, the line "Licences are complete for every signed category" becomes "The licences handed in are correct" (§11).
- The same list is used in three places: this row, the **Waiting for verification** filter (FR-520) and the check when ops tap **Mark documents verified**. That check grows from today's list to this one `[DEV]`. Stores already verified stay verified.
- **Pet-service details** (categories, opening hours, store phone) gets its own row next to the checklist, because it isn't one of the six checks. It doesn't count in the number, and shows "Not filled in" until all three are filled in. Categories decide which licences are needed.
- After saving a form, the BD returns to the store page and the row shows its new status.
- Below the checklist are the same sections as on the computer, in this order: pet services, merchant documents, business info, basic info, store photos, then the lists of stock orders and linked users. What the BD edits during a visit comes first. The Services tab is next to them. Commission, contract, responsible BD and order intake are read-only. Rebate figures stay hidden from BDs.
- A store without a responsible BD: no pet-service detail can be saved yet, so on the phone only the Linked place row can be tapped. A message at the top says to assign a BD on a computer.
- **Edit store** opens as its own page, photos first, with the same fields as on the computer.
- The two lists become cards and keep every column. Linked users: masked nickname, date linked, number of orders for this store. Nothing else about a user shows.
- **Reset password** (owner or staff) works on a phone.

**Acceptance**
- **AC14** Rizky sees only their own stores as cards. Searching "Pawsome" finds Pawsome Grooming Kemang. A very long store name stops after two lines.
- **AC15** Rizky creates a store on a phone: the login details page opens, and Copy works for the login phone, password and invite code.
- **AC16** Rizky taps Skip for now: the store page opens with 0 / 6, Linked place isn't done, the licences row says "Choose categories first", the payout account, documents and services rows say "Fill in pet-service details first", Rizky is the responsible BD, and the password isn't shown anywhere.
- **AC17** The connection drops while creating a store. Rizky taps Try again: there is one store, and Rizky gets its login details or the message to use Reset password.
- **AC18** One of two store photos fails after the store is created: the store exists, and that photo shows Try again. Link place and Skip for now can't be tapped until it is uploaded or removed.
- **AC19** Rizky saves the payout account: they are back on the store page, that row is done and the number has gone up by one.
- **AC20** Rizky taps each checklist row and lands where the table says. The notifications row doesn't open anything. Once Budi turns on notifications and Rizky refreshes, that row is done.
- **AC21** Everything is in except the shop photos and the power of attorney: the documents row names both, on the phone and on the computer. After Rizky adds them, it says "Complete, waiting for TailTopia". After ops verify, it says "Verified".
- **AC22** Rizky sees no way to verify documents or change commission, contract, order intake or the responsible BD, and no rebate figures.
- **AC23** Rizky resets the owner's password on a phone, and Budi can log in with the new one.
- **AC53** Rizky changes a store's contact and adds a storefront photo in Edit store: both show on the store page. The login phone can't be changed there.
- **AC54** For the same store, the phone shows the same stock orders and linked users as the computer. An empty list shows its empty message.
- **AC60** Pet-service details aren't saved yet. Rizky taps the payout account row: Pet-service details opens. After saving it, the payout account row opens its own form.
- **AC61** Rizky links a place before saving pet-service details: back on the store page, Linked place is done. It stays done after the details are saved.
- **AC76** A store signed Grooming and Vaccination and has no vet licences. Everything else is in: the documents row says "Complete, waiting for TailTopia", ops can verify, and the grooming services go live. The licences row isn't done, and the vaccination service waits.
- **AC77** Rizky adds a service: the services row says "Awaiting store" and isn't done. After Budi confirms and ops verify, the service is live and the row is done, on the phone and on the computer.
- **AC62** The documents are complete but there is no payout account: the documents row names the payout account and doesn't say "Complete".
- **AC63** A store has 6 / 6 and the checklist is hidden. Rizky changes the account holder name: the checklist shows again with 5 / 6.

### FR-495: Link place and map

**Find and link**
- The search is already filled with the store name. Results are a list with name and address. The distance shows only when location is on; otherwise it would be measured from central Jakarta.
- With the search empty and location on, the list shows places within 500 m, as on the computer. The map opens from a **Map** button in the top bar, so the search field is wide enough for the whole store name `[DESIGN]`.
- A place used by another store can't be chosen and shows which store uses it.
- The browser asks for location as soon as the Link place page opens, as on the computer. Search works without the map and without location.
- If another store links the place first, tapping Link place shows a message and a button back to the search. Nothing is linked.
- Choosing a place opens a confirm page: name, address, small map, first photo, the sentence that it can't be changed later, and the tickbox "I've checked the name, address and photos. This is the store." **Link place** works only after ticking.
- **On a small screen, the name, address, map, photo and tickbox are visible without opening anything else** `[DESIGN]`. A wrong link needs a developer to fix. If the map can't load, a short note takes its place.
- **The store's name and the place's name are right above each other, the same size and always in full**, so a different name stands out. A small label above each says which is which: Store, Place. This page is the one exception to stopping long names after two lines. A place without a photo shows a shop icon `[DESIGN]`.

**New place**
- Name and photos are filled in from the store. The address is empty. The pin waits at the map's starting point and counts as not set until the BD taps Use my location, drags it, or taps a spot on the map. Until then it is grey and no coordinates show, on the phone and on the computer `[DESIGN]`. At least one photo is needed, as on the computer.
- The pin is set in two ways that work together: **Use my location** puts it where the phone is, and the BD drags it to the shop door. A note under the button says to use it only at the shop.
- The browser asks for location permission. The page saves only the pin, not where the BD is.
- **"Map can't load"** means the map provider isn't set up, or the map pictures don't arrive. The map is then replaced by a message with **Try again**, and by two fields for latitude and longitude, as on the computer `[DEV]`.

| Situation | What happens |
|---|---|
| Location allowed, map works | Pin at the phone's position, can be dragged |
| Location refused or not found, map works | A message. The BD moves the pin. **Create place** works only after that, so no place is saved at the map's starting point in Jakarta |
| Location allowed, map can't load | A message asks the BD to stand at the shop entrance and tap Use my location. It fills in the two fields |
| Both missing | The BD types the two numbers, or chooses an existing place, or continues later |

- **On the computer, too,** a place can't be created until the BD has set the pin or typed the numbers. V1.6.0 may already work like this; if so, nothing changes there `[DEV]`.
- After creating the place, the BD goes to the same confirm page.
- **Edit place info** for a linked place uses the same pin rules. The new position shows in the App after saving.
- If a linked place was removed, the BD can unlink it and link another one, as on the computer. After unlinking, live services change to "Waiting to go live". They go live again automatically once a new place is linked, unless something else is missing. The backend already does this; the confirmation text says so on the phone and on the computer (§11).

**Acceptance**
- **AC24** After creating "Pawsome Grooming Kemang", Rizky opens Link place: the search is already filled in. They clear it with location on, and see places within 500 m.
- **AC25** Two places have the same name in different areas. On a 360 px wide phone, the confirm page shows the name, address, map, photo and tickbox of the chosen one. Link place can't be tapped until the box is ticked.
- **AC26** A place used by another store is grey, shows that store's name, and can't be chosen.
- **AC27** Rizky creates a place: name and photos are filled in, the address is empty and the pin isn't set. They tap Use my location, the pin appears at their position, and they drag it. The saved place has the dragged position.
- **AC28** Rizky refuses location: a message shows, the pin can still be dragged, and search results show no distance. Create place can't be tapped until the pin was moved.
- **AC29** With the map off, Rizky taps Use my location: the two fields are filled in and the place can be created. Searching and linking an existing place also work.
- **AC30** With the map off and location refused, the place can be created only after Rizky types a latitude and a longitude.
- **AC64** On a computer with location refused, Create place can't be used until the pin was set.
- **AC78** Another store links the place while Rizky is on the confirm page: Link place shows the message, and nothing is linked.
- **AC31** Rizky moves the pin of a linked place: the App shows the new position, and the store's shipping address doesn't change. For a place that was removed, Rizky can unlink it and link another.
- **AC88** Rizky opens Link place for the first time: the browser asks for location right away. After refusing, searching by name still works.
- **AC89** Rizky unlinks a removed place: the store's live services say "Waiting to go live". After Rizky links a new place, they are live again without any other step, if nothing else is missing.

### FR-496: Store details, payout account, documents and photos

**Forms**
- Pet-service details, payout account and merchant documents each open as their own page, with the same fields and checks as on the computer.
- **Merchant documents:** choosing Company adds the field Company name, on the phone and on the computer.
- **Payout account:** choosing "Other bank" adds the field Bank name, required, up to 60 characters. When a saved account is changed, bank and holder name are filled in and the number isn't; its last four digits show next to the label, and the full number must be typed again.
- Payout account shows the KTP name next to the account holder name, and the notice that the store will see the change.
- **Merchant documents can be saved incomplete**, on the phone and on the computer. What is filled in is saved, and the checklist names what is missing. A field that is filled in wrong, such as a NIK with 15 digits, still can't be saved.
- **SIP-DRH** (the vet practice licence) is saved only with its expiry date, as today. Without the date, the form asks for it.
- **Store photos in the merchant documents start with the photos from New store**, on the phone and on the computer. They are filled in when the form opens and no merchant documents were ever saved for the store, using the store's photos at that moment. The BD can remove or replace them, and they are saved with the form. It is a one-time copy: later changes in one place don't change the other. A photo that can't be copied is left out, and the BD adds it by hand.
- Merchant documents shows only the licences needed for the store's categories. **NIB shows once in the form**: under the licences if a category needs it, otherwise with the owner's details, optional. It is the 13-digit number only, without a scan. NIK shows the last four digits after saving. The KTP thumbnail is blurred, and **View** opens it full screen. A saved power of attorney or licence scan also shows View instead of a file name, on the phone and on the computer.
- **Changing saved documents:** NIK, NPWP and NIB show only their last four digits. Left as they are, they stay the same; the BD types a number again only to change it, and a line at the top says so. Every other field works as it looks: an emptied field is saved empty, and tapping × removes a photo or file. This is the same on the computer.

**Adding photos**
- **Add** opens the phone's own choice: take a photo or pick from the gallery. Private documents can also be a PDF file.
- **Photos are fixed automatically.** A photo that is over the limit (5 MB on New store, 10 MB elsewhere) or in iPhone HEIC format is made smaller or converted before upload. Text on a KTP must stay readable. The place where a photo was taken is removed from the file.
- PDFs aren't changed. A PDF over 10 MB is refused, as today. A photo that can't be fixed shows the existing message about size and format.
- **Photos upload one at a time**, in the order they were added, and each shows its progress. If one fails, it shows **Try again** and the others stay.
- Save can't be tapped while a photo is uploading. A failed photo must be tried again or removed first.
- **Photos are saved together with the form**, also in merchant documents. Leaving without saving changes nothing, so a verified store stays verified. In the info of an existing place, photos are saved as on the computer `[DEV]`.

**Private documents on the BD's phone**
- After a form with a new KTP photo, power of attorney or licence is saved, the BD gets a reminder that the photos can now be deleted from the phone. A website can't delete them. Leaving without saving shows no reminder, because the photo may still be needed.
- It shows once per save, and not when only text changed.
- Legal is asked to confirm this way of working, because the BDs are outsourced.

**Acceptance**
- **AC32** Rizky sets the categories to Grooming and Boarding: the licences part asks for NIB, and nothing extra for grooming.
- **AC33** Rizky changes the payout account: the page shows the KTP name beside the holder name. After saving, only the last four digits are visible, and the Store Portal shows the change notice.
- **AC34** For a KTP photo, Rizky can use the camera, the gallery or a PDF. For a shop photo, only the camera or gallery. A PDF over 10 MB is refused with a message.
- **AC35** A 12 MB photo and an iPhone HEIC photo both upload as a KTP photo without an error. In View, every digit of the NIK is readable. A 7 MB photo on New store also uploads.
- **AC36** Rizky adds five photos and the signal drops during the third: the first two stay, the others show Try again, and nothing typed is lost. Save can't be tapped until they are uploaded or removed.
- **AC37** A store is verified. Rizky uploads a new KTP photo and taps Leave: the old photo is still there and the store is still verified.
- **AC38** Rizky adds a KTP photo and saves: the reminder shows once. Leaving without saving, or changing only the owner's name, doesn't show it.
- **AC79** Rizky chooses "Other bank" without a bank name: it can't be saved. With a name of up to 60 characters it can.
- **AC80** Rizky changes a saved payout account: bank and holder name are filled in, the number is empty, and it can't be saved until the full number is typed.
- **AC81** Rizky chooses Company: Company name shows. Left empty, the form can be saved, and the documents row names it.
- **AC39** Rizky changes the holder name or the KTP photo of a verified store: the documents go back to "Not verified", as on the computer, and the row says "Complete, waiting for TailTopia".
- **AC65** The owner has no power of attorney with them. Rizky saves the KTP photo, NIK and store photos: they are saved, and the row names the power of attorney.
- **AC90** Merchant documents are saved. Rizky changes only the owner's name and saves: NIK, NPWP and NIB stay the same. Rizky then empties the owner's name and saves: it is empty, and the documents row names it.
- **AC91** Rizky taps × on the saved KTP photo and saves: the photo is gone, and the documents row names it.
- **AC66** Rizky created a store with a storefront and an inside photo. In the merchant documents, both are already there. Rizky replaces one and saves: the photo on the store page doesn't change.

### FR-497: Services

- Services are cards: photo or category icon, name (up to two lines), category, number of variants, price range, who added it, and status. A live service with a waiting change shows both statuses.
- The form is one page: photos, Service, Rules, Variants. Each variant (1 to 10) is its own block with name, pricing, app price and store price.
- **Order of service photos:** the first photo has the label Cover. Holding a photo and dragging it changes the order, and whichever photo is first becomes the cover.
- **Deleting a variant asks first**, with the name of the variant. A variant with nothing filled in is deleted without asking. With only one variant left, the bin doesn't show.
- **No linked place:** the message "Link this store to a place before adding services" shows with **Link place** as soon as the Services tab or the form opens. The BD never fills in a long form for nothing. If the computer still shows it only after tapping save, that doesn't change `[DEV]`.
- **Pet-service details missing:** the tab shows "Fill in pet-service details first" with a button to that form, instead of Add service, because no service can be saved yet. A store without a responsible BD shows the message to assign one, without a button.
- A delisted service opens read-only: who delisted it, when and why, then its content. After delisting, a change that still waited for the store is dropped.
- A service the store sent back shows the store's reason at the top, and the button is **Resubmit to store**.
- **Delist** opens a bottom sheet. The reason is required, up to 200 characters. Only a live service can be delisted. If the computer lets a BD put a delisted service back on sale, the phone does too `[DEV]`.

**Acceptance**
- **AC40** Rizky adds a grooming service with three variants on a 360 px wide phone. Every field and price is fully readable without scrolling sideways. After saving, the service is "Awaiting store" and isn't in the App.
- **AC41** An app price that isn't lower than the store price: the page moves to that variant and shows the error.
- **AC42** The store has no linked place: the message shows as soon as the form opens, and no service can be saved.
- **AC43** Budi sends a service back with a reason: Rizky sees the full reason, changes the price and resubmits.
- **AC82** Rizky opens a delisted service: it shows who, when and why, and nothing can be changed.
- **AC83** The place is linked but pet-service details aren't saved: the Services tab shows the message and no Add service. For a store without a responsible BD, only the Linked place row can be tapped.
- **AC92** Rizky holds the second service photo and drags it to the front: it gets the label Cover. After saving, the App shows it first.
- **AC93** Rizky taps the bin on a filled-in variant: Cancel keeps everything, Delete removes it. An empty variant goes without a question. With one variant left, there is no bin.
- **AC44** Rizky delists a service: the button works only with a reason, and the store sees that reason.

### FR-498: Follow-ups, Notices and Performance

**Follow-ups**
- One card per booking that has waited more than 12 hours, longest wait first: store, service, submitted time, waiting time in red, last contact.
- Three buttons: **Call**, **WhatsApp** and **Log contact**.
- Call and WhatsApp open the phone's own app with the number shown on the computer page: the owner's login phone. WhatsApp opens without a prepared message.
- **Calling or messaging records nothing.** The BD logs the contact by hand, so only real contacts are recorded. Log contact is a bottom sheet with method and note; at least one is needed, and a line under the note says so.
- 20 bookings per page, with Previous and Next, in the same style as Notices.
- Logging a contact doesn't remove the booking. It leaves the list when the store answers. If the booking no longer needs a follow-up when the BD saves the log (the store answered, or the customer cancelled), a message says so and nothing is recorded.

**Notices**
- One card per notice, newest first: type, store, detail, who, time, and the same buttons as on the computer, except lifting a code-lookup pause (FR-493). Price rises over 20% stay red.
- The five filters are in one row that scrolls sideways.
- A notice is marked as read in the same way as on the computer `[DEV]`.

**Performance**
- The four periods, the five figures, and one card per store instead of the table. Custom dates can cover up to 1 year; the chosen dates show under the periods, and tapping them opens the calendar again. Each store card has a line Active with ✓ or —, as in the computer's column.
- Amounts are never shortened. There is no export for BDs.

**Acceptance**
- **AC45** A booking has waited 13 hours: it shows in Follow-ups, longest wait first. When the store answers, it's gone after a refresh and the tab number goes down.
- **AC84** With 27 bookings, Follow-ups shows 20, and Next shows the other 7. The tab shows 27.
- **AC46** Call opens the phone app and WhatsApp opens a chat, both with the right number, the owner's login phone. "Last contact" doesn't change until Rizky logs it.
- **AC47** Rizky logs "WhatsApp" without a note: it saves, the card shows the method and time, and the booking stays in the list. With both empty, Save can't be tapped, and the line "Fill in at least one" shows.
- **AC48** The store answers, or the customer cancels, while Rizky is on the phone. Rizky saves the log: a message says this booking no longer needs a follow-up, and nothing is recorded.
- **AC49** Every notice type (list in the appendix) shows its text without being cut off, and its button opens the right service or store on the phone.
- **AC50** After reading a notice, the number on the tab goes down.
- **AC51** For the same period, every figure and store on the phone matches the computer.
- **AC52** Follow-ups, Notices and Performance each show their empty message when there is nothing to show.

### FR-520: Sending documents back, and the verification filter

Ops do both on the computer. Today, if a KTP photo is blurry, the BD isn't told.

**Send back**
- In the merchant documents, next to **Mark documents verified**, ops have **Send back**. It needs the same permission, "Verify merchant documents". A BD never sees it.
- A window asks for the reason: required, up to 200 characters. The window says that the BD will see it. For a verified store it also says that live services stay live and new services wait.
- After sending back, a message "Documents sent back" shows. The top of the merchant documents card then shows the reason, who and when, to ops and to the BD.
- It works for a store that isn't verified and for one that is. A verified store goes back to "Not verified": live services stay live, new services wait, as after any change to verified documents.
- When ops send back a verified store, the existing message "Back to not verified. … changed the …" doesn't show, because no BD changed anything. If that message was already there, only the reason for sending back shows.
- Sending back again replaces the reason. The store owner sees neither the reason nor the notice.
- The system records who sent it back, when, and the reason.

**What the BD sees**
- A new notice, **Documents sent back**, with the store, the reason, who and when. It is under the filter "Stores & licences", and its button opens the store. As with the other notices, the responsible BD gets it, and accounts that see all notices see it too.
- The documents row on the store page and the top of the merchant documents form show the reason, on the phone and on the computer.
- The reason disappears when the BD saves a change to the merchant documents or the payout account. The row then shows what is missing, or "Complete, waiting for TailTopia". New store photos count as a change. Saving without a change doesn't remove it. The full reason stays readable in Notices. If ops verify the store without a change, the reason disappears too.

**Waiting for verification**
- On the computer, the store list gets a filter **Waiting for verification**, for accounts that can verify documents.
- It shows stores with nothing missing (list in FR-494) that aren't verified. A store that was sent back shows again only after the BD saved a change.
- It is a button next to the other filters: click to turn it on or off. It works together with them `[DESIGN]`. If only this filter is on and no store is waiting, an empty message says so. Together with a search or another filter, the existing "No stores found" shows, without the line about names and codes if there is no search.
- If something is missing, the window for **Mark documents verified** names it and the button can't be clicked.
- It works for the first verification and for every later one. There is no notice to ops; they check the filter daily.

**Acceptance**
- **AC67** Ops tap Send back without a reason: it can't be sent. With "KTP photo is blurry", Rizky gets the notice, and the documents row shows the reason in full on a 360 px wide phone.
- **AC68** Rizky replaces the KTP photo and saves: the reason is gone, the row says "Complete, waiting for TailTopia", and the store is in the filter again.
- **AC69** Rizky opens the form and saves without changing anything: the reason stays, and the store isn't in the filter.
- **AC70** Ops send back a verified store: it is "Not verified", its live services are still in the App, and a new service waits to go live.
- **AC71** A store with a missing power of attorney isn't in the filter. After Rizky adds it, it is. After ops verify, it isn't.
- **AC72** An ops account without "Verify merchant documents" sees neither Send back nor the filter. A direct request is refused, also from a BD.
- **AC85** Ops have the documents open and Rizky saves a change. Ops tap Send back or Mark documents verified: it is refused with the message, and works after Refresh.
- **AC86** Store photos are missing: the window for Mark documents verified names them, and the button can't be clicked.
- **AC87** The filter is on together with the filter for Rizky, and none of Rizky's stores is waiting: "No stores found" shows. Turning the filter off brings all of Rizky's stores back.
- **AC73** The owner opens the Store Portal after documents were sent back: the reason isn't shown anywhere.
- **AC74** Ops send documents back twice with different reasons: Rizky sees two notices, and the row shows only the second reason.

## 6. Privacy, quality and devices

- **Same access checks on every phone page.** A BD can open only their own stores, services, bookings and figures. If phone pages get their own addresses or templates, each one needs the same check. QA tests this with direct addresses (AC3).
- **Private documents** keep today's storage, encryption and masking.
- **Location** is asked for only on the link place and place info pages.
- **Devices:** low-to-mid-range Android with Chrome is the main case, then iPhone with Safari.
- **Test range:** login and the setup pages (FR-493 to FR-497) at 360, 390 and 412 px, in all three languages. Follow-ups, Notices and Performance at 360 px in Indonesian, which runs longest.
- **Readable outdoors, easy to tap:** text contrast at least 4.5 : 1, and every button or link has a tap area of at least 44 × 44 px, even when it looks smaller. The red number badges, the red asterisks and calendar days that can't be chosen keep today's colours. `[DESIGN]`
- **Weak signal:** test every form with a slow connection and with the connection lost while saving.
- **Help QA needs from developers:** a test setting that switches the map off, and a way to drop the server's answer after a save.

## 7. Non-goals

- Other changes to V1.6.0 rules: who sees what, commission, which places can be linked, stopping a store.
- Phone layout for other ops accounts, and for the team lead's tasks that stay on the computer (FR-493).
- A home-screen web app or a native app.
- Alerts on a BD's phone, and notices to ops when documents are ready.
- New BD tools: lead lists, visit check-in, route planning.
- The Store Portal, the App and the main admin.

## 8. Differences between phone and computer

**Changes on both**

| | Rule | Where |
|---|---|---|
| 1 | The documents row names what is missing, or says it waits for TailTopia | FR-494 |
| 2 | A place can't be created until the pin was set | FR-495 |
| 3 | Merchant documents can be saved incomplete | FR-496 |
| 4 | Store photos from New store are filled in in the merchant documents | FR-496 |
| 5 | Documents can be sent back with a reason. Ops do it on the computer; the BD sees the reason on both | FR-520 |
| 6 | "At least one service" is done only when a service is live | FR-494 |
| 7 | Ops can verify while licences are missing, but not while store photos are missing. Ops do it on the computer | FR-494 |
| 8 | If someone else saved the store, merchant documents or payout account first, saving is refused with a message and Refresh. The same goes for sending back and verifying | FR-493 |
| 9 | "Signed" on the power of attorney is saved, and counts for the missing list | FR-494 |
| 10 | Complete documents, and a service waiting to go live, show a clock when nothing is left for the BD to do | FR-494 |
| 11 | A line in the merchant documents says that a number is typed again only to change it. An emptied field is saved empty | FR-496 |
| 12 | The text for unlinking a place says what happens to the services | FR-495 |

The filter **Waiting for verification** is on the computer only.

**Only on the phone**

| | On a phone | On the computer | Why |
|---|---|---|---|
| a | After creating a store, the login details come first, then link place | Link place opens straight away | It would cover the password, which can't be seen again |
| b | "Link this store to a place" shows as soon as the Services tab or form opens | May show only after tapping save `[DEV]` | No long form for nothing |
| c | The Follow-ups tab shows how many bookings are waiting | No number | The BD sees it without opening the page |
| d | Pet services and documents come before business info, basic info and photos | They come after | The BD edits them during the visit |
| e | Call and WhatsApp buttons in Follow-ups | The number as text | One tap on a phone |
| f | Photos come first in forms, and are made smaller or converted | Neither | Phone cameras and little memory |
| g | A reminder to delete document photos | None | They were taken with the BD's own phone |
| h | No distance in the place search without location | Measured from central Jakarta | It would be wrong |
| i | Numbers on the tabs update when a page loads | The unread number may update by itself `[DEV]` | Saves data and battery |
| j | Use my location | Not there: the BD drags the pin or types the numbers | The BD stands at the shop with a phone |
| k | Until pet-service details are saved, the rows say "Fill in pet-service details first" | The same number done, without this text | The BD works through the list on site |
| l | Photo fields don't mention size or format | They do | Photos are made smaller and converted automatically |

## 9. On release day

- **Pet-service switch:** Merchant Ops has a switch for the pet-service pages (`MERCHANT_PETSERVICE_ENABLED`), off by default. While it is off, BDs can't log in, and Notices, Follow-ups and Performance don't exist.
- **Map provider:** set it up for production. Without it, positions are typed or come from Use my location.
- **Accounts:** a BD account for each BD. The team lead's ops account needs "Manage pet-service stores", "Manage stores" (to create stores), "View stores" (for stock orders and linked users) `[DEV]`, "View pet-service stores (all)", "View price-change notices (all)" and "View BD performance (all)".
- **Verification:** "Verify merchant documents" belongs to no role by default. Give it to the people who verify; they also get Send back and the filter.
- **Stores without a responsible BD** (for example from the online registration) don't show for any BD. Someone with "Manage BDs and store assignment" assigns them on the computer. Until then, pet-service details can't be saved for them; on a phone, the team lead sees a message that the store needs a responsible BD first `[DEV]`.
- **If something goes wrong:** developers can turn the phone layout off, so phones show "please use a computer" again. Computers aren't affected `[DEV]`.

## 10. Success

With about 7 BDs, asking them says more than percentages.

| When | What the team lead asks each BD who signed a store |
|---|---|
| During the trial, before release | How many visits did each store need before it was live? What sent you back? |
| 4 weeks after release | The same, plus: did you need a laptop? |

- **It worked if** no BD needed a laptop for setup, and nobody went back to a store only to enter data.
- The first round also checks the "second visit" reason in §1, which isn't confirmed yet.
- If fewer than 3 BDs signed a store in those 4 weeks, ask again later.

**Must not get worse**
- Wrong places linked: requests to developers to correct a link. Phone taps are easy to get wrong.
- Documents sent back because a photo is unreadable. The reasons from FR-520 show how often.

## 11. Copy, handbook and release note

Only new texts are listed. Everything else reuses the V1.6.0 texts.

| Where | Indonesian | English | Chinese |
|---|---|---|---|
| Location button | Gunakan lokasiku | Use my location | 使用我的位置 |
| Note under the location button | Pakai hanya saat kamu di toko. | Use this only at the shop. | 请只在门店里使用。 |
| Location refused or not found | Lokasimu tidak ditemukan. Izinkan akses lokasi di browser, atau geser pin di peta. | We couldn't find your location. Allow location in your browser, or drag the pin on the map. | 找不到你的位置。请在浏览器中允许定位，或在地图上拖动图钉。 |
| Map can't load | Peta tidak bisa dimuat. Berdiri di pintu masuk toko, lalu ketuk Gunakan lokasiku. | The map can't load. Stand at the store entrance, then tap Use my location. | 地图无法加载。请站在门店入口，再点「使用我的位置」。 |
| Map and location both missing | Peta dan posisimu tidak tersedia. Isi koordinat toko, pilih lokasi yang sudah ada, atau lanjutkan nanti. | The map and your location aren't available. Enter the store's coordinates, choose an existing place, or continue later. | 地图和定位都无法使用。请填写门店坐标、选择已有场所，或稍后继续。 |
| Fields for the position | Lintang / Bujur | Latitude / Longitude | 纬度 / 经度 |
| Confirm page, no map | Peta tidak bisa dimuat. Cek lagi alamatnya. | The map can't load. Check the address again. | 地图无法加载，请再次核对地址。 |
| Page can't load | Halaman tidak bisa dibuka. Cek koneksi internetmu. | This page can't open. Check your internet connection. | 页面无法打开，请检查网络连接。 |
| Save failed | Gagal menyimpan. Isianmu masih ada di sini. | Couldn't save. Everything you typed is still here. | 保存失败，你填写的内容还在。 |
| Button for all failures | Coba lagi | Try again | 重试 |
| Leave, title | Keluar tanpa menyimpan? | Leave without saving? | 不保存就离开？ |
| Leave, text | Perubahanmu belum disimpan. | Your changes aren't saved yet. | 你的修改还没有保存。 |
| Leave, buttons | Tetap di sini / Keluar | Stay / Leave | 留在此页 / 离开 |
| Photo uploading | Mengunggah… | Uploading… | 上传中… |
| Photo failed | Gagal diunggah | Upload failed | 上传失败 |
| Logged out with a form open | Sesi kamu berakhir. Perubahan yang belum disimpan hilang. | You were logged out. Unsaved changes were lost. | 登录已过期，未保存的修改已丢失。 |
| Delete reminder, after saving | Berhasil disimpan. Foto di HP kamu sudah bisa dihapus. | Saved. You can now delete the photos from your phone. | 已保存成功，可删除手机上的照片。 |
| Password warning | Catat kata sandi ini. Setelah kamu keluar dari halaman ini atau memuat ulang, kata sandi tidak ditampilkan lagi. | Write this password down. It won't be shown again after you leave or refresh this page. | 请记下密码。离开或刷新此页后不再显示。 |
| Store created, details lost | Toko sudah dibuat. Pakai Reset kata sandi untuk membuat kata sandi baru. | The store was created. Use Reset password to set a new password. | 门店已创建。请用「重置密码」设置新密码。 |
| Copy button / copied | Salin / Tersalin | Copy / Copied | 复制 / 已复制 |
| Row: pet-service details | Info layanan hewan | Pet-service details | 宠物服务信息 |
| Row: not filled in | Belum diisi | Not filled in | 未填写 |
| Documents row, missing | Belum ada: {item} | Missing: {items} | 缺少：{items} |
| Documents row, complete | Lengkap, menunggu TailTopia | Complete, waiting for TailTopia | 资料齐全，等待 TailTopia 核验 |
| Follow-ups, call button | Telepon | Call | 打电话 |
| Booking left the list | Reservasi ini tidak perlu ditindaklanjuti lagi. | This booking no longer needs a follow-up. | 这条预约已不需要跟进。 |
| Already created | Sudah tersimpan sebelumnya. Cek lagi, lalu ubah di sini kalau perlu. | This was already saved. Check it and make changes here if needed. | 之前已经保存成功。请检查，需要修改就在这里改。 |
| Store without a responsible BD | Toko ini belum punya BD. Tetapkan BD dulu di komputer. | This store has no responsible BD yet. Assign one on a computer first. | 这家门店还没有负责 BD，请先在电脑上分配。 |
| Rows that need pet-service details first | Isi info layanan hewan dulu | Fill in pet-service details first | 请先填写宠物服务信息 |
| Documents row, sent back | Dikembalikan: {alasan} | Sent back: {reason} | 已退回：{原因} |
| Send back, button | Kembalikan | Send back | 退回 |
| Send back, title | Kembalikan dokumen ke BD? | Send documents back to the BD? | 把资料退回给 BD？ |
| Send back, under the reason | BD bisa melihat alasan ini · {n} / 200 | The BD sees this reason · {n} / 200 | BD 能看到这个原因 · {n} / 200 |
| Notice type | Dokumen dikembalikan | Documents sent back | 资料被退回 |
| Store list filter | Menunggu verifikasi | Waiting for verification | 待核验 |
| Missing items | Bentuk usaha · nama pemilik · nama perusahaan · NIK · foto KTP · foto toko · surat kuasa · rekening pembayaran | entity type · owner name · company name · NIK · KTP photo · store photos · power of attorney · payout account | 主体类型 · 店主姓名 · 公司名 · NIK · KTP 照片 · 门店照片 · 委托书 · 收款账户 |
| Store search, no match | Toko tidak ditemukan | No stores found | 没有找到门店 |
| Store search, no match, text | Coba nama toko, kode undangan, atau 4 digit terakhir nomor HP. | Try the store name, invite code or last 4 digits of the phone number. | 试试店名、邀请码或手机号后四位。 |
| No services yet | Belum ada layanan | No services yet | 还没有服务 |
| No services yet, text | Layanan yang kamu tambahkan akan muncul di sini. | Services you add will show up here. | 你添加的服务会显示在这里。 |
| No notices under a filter | Tidak ada notifikasi di sini | No notices here | 这里没有通知 |
| No notices under a filter, text | Coba pilih filter lain. | Try another filter. | 试试其他筛选。 |
| Store search, hint | Nama / kode / 4 digit HP | Name / code / last 4 digits | 店名 / 邀请码 / 手机后四位 |
| Login details page, title | Detail login toko | Store login details | 门店登录信息 |
| Licences row, no category chosen yet | Pilih kategori dulu | Choose categories first | 请先选品类 |
| Password reset, message | Kata sandi sudah direset. | Password reset. | 密码已重置。 |
| Link place, map button | Peta | Map | 地图 |
| Private document refused | File tidak bisa diunggah. Maks. 10 MB, format JPG, PNG, WebP, atau PDF. | This file can't be uploaded. Max 10 MB, JPG, PNG, WebP or PDF. | 文件无法上传。每个不超过 10 MB，格式为 JPG、PNG、WebP 或 PDF。 |
| Someone else saved first | Data ini sudah diubah orang lain. Muat ulang dulu. Isianmu di halaman ini akan hilang. | This profile was changed by someone else. Please refresh. What you typed on this page will be cleared. | 资料已被他人修改，请刷新。刷新后，你在这一页填的内容会清空。 |
| Someone else saved first, button | Muat ulang | Refresh | 刷新 |
| New store, responsible BD, hint | Pilih BD | Choose a BD | 选择 BD |
| New store, no BD chosen | Pilih BD dulu. | Choose a BD first. | 请先选择负责 BD。 |
| Performance, list of BDs | Per BD | By BD | 按 BD |
| NIB, under the field | 13 angka | 13 digits | 13 位数字 |
| SIP-DRH, expiry date `[DEV]` | SIP-DRH berlaku sampai | SIP-DRH valid until | SIP-DRH 到期日 |
| Send back, field | Alasan | Reason | 原因 |
| Send back, a verified store | Layanan yang sudah tayang tetap tayang; layanan baru menunggu verifikasi ulang sebelum tayang. | Live services stay live; new services wait to go live until verified again. | 已上架的服务不下架；新服务需重新核验后才能上架。 |
| Nothing waiting for verification | Tidak ada toko yang menunggu verifikasi | No stores waiting for verification | 没有待核验的门店 |
| Nothing waiting for verification, text | Toko muncul di sini setelah dokumennya lengkap. | Stores show up here once their documents are complete. | 资料齐全的门店会出现在这里。 |
| Verification window, licences line | Izin yang diserahkan sudah benar | The licences handed in are correct | 已交的证照核对无误 |
| Service form, no linked place, title | Hubungkan lokasi dulu | Link a place first | 请先关联场所 |
| Place just linked by another store | Lokasi ini baru saja dihubungkan ke toko lain. Pilih lokasi lain. | Another store has just linked this place. Choose another one. | 这个场所刚被别的门店关联，请重新选择。 |
| Payout account, other bank `[DEV]` | Bank lain / Nama bank | Other bank / Bank name | 其他银行 / 银行名 |
| Company name, field `[DEV]` | Nama perusahaan | Company name | 公司名 |
| Merchant documents, numbers already saved | Isi nomor lagi hanya kalau mau mengubahnya. | Type a number again only if you want to change it. | 要改号码才重新填写。 |
| Unlink a place, text | {lokasi} tidak lagi terhubung dengan toko ini. Layanannya berubah jadi Menunggu tayang, lalu otomatis tayang lagi setelah kamu menghubungkan lokasi baru. | {place} will no longer be linked to this store. Its services change to Waiting to go live, then go live again automatically after you link a new place. | {场所} 不再和这家门店关联。服务会变成「待上架」，关联新场所后自动重新上架。 |
| Confirm page, labels above the names | Toko / Lokasi | Store / Place | 门店 / 场所 |
| Service photos, first photo | Sampul | Cover | 封面 |
| Service photos, order | Tahan dan geser untuk mengatur urutan; foto pertama jadi sampul. | Hold and drag to reorder; the first photo is the cover. | 长按拖动调整顺序，第一张为封面。 |
| Delete a variant, title | Hapus varian ini? | Delete this variant? | 删除这个规格？ |
| Delete a variant, text | Nama dan harga {varian} akan hilang. | The name and prices of {variant} will be lost. | {规格} 的名称和价格会一起删除。 |
| Delete a variant, buttons | Hapus / Batal | Delete / Cancel | 删除 / 取消 |
| Log contact, nothing filled in | Isi minimal salah satu. | Fill in at least one. | 至少填一项。 |

`[DEV]` "Please use a computer" was written when Merchant Ops was only in Chinese. Check that it exists in all three languages. The labels for the SIP-DRH expiry date, other bank, bank name and company name follow the live site if they are worded differently there. Under "Map and location both missing", three links use existing texts: Try again, Choose a place (back to the search) and Skip for now. The texts that mention Reset password must use the same name as the button on the store page.

**BD handbook lines to change when this ships** (Hex updates the handbook)
- "Merchant Ops must be opened on a computer or tablet": BDs can now use a phone.
- "Before a visit, open the setup checklist on a computer": a phone works too.
- Step 4: the password shows once, before linking the place. Save the pet-service details first, then the payout account and documents. Documents can be saved incomplete.
- Step 5: how to use **Use my location** at the shop door.
- Step 7 and the notice table: ops can send documents back. The reason is in Notices and on the store page.
- Step 7, for ops: check the filter **Waiting for verification** every day.
- "The team lead's account": the team lead can also use a phone, except for the tasks that stay on the computer.
- Add: check that KTP and document photos are clear and saved, then delete them from the phone, also from the trash and any cloud backup.
- Add: use Merchant Ops only on your own phone, and let the owner use the Store Portal on theirs.
- Fix: step 9 says to check Follow-ups once a day, section 4 says at least twice.
- Add: how to put a Merchant Ops shortcut on the phone's home screen.

**Release note to BDs**
- Merchant Ops now works on your phone, at the same address and with the same login.
- You can create a store, link its place, add documents and enter services during the visit.
- Follow-ups has Call and WhatsApp buttons. Log the contact afterwards.
- If TailTopia sends documents back, you see the reason in Notices and on the store page.

**Indonesian**
- Merchant Ops sekarang bisa dibuka di HP, dengan alamat dan akun yang sama.
- Kamu bisa membuat toko, menghubungkan lokasi, menambah dokumen, dan memasukkan layanan saat kunjungan.
- Di Tindak lanjut ada tombol Telepon dan WhatsApp. Setelah menghubungi toko, catat kontaknya.
- Kalau TailTopia mengembalikan dokumen, alasannya ada di Notifikasi dan di halaman toko.

## Appendix. Notes for developers

**Backend changes** (`petgo-backend`)
- **Send back:** verification has only the action `VERIFY` and the states verified / not verified, with a database check. Add the action, the reason, who and when.
- **New notice type:** the notice types also have a database check. Rebuild it with all existing types plus the new one, and put the type in the "Stores & licences" group.
- **Missing items:** today the list comes back only when ops tap Mark documents verified, and a BD is refused. The row and the filter need it too, with store photos and the signed tick added. Licences stay out, as today.
- **What counts as a change after sending back:** the existing check for changed fields leaves out store photos, the "Signed" tick and the payout account (except the holder name). Here they all count.
- **"Signed" tick:** the backend stores only the scan of the power of attorney. Add the tick, or it is lost when an incomplete form is opened again.
- **Two people editing:** store details and services have a version number, merchant documents and the payout account don't. Add one, and refuse a save based on an old version. Sending back and verifying must send the version too; today they only send the action. Check place info too.
- **Emptied fields in merchant documents:** today a field that isn't sent keeps its old value. Saving must be able to tell "number not typed again" (keep it) from "field emptied" or "photo removed" (clear it).
- **Linked place before pet-service details:** the place is linked correctly, but there is no call that returns it until the details are saved. Add one.
- **Filter:** documents are stored encrypted and the store list doesn't read them. Store a separate "complete" mark for the filter.
- **Follow-ups number:** the list comes in pages of 20 without a total. The tab needs a total.
- The backend goes live before the merchant platform. The old merchant platform must keep working with it.

**What the backend already does**
- Creating a place, linking a place, creating a service and saving pet-service details ignore a repeated request for 7 days. The same request key with changed content is refused. Try again must therefore keep the first key: a refusal means the first try worked. A new key would create a second item.
- Uploads accept JPG, PNG and WebP, plus PDF for private documents, up to 10 MB per file. HEIC is refused and nothing is converted. An upload needs an existing store.
- Photos from New store, store photos in the merchant documents and place photos are stored separately.
- Changing the entity type, company name, KTP name, NIK, NPWP, KTP photo, power of attorney, a licence or the account holder name sets a verified store back to "Not verified". Changing store photos doesn't.
- A BD may put a service back on sale after it was delisted by TailTopia or by the store.

**To check on the 1.6.4 base branch**
1. Are the defects found on the BD pages in the V1.6.0 tests fixed on this branch?
2. Can photos be made smaller and converted from HEIC in the browser on iPhone Safari and low-cost Android phones, with KTP text still readable? If not, can the server do it?
3. Do the layouts switch by width on the same page, so turning the phone keeps typed content?
4. Does creating a store ignore a repeated request? After a repeated New store, can the BD still get the login details?
5. After logging in again, can the BD be sent back to the page they were on?
6. Pages come from the server. How can a page that can't load keep the current page instead of showing the browser's error?
7. When is a notice marked as read on the computer?
8. On the computer, is there a button to put a delisted service back on sale?
9. On the computer, when does the "link a place" message show, and can a place be created without setting the pin?

**Lists for testing**
- **Ops-only pages:** store registrations, rebate rates, rebate ledger, payouts, platform settings, ops accounts and permissions, transferring stores, audit log. On a store page: verify documents, send documents back, commission and contract, pause orders, stop cooperation, lift a code-lookup pause.
- **Notice types:** price change, new service, edited service, returned by store, store hasn't confirmed, waiting to go live, talk to store, auto-paused, lookups paused, licence expiring, licence expired, contract ending, store deactivated, documents sent back (new).

**What we were told about the code**
- Merchant Ops is server-rendered (Thymeleaf, htmx, one `app.js`). Scripts and fonts are self-hosted.
- The 640 px block is in `ops.css`. Merchant Ops and the Store Portal use separate stylesheets, so the portal's bottom sheet and phone styles are a pattern to copy, not a file to share.

## Change log

Section numbers and question numbers in older rows are those of that day's version.

| Date | Who | Change |
|---|---|---|
| 2026-12-28 | Albar | First draft, from the coaching session on the handoff's open points. Not yet reviewed by Hex. |
| 2026-12-28 | Albar | Confirmed the rules filled in while drafting. |
| 2026-12-28 | Albar | Changed after two independent reviews: photos first in forms, the documents row names what is missing, the map is back on the confirm page, rules for loading and no signal, login details on their own page, choices that belong to Hex moved to §9, new success check. |
| 2026-12-28 | Albar | From the UI checklist: Link place and Skip for now wait until the store photos are uploaded or removed (FR-494, AC18). A removed photo is added later in the merchant documents. |
| 2026-12-28 | Albar | From the UI structure draft: 15 new texts added to §10 in three languages (empty states, page titles, messages). Three rules added: section order on the store page, licences row before categories are chosen, the pin must be moved before creating a place (FR-494, FR-495, AC16, AC28, Q7). |
| 2026-12-29 | Albar | From the UI visual draft: how store cards and the checklist show status (FR-494), a Map button in the top bar and full names on the check page (FR-495), a rule for contrast and tap areas (§6). Checked against the test site with a BD account: the licences row is already done when no licence is needed. Two parts of the store page were missing here and are added: Edit store, and the lists of stock orders and linked users (FR-494, AC53, AC54). A store photo removed after creating is added later in Edit store, not in the merchant documents. |
| 2026-12-30 | Hex / Claude | Logic review. New: the team lead can use a phone, documents can be sent back with a reason and ops get a filter for stores waiting for verification (FR-520). Merchant documents can be saved incomplete, and photos are saved with the form. Store photos are copied from New store. Pet-service details come before payout account, documents and services. The missing list now covers store photos. Coordinates can be typed when the map can't load. Follow-ups uses the owner's login phone and shows no pet. The questions for Hex are closed. Checked against `dev_1.6.2`. Added AC55 to AC75; AC2, AC4, AC16, AC21, AC27, AC29, AC30, AC37 and AC46 changed. |
| 2026-12-30 | Claude | Second independent review: trying again after a change, two people editing documents, what counts as a change after sending back, licence conditions, pin wording and missing backend changes. Added AC75. |
| 2026-12-30 | Hex / Claude | Missing licences don't stop verification. "At least one service" needs a live service. The delete reminder shows only after saving. Three messages reworded. Added AC76 and AC77; AC38 and AC48 changed. |
| 2026-12-30 | Hex | Final. The UI draft is updated next. |
| 2026-12-30 | Claude | From the UI draft: 11 new texts (§11). How the pin looks before it is set, where NIB shows, what the team lead's cards show, how the verification filter and the two windows work (FR-493, FR-495, FR-496, FR-520). No change to the business rules. |
| 2026-12-30 | Claude | After the independent UI review: fields for another bank and for a company, how a saved account is changed, delisted services open read-only, Follow-ups has pages, custom dates stay visible, and ops' send back and verify also check for a newer version. "KTP name" is now "owner name" in the missing list. Three phone differences added (§8), three texts added and one removed (§11). |
| 2026-12-30 | Claude | After the second UI review: rules that were only in the drawings or only in §11 are now in the features (company name, place just linked, Services tab before pet-service details, delisted services in the checklist, empty filter results), the notes for developers cover them, and AC78 to AC87 are added. |
| 2026-12-30 | Hex / Claude | Hex's answers to the UI draft: saved numbers stay unless typed again and emptied fields are saved empty, the unlink text matches what the backend does, the browser asks for location when Link place opens, labels Store and Place on the confirm page, the "saved first" message warns that refreshing clears the page, service photos can be put in order, deleting a variant asks first (FR-493, FR-495 to FR-498). Added AC88 to AC93; AC47 and AC59 changed. |
| 2026-12-30 | Hex | UI design final and split into one file per screen. |

---
title: "Merchant Ops on Mobile"
status: draft
created: 2026-12-28
updated: 2026-12-30
---

# PRD: TailTopia Merchant Platform — Merchant Ops on Mobile (V1.6.4)

## 0. About this document

- **What this is:** Merchant Ops (`mops.tailtopia.id/ops`) gets a phone layout for BD accounts, so a BD can finish a store visit without bringing a laptop. All BD pages are included.
- **Who it is for:** product (Albar, Hex), merchant platform developers, design, QA, the BD team lead.
- **Release:** V1.6.4 (date not set). Merchant platform only. No App change and no main admin change. It needs the V1.6.0 pet service pages to be live first (Q1).
- **UI design:** visual draft done, 105 screens, confirmed by Albar on 2026-12-30. Not reviewed by Hex yet. File: `ui-merchant-ops-mobile-1-6-4-integrated-v1.html` in the same folder.
- **Source:** Hex, 2026-12-21: BD "go out with only a phone" and must be able to run store visits on it. Hex's handoff, 2026-12-23. Albar decided the open points between 2026-12-24 and 2026-12-28.
- **Not confirmed by Hex yet:** Albar's decisions are written as rules. The ones Hex must confirm are in §9.
- **Baseline:** the final V1.6.0 merchant PRD and UI, the V1.6.0 test cases, and the BD handbook (App 1.6.0 version). **Nobody in product has checked the merchant code** (`tailtopia-merchant`). Facts about it come from the developers' own check on 2026-12-12, so developers re-check them on the 1.6.4 base branch. The V1.6.0 Merchant Ops pages ran on the test server in December 2026.
- **Numbering:** FR-493 to FR-498, AC1 to AC54.
- **Markers:** `[DEV]` = developer to confirm. `[DESIGN]` = decided in the UI design. (Q1) to (Q7) = waits for Hex's answer in §9.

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

**Test for the setup pages:** if one setup step doesn't work on a phone, the BD still needs the laptop. Follow-ups, Notices and Performance aren't setup steps. They are included because Hex listed them on 2026-12-21.

**Size today**

| What | Number | Source |
|---|---|---|
| BD team | About 6–7 outsourced BDs and 1 team lead | BD handbook, 2026-12-21 |
| Trial target, 2026-12-22 to 2027-01-18 | 3 signed and live stores per BD, 18–21 in total | BD handbook |
| BD accounts in production | 0. The BD role wasn't in production yet | Production, 2026-12-23 |
| Stores created in the last 30 days | 0 | Production, 2026-12-23 |

There is no usage to learn from yet. The design follows the V1.6.0 pages and the handbook, and the BDs can test early versions.

## 2. User journeys

Written from the handbook, not from observed visits. Names and numbers are examples.

**UJ-1. Rizky sets up a store in one visit.**
1. Rizky is at Pawsome Grooming Kemang with only a phone. The owner, Budi, has signed the contract and the power of attorney.
2. Rizky opens Merchant Ops, taps **New store**, takes a photo of the storefront and one inside, and fills in the name, shipping address, login phone and first password. The next page shows the login details, and Rizky gives them to Budi.
3. Rizky links the place. Search finds nothing, so they create it: the name is already filled in, they type the address, stand at the door and tap **Use my location**, then move the pin a little.
4. Rizky fills in the pet-service details (Grooming, opening hours, store phone) and the payout account, then adds the two shop photos, the KTP and the signed power of attorney to the merchant documents.
5. Rizky adds two services and sends them to the store. Budi opens the Store Portal on their own phone, confirms both services and turns on notifications.
6. Before leaving, Rizky checks the list. The documents row says "Complete, waiting for TailTopia". Everything else is done.

**UJ-2. The signal drops.**
1. Rizky has filled in a service with four variants and taps **Save and send to store**. The connection is gone.
2. Everything Rizky typed is still there, with a message and **Try again**. They walk to the door, tap it, and the service is saved once.

**UJ-3. Rizky chases a booking.**
1. Between two visits, Rizky sees a 1 on the Follow-ups tab. A booking at Happy Paws Pet Hotel has waited 13 hours.
2. Rizky taps **WhatsApp**, writes to the store, comes back, taps **Log contact**, picks WhatsApp and saves.

## 3. Glossary

| Term | Meaning |
|---|---|
| **BD** | Field sales, outsourced. Has a BD account and sees only their own stores. |
| **Ops account** | A TailTopia staff account with chosen permissions. The BD team lead uses one. |
| **Store Portal** | The website for store owners and staff (`merchant.tailtopia.id`). Already works on phones. |
| **Place** | The page users see in the App for a shop: name, address, map position, photos. A store must be linked to one place. |
| **Pin** | The position of a place on the map: latitude and longitude. |
| **Setup checklist** | The six checks on a store page that must be done before setup is complete. |
| **Private documents** | KTP photo, power of attorney scan and licences. |
| **Phone layout** | The new layout, for screens under 640 px wide. |

## 4. The starting point: V1.6.0

This is how V1.6.0 works on a computer. It may not be live in production yet (Q1).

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
| Setup checklist | Linked place · at least one service · payout account · documents verified · licences for the signed categories · owner's phone has notifications on. Shown until setup is complete |
| Merchant documents | Owner and company details, KTP, at least 2 shop photos (storefront and inside), power of attorney, licences. When ops verify, the system lists what is missing. The BD only sees "Not verified" |
| Photos | JPG, PNG or WebP, up to 10 MB each. Private documents can also be PDF. Anything else is refused with a message |
| Map | Starts at the browser's location, or in Jakarta if that isn't available. Hidden if the map provider isn't set up; search still works |
| Alerts for BDs | None outside the page |

## 5. Features

**Build order:** FR-493 to FR-497 first (setup), then FR-498 in this order: Follow-ups, Notices, Performance. Setup is what removes the laptop. The handbook has BDs check Follow-ups once or twice a day, Notices daily, and Performance weekly. (Q4)

**For every feature:** fields, checks, limits, statuses and permissions are the same as on the computer unless a rule below says otherwise.

### FR-493: Phone access, menu and form rules

**Who gets it** (Q2)

| Account | On a phone |
|---|---|
| Not logged in | The login page, with the language switch |
| BD | The phone layout on every BD page |
| Ops account, including the team lead | Can log in, then sees "please use a computer" and **Log out**, on every page |

- The phone layout is for screens under 640 px. From 640 px, nothing changes for anyone. A phone turned sideways can be wider than that and then shows today's tablet layout, for ops accounts too.
- It's a website at the same address, with the same login (Q6). There is nothing to install.

**Menu**
- Four tabs at the bottom: **Stores · Notices · Follow-ups · Performance**.
- They show on the four main pages and on the store page. Forms, the login details page and the link place pages hide them, so the main button has room.
- The Notices tab shows the unread number, and the bell isn't shown. The Follow-ups tab shows how many bookings are in the list (Q7). Both are hidden at 0 and show 99+ above 99. They update when a page loads.
- The profile icon at the top right opens language and **Log out**.

**Loading and no signal**
- While a page, list or search is loading, a loading state shows.
- If it can't load, the BD stays where they are, with a message and **Try again**. They never see the browser's own error page `[DEV]`.

**Forms**
- Windows and side panels from the computer become a full page (forms) or a bottom sheet (short choices and confirmations) `[DESIGN]`.
- **Every form and bottom sheet about a store shows that store's name at the top**, so a BD can't enter one owner's KTP or bank account under another store.
- The main button stays visible at the bottom, also when the keyboard is open.
- If a check fails, the page moves to the first field with a problem.
- **Photos come first in every form that has them.** Opening the camera can make a phone with little memory reload the page. Taking photos before typing means little is lost.
- **Saving fails** (no signal, server error): everything typed and every uploaded photo stays on the page, with a message and **Try again**. Trying again never creates a second store, place or service `[DEV]`.
- **Leaving with unsaved changes** (back arrow or browser Back): a warning, with **Stay** and **Leave**. If the BD closes the browser itself, a warning can't be guaranteed.
- **No draft is kept.** Nothing the BD types is stored on the phone, because forms contain NIK and account numbers. If the page reloads or is closed, unsaved text is lost.

**Session**
- Still 2 hours without activity. After logging in again, the BD returns to the page they were on `[DEV]`.
- If the session ends while a form is open, saving goes to the login page and the unsaved content is lost. A message says so after login. This is the one exception to "Saving fails".
- Merchant Ops and the Store Portal share one login session in the same browser, and opening Merchant Ops shortens the Store Portal's session to 2 hours. BDs use Merchant Ops only on their own phone, and the owner uses the Store Portal on theirs (handbook, §10).

**Acceptance**
- **AC1** Rizky opens Merchant Ops on a 390 px wide phone and logs in: the store list opens in the phone layout, with four tabs, in Indonesian.
- **AC2** An ops account logs in on a phone held upright: it sees "please use a computer" and Log out. Opening a store address directly shows the same.
- **AC3** On a phone, Rizky opens the address of something that belongs to another BD: a store, a service, a booking, performance figures, or a KTP or licence file. The "no access" page shows, and the page source has none of that data. Saving to another BD's store is refused. Ops-only addresses are refused too (list in Appendix A).
- **AC4** At 640 px and wider, every page looks and works as before, for BD and ops accounts.
- **AC5** With 3 unread notices and 1 waiting booking, the tabs show 3 and 1. With none, they show no number.
- **AC6** Rizky changes the language from the profile icon. It stays after a refresh and at the next login.
- **AC7** Logging in with a password set by an admin shows the "set your own password" reminder. It can be completed or postponed on a phone.
- **AC8** With the connection off, Rizky taps the Notices tab: they stay on the current page, with a message and Try again. With the connection back, Try again opens Notices.
- **AC9** The connection is off when Rizky taps Save: the content stays, with a message and Try again. With the connection back, Try again saves it once. The same is true if the first try had reached the server and only the answer was lost.
- **AC10** Rizky taps the back arrow or the browser's Back with unsaved changes: Stay keeps everything, Leave discards it. Without changes there is no warning.
- **AC11** Rizky types a NIK, closes the tab without saving and opens the form again: the NIK isn't there.
- **AC12** With the keyboard open on a 360 px wide phone, the main button and the store name are visible on the payout account form.
- **AC13** After 2 hours without activity, Rizky logs in again and lands on the store page they were on. If a half-filled form was open, a message says the unsaved changes were lost.

### FR-494: Store list, new store and store page

**Store list**
- Each store is a card: store name (up to two lines), contact, area, last four digits of the login phone, invite code and status. Tapping it opens the store. An active store shows a small dot and the word; only a store that is stopped, or about to be, gets a filled label `[DESIGN]`.
- Search, the status filter, the page size and **New store** work as on the computer.
- No stores: "No stores yet", with New store.

**New store**
- One page with the fields listed in §4, photos first.
- After tapping **Create**, the store is created first. Its photos then upload one by one on the next page. A failed photo never undoes the store `[DEV]`.

**Login details page** (Q7)
- Opens right after creating: store name, login phone, first password and invite code, each with **Copy**. Below them, **Link place** and **Skip for now**.
- Both buttons work once every photo is uploaded or removed, so no photo is lost by leaving. Meanwhile, the BD gives the owner the login details.
- A photo removed here can be added later in **Edit store**.
- It says the password won't be shown again. After the BD leaves this page, that is final. If the password is lost, the BD uses **Reset password**.
- On the computer, link place opens straight away on top of these details. On a phone it would cover them.
- If the answer from the server was lost and the BD taps Try again, this page opens for the store that was already created. If that isn't possible, the store page opens with a message to use Reset password `[DEV]`.

**Store page**
- The setup checklist is at the top until setup is complete, with the number done (for example 3 / 6). Any order works, but services need a linked place first.
- A bar above the rows has six parts, one per row, in the same order. A row is done (tick), still to do (empty ring, with what is missing in bold) or waiting for TailTopia (clock). The bar and the icons show the state by shape, not only by colour `[DESIGN]`.

| Checklist row | Done when | Tapping it opens |
|---|---|---|
| Linked place | A place is linked | Link place, or the place info if already linked |
| At least one service | As on the computer `[DEV]` | The Services tab |
| Payout account | It is saved | The payout account form |
| Merchant documents verified | Ops have verified them | The merchant documents |
| Licences for signed categories | Every licence the categories need is uploaded. None needed counts as done, as today. While no category is chosen, it isn't done and shows "Choose categories first" | The licences part of the merchant documents |
| Owner's phone has notifications on | The owner turned them on | Nothing. It is done on the owner's phone |

- **The documents row says what the BD still has to do** (Q7). On the computer it only says "Not verified".

| Situation | The row shows |
|---|---|
| Something is missing | "Missing:" and the items, for example "Missing: store photos, power of attorney" |
| Everything is there, not verified yet | "Complete, waiting for TailTopia" |
| Verified | "Verified" |

- It uses the same check that already lists missing items when ops verify `[DEV]`.
- **Pet-service details** (categories, opening hours, store phone) gets its own row next to the checklist, because it isn't one of the six checks. It doesn't count in the number, and shows "Not filled in" until all three are filled in. Categories decide which licences are needed.
- After saving a form, the BD returns to the store page and the row shows its new status.
- Below the checklist are the same sections as on the computer, in this order: pet services, merchant documents, business info, basic info, store photos, then the lists of stock orders and linked users (Q7). What the BD edits during a visit comes first. The Services tab is next to them. Commission, contract, responsible BD and order intake are read-only. Rebate figures stay hidden from BDs.
- **Edit store** opens as its own page, photos first, with the same fields as on the computer.
- The two lists become cards and keep every column. Linked users: masked nickname, date linked, number of orders for this store. Nothing else about a user shows.
- **Reset password** (owner or staff) works on a phone.

**Acceptance**
- **AC14** Rizky sees only their own stores as cards. Searching "Pawsome" finds Pawsome Grooming Kemang. A very long store name stops after two lines.
- **AC15** Rizky creates a store on a phone: the login details page opens, and Copy works for the login phone, password and invite code.
- **AC16** Rizky taps Skip for now: the store page opens with 0 / 6, Linked place isn't done, the licences row says "Choose categories first", Rizky is the responsible BD, and the password isn't shown anywhere.
- **AC17** The connection drops while creating a store. Rizky taps Try again: there is one store, and Rizky gets its login details or the message to use Reset password.
- **AC18** One of two store photos fails after the store is created: the store exists, and that photo shows Try again. Link place and Skip for now can't be tapped until it is uploaded or removed.
- **AC19** Rizky saves the payout account: they are back on the store page, that row is done and the number has gone up by one.
- **AC20** Rizky taps each checklist row and lands where the table says. The notifications row doesn't open anything. Once Budi turns on notifications and Rizky refreshes, that row is done.
- **AC21** A store has a KTP and NIK but no shop photos and no power of attorney: the documents row names both missing items. After Rizky adds them, it says "Complete, waiting for TailTopia". After ops verify, it says "Verified".
- **AC22** Rizky sees no way to verify documents or change commission, contract, order intake or the responsible BD, and no rebate figures.
- **AC23** Rizky resets the owner's password on a phone, and Budi can log in with the new one.
- **AC53** Rizky changes a store's contact and adds a storefront photo in Edit store: both show on the store page. The login phone can't be changed there.
- **AC54** For the same store, the phone shows the same stock orders and linked users as the computer. An empty list shows its empty message.

### FR-495: Link place and map

**Find and link**
- The search is already filled with the store name. Results are a list with name and address. The distance shows only when location is on; otherwise it would be measured from central Jakarta.
- With the search empty and location on, the list shows places within 500 m, as on the computer. The map opens from a **Map** button in the top bar, so the search field is wide enough for the whole store name `[DESIGN]`.
- A place used by another store can't be chosen and shows which store uses it.
- Search works without the map and without location.
- Choosing a place opens a confirm page: name, address, small map, first photo, the sentence that it can't be changed later, and the tickbox "I've checked the name, address and photos. This is the store." **Link place** works only after ticking.
- **On a small screen, the name, address, map, photo and tickbox are visible without opening anything else** `[DESIGN]`. A wrong link needs a developer to fix. If the map can't load, a short note takes its place.
- **The store's name and the place's name are right above each other, the same size and always in full**, so a different name stands out. This page is the one exception to stopping long names after two lines. A place without a photo shows a shop icon `[DESIGN]`.

**New place**
- Name and photos are filled in from the store. Address and pin are empty.
- The pin is set in two ways that work together: **Use my location** puts it where the phone is, and the BD drags it to the shop door. A note under the button says to use it only at the shop.
- The browser asks for location permission. The page saves only the pin, not where the BD is.
- **"Map can't load"** means the map provider isn't set up, or the map pictures don't arrive. The map is then replaced by a message, with **Try again** `[DEV]`.

| Situation | What happens |
|---|---|
| Location allowed, map works | Pin at the phone's position, can be dragged |
| Location refused or not found, map works | A message. The BD drags the pin. **Create place** works only after the pin was moved, so no store is saved at the map's starting point in Jakarta |
| Location allowed, map can't load | A message asks the BD to stand at the shop entrance and tap Use my location. The coordinates are shown |
| Both missing | The place can't be created. The BD can choose an existing place, or continue later |

- After creating the place, the BD goes to the same confirm page.
- **Edit place info** for a linked place uses the same pin rules. The new position shows in the App after saving.
- If a linked place was removed, the BD can unlink it and link another one, as on the computer.

**Acceptance**
- **AC24** After creating "Pawsome Grooming Kemang", Rizky opens Link place: the search is already filled in. They clear it with location on, and see places within 500 m.
- **AC25** Two places have the same name in different areas. On a 360 px wide phone, the confirm page shows the name, address, map, photo and tickbox of the chosen one. Link place can't be tapped until the box is ticked.
- **AC26** A place used by another store is grey, shows that store's name, and can't be chosen.
- **AC27** Rizky creates a place: name and photos are filled in, address and pin are empty. They tap Use my location, the pin appears at their position, and they drag it. The saved place has the dragged position.
- **AC28** Rizky refuses location: a message shows, the pin can still be dragged, and search results show no distance. Create place can't be tapped until the pin was moved.
- **AC29** With the map off, Rizky taps Use my location: the coordinates show and the place can be created. Searching and linking an existing place also work.
- **AC30** With the map off and location refused, the place can't be created, and the page says why.
- **AC31** Rizky moves the pin of a linked place: the App shows the new position, and the store's shipping address doesn't change. For a place that was removed, Rizky can unlink it and link another.

### FR-496: Store details, payout account, documents and photos

**Forms**
- Pet-service details, payout account and merchant documents each open as their own page, with the same fields and checks as on the computer.
- Payout account shows the KTP name next to the account holder name, and the notice that the store will see the change.
- Merchant documents shows only the licences needed for the store's categories. NIK shows the last four digits after saving. The KTP thumbnail is blurred, and **View** opens it full screen.

**Adding photos** (Q3 for private documents)
- **Add** opens the phone's own choice: take a photo or pick from the gallery. Private documents can also be a PDF file.
- **Photos are fixed automatically.** A photo that is over the limit (5 MB on New store, 10 MB elsewhere) or in iPhone HEIC format is made smaller or converted before upload. Text on a KTP must stay readable.
- PDFs aren't changed. A PDF over 10 MB is refused, as today. A photo that can't be fixed shows the existing message about size and format.
- **Photos upload one at a time**, in the order they were added, and each shows its progress. If one fails, it shows **Try again** and the others stay.
- Save can't be tapped while a photo is uploading. A failed photo must be tried again or removed first.
- In merchant documents and in the info of an existing place, each photo is saved as soon as it has uploaded. For a new place or service, photos are saved together with the form.

**Private documents on the BD's phone** (Q3)
- After adding a new KTP photo, power of attorney or licence, the BD gets a reminder when they leave the form, saved or not: check that the photo is clear, then delete it from the phone. A website can't delete it.
- It shows once per visit to the form, and not when only text changed.

**Acceptance**
- **AC32** Rizky sets the categories to Grooming and Boarding: the licences part asks for NIB, and nothing extra for grooming.
- **AC33** Rizky changes the payout account: the page shows the KTP name beside the holder name. After saving, only the last four digits are visible, and the Store Portal shows the change notice.
- **AC34** For a KTP photo, Rizky can use the camera, the gallery or a PDF. For a shop photo, only the camera or gallery. A PDF over 10 MB is refused with a message.
- **AC35** A 12 MB photo and an iPhone HEIC photo both upload as a KTP photo without an error. In View, every digit of the NIK is readable. A 7 MB photo on New store also uploads.
- **AC36** Rizky adds five photos and the signal drops during the third: the first two stay, the others show Try again, and nothing typed is lost. Save can't be tapped until they are uploaded or removed.
- **AC37** Rizky uploads a KTP photo and the page reloads before they type anything: the photo is still there.
- **AC38** Rizky adds a KTP photo and leaves the form: the reminder shows once. Changing only the owner's name doesn't show it.
- **AC39** Rizky changes the holder name or the KTP photo of a verified store: the documents go back to "Not verified", as on the computer, and the row says "Complete, waiting for TailTopia".

### FR-497: Services

- Services are cards: photo or category icon, name (up to two lines), category, number of variants, price range, who added it, and status. A live service with a waiting change shows both statuses.
- The form is one page: photos, Service, Rules, Variants. Each variant (1 to 10) is its own block with name, pricing, app price and store price.
- **No linked place** (Q7): the message "Link this store to a place before adding services" shows **when the form opens**, with **Link place**. On the computer it shows after tapping save. On a phone, the BD shouldn't fill in a long form for nothing.
- A service the store sent back shows the store's reason at the top, and the button is **Resubmit to store**.
- **Delist** opens a bottom sheet. The reason is required, up to 200 characters.

**Acceptance**
- **AC40** Rizky adds a grooming service with three variants on a 360 px wide phone. Every field and price is fully readable without scrolling sideways. After saving, the service is "Awaiting store" and isn't in the App.
- **AC41** An app price that isn't lower than the store price: the page moves to that variant and shows the error.
- **AC42** The store has no linked place: the message shows as soon as the form opens, and no service can be saved.
- **AC43** Budi sends a service back with a reason: Rizky sees the full reason, changes the price and resubmits.
- **AC44** Rizky delists a service: the button works only with a reason, and the store sees that reason.

### FR-498: Follow-ups, Notices and Performance

**Follow-ups**
- One card per booking that has waited more than 12 hours, longest wait first: store, service and pet, submitted time, waiting time in red, last contact.
- Three buttons: **Call**, **WhatsApp** and **Log contact**.
- Call and WhatsApp open the phone's own app with the store phone shown on the computer page. WhatsApp opens without a prepared message.
- WhatsApp shows only for Indonesian mobile numbers, because a store phone can be a landline. With no number, neither button shows.
- **Calling or messaging records nothing.** The BD logs the contact by hand, so only real contacts are recorded. Log contact is a bottom sheet with method and note; at least one is needed.
- Logging a contact doesn't remove the booking. It leaves the list when the store answers. If the store has already answered when the BD saves the log, a message says so and nothing is recorded.

**Notices**
- One card per notice, newest first: type, store, detail, who, time, and the same buttons as on the computer. Price rises over 20% stay red.
- The five filters are in one row that scrolls sideways.
- A notice is marked as read in the same way as on the computer `[DEV]`.

**Performance**
- The four periods, the five figures, and one card per store instead of the table. Custom dates can cover up to 1 year.
- Amounts are never shortened. There is no export for BDs.

**Acceptance**
- **AC45** A booking has waited 13 hours: it shows in Follow-ups, longest wait first. When the store answers, it's gone after a refresh and the tab number goes down.
- **AC46** Call opens the phone app and WhatsApp opens a chat, both with the right number, also when it is saved as 0812…. "Last contact" doesn't change until Rizky logs it. A store with a landline has only Call. A store without a number has neither.
- **AC47** Rizky logs "WhatsApp" without a note: it saves, the card shows the method and time, and the booking stays in the list. With both empty, Save can't be tapped.
- **AC48** The store answers while Rizky is on the phone with them. Rizky saves the log: a message says the store has already answered.
- **AC49** Every notice type (list in Appendix A) shows its text without being cut off, and its button opens the right service or store on the phone.
- **AC50** After reading a notice, the number on the tab goes down.
- **AC51** For the same period, every figure and store on the phone matches the computer.
- **AC52** Follow-ups, Notices and Performance each show their empty message when there is nothing to show.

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

- Changes to V1.6.0 rules: who sees what, verification, commission, which places can be linked, stopping a store. The few differences on the phone are listed in Q7.
- Phone layout for ops accounts, or any change from 640 px up.
- A home-screen web app or a native app (Q6).
- Alerts on a BD's phone (Q5).
- New BD tools: lead lists, visit check-in, route planning.
- The Store Portal, the App and the main admin.

## 8. Success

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
- Documents that ops can't approve because a photo is unreadable.

## 9. Questions for Hex

| # | Question | Written in this PRD | If no |
|---|---|---|---|
| Q1 | Are the V1.6.0 pet service pages live in production? The handbook says 1.6.0 was released on 12-22, but there were no pet service tables on 12-23 | They are live before this ships | This PRD waits for them |
| Q2 | Phone version for BD accounts only? Or does the team lead need it in the field, and for what? | BD only | Add only the task the team lead needs |
| Q3 | Can BDs have KTP and power of attorney photos on their own phones for a short time? **The BDs are outsourced, not employees.** Needs a legal check | Camera or gallery, with a reminder to delete | Camera only, or a stricter rule from legal |
| Q4 | All BD pages in 1.6.4, setup first, then Follow-ups, Notices, Performance? | Yes | The later pages move to another version. Until then their tabs show "please use a computer". Performance is the first to move |
| Q5 | No alerts for BDs in 1.6.4? The trial target is a median of 2 hours or less for a store to respond after a follow-up, but BDs only see a new booking when they open the page | None | Add the home-screen web app and alerts, a larger scope |
| Q6 | Phone website, home-screen web app or native app? | Phone website | See the options below |
| Q7 | Are these six differences from the computer OK? | Yes to all | Same as the computer |

**Q6: the options**

| | What the BD gains | Cost |
|---|---|---|
| **Phone website** (proposed) | Everything needed for a visit | Smallest: a new layout for existing pages |
| Home-screen web app | Also an icon, full screen, and the base for alerts, as in the Store Portal | Medium: the same, plus install setup, testing and a guide |
| Native app | Also the best use of the phone | Largest: a new app to build and maintain for about 7 people. The handoff says no App change |

**Q7: the differences**

| | On a phone | On the computer | Why |
|---|---|---|---|
| a | After creating a store, the login details come first, then link place | Link place opens straight away | It would cover the password, which can't be seen again |
| b | "Link this store to a place" shows when the service form opens | Shows after tapping save | No long form for nothing |
| c | The Follow-ups tab shows how many bookings are waiting | No number | The BD sees it without opening the page |
| d | The documents row names what is missing, or says it waits for TailTopia | "Not verified" | The BD can finish before leaving the shop |
| e | On the store page, pet services and documents come before business info, basic info and photos | They come after | The BD edits them during the visit |
| f | Without location, a place can be created only after the pin was moved | The pin can stay at the starting point `[DEV]` | No store is saved in central Jakarta by mistake |

Hex also confirms the other answers in Appendix B. **For developers:** Appendix A.

## 10. Copy, handbook and release note

Only new texts are listed. Everything else reuses the V1.6.0 texts.

| Where | Indonesian | English | Chinese |
|---|---|---|---|
| Location button | Gunakan lokasiku | Use my location | 使用我的位置 |
| Note under the location button | Pakai hanya saat kamu di toko. | Use this only at the shop. | 请只在门店里使用。 |
| Location refused or not found | Lokasimu tidak ditemukan. Izinkan akses lokasi di browser, atau geser pin di peta. | We couldn't find your location. Allow location in your browser, or drag the pin on the map. | 找不到你的位置。请在浏览器中允许定位，或在地图上拖动图钉。 |
| Map can't load | Peta tidak bisa dimuat. Berdiri di pintu masuk toko, lalu ketuk Gunakan lokasiku. | The map can't load. Stand at the store entrance, then tap Use my location. | 地图无法加载。请站在门店入口，再点「使用我的位置」。 |
| Map and location both missing | Titik toko di peta belum bisa ditentukan. Izinkan akses lokasi, pilih lokasi yang sudah ada, atau lanjutkan nanti. | The store's point on the map can't be set yet. Allow location, choose an existing place, or continue later. | 暂时无法确定门店在地图上的位置。请允许定位、选择已有场所，或稍后继续。 |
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
| Delete reminder | Pastikan foto dokumennya jelas, lalu hapus foto KTP dan dokumen lain dari HP kamu. | Make sure the document photos are clear, then delete the KTP and other document photos from your phone. | 请确认证件照片清晰，然后从手机中删除 KTP 和其他证件的照片。 |
| Password warning | Catat kata sandi ini. Setelah kamu keluar dari halaman ini, kata sandi tidak ditampilkan lagi. | Write this password down. It won't be shown again after you leave this page. | 请记下密码。离开此页后不再显示。 |
| Store created, details lost | Toko sudah dibuat. Pakai Reset kata sandi untuk membuat kata sandi baru. | The store was created. Use Reset password to set a new password. | 门店已创建。请用「重置密码」设置新密码。 |
| Copy button / copied | Salin / Tersalin | Copy / Copied | 复制 / 已复制 |
| Row: pet-service details | Info layanan hewan | Pet-service details | 宠物服务信息 |
| Row: not filled in | Belum diisi | Not filled in | 未填写 |
| Documents row, missing | Belum ada: {item} | Missing: {items} | 缺少：{items} |
| Documents row, complete | Lengkap, menunggu TailTopia | Complete, waiting for TailTopia | 资料齐全，等待 TailTopia 核验 |
| Follow-ups, call button | Telepon | Call | 打电话 |
| Store already answered | Toko sudah membalas. Tidak perlu dicatat lagi. | The store has already answered. No need to log this. | 门店已回复，无需再记录。 |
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
| Private document refused | File terlalu besar. Maks. 10 MB, format JPG, PNG, WebP, atau PDF. | File too large. Max 10 MB, JPG, PNG, WebP or PDF. | 文件过大。每个不超过 10 MB，格式为 JPG、PNG、WebP 或 PDF。 |
| Delete reminder, title | Hapus foto dokumen dari HP | Delete document photos from your phone | 从手机删除证件照片 |
| Service form, no linked place, title | Hubungkan lokasi dulu | Link a place first | 请先关联场所 |
| Performance by store, no activity | Tidak aktif | Not active | 不活跃 |

`[DEV]` "Please use a computer" was written when Merchant Ops was only in Chinese. Check that it exists in all three languages. The texts that mention Reset password must use the same name as the button on the store page.

**BD handbook lines to change when this ships** (Hex updates the handbook)
- "Merchant Ops must be opened on a computer or tablet": BDs can now use a phone.
- "Before a visit, open the setup checklist on a computer": a phone works too.
- Step 4: the password shows once, before linking the place.
- Step 5: how to use **Use my location** at the shop door.
- Add: check that KTP and document photos are clear, then delete them from the phone, also from the trash and any cloud backup.
- Add: use Merchant Ops only on your own phone, and let the owner use the Store Portal on theirs.
- Fix: step 9 says to check Follow-ups once a day, section 4 says at least twice.
- Add: how to put a Merchant Ops shortcut on the phone's home screen.

**Release note to BDs**
- Merchant Ops now works on your phone, at the same address and with the same login.
- You can create a store, link its place, add documents and enter services during the visit.
- Follow-ups has Call and WhatsApp buttons. Log the contact afterwards.

**Indonesian**
- Merchant Ops sekarang bisa dibuka di HP, dengan alamat dan akun yang sama.
- Kamu bisa membuat toko, menghubungkan lokasi, menambah dokumen, dan memasukkan layanan saat kunjungan.
- Di Tindak lanjut ada tombol Telepon dan WhatsApp. Setelah menghubungi toko, catat kontaknya.

## Appendix A. Notes for developers

**To check on the 1.6.4 base branch**
1. How much of the V1.6.0 merchant work is merged and deployed? Are the defects found on the BD pages in the V1.6.0 tests fixed on this branch?
2. Is the map provider set up in production? If not, only Use my location can set a pin.
3. Can photos be made smaller and converted from HEIC in the browser on iPhone Safari and low-cost Android phones, with KTP text still readable? If not, can the server do it?
4. The merchant platform's own upload limits, per file and per request. Today's upload call needs a store, and New store has up to 9 photos before the store exists. Can they upload after it is created?
5. Do the layouts switch by width on the same page, so turning the phone keeps typed content?
6. Do all create actions already ignore a repeated request? After a repeated New store, can the BD still get the login details?
7. After logging in again, can the BD be sent back to the page they were on?
8. Where does the store phone in Follow-ups come from, and can it be empty?
9. Which service statuses count for "At least one service"?
10. Can the check that lists missing documents for ops also be shown to a BD?
11. Pages come from the server. How can a page that can't load keep the current page instead of showing the browser's error?
12. When is a notice marked as read on the computer?
13. Can a BD put a service they delisted back on sale on the computer? If so, the phone needs it too.
14. Are the photos from New store and the shop photos in the merchant documents the same photos? If not, the BD has to add shop photos twice.

**Lists for testing**
- **Ops-only pages:** store registrations, rebate rates, rebate ledger, payouts, platform settings, ops accounts and permissions, transferring stores, audit log. On a store page: verify documents, commission and contract, pause orders, stop cooperation, lift a code-lookup pause.
- **Notice types:** price change, new service, edited service, returned by store, store hasn't confirmed, waiting to go live, talk to store, auto-paused, lookups paused, licence expiring, licence expired, contract ending, store deactivated.

**What we were told about the code**
- Merchant Ops is server-rendered (Thymeleaf, htmx, one `app.js`). Scripts and fonts are self-hosted.
- The 640 px block is in `ops.css`. Merchant Ops and the Store Portal use separate stylesheets, so the portal's bottom sheet and phone styles are a pattern to copy, not a file to share.
- The backend already has the calls the layout needs. The missing-documents text, the Follow-ups number and New store photos may need small changes `[DEV]`.

## Appendix B. Handoff open points and answers

| Handoff §6 | Answer | Where |
|---|---|---|
| 1. Which pages first | All BD pages, setup first | §5, Q4 |
| 2. Website, home-screen app or native app | Phone website proposed, Hex decides | FR-493, Q6 |
| 3. BD only, or ops too | BD only | FR-493, Q2 |
| 4. Breakpoint | Under 640 px. Tablets don't change | FR-493 |
| 5. Navigation | Four bottom tabs | FR-493 |
| 6. Map | Use my location and dragging, with a fallback when the map can't load | FR-495 |
| 7. Photos | Camera or gallery, fixed automatically | FR-496 |
| 8. KTP and contract photos | Reminder to delete, legal check | FR-496, Q3 |
| 9. Long forms | Checklist as the guide, one form per section, photos first, no draft on the phone | FR-493, FR-494 |
| 10. Alerts | Not in 1.6.4 | §7, Q5 |
| 11. Session | Stays at 2 hours | FR-493 |

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-28 | Albar | First draft, from the coaching session on the handoff's open points. Not yet reviewed by Hex. |
| 2026-12-28 | Albar | Confirmed the rules filled in while drafting. |
| 2026-12-28 | Albar | Changed after two independent reviews: photos first in forms, the documents row names what is missing, the map is back on the confirm page, rules for loading and no signal, login details on their own page, choices that belong to Hex moved to §9, new success check. |
| 2026-12-28 | Albar | From the UI checklist: Link place and Skip for now wait until the store photos are uploaded or removed (FR-494, AC18). A removed photo is added later in the merchant documents. |
| 2026-12-28 | Albar | From the UI structure draft: 15 new texts added to §10 in three languages (empty states, page titles, messages). Three rules added: section order on the store page, licences row before categories are chosen, the pin must be moved before creating a place (FR-494, FR-495, AC16, AC28, Q7). |
| 2026-12-29 | Albar | From the UI visual draft: how store cards and the checklist show status (FR-494), a Map button in the top bar and full names on the check page (FR-495), a rule for contrast and tap areas (§6). Checked against the test site with a BD account: the licences row is already done when no licence is needed. Two parts of the store page were missing here and are added: Edit store, and the lists of stock orders and linked users (FR-494, AC53, AC54). A store photo removed after creating is added later in Edit store, not in the merchant documents. |

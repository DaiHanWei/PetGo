---
title: "Web Store Address Pin"
status: draft
created: 2026-12-28
updated: 2026-12-30
---

# PRD: TailTopia Web Store — Address Map Pin (V1.6.4)

## 0. About this document

- **What this is:** the web store gets the same map pin on delivery addresses that the App gets in V1.6.2.
  1. The web address form has a "Location on map" field. It is required in Jakarta, Tangerang and BSD.
  2. A new map screen lets the buyer mark their address.
  3. Web checkout stops an order to a three-city address without a pin, with a direct way to add one.
  4. Web checkout asks Lalamove for a live Sameday price when the address has a pin.
- **Who it is for:** product (Albar, Hex), backend and web developers, design, QA, ops.
- **Release:** V1.6.4 (date not set). Web store and backend. No App change and no admin change.
- **UI design:** visual draft, `ui-web-1-6-4-web-address-pin-integrated-v1.html` in the same folder. Not yet reviewed by Hex.
- **Source:** Hex's handoff "Web store address map pin (V1.6.4)" (2026-12-23). Albar decided the open points on 2026-12-28.
- **Not confirmed by Hex yet:** Albar's decisions are written as rules. The ones Hex must confirm are in §9. Q1 matters most: a "no" changes the goal and FR-502.
- **Code baseline:** Hex checked `petgo-platform` `origin/dev_1.6.2` (`8be940d14`), `origin/feat/1.6.2-lalamove` (`81d2e8c4e`) and `origin/feat/1.6.2-toko-deal-zone` (`04b49955d`) on 2026-12-22, and the production database on 2026-12-23. Albar can't read the code, so developers re-check the code facts on the 1.6.4 base branch.
- **Numbering:** FR-499 to FR-503, AC1 to AC55.
- **Markers:** `[DEV]` = dev to confirm.

## 1. Why

From V1.6.2, a delivery address in the App has a map pin. Lalamove needs it for two things: the live Sameday price on small orders, and the drop-off point when ops call a rider. The web store has no map, so the same address book works differently there.

| Three-city web order without a pin (V1.6.2) | What the buyer sees | What ops do |
|---|---|---|
| Below the free-shipping-subsidy threshold (default Rp100.000) | No Sameday, only Reguler | Nothing extra |
| At or above the threshold | Sameday at the normal price, without the crossed-out full price or the shipping saving | Call the rider by hand |

**Goal:** a delivery address works the same way on the web as in the App, including the pin Lalamove needs. For the buyer, this means Sameday on small orders in Jakarta, Tangerang and BSD.

**Size today** (production, 2026-12-23)

| What | Number |
|---|---|
| Web store orders, all time | 2, both cancelled unpaid; 1 from a real user |
| App orders, all time | 65; 42 from real users |
| Saved addresses | 53: Jakarta 36, Tangerang 10, BSD 7 |
| Saved addresses with a pin | 0. The App pin wasn't released yet |
| Web views of the checkout, cart and address pages, 12-09 to 12-22 | 24: desktop 11, mobile 13 |

- Web ordering is close to zero, so this is about consistency. It isn't expected to raise sales now.
- Every saved address is in the three cities. A web buyer whose address has no pin will be stopped once to add it.
- Desktop and mobile matter equally. Desktop browsers usually have no GPS.

## 2. User journeys

**UJ-1. Budi gets Sameday on a small order.**
1. Budi, in Jakarta, has Rp80.000 of cat snacks in his cart on his laptop. His saved address has no pin.
2. Checkout shows only Reguler, and a notice asks him to mark his address on the map. "Buat Pesanan" (Place order) is grey.
3. He clicks **Tandai lokasi** (Mark location). The map opens. He clicks **Gunakan lokasiku** (Use my location), the map moves near his home, and he clicks his house and confirms.
4. He is back at checkout. The notice is gone, and Sameday is now selected with a live price. He could switch back to Reguler, but he wants it today, so he places the order.

**UJ-2. Sinta adds an address in BSD without sharing her location.**
1. Sinta adds an address on her laptop and chooses her district in BSD.
2. She opens the map. It starts in BSD, not in Jakarta. She doesn't want to share her location, so she moves the map to her street and clicks her house.
3. The form shows "Lokasi sudah ditandai" (Location marked), with everything she typed still there. She saves.
4. Later she orders in the App with the same address. It already has the pin.

**UJ-3. Raka's browser can't load the map.**
1. Raka's address has no pin. He opens the map from checkout, but it doesn't load.
2. The screen tells him to try again, turn off his ad blocker, or set up the address in the TailTopia App and reload the page.
3. He marks it in the App, reloads web checkout, and places the order.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Pin** | The point the buyer marks on the map: latitude and longitude, saved with the address. |
| **Three cities** | Districts whose shipping price group is Jakarta, Tangerang or BSD. All others are "other areas". |
| **Threshold** | The goods total from which shipping is subsidised. Default Rp100.000, set in admin. It counts goods at the normal price, after discount vouchers. For a deal-zone item, the one unit at the deal price doesn't count; further units do. |
| **Small order** | A three-city order below the threshold. The buyer pays the real shipping cost. |
| **Live price** | The Sameday price Lalamove gives for this address during checkout. |
| **Pin notice** | The message at checkout that asks for a pin (FR-501). |
| **Pin rule** | On the web, a three-city address needs a pin to be saved and to be used for an order. |

## 4. What exists today

| Item | Today |
|---|---|
| Web address form | One form, used in the account pages, the cart and checkout. Desktop: a centred window, 720 wide; opened by direct link (`/akun/alamat/baru`), it's a full page instead (seen on staging, 2026-12-30). Mobile: a full page in the account area, a bottom sheet (92% of the screen height) in the cart and at checkout. The checkout version has five fields and "Simpan & pakai" (Save & use). |
| Web map | None. No map library, no Google Maps key. The site's security settings block Google Maps, and browser location is switched off. |
| Address data (V1.6.2 branch) | An address can store a latitude, a longitude and the time it was pinned. The address API accepts and returns them. |
| Losing a pin (V1.6.2 branch) | If an edit changes the province, city, district or street and sends no coordinates, the backend removes the pin. The web form sends none today, so **editing the street of an App-pinned address on the web removes its pin without telling the buyer.** |
| Order check (V1.6.2 branch) | The order API refuses a three-city order without a pin (`ADDRESS_PIN_REQUIRED`) for App 1.6.2 and above. The web is always let through. |
| Live price (V1.6.2 branch) | Web checkout never asks Lalamove, even when the address has a pin from the App. |
| Order coordinates (V1.6.2 branch) | Copied from the address when the order is placed. With them, ops can call a Lalamove rider from a Sameday order in admin. Reguler orders don't have that button. |

`[DEV]` The V1.6.2 pin and live-price branches weren't merged on 2026-12-22. Check the field names after the merge.

## 5. Features

### FR-499: "Location on map" in the web address form

The field **Lokasi di peta** (Location on map) is the last field of the address section. It's in all three places: account, cart and checkout, for both adding and editing. In the five-field checkout version it becomes the sixth field.

**Required or optional**

| Chosen district | Field |
|---|---|
| Three cities | Required, marked `*`, with the helper text "Biar kurir bisa langsung nemuin alamatmu" (So the courier can find you easily) |
| Other areas, or no district chosen yet | "(Opsional)" (Optional), no helper text. The address can be saved without a pin |

The field is always visible, so the form doesn't jump when a district is chosen.

**What the field shows**

| State | Text | On tap |
|---|---|---|
| No pin | "Tandai lokasi di peta" (Mark location on map) | Opens the map (FR-500) |
| Pinned | Green check, "Lokasi sudah ditandai" (Location marked), and "Ubah" (Change) | Opens the map at the pin |
| Saved without a required pin | Red border and "Tandai lokasi alamat ini di peta dulu ya" (Please mark this address on the map first). The form scrolls to the field and isn't saved | Opens the map |
| Pin removed because the area changed | "Tandai lokasi di peta" and "Wilayah diubah, tandai ulang lokasinya ya" (Area changed — please mark the location again) | Opens the map |

- The form never shows coordinates or a small map picture.
- Confirming on the map only fills the field. The pin is saved together with the address.

**Editing an address**

| The buyer changes | The pin |
|---|---|
| Province, city or district | Removed from the form at once. A three-city address needs a new pin before it can be saved. Leaving without saving keeps the saved pin |
| Street, postcode, name, phone or label | Kept |

- **Whenever the pin is kept, the web sends the saved coordinates back with the edit.** Without this the backend removes the pin.
- An old three-city address without a pin needs one before any edit can be saved, as in the App.
- The same rule applies while adding a new address: mark a pin, then change the district, and the pin is removed. Choosing the area for the first time isn't a change, so a pin marked before that stays.
- The required pin is checked in the web form only. The address API keeps accepting three-city addresses without a pin, because older App versions still save them.

**Acceptance**
- **AC1** Add a Jakarta address without a pin and save → not saved; the field is red with the error text, and the form scrolls to it. Same in the account, cart and checkout forms.
- **AC2** Add a Bandung address without a pin → saved.
- **AC3** Add a Bandung address with a pin → saved with the pin.
- **AC4** Choose a Jakarta district, then a Bandung one → the field changes from required to "(Opsional)" and stays in the same place.
- **AC5** Edit only the street of an address pinned in the App → saved, and the pin is unchanged in the App and on the web.
- **AC6** Edit a pinned address and change the district from Kelapa Gading to Tanjung Priok → the pin is removed and the "area changed" text shows. Saving without a new pin isn't possible.
- **AC7** New address: choose Kelapa Gading, mark a pin, change to Tanjung Priok → the pin is removed and the "area changed" text shows. Change only the postcode → the pin stays.
- **AC8** New address: mark a pin before choosing any area, then choose Kelapa Gading → the pin stays, and no "area changed" text shows.
- **AC9** Edit the phone number of an old Jakarta address without a pin → it can't be saved until a pin is added.
- **AC10** Add an address with a pin on the web, then open it in App 1.6.2 → it shows as marked, and App checkout doesn't ask for a pin.

### FR-500: Web map screen

**How it opens**

| | Mobile | Desktop |
|---|---|---|
| From the address form | Full screen | The map replaces the form inside the same window |
| From the address form opened by direct link | Full screen | A window of the same size over the page |
| From the pin notice at checkout | Full screen | A window of the same size over checkout |

- Desktop means 1200 px and wider. Narrower screens use the mobile layout.
- The top has a back button and the title **Pilih lokasi** (Pick the location). The confirm bar sits below the map, not on top of it, so Google's name stays visible.
- Back returns to the form or checkout without changing the pin, and everything typed in the form is still there. The browser's back button does the same. On desktop, so do Esc, the window's close button and a click outside the window.
- While the map is loading, a loading sign shows, "Konfirmasi lokasi" is grey, and Back works.
- The map loads only when the buyer opens this screen, never with the address, cart or checkout page.

**Where the map starts**

| Address | Start |
|---|---|
| Has a pin | At the pin, zoomed to street level |
| No pin, price group Tangerang | Centre of Tangerang |
| No pin, price group BSD | Centre of BSD |
| All others, or no district chosen | Centre of Jakarta, as in the App without location permission |

- The city starts are two fixed points, used only to open the map. They aren't used for prices, and the pin's distance from the district isn't checked.
- The pin already stands at the start point, as in the App. A city start is zoomed out, so it doesn't look as if the address were already marked.
- **The pin shows whether the spot is set.** While "Konfirmasi lokasi" is grey, the pin is hollow with a dashed outline. When the button is active, the pin is solid. It's red, as in the App, with a house inside. A small ring marks the exact point that will be saved.
- The map never starts at the buyer's own location, even if the browser already allows it. The buyer uses the button below.

**Use my location**
- The button **Gunakan lokasiku** (Use my location) is always visible on the map.
- The browser asks for permission only after the buyer taps it, never when the map opens.
- **Looking:** the button shows a spinner. `[DEV]` sets the time limit; after that it counts as not found.
- **Found:** the map moves there at street level, and the pin moves with it. "Konfirmasi lokasi" turns grey until the buyer taps the map or drags the pin, even if the address already had a pin or the buyer had already placed one. A laptop's location can be far off.
- **Refused, not available or not found:** the map stays where it is, and a short message shows: "Lokasimu belum ditemukan. Geser peta, lalu ketuk lokasi alamatmu ya" (We couldn't find your location. Move the map, then tap your address). The button never does nothing.

**Setting the pin**
- Click or tap anywhere on the map, or drag the pin.
- **Konfirmasi lokasi** (Confirm location) is grey until the buyer has tapped or dragged once.
- An existing pin can be confirmed without moving it, unless "Gunakan lokasiku" has moved it.
- On mobile, one finger moves the map. On desktop, the mouse wheel zooms without holding another key, and there are + and − buttons.
- On desktop, the map can also be moved, zoomed, marked and confirmed with the keyboard alone. `[DEV]` Google Maps already moves and zooms with the keyboard; placing the pin needs its own key.
- There is no address search.

| Moment | Text above the button |
|---|---|
| "Konfirmasi lokasi" is grey | "Ketuk peta untuk menandai lokasi alamatmu" (Tap the map to mark where your address is) |
| "Konfirmasi lokasi" is active | "Geser pin atau ketuk peta untuk memindahkannya" (Drag the pin or tap the map to move it) |

**Confirming**
- From the form: back to the form, with the field marked.
- From the pin notice: the pin is saved to the address straight away, with all its other details unchanged. The button shows a spinner. If saving fails, the map stays open with the pin in place and a message: "Lokasi belum tersimpan, coba lagi ya" (Couldn't save the location, please try again). The message stays until the buyer tries again or leaves the map. If the login has expired, the web's usual login step shows instead (`[DEV]` confirm).

**When the map can't load**
- The screen shows "Peta belum bisa dimuat" (The map can't load right now), the help text "Kalau masih gagal, matikan pemblokir iklan atau atur alamat ini di aplikasi TailTopia, lalu muat ulang halaman ini" (If it still fails, turn off your ad blocker or set up this address in the TailTopia App, then reload this page), and **Coba lagi** (Try again).
- This covers a blocked script, no connection, a map that takes too long, and Google refusing the key or the quota. `[DEV]` sets the waiting time.
- The pin rule still applies: a three-city address without a pin can't be saved or used for an order, with Sameday or Reguler. All other addresses aren't affected.
- After Back, everything typed is still in the form.
- If Google Maps fails for everyone, see the emergency setting in FR-501.

**Acceptance**
- **AC11** Mobile, open the map from the checkout form → full screen. Go back with the browser's back button → the form is there with everything typed.
- **AC12** Desktop, open the map from the form → it replaces the form in the same window. Back, Esc, the close button, a click outside and the browser's back button → each returns to the form with everything typed. Open `/akun/alamat/baru` directly → the form is a full page and the map opens in a window over it. The same ways back, and "Konfirmasi lokasi", close the window, and everything typed is still on the page.
- **AC13** A BSD address without a pin → the map starts in BSD. Tangerang → in Tangerang. Jakarta → in central Jakarta. Bandung → in central Jakarta.
- **AC14** A pinned address → the map starts at the pin, and "Konfirmasi lokasi" can be clicked straight away.
- **AC15** No pin, map just opened → "Konfirmasi lokasi" is grey. Click the map → it turns active. The pin is dashed before the click and solid after. On desktop, the same works with the keyboard alone.
- **AC16** Open the map → no permission question. Click "Gunakan lokasiku" → the browser asks.
- **AC17** Allow location → the map moves there, and "Konfirmasi lokasi" is grey until the buyer taps or drags. Same for an address that already had a pin.
- **AC18** Refuse location, then click the button again → the message shows both times and the map doesn't move. Same message when the location isn't found in time.
- **AC19** Block the Google Maps script → the "map can't load" screen. Unblock it and click "Coba lagi" → the map loads.
- **AC20** Map can't load, Jakarta address without a pin in the form → can't be saved. A Bandung address → can be saved.
- **AC21** Slow connection, open the map → the loading sign shows, "Konfirmasi lokasi" is grey, and Back works.
- **AC22** Map opened from the pin notice, saving fails → the map stays open, the pin stays in place, and the message shows until the buyer confirms again or goes back. Confirming again works.
- **AC23** Open the address list, cart and checkout without opening the map → no request goes to Google Maps.
- **AC24** The map can be opened, moved and confirmed on iOS 15 Safari and in the TikTok and Instagram in-app browsers.

### FR-501: Checkout needs a pin for three-city addresses

**When the selected address is in the three cities and has no pin:**
- The pin notice shows directly below the address and above the delivery option: "Tandai lokasi alamat ini dulu ya, biar kurir bisa nemuin kamu" (Mark this address on the map first so the courier can find you), with the button **Tandai lokasi** (Mark location).
- It's light yellow with dark text, not red: this is a missing step, not an error. A small drawing above the text shows a courier's route ending at the hollow pin. Screen readers skip the drawing.
- "Buat Pesanan" is grey, for Sameday and Reguler. Clicking it scrolls to the notice and shakes it once. While checkout is calculating, the notice is hidden and a click does nothing.
- The rest of checkout works as usual. A small order shows only Reguler until the address has a pin.

**How the buyer gets past it**

| Action | Clicks after the notice | Result |
|---|---|---|
| Mark the location | 3: "Tandai lokasi", the spot on the map, "Konfirmasi lokasi" (plus moving the map) | Pin saved, back at checkout |
| Choose another address that has a pin or is in another area | As today | No notice |
| Edit the address | As today, with the pin field (FR-499) | Pin saved with the address |

After any of these the notice disappears, checkout recalculates shipping ("Menghitung ongkir…", Calculating shipping), and "Buat Pesanan" is active again.

- **Selected delivery option:** if the new pin makes Sameday available, Sameday is selected, because it's the default for three-city orders. The total can go up; the buyer can switch back to Reguler. If the buyer had chosen Reguler while Sameday was already available, Reguler stays.
- **Only one notice shows at a time,** in this order: an item that can't be bought alone, a postcode problem, the missing pin, shipping can't be calculated. The pin comes before the last one because a pin may bring Sameday. Clicking the grey button goes to the notice that is showing.
- **A pinned address is never stopped,** wherever the pin was made. The buyer does nothing extra.

**Check when the order is placed**
- The backend also refuses a web order to a three-city address without a pin, with `ADDRESS_PIN_REQUIRED`. The web then shows the same pin notice, not a general error.
- **Start:** the backend applies this to the web only when the web says it is version 1.6.4 or higher, so the check can't start before the new pages are live. The web sends its version on every request (`WEB_COMPAT_APP_VERSION`). `[DEV]` Confirm this is the right gate.
- A checkout page left open from before the release doesn't know this error and may show a general message. Reloading fixes it.

**Emergency setting**
- Developers can turn the pin rule off for the web with a server setting, for example when Google Maps is down for everyone. There is no admin switch.
- When it's off: three-city addresses can be saved and ordered without a pin, there is no pin notice, and the field says "(Opsional)". Pins still work, and addresses with a pin still get a live price. Small orders without a pin show only Reguler.
- The App isn't affected.
- `[DEV]` The web pages must learn that the rule is off without a new release.

**Acceptance**
- **AC25** A Jakarta address without a pin, Reguler chosen → pin notice, "Buat Pesanan" grey. Same with Sameday on an order of Rp150.000.
- **AC26** Click the grey "Buat Pesanan" → the page scrolls to the notice, and it shakes once. Check on desktop and mobile.
- **AC27** Click "Tandai lokasi", mark, confirm → back at checkout, no notice, shipping is recalculated, and the order can be placed. With Rp80.000 of goods, Sameday is now selected. With Rp150.000 and Reguler chosen before, Reguler stays selected.
- **AC28** Switch to a pinned address → no notice, and the order can be placed. Switch back → the notice returns.
- **AC29** An address with both a postcode problem and no pin → only the postcode notice shows. Fix the postcode → the pin notice shows. No pin and shipping can't be calculated → only the pin notice shows.
- **AC30** A Bandung address without a pin → no notice, and the order can be placed.
- **AC31** An address pinned in App 1.6.2 → web checkout shows no notice.
- **AC32** Send a web 1.6.4 order request for a Jakarta address without a pin → refused with `ADDRESS_PIN_REQUIRED`.
- **AC33** Web checkout is open with a pinned address. Edit that address's street in an App below 1.6.2, which removes the pin, then click "Buat Pesanan" on the web → no order is placed, and the pin notice shows.
- **AC34** The new backend is live and the web still says 1.6.2 → web orders without a pin are accepted.
- **AC35** Rule off → a Jakarta address without a pin can be saved and ordered on the web. App 1.6.2 still stops it.
- **AC36** Rule off, address with a pin, Rp80.000 of goods → Sameday still shows a live price.
- **AC37** A web Sameday order to a pinned Jakarta address → the order has the address's coordinates, and ops can call Lalamove from it in admin. Changing the address's pin later doesn't change the order.

### FR-502: Web checkout asks Lalamove for a live price

From V1.6.4, web checkout asks Lalamove for every three-city address with a pin, **whether the pin was made in the App or on the web**. The price rules are the same as in the App.

| Order | Sameday on the web in V1.6.2 | From V1.6.4, with a pin |
|---|---|---|
| Small order | Not shown | Shown at the live price, or at the normal price if the live price is lower |
| At or above the threshold | Normal price list | Same price, plus the crossed-out live price and the shipping saving in "Kamu hemat" (You save) |

- If Lalamove gives no price, a small order doesn't show Sameday; Reguler stays. An order at or above the threshold keeps Sameday at the normal price, without the crossed-out price.
- Lalamove isn't asked when the address has no pin, when "Use Lalamove API" is off in admin, or when the key or the warehouse location is missing.
- The price is held for 30 minutes, as in the App.
- Checkout waits at most 3 seconds for Lalamove; after that there is no price. The same address point and vehicle type within 5 minutes reuses the last price. Both as in the App.
- Only checkout asks. The cart and product pages never do.
- While the web store's version setting is below 1.6.4, web checkout keeps today's behaviour and never asks.

**Quote alerts**
- In V1.6.2, a missing Sameday on the web doesn't count as a failure, because the web never asks Lalamove. Failed Reguler prices on the web already count. From V1.6.4, **failed Lalamove prices on the web count like those in the App:** toward "quote service has a problem" (3 failures in 5 minutes) and "a user was blocked" (neither Sameday nor Reguler has a price).
- Not a failure: an address without a pin, the Lalamove switch being off, a missing key or warehouse location, or an address outside Lalamove's service area. If Reguler has no price either, the "a user was blocked" alert is still sent.

**Acceptance**
- **AC38** Jakarta, pin made in the App, Rp80.000 of goods, Lalamove gives Rp52.000 → web Sameday shows Rp52.000, Reguler as before.
- **AC39** Same order, but Lalamove gives Rp20.000 and the normal price is Rp26.000 → Sameday shows Rp26.000.
- **AC40** Same order as AC38, pin made on the web → same result.
- **AC41** Jakarta, pinned, Rp120.000 of goods, Lalamove gives Rp52.000, normal price Rp26.000 → Sameday shows ~~Rp52.000~~ Rp26.000, and "Kamu hemat" includes Rp26.000 for shipping.
- **AC42** Rp80.000, pinned, Lalamove fails → only Reguler, and the order can be placed. Rp120.000 → Sameday at Rp26.000 without a crossed-out price.
- **AC43** Lalamove fails 3 times in 5 minutes on web checkout only → the "quote service has a problem" alert is sent.
- **AC44** Ten web checkouts with an address without a pin, Reguler has a price → no Lalamove request and no alert. If Reguler has no price either → the "a user was blocked" alert is sent.
- **AC45** Lalamove switched off in admin, Rp80.000, pinned, Reguler has a price → only Reguler, no alert.
- **AC46** Open the cart and a product page with a pinned address → no Lalamove request.
- **AC47** The same pinned address and the same items, in the App and on the web within 5 minutes → the same Sameday price.

### FR-503: Tracking

Self-built tracking, added to the server's event list (`event-catalog.yaml`). **No event contains coordinates, the address, or how far the pin is from anything.**

| Event | When | Fields |
|---|---|---|
| `web_pin_notice_shown` | The pin notice first shows in a checkout, once per checkout | `checkout_ref` |
| `web_pin_map_opened` | The map screen opens | `source`, `had_pin`, `checkout_ref` (at checkout only) |
| `web_pin_saved` | An address is saved with a new or moved pin | `source`, `checkout_ref` (at checkout only) |
| `web_pin_map_failed` | The "map can't load" screen shows, once per map opening | `source`, `reason` (blocked or no connection, too slow, refused by Google), `checkout_ref` (at checkout only) |

- `source`: `account_form`, `cart_form`, `checkout_form`, `checkout_notice`. `[DEV]` Stored web events already have a `source` value (`APP`). Use another field name if they clash.
- `checkout_ref` is a random code made when checkout first opens in a browser tab. It stays the same through reloads, until an order is placed or the tab is closed. It links the events of one checkout and says nothing about the buyer. Web events have no user ID today, so without it pin completion can't be counted.
- Two existing events carry it too: `web_page_viewed` on the checkout page, and `web_order_submitted`. SM-C1 needs both. `[DEV]` Confirm.
- `[DEV]` Checkout needs a login. Can the server mark events from internal accounts, so they can be left out?

**Acceptance**
- **AC48** Open checkout with an address without a pin, open the map from the notice and save → one `web_pin_notice_shown`, one `web_pin_map_opened` with `source` = `checkout_notice`, one `web_pin_saved`, all with the same `checkout_ref`.
- **AC49** Open the map and go back → `web_pin_map_opened` and no `web_pin_saved`.
- **AC50** The map script is blocked → one `web_pin_map_failed` with the reason, also after "Coba lagi" fails again.
- **AC51** Reload checkout → the same `checkout_ref`. Place an order and open checkout again → a new one.

## 6. Privacy, security and settings

**Privacy.** Coordinates are as sensitive as the street address.
- They never appear in page addresses (URLs), logs, analytics or browser storage, and never on the address list, order page or emails.
- The browser's location is used only to move the map. Only the pin the buyer confirms is saved.
- Deleting the account removes the coordinates from the addresses and from past orders, together with the other delivery details that are erased today. `[DEV]` Confirm that the order coordinates are included.

**Security settings**
- Allow the Google Maps domains the map needs, and no others. `[DEV]` lists them.
- Allow browser location for our own site only. Today it's off for everyone.
- Update the automatic test that checks these settings.

**Google Maps key**
- A new key for the web. The App's keys can't be used, because they are limited to the Android and iOS apps.
- Limited to the web store's production and staging domains, with separate keys if possible.
- `[DEV]` Name of the setting, who creates the key, current price, free monthly allowance, and a budget alert.

**Acceptance**
- **AC52** Mark a pin from each place → no coordinates in the page address, server logs, events or browser storage.
- **AC53** The web key used from another domain → refused by Google.
- **AC54** Another site shown inside our page can't ask for location.
- **AC55** Delete an account that has a pinned address and an order sent to it → the coordinates are gone from both.

## 7. Non-goals

- Any change in the App, in Lalamove dispatch, or in admin.
- Address search on the map. Decided after launch, with the numbers in §8.
- An admin switch for the pin rule.
- Centre points for each district, or a warning when the pin is far from the chosen district.
- Adding pins to orders from admin.
- Changing how shipping prices are calculated.
- Saving whether an address was made on the web or in the App.

## 8. Success

**Web order** = an order placed on the web (`order_channel` = WEB), paid or not. Orders before 2026-12-04 are all stored as APP, but the first web order came on 12-11, so none is missed.

**Main metric**
- **SM-1 Pin completion:** of the web checkouts where the pin notice was shown, the share where a pin was then saved in the same checkout (`checkout_ref`). A buyer who switches to an address that already has a pin, or marks it in the App, isn't counted as completed. Per full month, with both counts next to the share, because there will be few at first. There is no baseline or target yet: the notice is new.

**Also watched**
- **SM-2 Map opened but not saved:** of the web checkouts where the map was opened from the pin notice and loaded, the share without a `web_pin_saved` from the notice. The forms are left out, because their events can't be matched to one buyer. If many buyers give up, address search is the first thing to look at.
- **SM-3 Map failures:** the number of `web_pin_map_failed` divided by the number of `web_pin_map_opened`. If it happens often, look again at blocking Reguler when the map can't load.
- **SM-4 Sameday on small orders:** of three-city web orders below the threshold (`order_channel` = WEB, internal accounts left out), the share with Sameday. It's 0% from V1.6.2 until this release, because Sameday isn't offered.
- **Check, not a metric:** three-city web orders with coordinates should be 100% while the pin rule is on.
- If internal accounts can't be marked in events (FR-503), SM-1 to SM-3 and SM-C1 include them, and the report says so.

**Counter-metric**
- **SM-C1 Lost at the notice:** of the web checkouts where the pin notice was shown, the share without a web order (`checkout_ref`). Compare it with checkouts without a notice.

## 9. Open questions

**For Hex**

| # | Question | In this PRD | If no |
|---|---|---|---|
| Q1 | Can web checkout ask Lalamove for every pinned address, including pins made in the App? | Yes | The goal and FR-502 change: the buyer would add a pin and still see only Reguler |
| Q2 | If the map can't load, is it OK to block Reguler too, with the server setting as the emergency exit? | Yes | FR-500 and FR-501 need an exception for Reguler |
| Q3 | Four differences from the App. OK? (a) Tangerang and BSD addresses open in their own city. This needs two fixed points, not the centre points for each district you decided against on 12-21. (b) The buyer must tap or drag once, even after using location. (c) The map doesn't start at the buyer's location, even if the browser already allows it; they tap "Use my location" first. (d) The look: the pin is dashed until the spot is set, and the pin notice has a small drawing. | All four are in | (a) Start zoomed out, showing all three cities. (b) Confirm straight away, as in the App. (c) Start at the buyer's location when it's already allowed (d) Use the App's pin and notice. |
| Q4 | Can the web store ask for browser location? It's switched off today. | Yes, only after a tap | No "Use my location" button |
| Q5 | Does the privacy policy cover Google Maps and location on the web? Who checks it? | Assumed to be checked before release | Update the policy first |

**Confirmed by Albar, 2026-12-28** (rules filled in while drafting)

| # | Rule | Where |
|---|---|---|
| A1 | Changing the district while adding a new address also removes the pin. Changing only the postcode keeps it | FR-499 |
| A2 | The message when location is refused or not found | FR-500 |
| A3 | One finger moves the map on mobile; the mouse wheel zooms on desktop | FR-500 |
| A4 | Which notice shows first when there is more than one problem | FR-501 |
| A5 | The new Indonesian texts in §10 | §10 |
| A6 | When a new pin makes Sameday available, Sameday is selected | FR-501 |
| A7 | One help text for "map can't load", for new and saved addresses | FR-500, §10 |
| A8 | The look of the pin (dashed, then solid) and of the pin notice | FR-500, FR-501 |
| A9 | The "couldn't save" message stays until the buyer acts; the map works with the keyboard on desktop | FR-500 |
| A10 | Desktop, address form opened by direct link: the map opens in a window over the page, not as a full-page map (confirmed 2026-12-30) | FR-500 |

**For developers:** Appendix A.

## 10. Copy and release note

The web store is in Indonesian and English. "App" = the same text as the V1.6.2 App.

| Where | Indonesian | English | |
|---|---|---|---|
| Field name | Lokasi di peta | Location on map | App |
| Optional mark | (Opsional) | (Optional) | App |
| Field, no pin | Tandai lokasi di peta | Mark location on map | App |
| Helper text | Biar kurir bisa langsung nemuin alamatmu | So the courier can find you easily | App |
| Field, pinned | Lokasi sudah ditandai / Ubah | Location marked / Change | App |
| Pin missing on save | Tandai lokasi alamat ini di peta dulu ya | Please mark this address on the map first | App |
| Area changed | Wilayah diubah, tandai ulang lokasinya ya | Area changed — please mark the location again | App |
| Map title | Pilih lokasi | Pick the location | App |
| Map, confirm button grey | Ketuk peta untuk menandai lokasi alamatmu | Tap the map to mark where your address is | App |
| Map, confirm button active | Geser pin atau ketuk peta untuk memindahkannya | Drag the pin or tap the map to move it | App |
| Confirm button | Konfirmasi lokasi | Confirm location | App |
| Location button | Gunakan lokasiku | Use my location | New |
| Location refused or not found | Lokasimu belum ditemukan. Geser peta, lalu ketuk lokasi alamatmu ya | We couldn't find your location. Move the map, then tap your address | New |
| Save failed | Lokasi belum tersimpan, coba lagi ya | Couldn't save the location, please try again | App |
| Map can't load, title | Peta belum bisa dimuat | The map can't load right now | New |
| Map can't load, help | Kalau masih gagal, matikan pemblokir iklan atau atur alamat ini di aplikasi TailTopia, lalu muat ulang halaman ini | If it still fails, turn off your ad blocker or set up this address in the TailTopia App, then reload this page | New |
| Map can't load, button | Coba lagi | Try again | Existing |
| Pin notice | Tandai lokasi alamat ini dulu ya, biar kurir bisa nemuin kamu | Mark this address on the map first so the courier can find you | App |
| Pin notice, button | Tandai lokasi | Mark location | App |

`[DEV]` Confirm the English of three existing App texts: the map title, the confirm button and "Drag the pin or tap the map to move it". The App design file shows them in Indonesian only.

**Release note to ops**
- New web orders to Jakarta, Tangerang and BSD now have a map pin. For Sameday orders you can call Lalamove from the order, as with App orders. Reguler orders are shipped as before.
- A Sameday order without a map pin, such as an older web order: call the rider by hand.
- If a buyer says the web map doesn't load, ask them to add or mark the address in the App (version 1.6.2 or newer) and reload checkout.
- Quote alerts can now also come from web checkout.

## Appendix A. Notes for developers

**Order of release**
1. The V1.6.2 pin and live-price work is live.
2. Backend for V1.6.4, with the web check waiting for web version 1.6.4.
3. Google Maps key and security settings on staging, then production.
4. New web pages, with the web version raised to 1.6.4. The check starts here.

**To check on the 1.6.4 base branch**
1. The field names and rules in §4 after the V1.6.2 merge.
2. Does the web's district list say which price group a district belongs to? The required mark, the map start and the pin notice need it.
3. How do the web pages learn that the pin rule is off (FR-501)?
4. Google can refuse the key or the quota after its script has loaded. How is that detected, so the buyer sees our "map can't load" screen (FR-500)?
5. Raising `WEB_COMPAT_APP_VERSION` to 1.6.4 may switch on other version checks. Which ones?
6. Is the address book's edit call enough to save a pin from checkout, sending all existing fields plus the coordinates, as the App does?
7. **Can the pin loss in §4 be fixed earlier?** From the V1.6.2 release, editing the street on the web removes a pin made in the App. The fix is to send the saved coordinates back (FR-499).

**Code pointers from the handoff**
- Form: `AddressForm.svelte`, `AddressDialog.svelte`, `AddressFormPage.svelte`, `address-validation.ts`; data: `src/lib/shop/address.ts`, `src/lib/api/types/address.ts`.
- Checkout: `src/routes/toko/checkout/+page.svelte`, `checkout-state.svelte.ts`, `DeliveryCard.svelte`, `CheckoutBar.svelte`, `src/lib/server/checkout.ts`.
- Backend: `PinRequiredRule.blocks(...)` in `CheckoutService`; `CheckoutQuoteService.preview(..., webClient)` passes `!webClient` today.
- Settings: `petgo-web/csp-origins.js`, `src/lib/server/hooks/security-headers.ts` (`geolocation=()`), `config.test.ts`.

## Appendix B. Handoff open points and answers

| Handoff §6 | Answer | Where |
|---|---|---|
| 1. Web price with a pin made in the App | Ask Lalamove for any pin, App or web | FR-502, Q1 |
| 2. Map start | Pin first; Tangerang and BSD in their own city; the rest in central Jakarta. Location only after a tap | FR-500, Q3, Q4 |
| 3. Address search | None at first; decide with SM-2 | FR-500, §8 |
| 4. Map layout | Mobile full screen; desktop in the same window, or in a window over the page when the form was opened by direct link | FR-500 |
| 5. Area changed | Pin removed, new one needed, as in the App | FR-499 |
| 6. Map can't load | Blocked, with retry and help; failures counted; emergency server setting | FR-500, FR-501, Q2 |
| 7. Metrics | Pin completion. No "made on web or App" field | FR-503, §8 |

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-28 | Albar | First draft, from the coaching session on the handoff's open points. Not yet reviewed by Hex. |
| 2026-12-28 | Albar | Confirmed A1 to A5. New texts for the location button and the location message (§10). |
| 2026-12-28 | Albar | Fixes after a review: price and alert rules matched to V1.6.2, metrics that can be counted, missing cases on the map and at checkout. Added A6 and A7. |
| 2026-12-28 | Albar | From the UI design: the pin shows whether the spot is set, new look for the pin notice, the "couldn't save" message stays, keyboard use on desktop. Q3 (d), A8 and A9 added. |
| 2026-12-30 | Albar | After a look at staging: when the address form is opened by direct link on desktop, the map opens in a window over the page (FR-500, AC12, A10). |

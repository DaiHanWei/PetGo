---
title: "Web Store Address Pin"
status: final
created: 2026-12-28
updated: 2026-12-30
---

# PRD: TailTopia Web Store — Address Map Pin (V1.6.4)

## 0. About this document

- **What this is:** the web store gets the same map pin on delivery addresses that the App gets in V1.6.2.
  1. The web address form has a "Location on map" field. It is required in Jakarta, Tangerang and BSD.
  2. A new map screen, with address search, lets the buyer mark their address.
  3. Web checkout stops an order to a three-city address without a pin, with a direct way to add one. If the map can't load, the buyer can still order with Reguler.
  4. Web checkout asks Lalamove for a live Sameday price when the address has a pin.
- **Who it is for:** product (Albar, Hex), backend, web and App developers, design, QA, ops.
- **Release:** V1.6.4 (date not set). Web store and backend, plus one line of text in the App address form (FR-499). No admin change.
- **UI design:** final (2026-12-30), `ui-web-1-6-4-web-address-pin-integrated-v1.html` in the same folder, 39 screens. One file per screen in `拆页-网页/`; start at `00-目录.html`.
- **Source:** Hex's handoff "Web store address map pin (V1.6.4)" (2026-12-23). Albar decided the open points on 2026-12-28; Hex reviewed the logic on 2026-12-30.
- **Decisions:** Hex's answers of 2026-12-30 are in §9 and written into the rules.
- **Code baseline:** `petgo-platform` `origin/dev_1.6.2` (`b5b9e7108`, 2026-12-30), with the pin and live-price work merged. Production numbers are from 2026-12-23. Developers re-check on the 1.6.4 base branch.
- **Numbering:** FR-499 to FR-503, AC1 to AC74. AC56 to AC74 were added later, so they aren't in order inside the sections.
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
- Desktop and mobile matter equally. A computer usually has no GPS, so the buyer needs address search to find their street.

## 2. User journeys

**UJ-1. Budi gets Sameday on a small order.**
1. Budi, in Jakarta, has Rp80.000 of cat snacks in his cart on his laptop. His saved address has no pin.
2. Checkout shows only Reguler, and a notice asks him to mark his address on the map. "Buat Pesanan" (Place order) is grey.
3. He clicks **Tandai lokasi** (Mark location). The map opens. He types his street in the search box and picks it from the list. The map moves there, and he clicks his house and confirms.
4. He is back at checkout. The notice is gone, and Sameday is now selected with a live price. He could switch back to Reguler, but he wants it today, so he places the order.

**UJ-2. Sinta adds an address in BSD.**
1. Sinta adds an address on her laptop and chooses her district in BSD.
2. She opens the map. It starts in BSD, not in Jakarta. Search doesn't know her new housing complex, so she moves the map to her street and clicks her house.
3. The form shows "Lokasi sudah ditandai" (Location marked), with everything she typed still there. She saves.
4. Later she orders in the App with the same address. It already has the pin.

**UJ-3. Raka's browser can't load the map.**
1. Raka's address has no pin. He opens the map from checkout, but it doesn't load.
2. He clicks **Coba lagi** (Try again), and it fails again. He clicks **Lanjut tanpa lokasi** (Continue without location).
3. Back at checkout, Reguler is selected and he can place the order. Sameday needs the pin, so he can't use it this time.

## 3. Glossary

| Term | Meaning |
|---|---|
| **Pin** | The point the buyer marks on the map: latitude and longitude, saved with the address. |
| **Three cities** | Districts whose shipping price group is Jakarta, Tangerang or BSD. All others are "other areas". |
| **Threshold** | The goods total from which shipping is subsidised. Default Rp100.000, set in admin. It counts goods at the normal price, after discount vouchers. For a deal-zone item, the one unit at the deal price doesn't count; further units do. |
| **Small order** | A three-city order below the threshold. The buyer pays the real shipping cost. |
| **Live price** | The Sameday price Lalamove gives for this address during checkout. |
| **Pin notice** | The message at checkout that asks for a pin (FR-501). |
| **Pin rule** | On the web, a three-city address needs a pin to be saved and to be used for an order. The only exceptions are the map failure below and the emergency setting (FR-501). |
| **Map failure** | The "map can't load" screen (FR-500) has shown. It lasts until the map loads or the page is reloaded or left. During it, a three-city address can be saved without a pin and used for a Reguler order. |

## 4. What exists today

| Item | Today |
|---|---|
| Web address form | One form, used in the account pages, the cart and checkout. Desktop: a centred window, 720 wide; opened by direct link (`/akun/alamat/baru`), it's a full page instead (seen on staging, 2026-12-30). Mobile: a full page in the account area, a bottom sheet (92% of the screen height) in the cart and at checkout. The checkout version has five fields and "Simpan & pakai" (Save & use). |
| Web map | None. No map library, no Google Maps key. The site's security settings block Google Maps, and browser location is switched off. |
| Address data (V1.6.2) | An address can store a latitude, a longitude and the time it was pinned. The address API accepts and returns them. |
| Losing a pin (V1.6.2) | If an edit changes the province, city, district or street and sends no coordinates, the backend removes the pin. The web form sends none today, so **editing the street of an App-pinned address on the web removes its pin without telling the buyer.** |
| Order check (V1.6.2) | The order API refuses a three-city order without a pin (`ADDRESS_PIN_REQUIRED`) for App 1.6.2 and above. The web is always let through. |
| Live price (V1.6.2) | Web checkout never asks Lalamove, even when the address has a pin from the App. |
| Order coordinates (V1.6.2) | Copied from the address when the order is placed. With them, ops can call a Lalamove rider from a Sameday order in admin. Reguler orders don't have that button. |

The table was checked against `dev_1.6.2` on 2026-12-30.

## 5. Features

### FR-499: "Location on map" in the web address form

The field **Lokasi di peta** (Location on map) is the last field of the address section. It's in all three places: account, cart and checkout, for both adding and editing. In the five-field checkout version it becomes the sixth field.

**Required or optional**

| Chosen district | Field |
|---|---|
| Three cities | Required, marked `*`, with the helper text "Biar kurir bisa langsung nemuin alamatmu" (So the courier can find you easily) |
| Other areas, or no district chosen yet | "(Opsional)" (Optional), with the same helper text: marking is recommended, not required. The address can be saved without a pin. |

The field is always visible, so the form doesn't jump when a district is chosen.

In the full form (account pages and cart, and editing at checkout), the five fields that are already required also get `*`: recipient name, phone, area, postcode and full address. Today only the short checkout form shows it. What is required doesn't change.

**In the App:** the address form also shows this helper text for other areas and before a district is chosen. App 1.6.2 shows it only for the three cities. The text, its style and its place under the field are the existing ones, and an error or "area changed" text still replaces it. Nothing else in the App changes, so there is no separate App design.

**What the field shows**

| State | Text | On tap |
|---|---|---|
| No pin | "Tandai lokasi di peta" (Mark location on map) | Opens the map (FR-500) |
| Pinned | Green check, "Lokasi sudah ditandai" (Location marked), and "Ubah" (Change) | Opens the map at the pin |
| Saved without a required pin | Red border and "Tandai lokasi alamat ini di peta dulu ya" (Please mark this address on the map first). The form scrolls to the field and isn't saved | Opens the map |
| Map failure, no pin | "(Opsional)" replaces `*`, with "Peta belum bisa dimuat. Alamat tetap bisa disimpan" (The map can't load right now. You can still save the address) | Opens the map and tries again |
| Pin removed because the area changed | "Tandai lokasi di peta" and "Wilayah diubah, tandai ulang lokasinya ya" (Area changed — please mark the location again) | Opens the map |

- The form never shows coordinates or a small map picture.
- Confirming on the map only fills the field. The pin is saved together with the address.

**Editing an address**

| The buyer changes | The pin |
|---|---|
| Province, city or district | Removed from the form at once. A three-city address needs a new pin before it can be saved, except during a map failure. Leaving without saving keeps the saved pin |
| Street, postcode, name, phone or label | Kept |

- **Whenever the pin is kept, the web sends the saved coordinates back with the edit.** Without this the backend removes the pin.
- An old three-city address without a pin needs one before any edit can be saved, as in the App, except during a map failure.
- The same rule applies while adding a new address: mark a pin, then change the district, and the pin is removed. Choosing the area for the first time isn't a change, so a pin marked before that stays.
- If the area changes during a map failure, the pin is removed and the map-failure text shows, not the "area changed" text.
- An address saved without a pin during a map failure is an ordinary address without a pin. The next edit or order asks for the pin again, on the web and in the App.
- The required pin is checked in the web form only. The address API keeps accepting three-city addresses without a pin, because older App versions still save them.

**Acceptance**
- **AC1** Add a Jakarta address without a pin and save → not saved; the field is red with the error text, and the form scrolls to it. Same in the account, cart and checkout forms.
- **AC2** Add a Bandung address without a pin → saved.
- **AC3** Add a Bandung address with a pin → saved with the pin.
- **AC4** Choose a Jakarta district, then a Bandung one → the field changes from required to "(Opsional)", keeps the helper text and stays in the same place.
- **AC5** Edit only the street of an address pinned in the App → saved, and the pin is unchanged in the App and on the web.
- **AC6** Edit a pinned address and change the district from Kelapa Gading to Tanjung Priok → the pin is removed and the "area changed" text shows. Saving without a new pin isn't possible.
- **AC7** New address: choose Kelapa Gading, mark a pin, change to Tanjung Priok → the pin is removed and the "area changed" text shows. Change only the postcode → the pin stays.
- **AC8** New address: mark a pin before choosing any area, then choose Kelapa Gading → the pin stays, and no "area changed" text shows.
- **AC9** Edit the phone number of an old Jakarta address without a pin → it can't be saved until a pin is added.
- **AC10** Add an address with a pin on the web, then open it in App 1.6.2 → it shows as marked, and App checkout doesn't ask for a pin.
- **AC73** Open the full address form → recipient name, phone, area, postcode and full address are marked `*`; saving with one of them empty is blocked as today.
- **AC74** App 1.6.4: add a Bandung address → the field says "(Opsional)" with the helper text under it, and the address can be saved without a pin.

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
- The map and address search load only when the buyer opens this screen, never with the address, cart or checkout page.

**Where the map starts**

| Address | Start |
|---|---|
| Has a pin | At the pin, zoomed to street level |
| No pin, price group Tangerang | Centre of Tangerang |
| No pin, price group BSD | Centre of BSD |
| All others, or no district chosen | Centre of Jakarta |

- The city starts are two fixed points, used only to open the map. They aren't used for prices, and the pin's distance from the district isn't checked.
- The pin already stands at the start point, as in the App. A city start is zoomed out, so it doesn't look as if the address were already marked.
- **The pin shows whether the spot is set.** While "Konfirmasi lokasi" is grey, the pin is hollow with a dashed outline. When the button is active, the pin is solid. It's red, as in the App, with a house inside. A small ring marks the exact point that will be saved.
- The web store doesn't ask for the buyer's location and has no "use my location" button.

**Address search**

Search only moves the map. The buyer still marks the spot. The App has no search; the web needs it because the buyer would otherwise drag the map from the city centre to their street.

- A search box sits at the top of the map with the hint "Cari jalan, perumahan, atau gedung" (Search a street, housing complex or building). It starts empty: the address in the form isn't copied into it, and search never changes the form.
- Suggestions show after 3 characters and a short pause in typing (`[DEV]` sets it), at most 5. Only places in Indonesia, with those near the map's start point first. While searching, a small spinner shows in the box.
- **Picking a suggestion:** the list closes, the map moves there at street level, and the pin moves with it. "Konfirmasi lokasi" turns grey until the buyer taps the map or drags the pin, even if the address already had a pin or the buyer had already placed one. A search result is often the middle of a street, not the house.
- The box has a clear button. Clearing it closes the list and doesn't move the map or the pin.
- On desktop, the list also works with the arrow keys and Enter. Esc closes the list first; a second Esc closes the map.

| Problem | Message under the box |
|---|---|
| Nothing found | "Alamat nggak ketemu. Coba nama jalan atau tempat di dekatnya, atau geser peta ya" (Address not found. Try a street or place nearby, or move the map) |
| Search fails, is too slow, or the daily limit is reached | "Pencarian lagi bermasalah. Geser peta untuk cari lokasimu ya" (Search isn't working right now. Move the map to find your location) |

The message stays until the buyer changes or clears the text in the box. In both cases the map still works and the buyer can mark the spot by hand. A search problem isn't a map failure.

**Setting the pin**
- Click or tap anywhere on the map, or drag the pin.
- **Konfirmasi lokasi** (Confirm location) is grey until the buyer has tapped or dragged once.
- An existing pin can be confirmed without moving it, unless picking a search result has moved it.
- On mobile, one finger moves the map. On desktop, the mouse wheel zooms without holding another key, and there are + and − buttons.
- On desktop, the map can also be moved, zoomed, marked and confirmed with the keyboard alone. `[DEV]` Google Maps already moves and zooms with the keyboard; placing the pin needs its own key.

| Moment | Text above the button |
|---|---|
| "Konfirmasi lokasi" is grey | "Ketuk peta untuk menandai lokasi alamatmu" (Tap the map to mark where your address is) |
| "Konfirmasi lokasi" is active | "Geser pin atau ketuk peta untuk memindahkannya" (Drag the pin or tap the map to move it) |

**Confirming**
- From the form: back to the form, with the field marked.
- From the pin notice: the pin is saved to the address straight away, with all its other details unchanged. The button shows a spinner. If saving fails, the map stays open with the pin in place and a message: "Lokasi belum tersimpan, coba lagi ya" (Couldn't save the location, please try again). The message stays until the buyer tries again or leaves the map. If the login has expired, the web's usual login step shows instead (`[DEV]` confirm).
- While the pin is being saved from the notice, the map can't be closed and the button can't be clicked twice, like the address window today. If the address was deleted in the meantime, for example in the App, the map closes and checkout reloads the addresses.

**When the map can't load**
- The screen shows "Peta belum bisa dimuat" (The map can't load right now), a help text, and two buttons: **Coba lagi** (Try again) and **Lanjut tanpa lokasi** (Continue without location). The second does the same as Back. If the address already has a pin, the second button is **Kembali** (Back) instead, because the pin is kept.

| Opened from | Help text |
|---|---|
| Address form | "Coba lagi atau matikan pemblokir iklan. Kalau masih gagal, alamatmu tetap bisa disimpan" (Try again or turn off your ad blocker. If it still fails, you can still save your address) |
| Pin notice at checkout | "Coba lagi atau matikan pemblokir iklan. Kalau masih gagal, kamu tetap bisa pesan dengan Reguler" (Try again or turn off your ad blocker. If it still fails, you can still order with Reguler) |
| Pin notice, when checkout has no Reguler price | "Coba lagi atau matikan pemblokir iklan, lalu tandai lokasi alamatmu" (Try again or turn off your ad blocker, then mark your address) |
| Either, when the address already has a pin | "Coba lagi atau matikan pemblokir iklan. Lokasi yang sudah kamu tandai tetap tersimpan" (Try again or turn off your ad blocker. The location you marked is kept) |

- This covers a blocked script, no connection, a map that takes too long, and Google refusing the key or the quota. `[DEV]` sets the waiting time.
- From this moment the page is in a map failure (§3): the form can be saved without a pin (FR-499), and checkout allows Reguler (FR-501). If the failure started in the address form inside checkout, it counts for checkout too, because it's the same page.
- The map failure ends when the map loads. The pin is then required again.
- Going back while the map is still loading isn't a map failure.
- After Back, everything typed is still in the form.
- If Google Maps fails without the page noticing, see the emergency setting in FR-501.

**Acceptance**
- **AC11** Mobile, open the map from the checkout form → full screen. Go back with the browser's back button → the form is there with everything typed.
- **AC12** Desktop, open the map from the form → it replaces the form in the same window. Back, Esc, the close button, a click outside and the browser's back button → each returns to the form with everything typed. Open `/akun/alamat/baru` directly → the form is a full page and the map opens in a window over it. The same ways back, and "Konfirmasi lokasi", close the window, and everything typed is still on the page.
- **AC13** A BSD address without a pin → the map starts in BSD. Tangerang → in Tangerang. Jakarta → in central Jakarta. Bandung → in central Jakarta.
- **AC14** A pinned address → the map starts at the pin, and "Konfirmasi lokasi" can be clicked straight away.
- **AC15** No pin, map just opened → "Konfirmasi lokasi" is grey. Click the map → it turns active. The pin is dashed before the click and solid after. On desktop, the same works with the keyboard alone.
- **AC16** Open the map → the browser never asks for the buyer's location, and there is no location button. Type 2 characters in the search box → no list. Type a street name in Jakarta → at most 5 suggestions, all in Indonesia.
- **AC17** Pick a suggestion → the map moves there, and "Konfirmasi lokasi" is grey until the buyer taps or drags. Same for an address that already had a pin; going back then keeps the old pin. The form's address text doesn't change.
- **AC18** Search for text that has no match → the "not found" message. Block the search service or reach the daily limit → the "search isn't working" message. Both times the buyer can still tap the map and confirm.
- **AC19** Block the Google Maps script → the "map can't load" screen. Unblock it and click "Coba lagi" → the map loads.
- **AC20** Map can't load, Jakarta address without a pin in the form → after "Lanjut tanpa lokasi" the field says "(Opsional)" and the address can be saved. Reload the form → the pin is required again.
- **AC21** Slow connection, open the map → the loading sign shows, "Konfirmasi lokasi" is grey, and Back works.
- **AC22** Map opened from the pin notice, saving fails → the map stays open, the pin stays in place, and the message shows until the buyer confirms again or goes back. Confirming again works.
- **AC23** Open the address list, cart and checkout without opening the map → no request goes to Google Maps or address search.
- **AC24** The map can be opened, moved and confirmed on iOS 15 Safari (`[DEV]` check that Google Maps still supports it; if not, it counts as a map failure) and in the TikTok and Instagram in-app browsers.
- **AC56** Map can't load, then "Coba lagi" works, go back without a pin → a Jakarta address can't be saved again.
- **AC57** Slow connection, go back while the map is still loading → the pin is still required.
- **AC58** On desktop, search, choose a suggestion with the arrow keys and Enter, and press Esc with the list open → only the list closes.

### FR-501: Checkout needs a pin for three-city addresses

**When the selected address is in the three cities and has no pin:**
- The pin notice shows directly below the address and above the delivery option: "Tandai lokasi alamat ini dulu ya, biar kurir bisa nemuin kamu" (Mark this address on the map first so the courier can find you), with the button **Tandai lokasi** (Mark location).
- It's light yellow with dark text, not red: this is a missing step, not an error. A small drawing above the text shows a courier's route ending at the hollow pin. Screen readers skip the drawing.
- "Buat Pesanan" is grey, for Sameday and Reguler. Clicking it scrolls to the notice and shakes it once. While checkout is calculating, the notice is hidden and a click does nothing.
- The rest of checkout works as usual. A small order shows only Reguler until the address has a pin.

**During a map failure**, when the selected address is in the three cities and has no pin. A pinned address or one in another area isn't affected. Switching to another three-city address without a pin follows the same table:

| | What happens |
|---|---|
| Delivery option | Reguler is selected automatically, also on orders at or above the threshold, where Sameday was the default |
| Pin notice | Stays, with the text "Peta belum bisa dimuat. Kamu tetap bisa pesan dengan Reguler" (The map can't load right now. You can still order with Reguler) and the same button, which tries the map again. A map icon replaces the drawing, and the button is outlined instead of filled, because marking is now optional |
| "Buat Pesanan" | Active with Reguler, if nothing else blocks the order (such as the return-policy consent) |
| Sameday, at or above the threshold | Still in the list. If the buyer selects it, the normal pin notice shows and "Buat Pesanan" is grey, until they mark the address or go back to Reguler |
| Sameday, small order | Not shown, because there is no live price without a pin |
| Reguler has no price, small order | The order can't be placed; the existing "shipping can't be calculated" notice shows |
| Reguler has no price, at or above the threshold | Happens only with heavy items (5 kg and more, or needing a car), whose Reguler price comes from Biteship. Only Sameday is in the list, so the normal pin notice shows and "Buat Pesanan" is grey. Recalculating or marking the address solves it |

**How the buyer gets past it**

| Action | Clicks after the notice | Result |
|---|---|---|
| Mark the location | 3: "Tandai lokasi", the spot on the map, "Konfirmasi lokasi" (plus moving the map) | Pin saved, back at checkout |
| Choose another address that has a pin or is in another area | As today | No notice |
| Edit the address | As today, with the pin field (FR-499) | Pin saved with the address |
| The map can't load | "Tandai lokasi", then "Lanjut tanpa lokasi" | Order with Reguler, no pin |

After any of the first three the notice disappears, checkout recalculates shipping ("Menghitung ongkir…", Calculating shipping), and "Buat Pesanan" is active again.

- **Selected delivery option:** if the new pin makes Sameday available, Sameday is selected, because it's the default for three-city orders. The total can go up; the buyer can switch back to Reguler. If the buyer had chosen Reguler while Sameday was already available, Reguler stays. Reguler selected during a map failure, by the system or by the buyer, doesn't count as such a choice: after the pin is saved, Sameday is selected. If the map works again but the buyer goes back without a pin, the selected option doesn't change and the normal pin notice shows.
- **Only one notice shows at a time,** in this order: an item that can't be bought alone, an area we don't deliver to or a postcode problem, the missing pin, shipping can't be calculated. As in the App, the buyer isn't asked for a pin while the area or postcode is the problem. The pin comes before the last one because a pin may bring Sameday. During a map failure the last two swap. The existing "add Rp x more for cheaper shipping" line in the delivery card isn't one of these and stays below the pin notice. The scroll and shake happen only when the missing pin is what blocks the order; other reasons for a grey button work as today.
- **A pinned address is never stopped,** wherever the pin was made. The buyer does nothing extra.

**Check when the order is placed**
- The backend refuses a web **Sameday** order to a three-city address without a pin, with `ADDRESS_PIN_REQUIRED`. The web then shows the same pin notice, not a general error.
- The backend accepts a web **Reguler** order without a pin, because it can't know whether the buyer's map failed. Only the web page stops that case. Reguler doesn't need coordinates. For the App nothing changes: it's still refused for both.
- **Start:** the backend applies this to the web only when the web says it is version 1.6.4 or higher, so the check can't start before the new pages are live. The web sends its version on every request (`WEB_COMPAT_APP_VERSION`). `[DEV]` Confirm this is the right gate.
- A checkout page left open from before the release doesn't know this error and may show a general message. Reloading fixes it.

**Emergency setting**
- Developers can turn the pin rule off for the web with a server setting, for example when Google Maps fails for everyone in a way the page doesn't notice, so buyers see a broken map instead of the "map can't load" screen. There is no admin switch.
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
- **AC32** Send a web 1.6.4 order request for a Jakarta address without a pin: Sameday → refused with `ADDRESS_PIN_REQUIRED`; Reguler → accepted. App 1.6.2 → both refused.
- **AC33** Web checkout is open with a pinned address and Sameday selected. Edit that address's street in an App below 1.6.2, which removes the pin, then click "Buat Pesanan" on the web → no order is placed, and the pin notice shows.
- **AC34** The new backend is live and the web still says 1.6.2 → web orders without a pin are accepted.
- **AC35** Rule off → a Jakarta address without a pin can be saved and ordered on the web. App 1.6.2 still stops it.
- **AC36** Rule off, address with a pin, Rp80.000 of goods → Sameday still shows a live price.
- **AC37** A web Sameday order to a pinned Jakarta address → the order has the address's coordinates, and ops can call Lalamove from it in admin. Changing the address's pin later doesn't change the order.
- **AC59** Jakarta address without a pin, Rp150.000 of goods, the map can't load → back at checkout Reguler is selected, the notice says Reguler still works, and the order can be placed. The order has no coordinates.
- **AC60** Same order, select Sameday → the normal pin notice, "Buat Pesanan" grey. Back to Reguler → active again.
- **AC61** Rp80.000 of goods, the map can't load → only Reguler, and the order can be placed. Reload checkout → the pin is required again.
- **AC62** The map can't load, then the button on the notice opens it and it works; mark and confirm → no notice, Sameday is available and selected. Same with Rp150.000, also if the buyer switched to Sameday and back to Reguler during the failure.
- **AC66** Jakarta, no pin, a 7 kg bag above the threshold, the map can't load and Biteship gives no price → the map screen doesn't promise Reguler, the normal pin notice shows, and the order can't be placed. When Biteship works again and checkout recalculates → Reguler is selected and the order can be placed.
- **AC67** A pinned address: open the map from "Ubah" in the checkout form, it can't load, go back → the pin is kept, the screen's button says "Kembali", and the delivery option doesn't change.
- **AC68** During a map failure, switch to another Jakarta address without a pin → Reguler is selected and the order can be placed.
- **AC69** An address in an area we don't deliver to, without a pin → only the "can't deliver" notice shows.
- **AC70** Map failure, Reguler selected, return-policy consent off → "Buat Pesanan" is grey for that reason, and clicking it doesn't shake the pin notice.
- **AC71** Pin being saved from the notice → Back, Esc and a click outside do nothing until it finishes.
- **AC72** Delete the address in the App while the web map is open from the notice, then confirm → the map closes and checkout shows the current addresses.

### FR-502: Web checkout asks Lalamove for a live price

From V1.6.4, web checkout asks Lalamove for every three-city address with a pin, **whether the pin was made in the App or on the web**. The price rules are the same as in the App.

| Order | Sameday on the web in V1.6.2 | From V1.6.4, with a pin |
|---|---|---|
| Small order | Not shown | Shown at the live price, or at the normal price if the live price is lower |
| At or above the threshold | Normal price list | Same price, plus the crossed-out live price and the shipping saving in "Kamu hemat" (You save) |

- If Lalamove gives no price, a small order doesn't show Sameday; Reguler stays. An order at or above the threshold keeps Sameday at the normal price, without the crossed-out price.
- Lalamove isn't asked when the address has no pin, when "Use Lalamove API" is off in admin, when the key or the warehouse location is missing, or when the threshold is set to 0.
- The price is held for 30 minutes, as in the App.
- One Lalamove request may take 3 seconds, and checkout waits at most 3.5 seconds in total; after that there is no price. The same address point and vehicle type within 5 minutes reuses the last price. Both as in the App.
- Only checkout asks. The cart and product pages never do.
- While the web store's version setting is below 1.6.4, web checkout keeps today's behaviour and never asks.

**Quote alerts**
- In V1.6.2, a missing Sameday on the web doesn't count as a failure, because the web never asks Lalamove. Failed Reguler prices on the web already count. From V1.6.4, **failed Lalamove prices on the web count like those in the App:** toward "quote service has a problem" (3 failures in 5 minutes) and "a user was blocked" (neither Sameday nor Reguler has a price).
- Not a failure: an address without a pin, the Lalamove switch being off, a missing key or warehouse location, or an address outside Lalamove's service area. If Reguler has no price either on a small order, the "a user was blocked" alert is still sent.

**Acceptance**
- **AC38** Jakarta, pin made in the App, Rp80.000 of goods, Lalamove gives Rp52.000 → web Sameday shows Rp52.000, Reguler as before.
- **AC39** Same order, but Lalamove gives Rp20.000 and the normal price is Rp26.000 → Sameday shows Rp26.000.
- **AC40** Same order as AC38, pin made on the web → same result.
- **AC41** Jakarta, pinned, Rp120.000 of goods, Lalamove gives Rp52.000, normal price Rp26.000 → Sameday shows ~~Rp52.000~~ Rp26.000, and "Kamu hemat" includes Rp26.000 for shipping.
- **AC42** Rp80.000, pinned, Lalamove fails → only Reguler, and the order can be placed. Rp120.000 → Sameday at Rp26.000 without a crossed-out price.
- **AC43** Lalamove fails 3 times in 5 minutes on web checkout only → the "quote service has a problem" alert is sent.
- **AC44** Ten web checkouts with Rp80.000 of goods and an address without a pin, Reguler has a price → no Lalamove request and no alert. If Reguler has no price either → the "a user was blocked" alert is sent.
- **AC45** Lalamove switched off in admin, Rp80.000, pinned, Reguler has a price → only Reguler, no alert.
- **AC46** Open the cart and a product page with a pinned address → no Lalamove request.
- **AC47** The same pinned address and the same items, in the App and on the web within 5 minutes → the same Sameday price.

### FR-503: Tracking

Self-built tracking, added to the server's event list (`event-catalog.yaml`). **No event contains coordinates, the address, search text, or how far the pin is from anything.**

| Event | When | Fields |
|---|---|---|
| `web_pin_notice_shown` | The pin notice first shows in a checkout, once per checkout | `checkout_ref` |
| `web_pin_map_opened` | The map screen opens | `source`, `had_pin`, `checkout_ref` (at checkout only) |
| `web_pin_search_used` | At most once per result per map opening: a suggestion is picked, nothing is found, or search fails | `source`, `result` (picked, not found, failed), `checkout_ref` (at checkout only) |
| `web_pin_saved` | An address is saved with a new or moved pin | `source`, `checkout_ref` (at checkout only) |
| `web_pin_map_failed` | The "map can't load" screen shows, once per map opening | `source`, `reason` (blocked or no connection, too slow, refused by Google), `checkout_ref` (at checkout only) |

- `source`: `account_form`, `cart_form`, `checkout_form`, `checkout_notice`. Existing web events already use a `source` property of their own.
- `checkout_ref` is a random code made when checkout first opens in a browser tab. It stays the same through reloads, until an order is placed or the tab is closed. It links the events of one checkout and says nothing about the buyer. Web events have no user ID today, so without it pin completion can't be counted.
- Two existing events carry it too: `web_page_viewed` on the checkout page, and `web_order_submitted`. SM-C1 needs both. `[DEV]` Confirm.
- `[DEV]` Checkout needs a login. Can the server mark events from internal accounts, so they can be left out?

**Acceptance**
- **AC48** Open checkout with an address without a pin, open the map from the notice and save → one `web_pin_notice_shown`, one `web_pin_map_opened` with `source` = `checkout_notice`, one `web_pin_saved`, all with the same `checkout_ref`.
- **AC49** Open the map and go back → `web_pin_map_opened` and no `web_pin_saved`.
- **AC50** The map script is blocked → one `web_pin_map_failed` with the reason, also after "Coba lagi" fails again.
- **AC51** Reload checkout → the same `checkout_ref`. Place an order and open checkout again → a new one.
- **AC63** Search twice and pick a suggestion both times in one map opening → one `web_pin_search_used` with `result` = picked, and no search text in it.

## 6. Privacy, security and settings

**Privacy.** Coordinates are as sensitive as the street address.
- They never appear in page addresses (URLs), logs, analytics or browser storage, and never on the address list, order page or emails.
- The web store never asks for the browser's location. Only the pin the buyer confirms is saved.
- What the buyer types in the search box goes to Google to get suggestions. We don't save or log it. The privacy policy covers location in general but doesn't name Google Maps; we suggest that whoever handles legal texts has a look.
- Deleting the account removes the coordinates from the addresses and from past orders, together with the other delivery details that are erased today. V1.6.2 already does this.

**Security settings**
- Allow the Google domains that the map and address search need, and no others. `[DEV]` lists them.
- Browser location stays switched off, as today.
- Update the automatic test that checks these settings.

**Google Maps key**
- A new key for the web. The App's keys can't be used, because they are limited to the Android and iOS apps.
- Limited to the web store's production and staging domains, with separate keys if possible.
- The key can be used only for the map and address search.
- `[DEV]` Name of the setting, who creates the key, and a budget alert.

**Google cost** (Google's price list, read 2026-12-30, US dollars)

| Used for | Free per month | After that, per 1,000 |
|---|---|---|
| Opening the map | 10,000 | $7.00 |
| Suggestions while typing | 10,000 requests | $2.83 |
| Location of the picked suggestion | 10,000 | $5.00 |

- One search sends several suggestion requests. At about 10 each (an estimate), roughly 1,000 searches a month are free. The web had 24 checkout, cart and address views in two weeks, so no cost is expected now.
- Ask Google only for the location of the picked place; other details can cost more. Use one session token per search.
- Set a daily limit on search requests in Google's console, so misuse can't run up a bill. Suggested start: 300 a day, which stays inside the free allowance. When it's reached, the "search isn't working" message shows.
- The App's rule against Google place search doesn't change. This is for the web only.

**Acceptance**
- **AC52** Mark a pin from each place → no coordinates in the page address, server logs, events or browser storage.
- **AC53** The web key used from another domain → refused by Google.
- **AC54** Neither our pages nor another site shown inside them can ask for the browser's location.
- **AC55** Delete an account that has a pinned address and an order sent to it → the coordinates are gone from both.
- **AC64** Search for an address → the text isn't in our logs, events or browser storage.
- **AC65** The web key used for any other Google service → refused.

## 7. Non-goals

- Any change in the App, in Lalamove dispatch, or in admin.
- A "use my location" button, or asking for the browser's location.
- Address search in the App.
- Filling in the address form from the map or from a search result.
- An admin switch for the pin rule.
- Sameday without a pin during a map failure.
- Centre points for each district, or a warning when the pin is far from the chosen district.
- Adding pins to orders from admin.
- Changing how shipping prices are calculated.
- Saving whether an address was made on the web or in the App.

## 8. Success

**Web order** = an order placed on the web (`order_channel` = WEB), paid or not. Orders before 2026-12-04 are all stored as APP, but the first web order came on 12-11, so none is missed.

**Main metric**
- **SM-1 Pin completion:** of the web checkouts where the pin notice was shown, the share where a pin was then saved in the same checkout (`checkout_ref`). A buyer who switches to an address that already has a pin, or marks it in the App, isn't counted as completed. Checkouts with a map failure are left out and counted separately. Per full month, with both counts next to the share, because there will be few at first. There is no baseline or target yet: the notice is new.

**Also watched**
- **SM-2 Map opened but not saved:** of the web checkouts where the map was opened from the pin notice and loaded, the share without a `web_pin_saved` from the notice. The forms are left out, because their events can't be matched to one buyer. If many buyers give up, compare those who picked a search result with those who didn't (`web_pin_search_used`).
- **SM-3 Map failures:** the number of `web_pin_map_failed` divided by the number of `web_pin_map_opened`. Also count the orders placed after a failure (`checkout_ref`): these buyers would have been lost without the Reguler exception.
- **SM-4 Sameday on small orders:** of three-city web orders below the threshold (`order_channel` = WEB, internal accounts left out), the share with Sameday. It's 0% from V1.6.2 until this release, because Sameday isn't offered.
- **Check, not a metric:** three-city web **Sameday** orders with coordinates should be 100% while the pin rule is on. Reguler orders can be without them after a map failure.
- If internal accounts can't be marked in events (FR-503), SM-1 to SM-3 and SM-C1 include them, and the report says so.

**Counter-metric**
- **SM-C1 Lost at the notice:** of the web checkouts where the pin notice was shown, the share without a web order (`checkout_ref`). Compare it with checkouts without a notice.

## 9. Decisions

No open questions for Hex.

**Decided by Hex, 2026-12-30**

| # | Decision | Where |
|---|---|---|
| H1 | Web checkout asks Lalamove for every pinned address, including pins made in the App | FR-502 |
| H2 | If the map can't load, a three-city address can be saved without a pin and ordered with Reguler. Sameday still needs the pin | FR-499, FR-500, FR-501 |
| H3 | At or above the threshold during a map failure, Reguler is selected automatically; Sameday stays in the list and asks for the pin | FR-501 |
| H4 | No "use my location" button; the web never asks for browser location | FR-500, §6 |
| H5 | Address search on the web map in this release. It only moves the map; the buyer still marks the spot | FR-500, §6 |
| H6 | When a new pin makes Sameday available, Sameday is selected, and the buyer can switch back | FR-501 |

The look of the pin and of the pin notice (A8) is decided in the UI review.

**Confirmed by Albar, 2026-12-28** (rules filled in while drafting; A2, A6 and A7 were replaced by Hex's decisions)

| # | Rule | Where |
|---|---|---|
| A1 | Changing the district while adding a new address also removes the pin. Changing only the postcode keeps it | FR-499 |
| A3 | One finger moves the map on mobile; the mouse wheel zooms on desktop | FR-500 |
| A4 | Which notice shows first when there is more than one problem | FR-501 |
| A5 | The new Indonesian texts in §10 | §10 |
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
| Search box hint | Cari jalan, perumahan, atau gedung | Search a street, housing complex or building | New |
| Search, nothing found | Alamat nggak ketemu. Coba nama jalan atau tempat di dekatnya, atau geser peta ya | Address not found. Try a street or place nearby, or move the map | New |
| Search fails | Pencarian lagi bermasalah. Geser peta untuk cari lokasimu ya | Search isn't working right now. Move the map to find your location | New |
| Save failed | Lokasi belum tersimpan, coba lagi ya | Couldn't save the location, please try again | App |
| Map can't load, title | Peta belum bisa dimuat | The map can't load right now | New |
| Map can't load, help (address form) | Coba lagi atau matikan pemblokir iklan. Kalau masih gagal, alamatmu tetap bisa disimpan | Try again or turn off your ad blocker. If it still fails, you can still save your address | New |
| Map can't load, help (checkout) | Coba lagi atau matikan pemblokir iklan. Kalau masih gagal, kamu tetap bisa pesan dengan Reguler | Try again or turn off your ad blocker. If it still fails, you can still order with Reguler | New |
| Map can't load, help (checkout, no Reguler price) | Coba lagi atau matikan pemblokir iklan, lalu tandai lokasi alamatmu | Try again or turn off your ad blocker, then mark your address | New |
| Map can't load, help (already pinned) | Coba lagi atau matikan pemblokir iklan. Lokasi yang sudah kamu tandai tetap tersimpan | Try again or turn off your ad blocker. The location you marked is kept | New |
| Map can't load, first button | Coba lagi | Try again | Existing |
| Map can't load, second button | Lanjut tanpa lokasi | Continue without location | New |
| Map can't load, second button (already pinned) | Kembali | Back | New |
| Field during a map failure | Peta belum bisa dimuat. Alamat tetap bisa disimpan | The map can't load right now. You can still save the address | New |
| Pin notice during a map failure | Peta belum bisa dimuat. Kamu tetap bisa pesan dengan Reguler | The map can't load right now. You can still order with Reguler | New |
| Pin notice | Tandai lokasi alamat ini dulu ya, biar kurir bisa nemuin kamu | Mark this address on the map first so the courier can find you | App |
| Pin notice, button | Tandai lokasi | Mark location | App |

**Release note to ops**
- New web Sameday orders to Jakarta, Tangerang and BSD now have a map pin. For these you can call Lalamove from the order, as with App orders. Reguler orders are shipped as before, and a few may have no pin.
- A Sameday order without a map pin, such as an older web order: call the rider by hand.
- If a buyer says the web map doesn't load, they can still order with Reguler. For Sameday, ask them to mark the address in the App (version 1.6.2 or newer) and reload checkout.
- Quote alerts can now also come from web checkout.

## Appendix A. Notes for developers

**Order of release**
1. The V1.6.2 pin and live-price work is live.
2. Backend for V1.6.4, with the web check waiting for web version 1.6.4.
3. Google Maps key and security settings on staging, then production.
4. New web pages, with the web version raised to 1.6.4. The check starts here.

**To check on the 1.6.4 base branch**
1. The field names and rules in §4.
2. The backend's district list already gives each district's price group (`RegionTree`, `priceGroup`), but the web doesn't read it there yet. The required mark and the map start need it. The pin notice can use the `priceGroup` that checkout already reads from the quote.
3. How do the web pages learn that the pin rule is off (FR-501)?
4. Google can refuse the key or the quota after its script has loaded. How is that detected, so the buyer sees our "map can't load" screen (FR-500)?
5. Raising `WEB_COMPAT_APP_VERSION` to 1.6.4 may switch on other version checks. Which ones?
6. Is the address book's edit call enough to save a pin from checkout, sending all existing fields plus the coordinates, as the App does?
7. **Can the pin loss in §4 be fixed earlier?** From the V1.6.2 release, editing the street on the web removes a pin made in the App. The fix is to send the saved coordinates back (FR-499).

**Code pointers from the handoff**
- Form: `AddressForm.svelte`, `AddressDialog.svelte`, `AddressFormPage.svelte`, `address-validation.ts`; data: `src/lib/shop/address.ts`, `src/lib/api/types/address.ts`.
- Checkout: `src/routes/toko/checkout/+page.svelte`, `checkout-state.svelte.ts`, `DeliveryCard.svelte`, `CheckoutBar.svelte`, `src/lib/server/checkout.ts`.
- Backend: `PinRequiredRule.blocks(...)` in `CheckoutService` lets every web order through today and doesn't look at the delivery option. The web needs its own check on the selected option (`platform:sameday`), also when Lalamove is off; `CheckoutQuoteService.preview(..., webClient)` passes `!webClient` today.
- Settings: `petgo-web/csp-origins.js`, `src/lib/server/hooks/security-headers.ts` (keep `geolocation=()`), `config.test.ts`.

## Appendix B. Handoff open points and answers

| Handoff §6 | Answer | Where |
|---|---|---|
| 1. Web price with a pin made in the App | Ask Lalamove for any pin, App or web | FR-502, H1 |
| 2. Map start | Pin first; Tangerang and BSD in their own city; the rest in central Jakarta. No browser location | FR-500, H4 |
| 3. Address search | In this release | FR-500, §6, H5 |
| 4. Map layout | Mobile full screen; desktop in the same window, or in a window over the page when the form was opened by direct link | FR-500 |
| 5. Area changed | Pin removed, new one needed, as in the App | FR-499 |
| 6. Map can't load | Retry, then Reguler without a pin; Sameday needs the pin; failures counted; emergency server setting | FR-500, FR-501, H2, H3 |
| 7. Metrics | Pin completion. No "made on web or App" field | FR-503, §8 |

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-28 | Albar | First draft, from the coaching session on the handoff's open points. Not yet reviewed by Hex. |
| 2026-12-28 | Albar | Confirmed A1 to A5. New texts for the location button and the location message (§10). |
| 2026-12-28 | Albar | Fixes after a review: price and alert rules matched to V1.6.2, metrics that can be counted, missing cases on the map and at checkout. Added A6 and A7. |
| 2026-12-28 | Albar | From the UI design: the pin shows whether the spot is set, new look for the pin notice, the "couldn't save" message stays, keyboard use on desktop. Q3 (d), A8 and A9 added. |
| 2026-12-30 | Albar | After a look at staging: when the address form is opened by direct link on desktop, the map opens in a window over the page (FR-500, AC12, A10). |
| 2026-12-30 | Hex / Claude | Logic review: Reguler allowed when the map can't load (H2, H3), "use my location" removed (H4), address search added (H5), Q1 to Q5 closed. §4 checked against `dev_1.6.2`. Google cost and AC56 to AC65 added; AC16 to AC18, AC20, AC32, AC33 and AC54 rewritten. |
| 2026-12-30 | Claude | Independent review: map-failure cases completed (pinned address, switching address, heavy items without a Reguler price), notice order now includes areas we don't deliver to, saving states added, code facts corrected. Added AC66 to AC72. |
| 2026-12-30 | Hex | Final. The UI draft is updated next. |
| 2026-12-30 | Claude | Details set while updating the UI draft: how long the search message stays (FR-500), and the look of the pin notice during a map failure (FR-501). No rule changed. |
| 2026-12-30 | Hex | Required fields of the full address form get `*`, like the short checkout form (FR-499, AC73). |
| 2026-12-30 | Hex | The helper text also shows outside the three cities; the pin stays optional there. The App gets the same text in this release (FR-499, AC4, AC74). |
| 2026-12-30 | Hex | UI design final and split into one file per screen. |

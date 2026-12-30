---
title: "Shop Inventory & Product Images"
status: final
created: 2026-12-22
updated: 2026-12-30
---

# PRD: TailTopia Shop — Inventory & Product Images (V1.6.4)

## 0. About this document

- **What this is:** five changes, four in the admin and one in the App:
  1. **Inventory list: search, filters and sorting** (`🛍 Shop → Inventory`, `/admin/shop/inventory`), in the same style as the Product management list.
  2. **Bulk purchase inbound:** download a prefilled template, fill in what arrived, upload, preview, confirm. Each row becomes one normal purchase inbound record, and its unit cost becomes the SKU's cost price. The single purchase inbound in the drawer also starts updating the cost price.
  3. **Bulk inbound records:** a read-only page that lists every bulk import and what was in it.
  4. **Product image upload rule** in the admin: any shape can be uploaded, with a reminder when it will be cropped; images that are too small are rejected; very large ones are scaled down.
  5. **App: product images on the detail page** fill the width of the screen with no bars, load faster when opened full screen, and don't move the title and price down much.
- **Who it is for:** product (Hex, Albar), backend and App developers, design, QA, and the ops team.
- **Release:** V1.6.4. Admin + App. The App part needs one backend change: the product detail API returns the main image's width and height (FR-519). Until it does, the App shows images at ratio 1.2.
- **Source:** Hex, 2026-12-18 ("I want to change stock in bulk in the admin"). First draft by Albar, 2026-12-22 to 23. Logic reviewed and decided by Hex on 2026-12-30, including a new product image rule that replaces the one in the first draft.
- **Baseline:** code `petgo-platform` `origin/dev_1.6.2` `b5b9e7108` and the production database, both checked 2026-12-30. The live inventory page and drawer are also from Albar's screenshots (2026-12-22).
- **Numbering:** **AB-136 to AB-139, AB-149**, **FR-519**, **AC1 to AC65**.
- **UI design:** the 2026-12-23 decks were made before the 2026-12-30 decisions. They are being updated to match this PRD; until then, this PRD wins. Admin screens in English, App screens in Indonesian.
- **Markers:** `[DEV]` = dev to confirm. `[DESIGN]` = decided in the UI design.

## 1. Why

**Receiving stock.** Ops restock dozens of products at a time (the ACIS 01–10 files alone: 179 products, 569 SKUs), and each SKU has to be received one by one in the drawer (production, 2026-12-30):

| Fact | Number |
|---|---|
| SKUs | 910 |
| SKUs without a SKU code | 341 |
| SKUs without a cost price | 167. 151 of them have stock |
| Purchase inbound records ever made | 569, all from one ACIS delivery on 2026-12-18 |
| Stocktake records | 808, on 331 SKUs |

Except for that one delivery, all stock was set through stocktake. Because of that:
1. **Some sales have no cost.** The finance dashboard and the stock value use the cost price. When it's empty, cost counts as 0. From V1.6.2 each order also stores the cost price at the moment of ordering, so an order placed while the cost price is empty keeps a cost of 0 for good.
2. **Return inbound doesn't work for 341 SKUs.** It takes its cost from a purchase inbound, and these SKUs have none, so the system refuses it. 272 of them have stock. The same step puts stock back when an order is cancelled or a returned item passes inspection, so **those refunds are blocked too**. All 12 orders paid so far contain such a SKU (2026-12-30).

New products wait on this too: they can't sell until their stock is received (with 0 stock they show as Sold out), so slow receiving delays sales.

**The workaround doesn't scale.** For ACIS 01–10, Albar received the stock one SKU at a time with a browser automation, about 2 minutes per SKU, because doing it by hand wasn't practical. The automation has to be set up and watched every time, and ops don't have it. Bulk inbound turns this into a built-in step ops can do themselves, for every future delivery.

**Finding stock.** The inventory list shows 20 of 910 SKUs per page, with only "Next" (about 46 pages), no search, no filter and no sort. On 2026-12-30, **69 SKUs were out of stock and 154 were low**, but there is no way to bring those 223 to the top. To restock one brand, ops page through the whole list.

**Product images** (all 1,141 images of the 437 listed products measured, 2026-12-30):
- **White bars.** The App's product detail page shows images in an area that is full width × 300 high, on white. 96% of the images are square, so they get a white bar left and right. On photos with a coloured background this looks unfinished.
- **Small images.** 102 listed products (23%) have a main image under 800 px, which looks blurry on the detail page and more so when opened full screen.
- **No limit on large ones.** The admin only limits the file to 10 MB, not its pixels. A 6000 × 6000 photo takes about 144 MB of phone memory when opened and can crash a low-end phone.
- **Slow full-screen view.** Opening an image downloads the original with no loading sign, so the user sees a black screen until it's done.

**Goal:** ops receive a whole delivery in one upload with its real cost, can look back at any import, and find any SKU's stock in a couple of clicks; product images fill the detail page and are sharp without being slow.

## 2. User journeys

**UJ-1. Dina receives the ACIS delivery.**
The ACIS delivery arrives: one PO, 60 new SKUs. They were created as not listed and have no stock yet.

1. On Inventory she picks **Listed status = Not listed** and **Stock status = Out of stock**. The list shows the SKUs waiting for their first delivery, including the 60 ACIS ones.
2. She clicks **Bulk purchase inbound**. The download is already set to **SKUs in the current filter**, so she just downloads it. Each row has product name, variant, SKU code, current cost price and current stock, so she only has to find the 60 that arrived among those rows, not among all 910.
3. She fills in Quantity and Cost price on the 60 rows that arrived. She types the purchase order no. and "ACIS" once and fills them down the column, so rows without a quantity have them too; those rows are simply skipped.
4. She uploads it. The preview says: 60 inbound records, 1,240 units, total cost Rp 38.450.000, 0 errors, 0 cost changes (these SKUs had no cost price yet). She confirms.
5. 60 purchase inbound records are created. Stock goes up and the 60 SKUs now have a cost price.
6. On Product management she selects the new ACIS products and lists them in one go with the existing bulk listing action. They go live with stock, so users never see them as Sold out.

**UJ-2. Yoga fixes a typo before it lands.**
Yoga, the ops supervisor, receives a restock: 25 rows for 24 existing SKUs. One row has unit cost 5.500 instead of 55.000.

1. The preview shows 2 cost changes. He clicks **Show cost changes only (2)**. The top one is Rp 55.000 → Rp 5.500, −90%; the other is a real price increase, Rp 52.000 → Rp 55.000, +5.8%.
2. He fixes the typo and uploads the file again. Only the real increase is left, and he confirms.

**UJ-3. Dina restocks Royal Canin.**
Dina orders from the Royal Canin distributor.

1. On Inventory she picks **Brand = Royal Canin** and leaves **Stock status = All**. The list shows every Royal Canin SKU.
2. She sorts by **Available stock**, lowest first: SKUs with no stock come first, then the low ones. She writes her order from the top and stops when the Status badge turns to In stock. (Stock status = Low stock would hide the SKUs that are already at 0.)

**UJ-4. Dina uploads a photo that is too small.**
Dina adds a product. The supplier's photo is 600 × 600.

1. She uploads it as the main image. It's rejected: "Image is too small: the shorter side must be at least 800 px". The hint under the upload recommends 1200 px or more.
2. She asks the supplier for a larger photo, 3000 × 3000. It's accepted, and the system stores it at 2400 × 2400.

**UJ-5. Sari looks at a cat mat.**
1. Sari opens "Keset Anabul - Cat" in Toko. The photo fills the width of the screen, with no white bars. A little of the top and bottom is cut off.
2. She taps it. The full photo opens at once, blurred, and turns sharp a moment later. She zooms in to read the small text.

**UJ-6. Yoga checks last week's delivery.**
The warehouse says one product is 10 units short. Yoga opens **Bulk inbound records**, finds the import by its purchase order no., and sees that Dina typed 30 instead of 20. He corrects the stock with a stocktake.

The names and numbers are examples.

## 3. Glossary

- **SKU:** one variant of a product, with its own stock (e.g. "Catto Dry Food … Chicken Beef · 400 gr"). Called 规格 in the Chinese admin and Variant in some labels.
- **Actual / locked / available stock:** locked = held by orders that are placed but not paid yet; actual = stock after taking off every paid order; available = actual − locked. Units of an order that is paid but not shipped are still in the warehouse but no longer in actual stock, so the warehouse can hold more than the actual number.
- **Stock status:** the badge in the list, based on **available** stock: Out of stock (0 or less) / Low stock (1 to 5) / In stock (6 or more). 5 is a server setting (`petgo.shop.low-stock-threshold`).
- **Purchase inbound:** receiving goods from a supplier. It adds to actual stock and records the purchase order no., supplier, unit cost and date. One of the four inventory movements (purchase inbound, return inbound, write-off, stocktake).
- **Cost price:** the SKU's purchase cost (`shop_skus.cost_price`). Used by the margin report, the stock value and the cost stored on each new order. Only visible with `shop.cost_view`. A cost price of 0 is treated the same as no cost price in this PRD.
- **Inbound file:** the filled-in bulk purchase inbound template (AB-138).
- **Import:** one confirmed inbound file.
- **Image ratio:** width ÷ height. Square = 1, 4:3 landscape = 1.33, 3:4 portrait = 0.75.

## 4. What exists today

**Inventory page** (Albar's screenshots, 2026-12-22; code `dev_1.6.2`):

| Area | Current state |
|---|---|
| Note at the top | "Stock changes can only be made through inbound receipts, write-offs and stocktake adjustments. There is no direct stock-number editing." |
| Summary cards | Out of stock SKUs · Low stock SKUs · Locked stock total |
| Columns | Product, Variant, Actual stock, Locked stock, Available stock, Status. No brand, category or SKU code column |
| Status badge | Out of stock (row tinted red) · Low stock · In stock, by available stock (§3) |
| Order | By product creation order, then SKU creation order. The code keeps it independent of stock on purpose, so a row doesn't move while ops work through the list |
| Search / filters / sort | **None** |
| Pager | 20 rows per page, "Page 1 · Next →". No page count |
| Drawer | Clicking a row opens **Inventory actions**: Purchase inbound · Return inbound · Write-off · Stocktake, plus Recent movements. After an action, only that row is refreshed |
| Movements page | One per SKU (latest movements of that SKU). There is no page for all SKUs |
| Bulk tools | None |

**Single purchase inbound** (drawer, `InventoryMovementService.receivePurchase`):
- **Live drawer** (Albar's screenshot, 2026-12-22): opening a row adds `?open={id}` to the page URL. The drawer shows the SKU name / variant, three cards (Actual, Locked, Available stock), **Recent movements** (Time, Type, Change, After) with a **View all movements** link, then the four tabs. The Purchase inbound tab has the note "Cost price is mandatory and cannot be left blank: a blank cost makes the received goods non-existent cost-wise and corrupts margin and working-capital reporting.", then **Quantity**, **Purchase order no.**, **Supplier**, **Cost price**, **Inbound date** (shown empty, as mm/dd/yyyy), and the button **Record inbound**.
- Rules: quantity positive, purchase order no. required (≤ 64 characters), supplier optional (≤ 200 characters), cost price required and ≥ 0, **no check against future dates**. An empty inbound date becomes the server's current date, with no time zone set in the code, so it can be a day off from the Jakarta date.
- Writes one `PURCHASE_INBOUND` movement (before / after stock, purchase order no., supplier, cost, date, operator) and one audit entry. **The audit entry never contains the cost.**
- **It doesn't update the SKU's cost price.** That's only edited on the product page (`shop.cost_edit`), which writes the audit entry `SHOP_PRODUCT_COST_UPDATED`, without the value.
- Permission: `shop.inventory_edit` **and** `shop.cost_edit`.
- Every SKU already has a stock row.

**Return inbound** takes the cost of the purchase inbound that was **entered** last, whatever its inbound date and even if it is 0. If the SKU has no purchase inbound, it's refused. Besides the drawer, the same function puts stock back when a paid order is cancelled in full or in part, when a cancelled order's goods come back, when a return passes inspection, and when a refund before shipping is carried out. If it is refused there, the whole cancellation or refund fails.

**The batch flow to reuse:** "Fill package details in bulk" on Product management (`AdminShopSkuImportService`). Download a prefilled template → upload xlsx → preview, nothing written → confirm. Rows match by **variant ID**; read-only columns are ignored if edited; columns are found by header name. ≤ 2,000 rows, ≤ 5 MB, xlsx only. On confirm the file is parsed and checked again, then written in one go; any error means nothing is written. Audit: one entry per import + one per changed variant, with a batch ID.

**Brand filter to reuse** (Product management): brands are matched ignoring upper / lower case and leading / trailing spaces; the dropdown lists each brand once, A–Z, with a type-to-search box.

**Product images:**
- **Product detail page (App):** the image area is full width × 300 high (plus the status bar), on white. Images are shown whole. The App asks for a 300-wide version × the screen density (900 px on a 3× phone). Swiping loads the next image only when it's reached.
- **Full screen (App):** tapping the image opens it in a simple viewer: pinch to zoom up to 4×, no loading sign, no retry, original file.
- **Feed posts already have a better viewer** (`ImageLightbox`): it shows a blurred small version and a spinner first, fades in the sharp one, and offers a retry on failure. Feed posts also preload the next image, and show images within a ratio range, cropping only what is outside it.
- **Product cards, cart, checkout, orders:** square frames. Not changed here.
- **Admin upload:** the product edit page has **one upload area** for up to 9 images (jpg / png / webp, ≤ 10 MB each): the first is the main image ("Cover"), the rest go to the gallery. Ops can choose several files, paste with Ctrl+V, drag to reorder, or type stored image keys under "Enter object keys directly (fallback)". There is no hint about size. The upload service is shared with feed posts, so a product image outside 0.75 to 1.78 gets the feed's reminder about being cropped on the home page, which doesn't apply to products. Bulk-create uploads images by folder.
- **Main image size:** stored with the product (`main_image_w` / `main_image_h`), but empty for 172 of the 437 listed products. Gallery images have no stored size, so making an old gallery image the main one leaves the size empty. The product detail API doesn't return the size; only the product list API does.

## 5. Features

### AB-136: Inventory list — search and filters

- A filter bar is added above the table, in the same style as Product management `[DESIGN]`:

| Control | Options | Matching |
|---|---|---|
| Search | Product name or SKU code | Contains, ignoring upper / lower case and leading / trailing spaces; same as Product management |
| Brand | All + **(No brand)** + every brand used by at least one product, A–Z, with a type-to-search box | Same as Product management: ignores case and leading / trailing spaces. (No brand) = products with an empty brand, or with "No Brand" typed as the brand (ignoring case and spaces); "No Brand" isn't listed as its own option (113 products have it typed, 2026-12-30) |
| Listed status | All / Listed / Not listed | The product's listed status. The admin has no way to delete a product or SKU today |
| Stock status | All / Out of stock / Low stock / In stock | Exactly the rule behind the Status badge. No new threshold |

- **Why these three** (Albar, 2026-12-22): ops restock by brand (the distributor they order from), so **Brand**; they need to pull up only the out-of-stock or only the low SKUs, so **Stock status** (one status at a time; to see both together, sort by Available stock instead, UJ-3; Albar, 2026-12-23); and **Listed status** lets ops hide products that were delisted on purpose (60 of 497 products, 2026-12-30), while "Not listed + Out of stock" finds new products waiting for their first delivery.
- Not added: **Category** (ops don't order by category), Applicable species and Package details (they don't help with stock). There is no supplier filter because supplier isn't a product field; it's only stored on inbound records. Brand stands in for it.
- All filters and the search apply together (AND).
- Changing any filter goes back to page 1 and keeps the current sort (AB-137).
- Filters are kept in the page URL, so refresh, Back and a shared link show the same list. An unknown or invalid value in the URL is ignored and its default is used.
- **Every path that redraws the list keeps the filters, sort and page:** the pager, browser Back, opening and closing the drawer, and coming back from bulk purchase inbound or a movements page. If the kept page is now past the end, the list shows the last page that has rows.
- **After a drawer action the row stays where it is** (Hex, 2026-12-30). A purchase inbound, return inbound, write-off or stocktake updates that row's numbers and badge and the summary cards. The row doesn't move or disappear, even if it no longer fits the sort or the filter, so ops can go on with the next row without clicking the wrong one. The list is sorted and filtered again on refresh, on changing page, or on changing a filter or the sort. After a bulk import the whole list is reloaded.
- **The summary cards follow the search, Brand and Listed status** (Albar, 2026-12-22): with Brand = Royal Canin they show Royal Canin's out-of-stock, low-stock and locked numbers, so the card answers "how many are low?" for what Dina is working on. This differs from Product management, whose summary stays shop-wide. They **don't follow Stock status**: otherwise, picking Low stock would turn the other two cards to 0. When the search, Brand or Listed status is on, the cards say "For the current filters" `[DESIGN]`.
- **How the numbers look** (Albar, 2026-12-23): the three cards become one strip attached to the top of the table, with "For the current filters" at its left. **Available stock** is larger and bold: amber when the Status badge is Low stock, red when it is Out of stock, normal text colour when In stock. The three stock columns are right-aligned. Columns, their order, the red rows and the Status badges don't change.
- An empty result shows "No SKUs match these filters" with a **Clear filters** link. Clear filters resets the search and all filters and goes to page 1; the sort stays.

**AC1** Brand = Royal Canin lists only SKUs of products whose brand is Royal Canin (in any upper / lower case).
**AC2** Brand = Royal Canin + Stock status = Low stock lists only low-stock Royal Canin SKUs. The Low stock card then shows the number of low-stock Royal Canin SKUs, and the Out of stock card the out-of-stock Royal Canin SKUs. With only Stock status on, the cards show the whole shop and have no "For the current filters" label. With no filter, the cards show the whole shop as today.
**AC3** Searching "catto" (or " catto ") lists every Catto SKU. Searching a SKU code, including one with "_" or "-", lists that SKU.
**AC4** Dina filters, then refreshes the page. The same filters are still applied.
**AC5** Dina filters by Brand and goes to page 2. After closing the drawer, and after browser Back, the list still has her filter, sort and page.
**AC6** Filters that match nothing show the empty message, and Clear filters shows the full list with the sort kept. Listed status = Not listed + Stock status = Out of stock lists only not-listed SKUs with no stock.
**AC7** A SKU whose product has no brand, or has "No Brand" typed as its brand, appears under Brand = (No brand), and the dropdown has no separate "No Brand" option. A URL with an unknown sort or stock value shows the default. When Dina refreshes the last page and it no longer has rows, the list shows the new last page.
**AC46** On the inventory list, the Available stock of a Low stock SKU is bold amber, of an Out of stock SKU bold red, and of an In stock SKU bold in the normal text colour. The colour always matches the Status badge on the same row.
**AC50** Stock status = Low stock, sorted by Available stock. Dina receives 50 units of the first SKU in the drawer. The row stays first and shows the new stock with the In stock badge, and the Low stock card goes down by 1. After a refresh the SKU is no longer in the list.

### AB-137: Inventory list — sorting

- Three column headers become sortable: **Product**, **Actual stock**, **Available stock** (Albar, 2026-12-22). **Available stock** is the restock column (lowest first = most urgent). **Actual stock** gives a different order from Available once orders hold stock, and shows where the most units are. It isn't a count sheet: units that are paid but not shipped are already taken off (§3). **Product** A–Z matches Product management.
- Not sortable: Variant, Status (follows the stock it's based on) and **Locked stock** (the locked total was 0 on 2026-12-22, so sorting by it would show nothing; stuck locks are a bug to fix, not a list to sort).
- **Clicking a header:** 1st click ascending, 2nd descending, 3rd back to the default order. One column at a time. Same markers as Product management: ▲ / ▼ on the sorted header, a faint ⇅ on hover on the others `[DESIGN]`.
- **Default order** (nothing sorted): as today (§4).

| Column | Ascending | Ties (in both directions) |
|---|---|---|
| Product | A → Z by product name, ignoring case | Variants of one product stay together, in their default order; two products with the same name are kept apart by product |
| Actual / Available stock | Lowest first | Product A → Z |

- Sorting covers **all pages** (server-side) and works with every filter and the search.
- Changing the sort goes back to page 1. The sort is kept in the URL with the filters.
- Known limit: if orders or inbounds change stock while ops page through a stock-sorted list, a row can move between pages. Refreshing shows the current order.

**AC8** With nothing sorted, the order is the same as before 1.6.4.
**AC9** Dina clicks Available stock once: lowest first across all pages (the first row of page 2 is ≥ the last row of page 1). Second click: highest first. Third click: default order. Rows with the same stock are in Product A → Z order in both directions.
**AC10** Sorting by Product puts "Whiskas" and "whiskas" next to each other, and keeps each product's variants together.
**AC11** Yoga is on page 3, sorted by Actual stock. He changes the Brand filter: he's back on page 1, still sorted by Actual stock.

### AB-138: Bulk purchase inbound

**Entry point**

- Two buttons in the Inventory page header: **Bulk purchase inbound** and **Bulk inbound records** (AB-149).
- Bulk purchase inbound is visible with `shop.inventory_edit` **and** `shop.cost_edit`, the same permissions as the single purchase inbound in the drawer. `shop.cost_view` isn't needed (Albar, 2026-12-23). No new permission: today the roles 电商运营 (e-commerce ops) and 产品专员 (product specialist) have both; 运营主管 (ops manager) doesn't. The template download, the preview and the confirm each check the same permissions on the server.
- **An account without `shop.cost_view`** can do the whole import, but never sees the SKU's current cost price: the template has no Current cost price column, and the preview has no cost-change warning, filter or count. The costs typed in the file and the total cost are shown, because they come from the uploader's own file. Consequence: a mistyped price is only pointed out to these accounts when it is not below the selling price or is under 20% of it, so imports of restocked SKUs are safer with `shop.cost_view`.
- It opens the same two-step dialog as "Fill package details in bulk" `[DESIGN]`:
  1. **Download template:** **SKUs in the current filter** (AB-136) or **All SKUs**. The default is the current filter when any filter or the search is on, and All SKUs when none is (Albar, 2026-12-22), so a filtered list never turns into a 910-row file by accident. If the current filter has no SKUs, that option is disabled with "No SKUs in the current filter".
  2. **Upload the filled-in file** → preview → confirm.

**Template** (xlsx, one row per SKU, admin language for headers and the How to fill sheet):

| Column | Editable | Notes |
|---|---|---|
| SKU ID | No | The matching key, written as a text cell. Rows are matched by it, never by SKU code, so the 341 SKUs without a code can be received too |
| Product name, Variant, SKU code | No | For people to read. Ignored if edited, but used to catch a misaligned sheet (see Preview) |
| Current cost price (Rp) | No | Ignored if edited. Empty if the SKU has none. Left out for accounts without `shop.cost_view` |
| Actual stock (at download) | No | Ignored if edited |
| Quantity | Fill | Text cell. Positive whole number |
| Purchase order no. | Fill | Text cell. Required when Quantity is filled. ≤ 64 characters. Any delivery reference counts: PO, invoice or delivery note number. If the supplier gives none, use `SUPPLIER-YYYYMMDD` (e.g. `ACIS-20261222`), as the How to fill sheet says. Several rows can share one number (one delivery, many SKUs) |
| Cost price (Rp) | Fill | Text cell. The unit cost of this delivery. Required when Quantity is filled, ≥ 0, whole rupiah (see Reading the cells) |
| Supplier | Fill | Optional, ≤ 200 characters, as in the drawer |
| Inbound date | Fill | Optional. Empty = the confirm date (Jakarta time) |

- The fill-in columns use the drawer's own labels (Quantity, Purchase order no., Supplier, Cost price, Inbound date), so ops see the same words in both places. The PRD calls the Cost price column "unit cost" to tell it apart from the SKU's current cost price.
- Columns are found by header name, in any of the three admin languages, so a file downloaded in one language can be uploaded in another.
- **Which rows count:** a row with a Quantity is received. A row with no Quantity and no Cost price is skipped, even if Purchase order no., Supplier or Inbound date are filled, because ops fill those down the whole column (Albar, 2026-12-22). A row with a Cost price but no Quantity is an error (a forgotten quantity).
- **Limits:** ≤ 2,000 rows that are received, ≤ 5 MB, xlsx only. Skipped rows don't count, so the All SKUs template stays usable as the shop grows.

**Reading the cells**

- Number cells are read as numbers. Text cells: "Rp" and spaces are removed, and "." is removed only where it separates thousands (1 to 3 digits, then groups of exactly 3), so "Rp 55.000" and "55000" both mean 55,000. Any other ".", such as "55.5" or "5.0", and any "," is an error. A number cell holding 5.0 counts as 5; a formula counts as its value; a cell with only spaces counts as empty.
- **Quantity and Cost price are text cells in the template.** Otherwise Excel with English settings turns a typed "55.000" into the number 55, and "1.000" units into 1, and the system can't tell.
- Inbound date must be an Excel date cell or text in `YYYY-MM-DD`. Any other text (e.g. "05/12/2026", which could be 5 Dec or 12 May) is an error.

**Rules** (Hex, 2026-12-30):

| # | Topic | Rule |
|---|---|---|
| 1 | Same SKU on several rows | Allowed: one inbound record per row. Within the file, the cost price comes from the row with the **latest inbound date** among the rows with a cost above 0 (an empty date counts as the confirm date); if the dates are equal, the row further down the sheet wins |
| 2 | Inbound date | **No future dates** (Jakarta time). Past dates are allowed, but a date before the SKU was created gets a warning |
| 3 | Supplier | Optional, as in the drawer |
| 4 | Cost-change warning | Any difference from the current cost price, with old → new and the % change |
| 5 | Template scope | All SKUs, or SKUs in the current filter |
| 6 | Drawer also overwrites the cost price | Yes (see below) |
| 7 | Limits | ≤ 2,000 received rows, ≤ 5 MB, xlsx only |

Two more rules: a possible double receipt is a **warning only**, for a single row and for a whole file uploaded twice, because one PO can arrive in two parts; and a confirmed import **can't be undone** in 1.6.4 (§6).

**Cost price overwrite: only by the newest delivery** (Hex, 2026-12-30)

- A purchase inbound (bulk or drawer) sets the SKU's cost price only if its inbound date is **on or after the SKU's latest existing purchase inbound date**. An older delivery entered late still adds its stock, but leaves the cost price as it is, so a late entry can't roll a newer cost back.
- **Rp 0 is allowed and never changes the cost price** (Hex, 2026-12-30), in bulk or in the drawer. The stock is added and the inbound record keeps Rp 0, but the SKU's cost price stays as it is. Ops can receive goods before they know the cost without erasing a real one.
- For the same reason, purchase inbounds at Rp 0 don't count when looking for the latest existing one. Example: stock received on 20 Dec at Rp 0 doesn't stop a delivery dated 15 Dec with a real cost from setting the cost price.
- Only inbound dates are compared. A cost price typed on the product page has no inbound date, so the next inbound that passes the rule replaces it. In bulk, the cost-change warning shows this before confirming.

**Errors** (any error blocks the whole import):

- SKU ID not found, on a row that has a Quantity or a Cost price. Other rows with an unknown SKU ID are skipped.
- Quantity not a positive whole number.
- Cost price filled but Quantity empty.
- Purchase order no. missing or over 64 characters, or Supplier over 200 characters.
- Cost price missing, negative or not a whole number.
- Inbound date in the future, not a date, or in an unclear format.
- No row has a Quantity.
- The file isn't the template (headers missing), is over 5 MB, has more than 2,000 received rows, or isn't an xlsx file.

**Preview** (nothing is written yet):

- Summary: **{n} inbound records · {s} SKUs · {q} units · total cost Rp {sum of quantity × unit cost}**, plus {e} error rows, {d} possible duplicates, {w} cost changes, {o} Rp 0 costs, {z} placeholder costs, {l} low costs and {k} skipped rows.
- **Layout** (Albar, 2026-12-23): the rows are listed in the same dialog, made wider, with Row, Product · Variant, SKU code, Quantity, Purchase order no., Inbound date and Cost price. A row's warnings sit under its product name. The list scrolls inside the dialog; the totals, filters and buttons stay in view. The four totals are shown as large numbers with their label underneath, and the kind of warning is bold in each filter.
- **The cell with the problem is marked yellow** (Albar, 2026-12-23), so ops see what to check:

| Warning | Marked cell |
|---|---|
| Possibly already received | Purchase order no. |
| Row doesn't match its SKU ID | Product · Variant |
| Cost change, Rp 0 cost, Looks like a placeholder, Cost looks too low | Cost price |
| Same SKU on several rows | SKU code (Product · Variant if the SKU has no code) |
| Older than the latest inbound, Date before the SKU was created | Inbound date |

- Error rows are listed with row, column, the value typed and the reason. While there are errors, the summary counts only the rows without errors, and warnings are shown after the errors are fixed (Albar, 2026-12-23). If there is any error, **Confirm** is disabled and the banner says to fix the file and upload again.
- Warnings don't block. The preview has a set of filters, which wrap onto a second line when needed: **All** plus one "Show … only (n)" filter per kind, for all nine kinds. A kind with 0 rows isn't shown (Albar, 2026-12-23). The kinds:
  - **Possibly already received** (listed first): this SKU already has a purchase inbound with the same purchase order no. (compared ignoring case and spaces). The warning shows how many times and how many units, and the date and person of the latest one. If an earlier **confirmed** import had exactly the same received rows (SKU ID, quantity, purchase order no., cost and date), a banner at the top says "This file was already imported on {date} by {name}". Re-saving the file in Excel doesn't hide it.
  - **Row doesn't match its SKU ID** (listed first): the row's product name or variant differs from the SKU ID's current values, which usually means the sheet was sorted out of line.
  - **Cost change:** product · variant, current cost → new cost, ± %. Sorted by the size of the change (absolute %), largest first, so typos are at the top. Shown only for the row that sets the cost price; other rows of the same SKU are marked "Not applied". A SKU whose current cost price is empty or 0 gets its cost filled in with no cost-change warning.
  - **Same SKU on several rows:** names the rows and says which row sets the cost price. If every row costs Rp 0, it only names the rows.
  - **Older than the latest inbound:** this row's date is before the SKU's latest purchase inbound with a cost above 0, so it adds stock but doesn't change the cost price.
  - **Rp 0 cost** (Hex, 2026-12-30): the row is marked "Not applied", and the warning says: "Cost is Rp 0, so the cost price isn't changed. If this SKU has no cost price yet, orders placed before you add one keep a cost of Rp 0 and can't be corrected later." The text is the same for every account, so it doesn't reveal whether the SKU has a cost price.
  - **Looks like a placeholder:** the cost price is equal to or higher than the SKU's base selling price (skipped when the SKU has no selling price). It's usually not a real cost, but it does become the cost price if confirmed, and would go straight into the margin report.
  - **Cost looks too low** (Hex, 2026-12-30): the cost price is above 0 but under 20% of the SKU's base selling price (skipped when the SKU has no selling price), which usually means missing zeros. Of the 690 SKUs in stock with a cost price, none is under 20% today.
  - **Date before the SKU was created:** usually a typo in the year.
- **Row order under All** (2026-12-30): rows with a warning come first, grouped in the same order as the filters; a row with several warnings goes in the first group it belongs to. Within a group: cost changes by size, the others by row number. Rows with no warning follow, by row number. A row's own warnings are written in the same order. Without `shop.cost_view`, cost changes don't affect the order: a row whose only warning would be a cost change counts as having none, so its position doesn't give the change away.

**Confirm**

- **Confirm import** re-checks permissions, re-reads and re-checks the file, and **runs the duplicate check again**. If new "possibly already received" matches have appeared since the preview (e.g. someone else confirmed the same delivery), it stops and shows the preview again. Otherwise it writes everything in one transaction: all rows or nothing.
- **Each row = one purchase inbound record**, created through the same logic as the drawer: actual stock + quantity, a `PURCHASE_INBOUND` movement with before / after stock, purchase order no., supplier, unit cost, date and operator.
- **Cost price:** set from the row chosen by rule 1, if the overwrite rule above allows it.
- **Stock that changed after the preview:** no conflict. Inbound only adds, and before / after stock is taken at confirm time. The "Actual stock (at download)" column is just a reference.
- Confirm runs once per preview: a double-click, a resubmit or a retry after a timeout returns the result of the first confirm and doesn't receive the goods twice. If the confirm fails and nothing is written, the same preview can be confirmed again. A preview older than 30 minutes asks to upload again `[DEV]`.
- Done: green bar "Received {n} inbound records ({q} units). Cost price updated for {c} SKUs." ({c} = SKUs whose cost price value changed, including first fills), with a link **View this import** to its page (AB-149). The inventory list behind the dialog keeps its filters, sort and page.
- No result file to download: the import's page (AB-149) holds the records and ops keep their own file.

**Single purchase inbound (drawer) also updates the cost price**

- From 1.6.4, every purchase inbound, single or bulk, can overwrite the SKU's cost price with its unit cost, under the same newest-delivery and Rp 0 rules (Hex, 2026-12-30).
- The drawer shows a note under the cost field: "This becomes the SKU's cost price. 0 leaves it unchanged; if there is no cost price yet, orders placed until you add one keep a cost of Rp 0." When the SKU already has a cost price, the first sentence ends with "(now Rp {old})" `[DESIGN]`. Recording an inbound doesn't need `shop.cost_view`, so accounts without it see the note without "(now Rp {old})", never the old cost (Albar, 2026-12-23).
- **The drawer also refuses future inbound dates** (Hex, 2026-12-30), in purchase inbound and return inbound: "Date can't be in the future". Without this, a typo such as 2036 would make every later delivery look older, and the cost price would never update again. An empty date is saved as today's date in **Jakarta time**, in the drawer and in bulk.
- The drawer has no other new checks: no placeholder, low-cost or duplicate warning.

**Return inbound: where its cost comes from** (Hex, 2026-12-30)

- It uses the unit cost of the purchase inbound with the **latest inbound date and a cost above 0**; if two have the same date, the one entered last. Today it takes the one entered last, so an old delivery entered late, or a Rp 0 one, would give returns a wrong cost.
- **It is never refused for a missing cost** (Hex, 2026-12-30). If the SKU has no purchase inbound with a cost above 0, it uses the SKU's current cost price; if that is empty too, Rp 0.
- This applies everywhere stock is put back: return inbound in the drawer, cancelling a paid order (full or partial), goods coming back from a cancelled order, a return that passes inspection, and a refund before shipping. So a missing cost no longer blocks a cancellation or refund.
- A return inbound never changes the SKU's cost price. The hint on the drawer's Return inbound tab is updated (§9).

**Audit log** (the cost never appears in the audit log; the existing rule stays):

- One entry per import: who, when, file name, number of records, SKUs and units. **No costs, no total cost.**
- One entry per inbound record, the same as the drawer's (no cost), with the import's batch ID.
- One entry per SKU whose cost price changed ("cost price updated by purchase inbound"), **without the old or new value**. The same applies to the drawer. The existing `SHOP_PRODUCT_COST_UPDATED` event carries no value and can be reused.

**Reminder for ops and finance**

- Bulk inbound improves the margin report only if ops have the **real supplier cost** when stock arrives. Get each supplier's cost list before receiving. This isn't a condition for the release.

**Side effects to know**

- **Which orders change.** Orders placed from V1.6.2 on keep the cost price of the moment they were placed, so a new cost price only affects later orders. Older orders have no stored cost and use today's cost price, so their margin moves when the cost price changes. This already happens when someone edits the cost on the product page.
- **Low-margin reminder and Deal zone candidates** read the cost price too, so an inbound can add or remove a product there. Nothing is changed automatically.

**AC12** An account missing `shop.inventory_edit` or `shop.cost_edit` doesn't see Bulk purchase inbound, and calling the download, preview or confirm directly is refused. An account that loses a permission between preview and confirm can't confirm.
**AC13** With no filter, Dina downloads All SKUs: one row per SKU (910 today) with SKU ID, product name, variant, SKU code, current cost price and actual stock filled in, and the five inbound columns empty. With Brand = Royal Canin, the download defaults to only Royal Canin SKUs. With Listed status = Not listed + Stock status = Out of stock, it defaults to only those SKUs. With a filter that matches nothing, the current-filter option is disabled.
**AC14** A SKU without a SKU code is in the template and can be received.
**AC15** Dina fills 60 rows and leaves the rest empty. The preview shows 60 records, the sum of the quantities and the total cost. After confirm, 60 `PURCHASE_INBOUND` movements exist, each SKU's actual stock went up by its quantity, and each SKU's cost price equals its unit cost.
**AC16** A row's cost is Rp 55.000 and the SKU's current cost price is Rp 52.000: the preview shows "Rp 52.000 → Rp 55.000, +5.8%". A SKU whose cost price is empty or 0 gets no cost-change warning, and after confirm it has the new cost. A row with cost Rp 0 shows the Rp 0 warning. A row with a cost equal to or above the SKU's base selling price shows a placeholder warning; a SKU with no selling price gets none. The import can still be confirmed; the Rp 0 row leaves the cost price as it was and is marked "Not applied".
**AC17** Show cost changes only (3) shows just the 3 warning rows, largest absolute % change first.
**AC47** Each warning marks its cell as in the table above. A row with three warnings (already received, older date, cost Rp 0) has three marked cells: Purchase order no., Inbound date and Cost price. A row without warnings has none.
**AC18** The same SKU is on three rows: 10 Dec (Rp 50.000), 15 Dec (Rp 53.000) and an empty date. Three records are created; the cost price comes from the empty-date row (the confirm date is the latest), and the other two rows are marked "Not applied" in the preview. With two rows on the same date, the row further down the sheet sets the cost price.
**AC19** A SKU's latest purchase inbound is dated 20 Dec at Rp 60.000. A row dated 5 Dec at Rp 50.000 adds its stock, shows "Older than the latest inbound", and the cost price stays Rp 60.000.
**AC48** A SKU's cost price is Rp 52.000. A purchase inbound at Rp 0, in bulk or in the drawer, adds the stock, and the cost price stays Rp 52.000 with no cost-updated audit entry. A SKU with no cost price whose latest inbound is dated 20 Dec at Rp 0 receives a row dated 15 Dec at Rp 50.000: the cost price becomes Rp 50.000, with no "Older than the latest inbound" warning.
**AC49** Dina's account has `shop.inventory_edit` and `shop.cost_edit` but not `shop.cost_view`. She sees Bulk purchase inbound; her template has no Current cost price column; her preview shows her own costs and the total cost, but no cost-change warning, filter or count. She can confirm, and the cost prices are updated as usual. In her preview, a row whose only issue is a cost change is listed with the rows that have no warning.
**AC20** A row with a future inbound date, a row with quantity "-5", a row with a quantity but no purchase order no., and a row with a cost price but no quantity each show an error with row and column, and Confirm is disabled. Rows with only Purchase order no. and Supplier filled (filled down) are skipped without an error.
**AC21** Changing the Product name column of a row doesn't rename anything. When Quantity is sorted on its own so it no longer lines up, the affected rows show "Row doesn't match its SKU ID". A row with a Quantity and a SKU ID that doesn't exist is an error; the same row without a Quantity and Cost price is skipped.
**AC22** Three rows share purchase order no. "PO-ACIS-1215": three records, each with that number. A row with purchase order no. "ACIS-20261222" (no number from the supplier) is accepted.
**AC23** "Rp 55.000" in a text cell and 55000 in a number cell are both read as Rp 55,000; "55,5", "55.5" and "5.0" in text cells are errors. In a freshly downloaded template opened in Excel with English settings, typing 55.000 as the cost and 1.000 as the quantity is read as 55,000 and 1,000. An Excel date cell and "2026-12-05" are accepted; the text "05/12/2026" is an error. A date in 2016 for a SKU created in 2026 shows "Date before the SKU was created".
**AC24** A file with 2,001 received rows, over 5 MB, or not an xlsx is rejected before the preview with the reason. An All SKUs template with more than 2,000 rows but fewer than 2,000 quantities is accepted. A file downloaded in English and uploaded with the admin in Indonesian is accepted.
**AC25** One record fails during confirm: nothing is written (no movement, no stock change, no cost change), Dina is asked to try again, and confirming the same preview again works.
**AC26** Double-clicking Confirm import, or retrying after the page timed out while the server finished, receives the goods once and shows the first result.
**AC27** Uploading the same file again after it was confirmed, even after re-saving it in Excel, shows the "already imported" banner and a "Possibly already received" warning on every row; it can still be confirmed. A second delivery of the same PO with a different file shows the row warnings only. If Yoga confirms a delivery while Dina has its preview open, Dina's confirm stops and shows the preview again with the new warnings.
**AC28** An order locks 2 units of a SKU between preview and confirm. The confirm still goes through. The movement's "before" is the actual stock at confirm time.
**AC29** After an import, the audit log has one import entry, one entry per inbound record and one per changed cost price, all with the same batch ID, and **none of them shows a cost or total cost**. The Done message's {c} equals the number of cost-price audit entries.
**AC30** A single purchase inbound in the drawer with cost Rp 40.000 and today's date sets the SKU's cost price to Rp 40.000 and writes a cost-updated audit entry without the value. The note under the cost field shows "(now Rp {old})" only when the SKU already has a cost price and the account has `shop.cost_view`.
**AC31** A SKU has two purchase inbounds: dated 20 Dec at Rp 45.000, then one entered later but dated 5 Dec at Rp 40.000. A return inbound takes Rp 45.000. The same if the later one is dated 22 Dec at Rp 0. A SKU whose only purchase inbound is at Rp 0, or that has none, uses its current cost price; with no cost price either, the return is recorded at Rp 0. The SKU's cost price doesn't change in any of these cases.
**AC32** After the import, the stock value uses the new cost prices. An order placed after the import stores the new cost; an order placed from V1.6.2 on but before the import keeps its old one.
**AC51** In the drawer, a purchase inbound or return inbound dated tomorrow (Jakarta time) is refused and nothing is written. With the date left empty at 06:30 Jakarta time on 5 Jan, the movement is dated 5 Jan, in the drawer and in bulk.
**AC62** An order contains a SKU that was only ever stocked through stocktake. Cancelling the whole order for being out of stock, cancelling one line, and passing the inspection of a return each go through: the stock goes up and the refund continues.
**AC63** A SKU sells for Rp 100.000. A row with cost Rp 19.999 shows "Cost looks too low", is counted and has its own filter; Rp 20.000 doesn't. A row at Rp 0 shows only the Rp 0 warning, and a SKU with no selling price gets neither price warning. The import can still be confirmed.
**AC52** A row at Rp 0 shows the Rp 0 warning and "Not applied", with the same text for accounts with and without `shop.cost_view`. The import can be confirmed.

### AB-149: Bulk inbound records

A read-only page to look back at what each import contained (Hex, 2026-12-30).

- **Entry points:** the **Bulk inbound records** button on Inventory, and **View this import** after a confirm.
- **Permission:** the same as the Inventory page (`shop.inventory_view` or `shop.inventory_edit`). Costs and total cost are shown only with `shop.cost_view`; without it, those columns aren't sent to the page.
- **List:** one row per confirmed import, newest first, 20 per page, with a total count.

| Column | Content |
|---|---|
| Time | Confirm time, Jakarta |
| Operator | Who confirmed it |
| File name | As uploaded |
| Purchase order no. | The first one, plus "+{n}" when there are more |
| Supplier | The first one, plus "+{n}"; "—" when empty |
| Records · SKUs · Units | Three numbers |
| Total cost | Only with `shop.cost_view` |

- **Search and filter:** one search box (purchase order no., product name or SKU code; contains, ignoring case and spaces at the ends) and a date range on the confirm time. Both are kept in the URL.
- **One import:** clicking a row opens its page `[DESIGN]`: the same totals on top, then its records in file order, 50 per page: Product · Variant, SKU code, Quantity, Purchase order no., Supplier, Inbound date, and Cost price with "Applied" or "Not applied" under it. The cost price and that status only with `shop.cost_view`. Clicking a record opens that SKU's movements page.
- **What it shows is what was imported.** Product name, variant and SKU code are stored with the import, so later renames don't change it. (SKUs can't be deleted today; if that is added later, the record stays and has no link.)
- **Not included:** single inbounds from the drawer (they are on the SKU's movements page), previews that were never confirmed, and failed imports. No edit, undo or export.
- **Empty states:** no import yet: "No bulk imports yet"; nothing found: "No imports match" with **Clear filters**.

**AC53** After Dina confirms 60 rows, View this import opens a page with those 60 records and the same totals as the preview. The import is first in the list.
**AC54** Searching the purchase order no. "po-acis-1215", or the name of a product in the import, finds it. A date range that excludes its confirm date doesn't. An import confirmed at 00:30 Jakarta time on 5 Jan is found under 5 Jan.
**AC55** An account with `shop.inventory_view` only can open both pages and sees no unit cost, no total cost and no "Applied" / "Not applied". An account with neither inventory permission is refused.
**AC56** Renaming a product or variant after the import doesn't change what its page shows. A failed confirm and a preview that wasn't confirmed don't appear in the list. A double-clicked confirm appears once.

### AB-139: Product image upload rule (admin)

**Decided** (Hex, 2026-12-30): shape never blocks an upload, because the App decides how to show it. What is checked is whether the image is sharp enough, and very large images are made smaller before they are stored.

**Where:** the product edit page (chosen files, pasted images and keys typed under "Enter object keys directly"), bulk-create step 1, and every other path that saves a product image (lookup 1). A typed key that is already on the product isn't checked again, and a typed key is only checked, not scaled down. If it is rejected on Save, the page comes back with the "Enter object keys directly" block open, the reason under the box and everything typed kept; a typed key gets no reminders. Reordering isn't an upload. Banner, post and other images are not affected.

**The feed's crop reminder is no longer shown for product images.** The reminders below replace it. Every other upload that uses the same service keeps it.

**The rule** (on the server, from the image's real width and height after applying its rotation, in this order):

| Step | Rule | Result |
|---|---|---|
| 1. File | jpg / png / webp, ≤ 10 MB, as today. Its size must be readable | Otherwise **rejected** |
| 2. Scale down | Longer side over **2400 px** | Scaled to 2400 px, same ratio, and re-compressed. Only the smaller version is stored. Smaller images are never enlarged |
| 3. Sharpness | Shorter side, after step 2 | Under **800 px**: **rejected**. If it was 800 px or more before step 2, the message says the image is too long or too wide instead (the longer side can be at most 3 times the shorter one). 800 to 1199 px: accepted with a reminder. 1200 px or more: accepted |
| 4. Shape | Ratio between **3:4 and 4:3** (0.75 to 1.34, both included) | Inside: accepted. Outside: accepted with a reminder that it will be cropped |

- **Why these numbers:** a phone screen is about 1080 to 1290 px wide, so 1200 px fills the detail page sharply and 800 px is slightly soft. 2400 px stays sharp at 2× zoom.
- A reminder doesn't need a click. It stays under the image until the image is removed or the page is saved. An image can have both reminders.
- A permanent hint under the upload: "Square or 4:3 landscape works best. Shorter side at least 800 px, 1200 px or more recommended. Keep important text at least 15% away from the top and bottom, and out of the top left and top right corners, where the App's buttons sit. Portrait images lose about a fifth at the top and at the bottom."
- **Bulk-create:** a rejected image isn't added to its folder; the folder's other images still upload, as already happens with files that are too large or the wrong type. The upload result lists rejected files in the red box and, below it, accepted images with a reminder in an amber box titled "Uploaded, but not ideal:"; both give folder and file name. The pre-filled template uses the folder's first accepted image as the main image. **A folder with no accepted images still shows** (new; Hex, 2026-12-30), with "0 images" and "No main image", so ops notice the product that is missing its images. Today such a folder disappears from the page. The existing "main image required" check still applies.
- **Images already uploaded** aren't checked, scaled or changed. A product with an old small image can still be saved.
- **Old main images without a stored size:** before release, a one-off job reads and stores the size of every product main image that has none (172 listed products), so the App knows the height before the image loads. From then on the size is stored on every upload. When a product is saved and its main image has no size (for example an old gallery image moved to first place, or a typed key), the server reads and stores it. If it can't be read, the product is still saved.
- **Old small images:** no feature. Dev gives ops a one-off list of the listed products whose main image is under 800 px (102), and ops replace them over time.

**AC33** 1200 × 1200, 1600 × 1200 and 1200 × 1600 images are accepted with no reminder.
**AC34** A 790 × 790 image is rejected as too small. A 900 × 900 image is accepted with the sharpness reminder; a 2400 × 1200 image with the crop reminder; a 1800 × 900 image with both. A file whose size can't be read is rejected.
**AC35** A 4000 × 3000 image is stored as 2400 × 1800, and a 1000 × 1000 image stays 1000 × 1000. A 1000 × 4000 image would become 600 × 2400 and is rejected with "too long or too wide". A 4000 × 3000 webp is stored as 2400 × 1800 like a jpg. A phone photo stored sideways is measured and shown upright.
**AC36** In bulk-create step 1, a folder has `1.jpg` (600 × 600) and `2.jpg` (1200 × 1200). `1.jpg` is rejected with the reason and the template pre-fills `2.jpg` as the main image. If every image in a folder is rejected, the folder still shows, with 0 images and No main image.
**AC37** A product whose old main image is 500 × 500 can still be saved after changing its name. Uploading another 500 × 500 image is rejected.
**AC38** The hint, reminders and errors are available in Chinese, English and Indonesian. After the one-off job, no listed product is missing its main image size, except those whose file can't be read; these are listed for ops.
**AC60** Dina drags an old gallery image to first place and saves. The product's main image size is stored. The same after typing an existing image key as the main image.
**AC61** A 1000 × 3000 product image shows this PRD's crop reminder only, not the feed's. The same image uploaded for a feed post shows the feed's reminder as before.

### FR-519: Product images on the detail page (App)

**How they are shown** (Hex, 2026-12-30)

- The image fills the full width of the screen, with no bars. Its height follows the image's own ratio, but only between **1.2 and 4:3**, the same idea as feed posts:

| Image | Shown at | Cut off |
|---|---|---|
| Ratio 1.2 to 4:3 | Its own ratio | Nothing |
| Under 1.2 (square, portrait) | 1.2 | Top and bottom, equally. Square: about 8% each. 3:4: about 19% each |
| Over 4:3 (wide) | 4:3 | Left and right, equally. 16:9: about 13% each |

- On a 402-wide phone the area is 302 to 335 high (300 today), so the title and price move down 35 at most. On a 430-wide phone it is 323 to 358 high, so 58 at most; on a 360 × 800 phone it is 270 to 300, so they don't move down.
- **Several images:** the first image sets the height. The others fill the same area, cut around the centre, so the page doesn't jump while swiping.
- **Height before loading:** taken from the stored main image size, which the product detail API now returns. If there is none, or the product has no image, 1.2 is used and the height doesn't change afterwards.
- The area still starts below the status bar. The status bar strip, back and cart buttons, "1/8" counter, and the existing placeholder for a missing or failed image stay as they are.
- **Sold out products:** the overlay looks the same but no longer blocks touch, so the images can be swiped and opened like any other (Hex, 2026-12-30). Today it covers the image area and, from the code, catches every tap and swipe.
- **The area is never higher than 40% of the screen height** (without the status bar), on every device. Ordinary phones stay under it (about 38%), so nothing changes there. On wide or short screens (unfolded foldables, wide foldables, tablets, split screen) the image is scaled down to fit: same ratio and same crop, centred, with #F8F2FF left and right. It isn't cropped further to fill the width, because a square image would lose up to half.

| Screen (example, dp) | Square image without the limit | With the limit |
|---|---|---|
| 402 × 874 phone | 335 high (38%) | Same |
| 430 × 932 large phone | 358 high (38%) | Same |
| 440 × 700 wide foldable | 367 high (52%) | 280 high, 336 wide |
| 673 × 841 unfolded foldable | 561 high (67%) | 336 high, 404 wide |
| 800 × 1280 tablet | 667 high (52%) | 512 high, 614 wide |

- Folding, unfolding or resizing the window recalculates the height and keeps the current image.

**Tapping an image** opens it full screen, as today, but with the viewer that feed posts use:

- The whole image is shown, uncropped. A blurred small version and a spinner come first, then the sharp image fades in. If it fails, there is a retry.
- It opens on the image that was tapped. After closing, the detail page shows the image the user swiped to.
- Zooming, swiping and closing work as in feed posts.

**Loading**

| Where | Loads |
|---|---|
| Detail page | A 1080 px wide version. It's also the viewer's blurred version, so it isn't downloaded twice |
| Next image | Preloaded, one at a time |
| Full screen | At most 2400 px on the longer side, also for older, larger files |

- Typical size on the detail page goes from about 60 KB to about 80 KB per image.
- Known limit: a very wide image is a little softer, because only the middle of the 1080 px version is visible (16:9: 810 px). 96% of images are square and not affected.
- `lightbox_opened` is sent with a new source value for products, e.g. `product_detail` `[DEV]`.
- Product cards, cart, checkout, orders and review photos don't change.

**AC39** On a 402-wide phone, a product with a square main image shows an area of 402 × 335 with no bars; about 8% is cut at the top and at the bottom. Tapping shows the whole image.
**AC40** On the same phone, a 1600 × 1200 main image shows whole at 402 × 302; a 16:9 one is also 402 × 302, cut left and right; a 3:4 one is 402 × 335.
**AC41** A product's first image is 4:3 and its second is square. Swiping between them doesn't change the height or move the title.
**AC42** On a slow connection, tapping shows the blurred image and a spinner at once, never a plain black screen, then the sharp image. In airplane mode, an image that isn't loaded yet offers a retry, which works once the connection is back.
**AC57** The detail page requests 1080 px versions, and opening the viewer doesn't request that version again. Opening a product with 9 images requests only the first and second. An old 2829 px image is requested at 2400 px at most.
**AC58** A product with no image, or whose image fails, shows the existing placeholder at ratio 1.2. The back and cart buttons, and counter work as before.
**AC64** On a sold out product with several images, the overlay is shown as before, swiping changes the image, and tapping opens the full screen view.
**AC59** On a 360 × 640 phone, the area is at most 256 high, and the title and price are visible without scrolling. The same on the wide foldable, unfolded foldable and tablet in the table above, with the sizes listed there. Unfolding the phone on the third image keeps the third image and applies the new size.

### Cross-cutting checks

**One Indonesian word per term in the admin** (Hex, 2026-12-30). The live admin uses two Indonesian words for cost price ("Harga modal" and "Harga beli") and for sold out ("Stok habis" and "Habis"). This PRD uses "Harga beli", "No. PO" and "Habis", and the live admin text is changed to match. The keys are in Appendix A. Chinese keeps the live words (库存紧张 / 有货); English doesn't change.

**AC43** All new admin text is available in Chinese, English and Indonesian and follows the admin language switch (§9). The App item adds no text.
**AC44** Filters, sorting and bulk inbound work for a super admin with no explicit permissions, as the rest of the admin does.
**AC65** In Indonesian, the inventory list and drawer, product page, permission names, product export and Deal zone say "Harga beli", "No. PO" and "Habis"; "Harga modal" and "No. pembelian" no longer appear anywhere in the admin. An xlsx template filled in Indonesian is still recognised.
**AC45** A SKU's current cost price (the template's Current cost price column, the old cost and % in the preview, and the drawer's "(now Rp {old})") is only shown to accounts with `shop.cost_view`. The costs and total cost of the uploaded file are shown to whoever uploaded it.

## 6. Non-goals

These go to the Roadmap backlog if wanted.

- Bulk return inbound, bulk write-off or bulk stocktake.
- Editing stock numbers directly.
- Weighted average cost, or changing the cost already stored on past orders.
- Matching rows by SKU code without the template.
- A result file after the import, or exporting an import's records.
- A placeholder, low-cost or duplicate warning in the drawer.
- A bulk way to set cost prices without receiving stock. The 151 SKUs with stock but no cost price keep a cost of 0 until they get a delivery with a real cost or are edited on the product page.
- Undoing a confirmed import. To correct a bad import: stocktake each wrong SKU's stock, and fix its cost price on the product page. The wrong inbound records stay, and return inbound uses their cost until a purchase inbound with the same or a later date and a cost above 0. Revisit if the corrections counter-metric (§7) is high after the first 60 days.
- New columns on the inventory list (brand, category, SKU code).
- Category or supplier filters on the inventory list.
- Clicking a summary card to filter the list.
- A crop tool in the admin, or removing white backgrounds inside photos.
- Scaling down or replacing images uploaded before 1.6.4 automatically.
- Keeping images on the phone after the App is closed, or a smaller image format. Both affect every image in the App.
- The web shop's product page. It has its own image layout and shows images whole; it benefits from the upload rule without any change.

## 7. Success

**Goal measured:** **ease for ops** is the main goal, because it's what was asked for ("change stock in bulk"). It matters to the business because ops time is a cost and faster receiving puts new products on sale sooner (§1). **Correct cost data** is the main side benefit and is tracked too.

| Role | Metric | Definition | Baseline | Check at |
|---|---|---|---|---|
| **Main** | Share of new stock received through bulk inbound | Units added through bulk purchase inbound ÷ all units added (purchase inbound, single or bulk, + stocktake increases), per month. Ops can already add stock with stocktake; if bulk inbound isn't easier, they will keep using stocktake. Stocktake increases also include count corrections, so this share is a floor | 0% (no bulk inbound yet) | 14 days, then monthly |
| Supporting | SKUs per import | Average rows received per confirmed bulk import. Each import replaces that many drawer forms | — | Monthly |
| Supporting | Ops check-in | Ask the ops team after 2 weeks: "Is receiving a delivery faster than before? Can you find what to restock faster?" (also covers AB-136 / AB-137) | — | 14 days |
| **Benefit** | Cost price coverage | SKUs with actual stock > 0 whose cost price is above 0 and below the selling price ÷ all SKUs with actual stock > 0. Placeholder costs don't count | 82% (690 of 841 SKUs with stock; none of the 690 is a placeholder, 2026-12-30) | 60 days |
| Counter | Corrections | SKUs with a write-off or stocktake within 7 days of a bulk inbound ÷ SKUs received by bulk inbound | — | Monthly |

All metrics are **report only** for the first release: there is no history for bulk inbound yet.

Read from the import records and `inventory_movements` (type, quantity, before / after, and the **new batch ID field**, §AB-138 notes in Appendix A). The App item has no metric: QA checks it with AC39–AC42, AC57–AC59 and AC64.

## 8. Open questions

None. All questions from the first draft were answered by Hex on 2026-12-30.

## 9. Copy (zh / en / id)

New text only. Existing labels (Product, Variant, Actual stock, Purchase inbound, etc.) are reused. Rows from the first draft were checked by Albar (2026-12-22 and 23); rows marked ★ were added or changed on 2026-12-30, and their Indonesian has been reviewed too (Hex, 2026-12-30).

| Place | 中文 | English | Bahasa Indonesia |
|---|---|---|---|
| Search placeholder | 搜索商品名或 SKU 编码 | Search product name or SKU code | Cari nama produk atau kode SKU |
| Filter | 品牌 / 上架状态 / 库存状态 | Brand / Listed status / Stock status | Merek / Status aktif / Status stok |
| Filter options | 全部 / 已上架 / 未上架 / 售罄 / 库存紧张 / 有货 | All / Listed / Not listed / Out of stock / Low stock / In stock | Semua / Aktif / Nonaktif / Habis / Stok menipis / Tersedia |
| Brand option | （无品牌） | (No brand) | (Tanpa merek) |
| Empty result | 没有符合筛选条件的规格 / 清除筛选 | No SKUs match these filters / Clear filters | Tidak ada SKU yang cocok / Hapus filter |
| Summary cards, filter on | 按当前筛选 | For the current filters | Sesuai filter |
| Sort tooltip | 点击排序 | Click to sort | Klik untuk mengurutkan |
| Button / dialog title | 批量采购入库 | Bulk purchase inbound | Barang masuk sekaligus |
| Step 1 | 1. 下载模板：全部规格 / 当前筛选的规格 | 1. Download template: All SKUs / SKUs in the current filter | 1. Unduh templat: Semua SKU / SKU sesuai filter |
| Step 1, empty filter | 当前筛选没有规格 | No SKUs in the current filter | Tidak ada SKU di filter ini |
| Step 1 hint | 只填这次到货的规格。没填数量的行会跳过；填了进货价却没填数量算出错。进货价会成为该规格的进货价。 | Fill in only the rows for SKUs that arrived. Rows without a quantity are skipped; a row with a cost price but no quantity is an error. The unit cost becomes the SKU's cost price. | Isi hanya baris SKU yang datang. Baris tanpa jumlah dilewati; baris dengan harga beli tapi tanpa jumlah dianggap error. Harga beli satuan jadi harga beli SKU. |
| Step 2 | 2. 上传文件（填了数量的行最多 2,000 行，不超过 5 MB） | 2. Upload the file (up to 2,000 rows with a quantity, 5 MB) | 2. Unggah file (maks. 2.000 baris berisi jumlah, 5 MB) |
| Upload | 上传并预览 | Upload and preview | Unggah dan pratinjau |
| Template headers | 规格 ID / 商品名 / 规格 / SKU 编码 / 当前进货价（Rp） / 实际库存（下载时） / 数量 / 采购单号 / 进货价（Rp） / 供应商 / 入库日期 | SKU ID / Product name / Variant / SKU code / Current cost price (Rp) / Actual stock (at download) / Quantity / Purchase order no. / Cost price (Rp) / Supplier / Inbound date | ID SKU / Nama produk / Varian / Kode SKU / Harga beli saat ini (Rp) / Stok aktual (saat unduh) / Jumlah / No. PO / Harga beli (Rp) / Pemasok / Tanggal masuk |
| How to fill sheet, notes | 只填这次到货的规格，不要改灰色的列。 / 同一个规格分两批到货时，把那一行复制一份。 / 不要只排序某一列，要排就整张表一起排，否则数字会对到别的规格上。 | Fill in only the SKUs that arrived. Don't change the grey columns. / To receive one SKU in two deliveries, copy its row. / Don't sort a single column on its own. Sort the whole table, or the numbers end up on the wrong SKU. | Isi hanya SKU yang datang. Jangan ubah kolom abu-abu. / Kalau satu SKU datang dalam dua pengiriman, salin barisnya. / Jangan urutkan satu kolom saja. Urutkan seluruh tabel, kalau tidak angkanya masuk ke SKU yang salah. |
| How to fill sheet, column names | 填写说明 / 列 / 怎么填 / 例子 | How to fill / Column / What to write / Example | Cara mengisi / Kolom / Cara isi / Contoh |
| ★ How to fill sheet, columns (Quantity / Purchase order no. / Cost price / Supplier / Inbound date) | 到货件数，正整数。没到货就留空，这一行会跳过。 / 采购单、发票或送货单的号码。供应商没给就写「供应商-年月日」，如 ACIS-20261223。 / 一件的进货价，不带小数。会成为该规格的进货价。还不知道就填 0：库存照加，进货价不变；还没有进货价的规格，补价前的订单会一直按 0 成本算。 / 选填。 / 选填。到货那天，格式 YYYY-MM-DD。留空就是确认入库那天，不能填以后的日期。 | How many units arrived. A positive whole number. Leave it empty if the SKU didn't arrive: the row is skipped. / The PO, invoice or delivery note number. If the supplier gives none, write SUPPLIER-YYYYMMDD. / What you paid for one unit. No decimals. It becomes the SKU's cost price. If you don't know it yet, write 0: the stock is added and the cost price doesn't change. If the SKU has no cost price yet, orders placed until you add one keep a cost of 0. / Optional. / Optional. The day the goods arrived, as YYYY-MM-DD. Empty = the day you confirm. No future dates. | Berapa unit yang datang. Bilangan bulat positif. Kosongkan kalau SKU tidak datang: barisnya dilewati. / Nomor PO, faktur, atau surat jalan. Kalau pemasok tidak memberi, tulis PEMASOK-YYYYMMDD. / Harga beli satu unit. Tanpa desimal. Ini jadi harga beli SKU. Kalau belum tahu, isi 0: stok ditambah, harga beli tidak berubah. Kalau SKU belum punya harga beli, pesanan yang masuk sebelum harga beli diisi tetap dihitung dengan harga beli 0. / Opsional. / Opsional. Tanggal barang datang, format YYYY-MM-DD. Kosong = hari konfirmasi. Tidak boleh tanggal di masa depan. |
| Preview summary | {n} 条入库记录 · {s} 个规格 · {q} 件 · 总成本 Rp {total} | {n} inbound records · {s} SKUs · {q} units · total cost Rp {total} | {n} catatan barang masuk · {s} SKU · {q} unit · total biaya Rp {total} |
| ★ Preview counts | {e} 行出错 · {d} 个可能重复 · {w} 个进货价变化 · {o} 个进货价为 0 · {z} 个疑似占位价 · {l} 个进货价过低 · 跳过 {k} 行 | {e} error rows · {d} possible duplicates · {w} cost changes · {o} Rp 0 costs · {z} placeholder costs · {l} low costs · {k} rows skipped | {e} baris error · {d} kemungkinan duplikat · {w} perubahan harga beli · {o} harga beli Rp 0 · {z} harga beli placeholder · {l} harga beli terlalu rendah · {k} baris dilewati |
| Preview error banner | 有出错的行，改好后重新上传。 | Some rows have errors. Fix them and upload again. | Ada baris yang error. Perbaiki lalu unggah ulang. |
| Preview filters | 只看进货价变化（{n}） / 只看疑似占位价（{n}） / 只看可能重复（{n}） | Show cost changes only ({n}) / Show placeholder costs only ({n}) / Show possible duplicates only ({n}) | Hanya perubahan harga beli ({n}) / Hanya harga placeholder ({n}) / Hanya kemungkinan duplikat ({n}) |
| Preview filters, added 2026-12-23 | 全部（{n}） / 只看对不上的行（{n}） / 只看同一规格多行（{n}） / 只看早于最近入库（{n}） / 只看早于规格创建日期（{n}） | All ({n}) / Show rows that don't match only ({n}) / Show repeated SKUs only ({n}) / Show older deliveries only ({n}) / Show dates before the SKU only ({n}) | Semua ({n}) / Hanya baris yang tidak cocok ({n}) / Hanya SKU berulang ({n}) / Hanya barang masuk lama ({n}) / Hanya tanggal sebelum SKU dibuat ({n}) |
| ★ Preview filters, Rp 0 / too low | 只看进货价为 0（{n}） / 只看进货价过低（{n}） | Show Rp 0 costs only ({n}) / Show low costs only ({n}) | Hanya harga beli Rp 0 ({n}) / Hanya harga beli terlalu rendah ({n}) |
| Warning: cost | 进货价 Rp {old} → Rp {new}（{pct}） | Cost price Rp {old} → Rp {new} ({pct}) | Harga beli Rp {old} → Rp {new} ({pct}) |
| Warning: cost, other rows | 不采用 | Not applied | Tidak dipakai |
| Warning: same SKU | 和第 {rows} 行是同一个规格，进货价按第 {m} 行 | Same SKU as rows {rows}; cost price taken from row {m} (one row: Same SKU as row {rows}; …) | SKU sama dengan baris {rows}; harga beli diambil dari baris {m} |
| Warning: older date | 早于这个规格最近一次入库：只加库存，不改进货价 | Older than this SKU's latest inbound: stock is added, cost price isn't changed | Lebih lama dari barang masuk terakhir SKU ini: stok ditambah, harga beli tidak diubah |
| ★ Warning: Rp 0 | 进货价为 0，不改进货价。如果这个规格还没有进货价，补价前的订单会一直按 0 成本算，之后改不了 | Cost is Rp 0, so the cost price isn't changed. If this SKU has no cost price yet, orders placed before you add one keep a cost of Rp 0 and can't be corrected later. | Harga beli Rp 0, jadi harga beli SKU tidak diubah. Kalau SKU ini belum punya harga beli, pesanan yang masuk sebelum harga beli diisi tetap dihitung dengan harga beli Rp 0 dan tidak bisa dikoreksi. |
| ★ Warning: too low | 进货价过低（不到售价的 20%），请检查是不是少打了 0 | Cost looks too low (under 20% of the selling price). Check for missing zeros. | Harga beli terlalu rendah (di bawah 20% harga jual). Cek apakah ada angka 0 yang kurang. |
| ★ Warning: placeholder | 进货价看起来不是真实成本（不低于售价） | This doesn't look like a real cost (not below the selling price) | Ini sepertinya bukan harga beli asli (tidak lebih rendah dari harga jual) |
| Warning: duplicate | 可能已入库过：{count} 次共 {qty} 件，最近一次 {date} 由 {name}（同一采购单号） | Possibly already received: {count} time(s), {qty} units, latest on {date} by {name} (same purchase order no.) | Mungkin sudah diterima: {count} kali, {qty} unit, terakhir {date} oleh {name} (no. PO sama) |
| Warning: misaligned row | 商品名或规格和规格 ID 对不上，请检查表格是否排序错位 | Product name or variant doesn't match this SKU ID. Check that the sheet wasn't sorted out of line. | Nama produk atau varian tidak cocok dengan ID SKU ini. Cek apakah tabel salah urut. |
| Warning: date before SKU | 入库日期早于这个规格的创建日期 | Inbound date is before this SKU was created | Tanggal masuk lebih awal dari tanggal SKU dibuat |
| Banner: same file | 这个文件已在 {date} 由 {name} 导入过 | This file was already imported on {date} by {name} | File ini sudah diimpor pada {date} oleh {name} |
| Errors | 找不到这个规格 / 要填正整数 / 填了进货价但没填数量 / 必填 / 超过 {n} 个字 / 要填不小于 0 的整数 / 请用日期格式或 YYYY-MM-DD / 日期不能晚于今天 / 没有任何一行填了数量 / 文件和模板不一致 | SKU not found / Must be a positive whole number / Cost price is filled but Quantity is empty / Required / Over {n} characters / Must be a whole number ≥ 0 / Use a date cell or YYYY-MM-DD / Date can't be in the future / No row has a quantity / File doesn't match the template | SKU tidak ditemukan / Harus bilangan bulat positif / Harga beli terisi tapi Jumlah kosong / Wajib diisi / Lebih dari {n} karakter / Harus bilangan bulat ≥ 0 / Gunakan sel tanggal atau YYYY-MM-DD / Tanggal tidak boleh di masa depan / Tidak ada baris yang berisi jumlah / File tidak sesuai templat |
| File rejected | 文件超过 5 MB / 填了数量的行超过 2,000 行 / 只支持 xlsx 文件 | File is over 5 MB / More than 2,000 rows with a quantity / Only xlsx files are accepted | File lebih dari 5 MB / Lebih dari 2.000 baris berisi jumlah / Hanya file xlsx yang diterima |
| Confirm | 确认入库 | Confirm import | Konfirmasi impor |
| Confirm stopped | 预览后又有新的可能重复，请重新检查 | New possible duplicates since the preview. Please check again. | Ada kemungkinan duplikat baru sejak pratinjau. Silakan cek lagi. |
| Confirm failed | 入库没有完成，没有保存任何内容。请再试一次。 | The import didn't go through and nothing was saved. Please try again. | Impor tidak berhasil dan tidak ada yang disimpan. Silakan coba lagi. |
| ★ Done | 已入库 {n} 条（{q} 件），{c} 个规格的进货价已更新。 / 查看这次入库 | Received {n} inbound records ({q} units). Cost price updated for {c} SKUs. / View this import | {n} catatan barang masuk ({q} unit) diterima. Harga beli {c} SKU diperbarui. / Lihat impor ini |
| Expired | 预览已过期，请重新上传 | This preview has expired. Please upload again. | Pratinjau sudah kedaluwarsa. Silakan unggah ulang. |
| ★ Drawer note (no cost yet / has a cost) | 这个单价会成为该规格的进货价。填 0 则不改进货价；还没有进货价的，补价前的订单会一直按 0 成本算。 / 这个单价会成为该规格的进货价（当前 Rp {old}）。填 0 则不改进货价；还没有进货价的，补价前的订单会一直按 0 成本算。 | This becomes the SKU's cost price. 0 leaves it unchanged; if there is no cost price yet, orders placed until you add one keep a cost of Rp 0. / This becomes the SKU's cost price (now Rp {old}). 0 leaves it unchanged; if there is no cost price yet, orders placed until you add one keep a cost of Rp 0. | Ini jadi harga beli SKU. Kalau diisi 0, harga beli tidak berubah; kalau belum ada harga beli, pesanan yang masuk sebelum harga beli diisi tetap dihitung Rp 0. / Ini jadi harga beli SKU (sekarang Rp {old}). Kalau diisi 0, harga beli tidak berubah; kalau belum ada harga beli, pesanan yang masuk sebelum harga beli diisi tetap dihitung Rp 0. |
| ★ Drawer error: date | 日期不能晚于今天 | Date can't be in the future | Tanggal tidak boleh di masa depan |
| ★ Return inbound tab hint (replaces the live one) | 退货与拒收的货走此入口，记为退货入库批次（二次销售风险与采购货不同）。采购单号填原订单号。进货单价由系统取入库日期最新、且不为 0 的采购单价；没有就用该规格当前的进货价，再没有就记 0。 | Returned and refused goods enter here as a return-inbound batch (resale risk differs from purchased goods). The purchase order no. holds the original order no. The cost is taken from the purchase inbound with the latest date and a cost above 0; if there is none, from the SKU's current cost price, or 0. | Barang retur dan barang yang ditolak masuk lewat sini sebagai batch retur (risiko jual ulang berbeda dari barang pembelian). No. PO diisi no. pesanan asal. Harga beli diambil dari barang masuk pembelian dengan tanggal terbaru dan harga di atas 0; kalau tidak ada, dari harga beli SKU saat ini, atau 0. |
| ★ Records page: button / title | 批量入库记录 | Bulk inbound records | Riwayat barang masuk sekaligus |
| ★ Records page: columns | 时间 / 操作人 / 文件名 / 采购单号 / 供应商 / 记录数 / 规格数 / 件数 / 总成本 | Time / Operator / File name / Purchase order no. / Supplier / Records / SKUs / Units / Total cost | Waktu / Operator / Nama file / No. PO / Pemasok / Catatan / SKU / Unit / Total biaya |
| ★ Records page: search | 搜索采购单号、商品名或 SKU 编码 / 确认日期 | Search purchase order no., product name or SKU code / Confirm date | Cari no. PO, nama produk, atau kode SKU / Tanggal konfirmasi |
| ★ Records page: cost applied | 进货价已采用 / 不采用 | Applied / Not applied | Dipakai / Tidak dipakai |
| ★ Records page: empty | 还没有批量入库记录 / 没有符合条件的记录 / 清除筛选 | No bulk imports yet / No imports match / Clear filters | Belum ada impor / Tidak ada impor yang cocok / Hapus filter |
| ★ Image hint | 建议用正方形或 4:3 横图。较短的一边至少 800 px，建议 1200 px 以上。重要文字离上下边至少留 15%，左上角和右上角不要放字（会被 App 的按钮挡住）。竖图上下会各裁掉约两成。 | Square or 4:3 landscape works best. Shorter side at least 800 px, 1200 px or more recommended. Keep important text at least 15% away from the top and bottom, and out of the top left and top right corners, where the App's buttons sit. Portrait images lose about a fifth at the top and at the bottom. | Paling bagus gambar persegi atau landscape 4:3. Sisi terpendek minimal 800 px, disarankan 1200 px ke atas. Beri jarak teks penting minimal 15% dari tepi atas dan bawah, dan jangan taruh teks di pojok kiri atas dan kanan atas (tertutup tombol aplikasi). Gambar portrait terpotong sekitar seperlima di atas dan di bawah. |
| ★ Image reminders | 图片偏小（较短的一边 {n} px），放大看可能不清楚。建议 1200 px 以上。 / 图片比例超出 3:4 到 4:3，在 App 商品详情页会被裁掉一部分，点开可以看完整图片。 | This image is a bit small (shorter side {n} px) and may look soft when zoomed in. 1200 px or more is recommended. / This image is outside the 3:4 to 4:3 range, so part of it is cut off on the App's product page. Users can tap it to see all of it. | Gambar agak kecil (sisi terpendek {n} px), mungkin kurang tajam saat diperbesar. Disarankan 1200 px ke atas. / Rasio gambar di luar 3:4 sampai 4:3, jadi sebagian terpotong di halaman produk di aplikasi. Pengguna bisa ketuk untuk melihat gambar utuh. |
| ★ Bulk-create: reminder box title | 已上传，但效果不是最佳： | Uploaded, but not ideal: | Sudah diunggah, tapi kurang optimal: |
| ★ Image errors | 图片太小：较短的一边至少 800 px / 图片太长或太宽：长边不能超过短边的 3 倍 / 无法读取图片尺寸 | Image is too small: the shorter side must be at least 800 px / Image is too long or too wide: the longer side can be at most 3 times the shorter side / Can't read the image size | Gambar terlalu kecil: sisi terpendek minimal 800 px / Gambar terlalu panjang atau terlalu lebar: sisi terpanjang maksimal 3 kali sisi terpendek / Ukuran gambar tidak bisa dibaca |

## Appendix A. Notes for developers

Names are from `dev_1.6.2` `b5b9e7108` (2026-12-30). Re-check on the 1.6.4 base branch.

**Lookups:**
1. Every path that saves a product image (product edit page, bulk-create, any API or merchant-side path). The image rule must sit on all of them.
2. Every path that redraws the inventory list (pager, drawer, back links), so filters / sort / page are carried through all of them. The drawer already lives in the URL (`?open={id}`); keep it next to the new filter parameters.

**Notes:**
- **Branch:** suggested `feat/1.6.4-inventory` for AB-136 to AB-139 and AB-149, and the App change (FR-519) in the App's 1.6.4 branch.
- **Inventory list:** `AdminShopInventoryController`, `AdminShopInventoryService`, `shop-inventory.html`. Add `q`, `brand`, `active`, `stock`, `sort`, `dir` to the query string and to every link that redraws the list. Reuse the brand matching (`lower(trim(brand))`). Trim the search and escape `%` / `_` before `LIKE`. Server-side sort with a stable tie-break (`lower(name), product id, SKU id`) so pages never overlap. The stock filter, the badge and the summary cards must use one rule (`InventoryService.statusOf`, threshold from config); a SKU without a stock row counts as out of stock.
- **After a drawer action:** keep today's behaviour of refreshing only the row, and also refresh the summary cards with the current filters.
- **Bulk inbound:** reuse `AdminShopSkuImportService` (prefilled template, header-name columns, read-only columns ignored, parse + check again on confirm, one transaction, one-time token). Match headers against the zh / en / id labels. Write SKU ID and purchase order no. as text cells. Create each record through `InventoryMovementService.receivePurchase` (or the same core logic). Guard quantity against integer overflow. Three things in the old import can't be copied: its template is cut off at 2,000 rows; it counts every data row towards the 2,000 limit, not only received rows; and it reads cells as displayed text, so a number formatted with separators arrives as "55,000". Read number cells by value.
- **New data:** an import table (batch ID, operator, confirm time, file name, totals, fingerprint of the received rows) and its rows (names and SKU code as imported, movement ID, cost applied or not), plus a batch ID on `inventory_movements` (empty for single inbounds). Movements are deleted together with their SKU (`ON DELETE CASCADE`), so the import's rows must keep their own copy. Costs stored here need the same `shop.cost_view` check.
- **Confirm:** idempotent per token (store the result; a retry returns it); the token stays usable after a rollback. Lock the SKUs' stock rows (in SKU ID order) first, then re-run the duplicate check, so two people confirming the same delivery at the same moment can't both pass. The "already imported" banner compares the fingerprint with confirmed imports only.
- **Cost price overwrite:** new side effect of `receivePurchase` (single and bulk), only when the inbound date is on or after the SKU's latest purchase inbound date. Rp 0 never overwrites, and inbounds at Rp 0 are skipped when finding that latest date. Compare dates after the stock row is locked. Update only the cost column: `ShopSku` has no version number, so a product page saved at the same moment must not write the old cost back either. Records are written in file order. Keep the cost out of every audit payload.
- **Return cost:** `lastPurchaseCostPrice` changes from "last created" to "latest inbound date with cost > 0, then last created", then falls back to `shop_skus.cost_price`, then 0. It no longer throws. `receiveReturn` is also called by `ShopOrderRefundService` (`cancelWhole`, `cancelLine`, goods-back inbound) and `AdminReturnService` (`passInspection`, `executeRefund`); all get the same rule.
- **Sold out overlay:** wrap `ShopSoldOutOverlay` on the detail page in `IgnorePointer`. Product cards and cart keep theirs.
- **Indonesian terms** (`messages_id.properties`):
  - "Harga modal" → "Harga beli": `admin.shop.sku.costPrice`, `perm.shop.cost_view`, `perm.shop.cost_edit`, `admin.shop.inventory.purchase.hint`, `admin.shop.inventory.return.hint` (new text in §9), `admin.err.inventory.costEditRequired`, `admin.err.product.costNegative`, `admin.v152.export.product.cost`, `admin.shop.deals.col.cost`, `admin.shop.deals.cand.hint`, `admin.shop.deals.cand.empty.none.desc`.
  - "No. pembelian" → "No. PO": `admin.shop.inventory.col.purchaseNo`.
  - "Stok habis" → "Habis": `admin.v130.shopInventory.sum.outOfStock` ("SKU habis"), `admin.v130.shopInventory.status.OUT_OF_STOCK`, `admin.shop.deals.state.SOLD_OUT`.
  - Not changed, because they mean something else: `admin.audit.action.SHOP_ORDER_SHORTAGE_FLAGGED` (order short of goods) and `admin.v150.activity.row.couponSkip.SKIPPED_STOCK` (coupons ran out).
  - If the product export file can be imported again, keep accepting the old header.
- **Dates:** replace `LocalDate.now()` with the Jakarta date in inbound defaults, the future-date check and the records page filter, and in `AdminReturnService` (`passInspection`, `executeRefund`), which passes its own date.
- **Image upload:** read the size from the file header before decoding, so a huge image can't use up server memory. Apply the EXIF rotation, then remove EXIF. Keep PNG transparency. Check on the server, not only in the browser. The backend's built-in image library can read the size of a webp but can't decode or scale it (see the comment in `ImageBytesMeasurer`), so scaling a webp needs another way, e.g. OSS image processing `[DEV]`.
- **Main image size in the API:** add width and height to `ShopProductDetailView` and read them in the App's `shop_product_detail.dart`; both are missing today.
- **App:** `product_detail_page_v3.dart` (`kPdpGalleryHeight` = 300 today). Reuse the ratio clamp idea from `feed_image_layout.dart` with this PRD's own limits (1.2 to 4:3); don't change the feed's. Replace `showImageGalleryFullScreen` here with `ImageLightbox`; review photos keep the old one. The viewer loads the original today, so give it an optional maximum size used only by products. Its small version is already 1080 px wide.
- **i18n:** all new admin strings in Chinese, English and Indonesian (§9).
- **Tests:** filter / search / sort combinations across pages and after drawer actions; URL parameter handling; template contents and scope; cell parsing; every error and warning; repeated-SKU, newest-delivery and Rp 0 cost rules; template and preview with and without `shop.cost_view`; future-date check; all-or-nothing rollback; idempotent confirm; duplicate re-check at confirm; cost never in the audit log; drawer cost overwrite; two people confirming the same delivery at once; records page with and without `shop.cost_view`; Jakarta date around midnight; return cost; image size and ratio boundaries, scaling and rotation; App image height at ratios 0.75, 1, 1.2, 1.33 and 1.78, on small and large phones, a wide foldable, an unfolded foldable and a tablet, and while folding; viewer loading and retry.
- **Regression:** single purchase / return inbound, write-off, stocktake, movements page, margin dashboard, stock value, order cancellation (full and partial), return inspection and refund, product edit page images, feed post and banner uploads, bulk-create step 1, App product detail page, feed post images and viewer.

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-22 – 23 | Albar | First draft: inventory list, bulk purchase inbound, image rule, App image area; then changes from the UI work and a last reread. |
| 2026-12-30 | Hex | Logic review. Confirmed the bulk inbound rules, including the newest-delivery rule and Rp 0. New: Rp 0 warning about orders; return inbound cost by the same rule, falling back to the current cost price or 0 so cancellations and refunds aren't blocked; warning for costs under 20% of the selling price; sold out images can be opened; one Indonesian word per term in the admin; no future dates in the drawer; a row stays in place after a drawer action; Bulk inbound records page (AB-149). Image rule replaced: any shape accepted, minimum 800 px, scaled down to 2400 px (AB-139); detail page images between 1.2 and 4:3, better full-screen viewer and loading (FR-519). After the App screens were drawn: the upload hint says 15% instead of 10%, and to keep text out of the top corners. Facts updated from `dev_1.6.2` and production. The release condition on cost lists became a reminder. Detail page images are never higher than 40% of the screen. **PRD final.** From the UI review: row order under All in the preview, where a rejected typed image key shows its reason, and "Applied" under the cost price; bulk-create still shows a folder with no accepted images, and the reminder box has a title. |

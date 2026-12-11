---
title: "Shop Admin Product Management"
status: final
created: 2026-12-01
updated: 2026-12-03
---

# PRD: TailTopia Admin — Shop Product Management (V1.5.6)

## 0. About this document

- **What this is:** three changes to the admin **Product management** page (`🛍 Shop → Product management`, `/admin/shop/products`):
  1. **Sort and filter** the product list by product name, brand, category, species and listed / not listed.
  2. **Bulk-create products from a spreadsheet:** upload the images first, then an xlsx whose rows name those images.
  3. **Product detail drawer:** clicking a product name opens a read-only drawer from the right with the product's details and an **Edit product** button. A small **pencil icon** right after the name opens the edit page in one click. The Edit link leaves the actions column, which keeps only **List / Delist** and **Pin / Unpin**.
- **Who it is for:** product (Albar, Hex), Dai's backend developers, design, QA, and the ops team who use the page.
- **Release:** V1.5.6 (date not set). Admin only: no App changes, no App release needed.
- **Source:** Hex (2026-11-30, via Albar) and Albar (2026-12-01): items deferred from the 1.5.2 shop admin work to the Roadmap backlog (sorting, batch-creating products). Hex confirmed the whole scope for 1.5.6 on 2026-12-01. The import fields are Albar's list (2026-12-01).
- **Code baseline:** Hex re-checked on `petgo-platform` `origin/dev_1.5.4` `ea2aa2138` (2026-12-01): the 1.5.2 shop admin changes (applicable species, SKU code and search, pinning, the listing check, bulk list / delist, "Fill package details in bulk", export) and the 1.5.4 permission split (`shop.product_listing`, `shop.product_pin`) and "Needs a car" flag are all there. Albar's first reading was on a local `main` `355a37dee` (2026-11-13). `[DEV]` re-check against `dev_1.5.6` when development starts.
- **Numbering:** **AB-82 to AB-85**, **AC1 to AC46**. No FR (App) items.
- **UI design:** starts after Hex marks this PRD final, then split into `拆页-后台/`. It is handed to dev as one integrated HTML with dev instructions in its doc header. Parts of the page this PRD doesn't change must match the live admin exactly.
- **Markers:** `[DEV]` = dev to confirm. `[DESIGN]` = decided in the UI design.

## 1. Why

The product list is where ops find, check and maintain the 318 shop products (259 listed, 59 not listed, 341 variants on 1 Dec 2026; 222 created in September, 96 in October, none since). Three things slow them down:

- **Finding things.** The list is always newest-created first. Ops can't put it in A–Z order or group it by brand, category, species or status, and there is no brand filter. For example, checking every Royal Canin product means reading through every page.
- **Adding products.** Each new product is created one at a time on the edit page: basic info, up to 9 images, details, then each variant. When a supplier sends a catalogue of 30 products, that's 30 rounds of the same form.
- **Checking a product.** The only way to see a product's details is the **Edit** link, which opens the full edit form on a new page. Ops who only want to look (which variants, prices, stock, whether the package details are filled) have to open an edit form, then go back and find their place in the list again. People with view-only access can't edit anyway, but still land on a form.

**Goal:** ops find any product in a couple of clicks, add a supplier's catalogue in one upload, and check a product without leaving the list.

## 2. User journeys

**UJ-1. Dina checks all Royal Canin products.**
Dina works in ops. A supplier tells her Royal Canin prices are changing.

1. On Product management she picks **Brand = Royal Canin** in the filter bar. The list shows the 14 Royal Canin products.
2. She clicks the **Product** column header to sort A–Z, then works down the list.

**UJ-2. Yoga finds unlisted rabbit products.**
Yoga is the ops supervisor. He wants to know which rabbit products are still not listed.

1. He picks **Species = Rabbit** and **Status = Not listed**.
2. He sorts by **Category**, so food, medicine, treats and grooming products are grouped together.

**UJ-3. Dina adds a supplier's catalogue.**
A new supplier sends 25 products (40 variants) with photos.

1. Dina has saved the photos as she does for the Toko template: `Product Images\<Product name>\`, one folder per product, files named `1.jpg`, `2.jpg`… She clicks **Bulk-create products** and drags `Product Images` (25 folders, 80 photos) onto the page. The page lists the 25 image folders with their photos.
2. She downloads the template. It already has 25 rows, one per folder, with the folder name, main image and gallery filled in. She fills the product and variant columns, and for products with more than one variant she copies the row and changes the variant name, SKU code and price.
3. She uploads the xlsx. The preview shows 25 products, 40 variants and 80 images, plus one error: row 12 has category "Snack", which isn't an allowed value.
4. She fixes row 12 and uploads the xlsx again. The photos are already uploaded, so she doesn't upload them again. The preview has no errors, but shows a warning that 6 variants have no package details. She confirms.
5. The 25 products are created **not listed**, and appear at the top of the list (newest first). She fills the missing package details with the 1.5.2 bulk package-details import, then lists the products.

**UJ-4. Yoga checks a product without editing it.**

1. Yoga clicks the name "Whiskas Adult Tuna 1,2 kg". A drawer slides in from the right. The list stays where it is behind it.
2. He sees the images, category, species, both variants with their prices, sellable stock and package details.
3. One variant's package details are missing, so he clicks **Edit product**. The edit page opens. When he saves and goes back, the list has the same filters, sort and page as before.

## 3. Glossary

- **Product list:** the table on Product management (`shop-products-list.html`).
- **Variant:** one purchasable option of a product (e.g. "1 kg"). Called 规格 in the Chinese admin and SKU in some older labels.
- **Listed / Not listed:** whether the product is visible in the App (`is_active`). The admin shows 已上架 / 未上架, Active / Inactive, Aktif / Nonaktif.
- **Applicable species:** the product's species, multi-select: either **All species** or one or more of the 15 pet types.
- **Listing check:** the 1.5.2 checks before a product can be listed: at least one variant, all package details filled, and a main image.
- **Drawer:** the read-only product detail panel that slides in from the right (AB-84).
- **Import file:** the filled-in xlsx template (AB-85).
- **Import batch:** one bulk-create job: the images uploaded for it, then its import file, preview and confirm. Each admin account has at most one unfinished batch.
- **Image folder:** one sub-folder of uploaded images = one product's images. Its name is the matching text in the import file's "Image folder" column; all rows with the same image folder are one product, with one variant per row.

## 4. What exists today

From `dev_1.5.4` `ea2aa2138` (2026-12-01). `[DEV]` Re-check on the 1.5.6 base branch.

| Area | Current state |
|---|---|
| Columns | Product (name, with the public ID below), Brand, Category, Applicable species, Listed, Variants, From (lowest price), Actions. Sort weight column removed. A checkbox column is added for bulk list / delist |
| Default order | Newest created first. No column can be sorted |
| Filters | Category, Listed status, Package details (missing / all), Applicable species, and a search box for product name / SKU code. **No brand filter** |
| Actions column | **Edit** (opens the full edit page) · **List** or **Delist** (Delist asks for confirmation) · **Pin / Unpin** (listed rows only) |
| Why "Edit" and not "Details" | A 2026-09-07 rollback: ops use the row link to edit, and the edit form has too many fields for a 480 px drawer, so it opens a page. This PRD keeps editing on that page and keeps it one click away: the row's Edit link becomes a pencil icon next to the product name (Hex, 2026-12-01) |
| View-only users | `shop.product_view` can open the edit page (GET `/admin/shop/products/{id}`) but can't save. No checkboxes or list / delist / pin buttons |
| Creating products | One at a time on "New product": basic info, images (1 main + up to 8 gallery, max 10 MB each), details text (required), shelf-life note (required, ≤ 120 characters), return policy (default "no return after opening"), feeding guide, then variants one by one. New products are **not listed** |
| Bulk tools | 1.5.2 bulk package-details + SKU-code import (template → upload → preview → all-or-nothing confirm), product export, bulk list / delist. **Nothing creates products in bulk**. On STAG (Albar's screenshot, 2026-12-01) the header has "Fill package details in bulk" · "Export" · "New product"; that dialog has 2 numbered steps (download template: only variants missing package details / all variants in the current filter; upload the filled-in xlsx, ≤ 2,000 rows and 5 MB) |
| Stock | Per variant: actual and locked; sellable = actual − locked. Changed only through inventory movements (purchase, return, damage, stocktake) on the Inventory page, never typed in |
| Permissions | `shop.product_view` view · `shop.product_edit` create / edit products, variants, images, package-details import · `shop.product_listing` list / delist · `shop.product_pin` pin / unpin · `shop.cost_view` see purchase cost |
| Categories | 4 in code: `MAKANAN` Food · `OBAT_VITAMIN` Medicine & supplements · `CAMILAN` Treats · `PERAWATAN` Grooming & care |

## 5. Features

### AB-82: Filters

- The filter bar gets a new **Brand** filter, placed after "Category". It is a dropdown of every brand used by at least one product, A–Z, with the option **All** at the top. The list can be long, so it has a type-to-search box `[DESIGN]`.
  - Brands are matched **ignoring upper / lower case and leading / trailing spaces**, so "Royal Canin" and "royal canin " count as one brand. The dropdown shows the spelling used by the most products.
  - Choosing a brand lists only products whose brand matches it.
- The filters that already exist stay as they are: **Category**, **Listed status**, **Package details**, **Applicable species**, and the **Product name / SKU code** search. The search box is the "filter by product name".
- All filters and the search apply together (AND).
- Changing any filter goes back to page 1 and keeps the current sort (AB-83).
- Filters are kept in the page URL, like today's filters, so refresh, Back and a shared link show the same list.
- The summary bar (listed / not listed / variants / missing package details) and the pinned block don't change with filters, as today.

**AC1** Dina picks Brand = Royal Canin. Only products with that brand (in any upper / lower case) are listed.
**AC2** Brand = Royal Canin + Status = Not listed lists only Royal Canin products that aren't listed.
**AC3** A product has brand "royal canin " (lower case, trailing space). It appears under Royal Canin, and the dropdown has a single Royal Canin entry.
**AC4** Typing "roy" in the brand dropdown's search box shows only the brands that contain "roy".
**AC5** Dina filters, then refreshes the page. The same filters are still applied.

### AB-83: Sorting

- Five column headers become sortable: **Product**, **Brand**, **Category**, **Applicable species**, **Listed**. The others (Variants, From, Actions) stay unsortable.
- **Clicking a header:** the 1st click sorts ascending, the 2nd descending, and the 3rd goes back to the default order. Only one column is sorted at a time; clicking another column starts that column at ascending. The sorted header shows ▲ or ▼, and the other sortable headers show a faint ⇅ on hover `[DESIGN]`.
- **Default order** (no column sorted): newest created first, as today.
- **What "ascending" means:**

| Column | Ascending | Notes |
|---|---|---|
| Product | A → Z by product name | Ignores upper / lower case. Digits before letters |
| Brand | A → Z by brand | Same as Product |
| Category | Fixed order: Food → Medicine & supplements → Treats → Grooming & care | The order of the Category filter, not alphabetical, so it's the same in all three admin languages |
| Applicable species | **All species** first, then by the product's first species in the fixed list order (Cat, Dog, Rabbit, Hamster, Bird, Chicken, Fish, Lizard, Turtle, Sugar glider, Snake, Duck, Frog, Guinea pig, Other) | Same order as the Applicable species filter. Among products with the same first species, those with fewer species come first. The list order matches `ProductSpecies` on `dev_1.5.4` |
| Listed | Listed first, then Not listed | |

- **Ties:** rows that are equal on the sorted column are ordered newest created first.
- Sorting covers **all pages** (the server sorts, not just the visible page) and works together with every filter and the search.
- Changing the sort goes back to page 1. The sort is kept in the page URL with the filters.
- The pinned block isn't affected.

**AC6** With no sort selected, the list is newest created first.
**AC7** Dina clicks "Product" once: A → Z across all pages (the first row of page 2 comes after the last row of page 1). Second click: Z → A. Third click: newest created first again.
**AC8** "Whiskas" and "whiskas" sort next to each other.
**AC9** Sort by Category ascending: all Food products first, then Medicine & supplements, Treats, Grooming & care, in every admin language.
**AC10** Sort by Applicable species ascending: All species products first, then products whose first species is Cat, then Dog, and so on. A product with [Cat] comes before one with [Cat, Dog].
**AC11** Sort by Listed ascending with Brand = Royal Canin: listed Royal Canin products first, then not listed ones; within each group, newest created first.
**AC12** Yoga is on page 3, sorted by Brand. He changes the Category filter. He's back on page 1, still sorted by Brand.

### AB-84: Product detail drawer and actions column

**Opening the drawer**

- The **product name** in each row becomes a link (brand colour, underline on hover). Clicking it opens the **drawer** from the right, over the list, using the admin's existing drawer style (like the order drawer). The public ID under the name stays plain text.
- The list behind keeps its scroll position, filters, sort, page and checkbox selection.
- **Closing:** the ✕ button, clicking the dimmed area, or Esc.
- Clicking another product name while the drawer is open switches the drawer to that product.
- The open drawer is kept in the page URL (e.g. `?product={id}` next to the filters), so refresh or a shared link opens the same product `[DEV]` (the user page already opens a drawer by user ID). A link to a product that doesn't exist shows the list with the message "Product not found".
- The drawer loads the product's current data each time it opens.
- **Who can open it:** anyone who can see the list (`shop.product_view`).

**Pencil icon (edit in one click)** (Hex, 2026-12-01)

- A small pencil icon ✏️ sits right after the product name, on the same line. Clicking it opens the existing edit page (`/admin/shop/products/{id}`) in the **same tab**, as the old Edit link did. Tooltip: "Edit product".
- Shown only with `shop.product_edit`. Accounts without it see the name only.
- Clicking the name and clicking the pencil are separate targets: the name opens the drawer, the pencil opens the edit page. No double-click behaviour (single and double click can't be told apart without delaying every single click, and they don't work with keyboard or touch).
- Ctrl / Cmd-click on the pencil opens the edit page in a new tab, as a normal link.

**What the drawer shows** (top to bottom; layout and width `[DESIGN]`. The variant block needs room, so a wider drawer than 480 px is allowed)

1. **Header:** product name; Listed / Not listed badge; "Pinned" tag if pinned; public ID; ✕.
2. **Edit product** button (in the header area): opens the existing edit page (`/admin/shop/products/{id}`) in the **same tab**. Shown only with `shop.product_edit`. It is the only button in the drawer.
3. **Listing readiness** (only when the product is not listed): a green line "Ready to list", or an amber line listing what's missing, using the listing-check reasons ("No variants yet; 2 variant(s) missing package details; No main image").
4. **Images:** main image, then the gallery thumbnails in order. Clicking an image opens it full size in a new tab.
5. **Basic info:** brand; category; applicable species (all of them, not shortened); body size; age stage; return policy; shelf-life note; "Needs a car" (1.5.4); created; last updated. An empty field shows "—".
6. **Variants:** one block per variant: variant name, SKU code, selling price, **sellable stock** (actual − locked), package weight (g) and L × W × H (cm), or a red "Missing package details" tag, and the return policy if the variant overrides the product's. **Purchase cost** shows only with `shop.cost_view`. Wholesale price shows if set.
7. **Product details:** the details text, first ~6 lines, with "Show all" / "Show less".
8. **Feeding guide:** if the product has one.

- The drawer is **read-only**: nothing can be edited in it.
- When the edit page is opened from the drawer or the pencil icon, its "back to list" link returns to the list with the same filters, sort and page `[DEV]`.

**Actions column**

- The **Edit** link is removed from the actions column; it lives on as the pencil icon next to the name.
- The actions column keeps **List / Delist** and **Pin / Unpin**, with the same behaviour and permissions as today (Albar, 2026-12-01):
  - **List** (on not listed rows) and **Delist** (on listed rows): List runs the listing check and shows the red bar if it fails; Delist asks for confirmation. Shown only with `shop.product_listing`.
  - **Pin / Unpin**: listed rows only, at most 6. Shown only with `shop.product_pin`.
- An account with neither permission has nothing in the actions column, so the column shows "—" `[DESIGN]` (or is hidden).
- Bulk list / delist doesn't change.
- If a product is listed, delisted, pinned or unpinned from its row while its drawer is open, the drawer's badge and "Pinned" tag update straight away.

**AC13** Clicking a product name opens the drawer for that product. The list behind keeps its scroll position, filters, sort and page.
**AC14** ✕, clicking the dimmed area and Esc each close the drawer.
**AC15** With the drawer open for product A, clicking product B's name shows B.
**AC16** An account that has only `shop.product_view` sees no pencil icon, a drawer with no Edit product button, and an actions column showing "—".
**AC17** With `shop.product_edit`, clicking the pencil next to a name, or Edit product in the drawer, opens the edit page in the same tab. Going back to the list shows the same filters, sort and page. Clicking the name itself opens the drawer, not the edit page.
**AC18** A not-listed product with no main image and 2 variants missing package details shows the amber line "No main image; 2 variant(s) missing package details". A product that passes the listing check shows "Ready to list". A listed product shows neither line.
**AC19** An account without `shop.cost_view` doesn't see purchase cost in the drawer. An account with it does.
**AC20** A variant with actual stock 10 and locked 3 shows sellable stock 7.
**AC21** The actions column has no Edit link; the pencil icon sits after the name. Not-listed rows show List; listed rows show Delist and Pin (or Unpin if pinned), as today.
**AC22** The drawer has no Pin / Unpin button. A pinned product's drawer shows the "Pinned" tag.
**AC23** Delisting a pinned product from its row removes it from the pinned block, as today.
**AC24** Refreshing the page with a product's drawer open reopens the same drawer.

### AB-85: Bulk-create products from a spreadsheet

**Flow** (Albar, 2026-12-01):

1. **Upload the images:** the product images folder, with **one sub-folder per product**, named after the product. Ops already collect images this way for the Toko Product Information template (`Product Images\<Product name>\`, no links). The page lists one **image folder** per product, with its images.
2. **Download the template:** it comes **pre-filled** with one row per image folder: the folder name, main image and gallery images are already filled in. Ops fill the rest of the row, and add one row per extra variant with the same folder name.
3. **Upload the filled-in xlsx** → preview → confirm.

**How rows are matched to images: by image folder name** (Albar confirmed, 2026-12-01: one `Product Images` folder with one sub-folder per product, uploaded in one go. Images loose in the top folder aren't supported).

- The **image folder name** is the matching text. Each row's "Image folder" cell says which folder's images the product uses, and rows with the same image folder are one product.
- Ops don't type file names or links. The system writes the folder name and file names into the template, the same way "Fill package details in bulk" pre-fills the variants.
- Ops recognise names, not codes or links (the same reason the content batch matches by file name).
- File names like `1.jpg` repeat in every product's folder. Matching by folder, then file name, means they never clash.
- Image folders are **not products yet**. Nothing appears in the product list, the summary counts or the App until the import is confirmed. Creating empty products at upload time would put half-filled products in the list and leave them behind when a batch is abandoned.

This reuses two flows ops already know: the content batch (upload images to a batch first, then the sheet names them) and the 1.5.2 package-details import (download template → upload → preview → all-or-nothing confirm).

**Entry: where the page is**

- The Products page header gets a **Bulk-create products** button next to "Fill package details in bulk". The order is: Bulk-create products · Fill package details in bulk · Export · **New product** (main button) `[DESIGN]`.
- The button opens a separate page, **Products › Bulk-create products** (`/admin/shop/products/bulk-create`), not a dialog. The folder list with thumbnails and a preview of up to 500 rows need room, and the work often takes more than one sitting. The page uses the same numbered steps (1 · 2 · 3) as the "Fill package details in bulk" dialog. "‹ Products" goes back to the list.
- Shown only with `shop.product_edit` (the permission for creating products).
- Each admin account has one draft batch. Leaving the page and coming back reopens it with its folders. A draft untouched for 7 days is discarded, as content batch drafts are `[DEV]`. **Start over** discards the draft, after a confirmation.

**Step 1: Upload images**

- Drag the folder (e.g. `Product Images`) onto the page, or pick it. Each sub-folder that directly holds images becomes one **image folder**, i.e. one product. Dropping a single product's folder works too `[DEV]` (browser folder upload keeps the sub-folder path).
- Images that aren't inside a folder are rejected: "Put each product's images in a folder named after the product."
- Folders can be added in several rounds. Dropping a folder whose name is already in the list adds its new images to that folder. Folder names are compared ignoring upper / lower case and spaces at either end.
- Each image is uploaded straight away. For each folder the list shows the folder name (with a copy button), the images as thumbnails in order, and the image count.
- Image rules are the same as the edit page and the content batch: jpg / png / webp, ≤ 10 MB each. A file that breaks a rule is rejected on its own, with the reason; the others still upload.
- Within one folder, file names must be unique (ignoring upper / lower case). A second file with the same name in the same folder is rejected: "{folder} already has an image named {file}. Rename it or delete the old one first."
- **Image order:** files are sorted by name, with numbers in natural order (1, 2, … 10). The first is the **main image**; the next ones (up to 8) are the **gallery**. Ops set the order by naming files (e.g. `1.jpg`, `2.jpg`) and can change it in the sheet.
- A folder with more than 9 images gets an amber note: "Only 9 images are used: 1 main + 8 gallery. Pick them in the sheet." The template pre-fills the first 9.
- An image or a whole folder can be deleted until the import is confirmed.
- **Per batch:** ≤ 200 images, ≤ 500 MB in total (the content batch limits) `[DEV]`. A larger catalogue is split into several batches.

**Step 2: Download the pre-filled template** (xlsx, in the admin's current language `[DEV]`)

- **Sheet "Products":** the only sheet that is imported. Row 1 = column headers. One row per **variant**. It comes with one row per image folder (in the order of the step 1 list), with Image folder, Main image and Gallery images filled in and the other cells empty.
- **Sheet "How to fill":** what each column means and the allowed values (categories, species, return policies).
- **Sheet "Example":** 2 sample products with 3 variants, for reference. It's never imported.
- Category and Return policy cells have a dropdown of the allowed values.
- If folders are added after downloading, download the template again, or add rows by hand with the new folder name.
- The columns follow the order of the Toko Product Information template, with Image folder added first, Gallery images after Main image and SKU code after Variant name.

| Col | Column | Level | Required | Rule |
|---|---|---|---|---|
| A | Image folder | — | Yes | **Pre-filled.** Name of an image folder in this batch (upper / lower case and spaces at either end are ignored). Rows with the same folder are one product. Rows of one product don't have to be next to each other |
| B | Product name | Product | Yes | ≤ 60 characters. Can differ from the folder name |
| C | Brand | Product | Yes | ≤ 60 characters |
| D | Category | Product | Yes | One of: Food, Medicine & supplements, Treats, Grooming & care (all 4, same as the edit page; Albar, 2026-12-01) |
| E | Main image | Product | Yes | **Pre-filled** with the folder's first image. Can be changed to another file name **in the same folder** |
| F | Gallery images | Product | No | **Pre-filled** with the folder's next images (up to 8), separated by commas, in display order. Can be edited, using file names from the same folder only |
| G | Applicable species | Product | Yes | "All species", **or** one or more of the 15 types, separated by commas (e.g. "Cat, Dog"). "All species" can't be combined with a type |
| H | Product details | Product | Yes | Text, including ingredients. Line breaks in the cell are kept |
| I | Shelf-life note | Product | Yes | ≤ 120 characters |
| J | Return policy | Product | No | "No return once opened" (default when empty) or "Returnable", the existing `admin.v130.shopOrders.returnPolicy.*` values in the admin language. The import also accepts "Non-returnable after opening" (Hex, 2026-12-03) |
| K | Variant name | Variant | Yes | ≤ 40 characters, e.g. "1 kg". Unique within the product (ignoring upper / lower case) |
| L | SKU code | Variant | No | Same rules as the existing SKU code field: letters, digits, "-" and "_", ≤ 32 characters. Unique (ignoring upper / lower case) within the file and across all existing variants. Empty = no SKU code (Albar, 2026-12-01) |
| M | Selling price (Rp) | Variant | Yes | Whole rupiah, greater than 0 |
| N | Package weight (g) | Variant | No | Positive whole number, or empty |
| O | Length (cm) | Variant | No | Positive whole number, or empty |
| P | Width (cm) | Variant | No | Positive whole number, or empty |
| Q | Height (cm) | Variant | No | Positive whole number, or empty |

- **Product columns (B–J):** fill them on any one row of the product. Its other rows leave them empty or repeat exactly the same value. Two different values for one product is an error. For a product with several variants, copy its row and change the variant columns (K–Q).
- **Package details (N–Q)** may be empty: the product can still be created, but it can't be listed until all four are filled for every variant. They can be filled later on the edit page or with "Fill package details in bulk".
- **Reading values:**
  - Prices and numbers may be typed as numbers or as text. "Rp", spaces and thousands separators ("85.000", "85,000") are ignored. Decimals are an error.
  - Category, species and return-policy values are accepted in any of the three admin languages (zh / en / id) and in any upper / lower case. The Toko template's names are accepted too: "Staple Food" = Food, "Medicine & Vitamins" = Medicine & supplements, "All Species" = All species.
  - Leading and trailing spaces in text cells are removed.
- **Not in the import** (filled on the edit page if needed): net weight, purchase cost, wholesale price, body size, age stage, feeding guide, "Needs a car" (1.5.4), per-variant return policy, and stock. New variants start with **0 stock**; stock is added on the Inventory page as today (purchase inbound).
- Columns after Q (e.g. the Toko template's "Source Link") are ignored.

**Image rules in the sheet**

- Main image and gallery images must come from the row's own image folder. Images from another folder, another batch or an existing product can't be used.
- Image folders that no row uses are not created. The preview shows how many.

**Step 3: Upload the xlsx**

- xlsx only, ≤ 5 MB, ≤ 500 variant rows. A larger catalogue is split into several batches.
- The xlsx can be uploaded again as often as needed (e.g. after fixing errors). Folders and images can also be added or deleted before uploading it again.

**Preview** (no products are created yet)

- Shows: **{n} products, {m} variants, {k} images** will be created, plus how many image folders no row uses.
- A list of the products: main image thumbnail, name, brand, category, number of variants.
- **Errors**, row by row: row, column, value, reason. **Any error blocks the import**: fix the file and upload again.
- **Warnings** don't block the import:
  - "A product with this name and brand already exists" (matched ignoring upper / lower case and spaces), so uploading the same file twice isn't silent.
  - "{n} variants have no package details: these products can't be listed until they're filled."
- Errors include:
  - A required cell is empty.
  - A value is too long, not a whole number, ≤ 0, or not an allowed value.
  - "All species" is combined with a type.
  - Rows of one image folder have two different values in a product column.
  - Two variants in one product have the same name.
  - Two products in the file have the same name + brand.
  - The image folder isn't in this batch.
  - A main or gallery image isn't in that row's image folder.
  - A product has more than 8 gallery images.
  - A SKU code breaks the SKU code rules, appears twice in the file, or is already used by an existing variant (the error names that product and variant).
  - The file doesn't match the template (columns missing or out of order), or the file is too large or has too many rows.

**Confirm**

- **Confirm import** creates everything in one go: either all products and variants are created with their images, or nothing is. The images are already uploaded (step 1), so confirm doesn't upload anything.
- All new products are **not listed**. Listing them follows the normal listing check, one by one or in bulk.
- New products are created at the moment of the import, so with the default order they appear at the top of the list.
- Done: green bar "Created {n} products ({m} variants). They're not listed yet."
- Confirm works once per preview: double-clicking or resubmitting doesn't create the products twice.
- If the preview is older than 30 minutes, or images were added or deleted after the preview, the confirm asks to upload the xlsx again `[DEV]`.
- After confirm the batch is closed and the page starts a new empty batch. Unused images are marked unused, as the content batch does `[DEV]`.

**Audit log**

- One entry per import: who, when, file names, number of products, variants and images.
- One entry per product created, marked "created by import", with the same batch ID.

**AC25** Dina uploads a `Product Images` folder with 3 product sub-folders, then downloads the template. The Products sheet has 3 rows with Image folder, Main image and Gallery images filled in. The file also has the sheets How to fill and Example; Category and Return policy have dropdowns.
**AC26** Dina fills the 3 rows and adds 2 variant rows (5 rows in all). The preview shows "3 products, 5 variants". After confirm, 3 not-listed products with 5 variants exist, with the right main images and galleries in order.
**AC27** Folder "RC Mini Adult" is on rows 2 and 3. Row 3 leaves product columns B–J empty. One product with 2 variants is created.
**AC28** Row 3 has a different category from row 2 for the same image folder. The preview shows an error on row 3, column D, and the import can't be confirmed.
**AC29** A row's Image folder is "RC Maxi", which isn't in the batch. The preview shows an error for that row, column A. Dina uploads the "RC Maxi" folder and uploads the xlsx again: the error is gone. A Main image naming a file from another folder is an error on column E.
**AC30** A row's Applicable species is "All species, Cat". The preview shows an error.
**AC31** A row's price is "Rp 85.000". The variant is created at Rp 85,000. A price of "85,5" is an error.
**AC32** A row's Return policy is empty. The product is created with "No return once opened".
**AC33** A variant has empty package details. The import succeeds with a warning. The product shows the "missing package details" tag in the list, and listing it is blocked by the listing check.
**AC34** Dina uploads the same file again. The preview warns that each product already exists, and she can still confirm.
**AC35** A file with 501 variant rows, or over 5 MB, is rejected before the preview with the reason.
**AC36** Category "Snack" is an error. Category "makanan" (Indonesian, lower case) and "Staple Food" (Toko template) are accepted as Food.
**AC37** Creating one of the products fails during confirm. No products are created, and Dina sees an error asking her to try again. The uploaded images stay in the batch.
**AC38** Double-clicking Confirm import creates the products once.
**AC39** An account without `shop.product_edit` doesn't see Bulk-create products, and calling the import directly is refused.
**AC40** After an import, the audit log has one import entry and one entry per created product with the same batch ID.
**AC41** New variants have 0 stock. A row with SKU code `RC-K-1KG` creates its variant with that code; an empty SKU code leaves it empty. A SKU code already used by an existing variant is an error that names that product and variant.
**AC42** Folder "Whiskas Tuna" has `1.jpg`, `2.jpg` and `10.jpg`. The template pre-fills Main image `1.jpg` and Gallery `2.jpg, 10.jpg`. Two folders that each have a `1.jpg` both upload. A second `1.jpg` in the same folder is rejected. A loose image outside any folder, a 12 MB image or a .heic file is rejected with the reason; the other images still upload.
**AC43** Dina uploads 6 folders, leaves the page, and clicks Bulk-create products again. Her batch reopens with the 6 folders.

### Cross-cutting checks

**AC44** All new text (filter, sort, drawer, import, errors) is available in Chinese, English and Indonesian, and follows the admin language switch (§9).
**AC45** Sorting, filtering, the drawer and the import work for a super admin with no explicit permissions, as the rest of the admin does.
**AC46** The page still works on the smallest admin screen width in use today; the drawer scrolls inside itself `[DESIGN]`.

## 6. Non-goals

These go to the Roadmap backlog.

- Batch edit of price, stock or category (Albar, 2026-12-01: out of scope).
- Sorting by stock or sales (Albar, 2026-12-01: out of scope; there are no sales data yet).
- Sorting by variant count or lowest price.
- Updating **existing** products from a spreadsheet. The import only creates new products. Package details and SKU codes of existing variants are already handled by "Fill package details in bulk".
- Importing stock, purchase cost, wholesale price, net weight, body size, age stage, feeding guide or per-variant return policy.
- Naming images in the sheet by web link (Google Drive, WhatsApp). Images are uploaded to the batch first (step 1).
- Using images from another folder, another batch or an existing product. One image folder = one product's images.
- Creating draft or empty products before confirm. Image folders only become products when the import is confirmed.
- Editing anything inside the drawer.
- New-order Lark alert (still in the backlog from 1.5.2).
- Any App change.

## 7. Success

Admin tool only: no App metrics, no App events. Usage is read from the audit log, as in 1.5.2.

| Metric | Baseline | Target |
|---|---|---|
| Share of new products created by import, in the first 60 days | 0% (no import today) | Report; no target |
| Imports confirmed vs imports previewed (how often a preview ends in an import) | — | Report; no target |
| Products created by import that get listed within 14 days | — | Report; no target |

Counter-metric: products created twice (same name + brand, created within 7 days of each other) after launch. Should be about 0.

## 8. Open questions

None open. Closed on 2026-12-01: the 1.5.2 and 1.5.4 changes this PRD builds on are on `dev_1.5.4`; real numbers AB-82 to AB-85.

## 9. Copy (zh / en / id)

New text only. Existing labels (List, Delist, Pin, the listing-check reasons, etc.) are reused. English and Indonesian follow the admin's current wording (`messages_*.properties`): List = Aktifkan, Delist = Nonaktifkan, Variant = Varian.

| Place | 中文 | English | Bahasa Indonesia |
|---|---|---|---|
| Filter | 品牌 | Brand | Merek |
| Filter | 全部 | All | Semua |
| Filter search | 搜索品牌 | Search brands | Cari merek |
| Sort tooltip | 点击排序 | Click to sort | Klik untuk mengurutkan |
| Drawer link not found | 找不到这个商品 | Product not found | Produk tidak ditemukan |
| Drawer button, pencil icon tooltip | 编辑商品 | Edit product | Ubah produk |
| Drawer tag | 已置顶 | Pinned | Disematkan |
| Drawer readiness OK | 可以上架 | Ready to list | Siap diaktifkan |
| Drawer readiness missing | 还不能上架：{原因} | Can't be listed yet: {reasons} | Belum bisa diaktifkan: {reasons} |
| Drawer sections | 图片 / 基本信息 / 规格 / 商品详情 / 每日建议喂量 | Images / Basic info / Variants / Product details / Daily feeding guide | Gambar / Info dasar / Varian / Detail produk / Panduan takaran harian |
| Drawer fields | 可售库存 / 包裹重量 / 长 × 宽 × 高 / 进货价 / 批发价 / 创建时间 / 最后更新 | Sellable stock / Package weight / L × W × H / Purchase cost / Wholesale price / Created / Last updated | Stok tersedia / Berat paket / P × L × T / Harga beli / Harga grosir / Dibuat / Terakhir diubah |
| Drawer tag | 缺包裹参数 | Missing package details | Data paket belum ada |
| Drawer details | 展开全部 / 收起 | Show all / Show less | Lihat semua / Tutup |
| Button | 批量新建商品 | Bulk-create products | Buat produk sekaligus |
| Step 1 | 1. 上传图片 | 1. Upload images | 1. Unggah gambar |
| Page title | 批量新建商品 | Bulk-create products | Buat produk sekaligus |
| Back link | ‹ 商品 | ‹ Products | ‹ Produk |
| Step 1 hint | 把商品图片文件夹拖到这里：一个商品一个子文件夹，用商品名命名。文件按名字排序，第一张是主图。 | Drag the product images folder here: one sub-folder per product, named after the product. Files are sorted by name; the first one is the main image. | Seret folder gambar produk ke sini: satu subfolder per produk, diberi nama produk. File diurutkan menurut nama; yang pertama jadi gambar utama. |
| Step 1 limits | jpg / png / webp，每张不超过 10 MB；每批最多 200 张、共 500 MB | jpg / png / webp, up to 10 MB each; up to 200 images and 500 MB per batch | jpg / png / webp, maks. 10 MB per gambar; maks. 200 gambar dan 500 MB per batch |
| Step 1 counter | {f} 个文件夹，{n} 张图片 / {size} | {f} folders, {n} images / {size} | {f} folder, {n} gambar / {size} |
| Step 1 copy | 复制文件夹名 / 已复制 | Copy folder name / Copied | Salin nama folder / Disalin |
| Step 1 loose file | 请把每个商品的图片放进一个以商品名命名的文件夹。 | Put each product's images in a folder named after the product. | Masukkan gambar tiap produk ke folder yang diberi nama produk. |
| Step 1 duplicate | {folder} 里已经有一张叫 {file} 的图了，请改名或先删掉原来那张。 | {folder} already has an image named {file}. Rename it or delete the old one first. | {folder} sudah punya gambar bernama {file}. Ganti namanya atau hapus yang lama dulu. |
| Step 1 too many | 只用前 9 张：1 张主图 + 8 张图集。可以在表格里改选。 | Only 9 images are used: 1 main + 8 gallery. Pick them in the sheet. | Hanya 9 gambar yang dipakai: 1 utama + 8 galeri. Pilih di tabel. |
| Start over | 重新开始 / 确定清空这一批的图片和表格吗？ | Start over / Discard this batch's images and sheet? | Mulai ulang / Hapus gambar dan tabel batch ini? |
| Step 2 | 2. 下载模板并填写 | 2. Download and fill the template | 2. Unduh dan isi templat |
| Step 2 hint | 模板已按图片文件夹填好「图片文件夹」「主图」「图集」，每个文件夹一行。一行一个规格：多规格的商品复制这一行再改规格。新建的商品默认不上架。 | The template already has one row per image folder, with Image folder, Main image and Gallery images filled in. One row per variant: for more variants, copy the row and change the variant. New products are not listed. | Templat sudah berisi satu baris per folder gambar, dengan Folder gambar, Gambar utama, dan Gambar galeri terisi. Satu baris per varian: untuk varian lain, salin barisnya lalu ubah variannya. Produk baru belum aktif. |
| Step 3 | 3. 上传表格（最多 500 行、不超过 5 MB） | 3. Upload the sheet (up to 500 rows and 5 MB) | 3. Unggah tabel (maks. 500 baris dan 5 MB) |
| Upload | 上传并预览 | Upload and preview | Unggah dan pratinjau |
| Preview summary | 将新建 {n} 个商品、{m} 个规格、{k} 张图片 | {n} products, {m} variants and {k} images will be created | {n} produk, {m} varian, dan {k} gambar akan dibuat |
| Preview unused | 有 {n} 个图片文件夹没有对应的行，不会新建 | {n} image folders have no rows and won't be created | {n} folder gambar tidak punya baris dan tidak akan dibuat |
| Preview error banner | 有出错的行，改好后重新上传。 | Some rows have errors. Fix them and upload again. | Ada baris yang error. Perbaiki lalu unggah ulang. |
| Warning: exists | 已有同名同品牌的商品 | A product with this name and brand already exists | Produk dengan nama dan merek ini sudah ada |
| Warning: package | {n} 个规格没填包裹参数，填好前这些商品不能上架 | {n} variants have no package details: these products can't be listed until they're filled | {n} varian belum ada data paket: produknya belum bisa diaktifkan sebelum diisi |
| Errors | 必填 / 超过 {n} 个字 / 要填正整数 / 不是可选的值 / 「全部物种」不能和单个物种同时选 / 同一商品的这一列前后不一致 / 和第 {n} 行的规格名重复 / 和第 {n} 行是同一个商品（同名同品牌） / 这一批里没有这个图片文件夹 / 这个文件夹里没有这张图 / 图集最多 8 张 / SKU 编码只能用字母、数字、「-」「_」，最长 32 位 / 和第 {n} 行的 SKU 编码重复 / SKU 编码已被「{商品名} · {规格名}」使用 / 文件和模板不一致 | Required / Over {n} characters / Must be a positive whole number / Not an allowed value / "All species" can't be combined with a species / Differs from another row of the same product / Same variant name as row {n} / Same product as row {n} (same name and brand) / No image folder with this name in this batch / This image isn't in the row's image folder / Up to 8 gallery images / SKU code can only contain letters, digits, "-" and "_", up to 32 characters / Same SKU code as row {n} / This SKU code is already used by "{product} · {variant}" / File doesn't match the template | Wajib diisi / Lebih dari {n} karakter / Harus bilangan bulat positif / Bukan nilai yang diizinkan / "Semua spesies" tidak bisa digabung dengan spesies lain / Berbeda dengan baris lain di produk yang sama / Nama varian sama dengan baris {n} / Produk sama dengan baris {n} (nama dan merek sama) / Tidak ada folder gambar dengan nama ini di batch ini / Gambar ini tidak ada di folder gambar baris ini / Maks. 8 gambar galeri / Kode SKU hanya boleh berisi huruf, angka, "-" dan "_", maks. 32 karakter / Kode SKU sama dengan baris {n} / Kode SKU ini sudah dipakai "{product} · {variant}" / File tidak sesuai templat |
| Confirm | 确认新建 | Confirm import | Konfirmasi impor |
| Done | 已新建 {n} 个商品（{m} 个规格），默认未上架。 | Created {n} products ({m} variants). They're not listed yet. | {n} produk ({m} varian) dibuat. Produk belum aktif. |
| Expired | 预览已过期，请重新上传 | This preview has expired. Please upload again. | Pratinjau sudah kedaluwarsa. Silakan unggah ulang. |
| Template headers | 图片文件夹 / 商品名 / 品牌 / 品类 / 主图 / 图集 / 适用物种 / 商品详情 / 保质期说明 / 退货规则 / 规格名 / SKU 编码 / 售价（Rp） / 包裹重量（g） / 长（cm） / 宽（cm） / 高（cm） | Image folder / Product name / Brand / Category / Main image / Gallery images / Applicable species / Product details / Shelf-life note / Return policy / Variant name / SKU code / Selling price (Rp) / Package weight (g) / Length (cm) / Width (cm) / Height (cm) | Folder gambar / Nama produk / Merek / Kategori / Gambar utama / Gambar galeri / Spesies / Detail produk / Catatan masa simpan / Kebijakan retur / Nama varian / Kode SKU / Harga jual (Rp) / Berat paket (g) / Panjang (cm) / Lebar (cm) / Tinggi (cm) |
| Return policy values (existing `admin.v130.shopOrders.returnPolicy.*`) | 开封后不可退 / 可退 | No return once opened / Returnable | Tidak bisa diretur setelah dibuka / Bisa diretur |

## Appendix A. Notes for developers

Paths are from `dev_1.5.4` `ea2aa2138`. `[DEV]` re-check on the 1.5.6 base branch.

- **Branch:** suggested `feat/1.5.6-shop-admin-products`. AB-82 to AB-85 in one branch, from the 1.5.6 base branch. No shared modules with the other 1.5.6 branches apart from the admin i18n files.
- **List page:** `templates/admin/shop-products.html`, `fragments/shop-products-list.html`, `AdminShopProductController#list` (GET `/admin/shop/products`). Add `brand`, `sort`, `dir` and `product` (open drawer) to the query string and to the pager links. Today's pager links rebuild the URL from each filter by hand, and every row and bulk action (List, Delist and its confirm, Pin, Unpin, bulk list / delist) also takes `category`, `active`, `packageData`, `name`, `species` and `page` so it can redraw the same list. `brand`, `sort` and `dir` must be added to all of them, or an action would drop the user's brand filter and sort.
- **Brand matching:** compare `lower(trim(brand))`. The dropdown lists distinct values with the most-used spelling. No data migration is needed.
- **Sorting:** server-side, with a fixed category order and a fixed species order (not the enum ordinal, which is "only append" and could drift; see `ProductCategory`). Tie-break `created_at DESC, id DESC` so pages never overlap. About 320 products: a database `ORDER BY` with a CASE for the fixed orders is enough.
- **Drawer:** reuse the drawer pattern of `fragments/drawer-shop-order.html` / `DrawerActionsResolver`. New fragment e.g. `fragments/drawer-shop-product.html`, served by a new GET (e.g. `/admin/shop/products/{id}/drawer`, `shop.product_view`). Sellable stock from `SkuInventory` (actual − locked). Purchase cost only with `shop.cost_view`, gated on the server, not just hidden in the template. When the row's List / Delist / Pin / Unpin runs with the drawer open, refresh the drawer's badge and tag (htmx out-of-band).
- **Actions column:** move the "商品编辑" link out of the actions column in `shop-products-list.html` and render it as a pencil icon link after the product name (`shop.product_edit` only, plain `<a href>` so Ctrl / Cmd-click works); List / Delist and Pin / Unpin stay. Update the comment about the 2026-09-07 rollback: editing still opens a page in one click, and the drawer is read-only.
- **Edit page back link:** return to the list URL it came from (filters, sort, page), e.g. via a `back` parameter checked to be an `/admin/shop/products` path.
- **Import:**
  - **Images (step 1):** reuse the content batch image flow (`admin/seed`: `SeedBatchAsset`, `SeedBatchAssetService#upload`, `seed-batch-workspace.html`): each image is uploaded to object storage on drop and recorded with its file name, object key and URL; quota and duplicate name are checked before storing; ≤ 200 images / 500 MB per batch; per-image rules from `AdminSeedImageService` (jpg / png / webp, ≤ 10 MB, HEIC rejected). Either generalise it or add a shop-side equivalent (e.g. `shop_import_batches` / `shop_import_assets`) `[DEV]`. Store under a shop prefix (e.g. `shop-product/import/{batchId}`).
  - Objects are never physically deleted, as elsewhere in the admin. Deleted images, images left unused after confirm and images of discarded drafts are marked orphaned, as `SeedBatchAsset#markOrphaned` and `SeedBatchDraftCleanupScanner` do.
  - **Image folders:** keep each asset's folder name (the sub-folder the file sat in, from the browser's relative path) next to its file name. Folder name unique per batch and file name unique per folder, both compared with `lower(trim())`. A partial unique index on live rows backs this up, as the content batch does for file names.
  - Matching: the sheet's Image folder → this batch's live (not orphaned) folder; Main image / Gallery file names → live assets **in that folder**, case-insensitive. The created product stores the asset's object key (and width / height) in `main_image_key` / the gallery, as the edit page does.
  - **Page:** new GET `/admin/shop/products/bulk-create` (`shop.product_edit`), one open draft batch per admin account. The header button on `shop-products.html` sits next to the "Fill package details in bulk" button.
  - **Sheet (steps 2 and 3):** reuse the package-details import (download template → upload → preview → confirm); the template download is pre-filled from the batch's folders, like the package-details import pre-fills variants. Reuse `SeedBatchExcelService` patterns for the workbook.
  - SKU code: same validation and case-insensitive unique index as the existing SKU code field and "Fill package details in bulk" (`ShopSku`), checked across the file and the database in the preview and again inside the confirm transaction.
  - Store the parsed preview server-side with a one-time token; confirm consumes it (AC38) and expires after 30 minutes or when the batch's images change.
  - Create through the same service as the "New product" form (`AdminShopProductService#create` plus variant creation), so every form rule applies (name ≤ 60, brand ≤ 60, shelf-life ≤ 120, variant name ≤ 40, gallery ≤ 8), and in one transaction. No uploads happen during confirm.
  - Read species and category values in zh / en / id.
- **Package details:** variants may be created with empty package details through the import only. The variant form keeps them required. The existing "missing package details" badge and the listing check handle the rest.
- **Audit log:** reuse the batch-ID pattern of bulk list / delist and the package-details import.
- **Permissions:** no new permission codes. Drawer = `shop.product_view`; pencil icon, Edit product and import = `shop.product_edit`; List / Delist = `shop.product_listing`; Pin = `shop.product_pin`; purchase cost = `shop.cost_view`.
- **i18n:** all new strings in `messages.properties`, `messages_en`, `messages_id` and the Chinese file (§9).
- **Tests:** sort order per column across pages; brand matching; drawer permission gating (cost price on the server); image upload (folder grouping, loose files, duplicate names per folder, natural file order, quota, invalid files, draft reopen and cleanup); pre-filled template; import parsing, grouping by folder, image matching, SKU code uniqueness, errors and warnings, all-or-nothing rollback, one-time confirm.
- **Regression:** product list (filters, search, pager, bulk list / delist, pinned block, package-details import, export), product edit page, New product.

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-12-01 | Albar | Bulk-create, second round (Albar, 2026-12-01): images are uploaded as one folder per product (as in the Toko Product Information template) and the **image folder name** is the matching text; the template comes pre-filled with one row per folder (folder, main image, gallery), and "Image folder" replaces "Product no."; optional **SKU code** column added (OQ-4 closed); columns follow the Toko template order; Toko category names accepted; bulk-create is its own page (`/admin/shop/products/bulk-create`) opened from a header button next to "Fill package details in bulk". AC25–AC29, AC36, AC41–AC43 updated. |
| 2026-12-01 | Albar | Review decisions (Albar, 2026-12-01): Pin / Unpin stays in the actions column next to List / Delist (only Edit moves to the drawer; drawer has no Pin button); the import allows all 4 categories; images are uploaded to the batch first and the sheet names them by file name, reusing the content batch flow (replaces the zip). AC43 added (draft batch reopens); cross-cutting ACs renumbered AC44 to AC46. OQ-1 to OQ-3 closed; OQ-4 reworded. |
| 2026-12-01 | Albar | First draft (placeholder IDs AB-PM01 to AB-PM04, AC1 to AC45). Scope (Albar, 2026-12-01): sort and filter by product name, brand, category, species, listed status; bulk-create from a spreadsheet; product detail drawer with Edit product; actions column List / Delist only. Batch edit of price / stock / category and stock / sales sorting are out. Current state checked against the 1.5.2 designs and local `main` `355a37dee`. |
| 2026-12-01 | Hex | Review. Decisions: whole scope stays in 1.5.6, bulk-create included (data: 318 products, all created in Sep–Oct, none in the last 30 days); the Edit link leaves the actions column as drafted. Code re-checked on `dev_1.5.4`: the 1.5.2 and 1.5.4 changes are merged (OQ-5 closed); dev note added that every row and bulk action must carry `brand` / `sort` / `dir`. Real numbers AB-82 to AB-85. References to other documents replaced by the features they named. |
| 2026-12-01 | Hex | Edit entry: a pencil icon after the product name opens the edit page in one click; clicking the name opens the drawer. No double-click. AC16, AC17, AC21 and the copy row updated. |
| 2026-12-01 | Hex | Final check: edit-page back link also covers the pencil icon; species sort order confirmed against `ProductSpecies`; class names in Appendix A confirmed on `dev_1.5.4`; one leftover decision code removed. |
| 2026-12-01 | Hex | **Marked final.** |
| 2026-12-03 | Hex | UI check: copy aligned with the live admin strings, as in the final UI deck: drawer section "每日建议喂量 / Panduan takaran harian" (existing `admin.shop.form.section.feeding`), return policy values "开封后不可退 / No return once opened" (existing `returnPolicy.*`; the import also accepts "Non-returnable after opening") (AB-85, AC32, §9). |

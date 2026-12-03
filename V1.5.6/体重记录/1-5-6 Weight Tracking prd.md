---
title: "Weight Tracking"
status: final
created: 2026-11-30
updated: 2026-12-03
---

# PRD: TailTopia Pet App — Weight Tracking (V1.5.6)

## 0. About this document

- **What this is:** weight becomes a **Health Record type**. Owners log a pet's weight with a date, see it on a trend chart with a typical-range band (cats and dogs), and get a weigh-in reminder. The weight field leaves Edit pet profile, and existing profile weights are migrated into first weight records. The profile weight always equals the latest record, so Shop keeps reading one value; AI triage reads the latest record (FR-362).
- **Who it is for:** product (Albar, Hex), Dai's backend and app developers, design, QA.
- **Release:** V1.5.6 (date not set).
- **Source:** Hex's direction (2026-11-26) for the Roadmap 1.5.6 item "健康记录加「体重」" ("add weight to Health Records"). Albar decided the open points (Appendix D); Hex reviewed the PRD on 2026-12-01.
- **Data and research:** production database pulls (Albar, 27–30 Nov 2026; Hex, 1 Dec 2026) and the reference ranges in Appendix C.
- **Code baseline:** Hex re-checked on `petgo-platform` `origin/dev_1.5.4` `ea2aa2138` (2026-12-01): the weight field and its comma bug, `isCompleteForReco`, health record types, `ReminderKind` tiers, species codes, the Shop size rule, the AI triage label, the repurchase switch and the breed list. `[DEV]` re-check against `dev_1.5.6` when development starts.
- **Merge order:** this PRD changes shared 1.5.0 code: Health Record types, the Health Record page and its "Tambah catatan" form, and the Diary timeline and calendar icons; health reminders (`ReminderKind`, `NotificationType`, `ck_notifications_type`, `kPushDirectTypes`); the Edit pet profile page; and the server profile service and update API (`ProfileService`, `PetProfileUpdateRequest`). It also touches the Shop "for your pet" weight card and the AI triage weight label. Suggested branch `feat/1.5.6-weight`, merged after `dev_1.5.4` ships. Other 1.5.6 work (the Sosial entry row, shop admin product management) shares only the event catalog with this branch.
- **Numbering:** **FR-358 to FR-368**, **AC1 to AC56**. No admin (AB) items.
- **UI design:** starts after Hex marks this PRD final, then split into `拆页-App/`. Parts of screens this PRD doesn't change must match the live app exactly. The band, range, unit and cadence rules are also kept in `2.数据算法/体重规则.md` (V1); change both together.
- **Markers:** `[DEV]` = dev to confirm. `[DESIGN]` = decided in the UI design. Decisions credited to Albar come from the analyst/PM discussion and coaching session (2026-11-27 to 2026-12-01).

## 1. Why

Weight is a single optional field on Edit pet profile. Pet creation doesn't ask for it, and Health Records have no weight type. On 27 Nov 2026 only **1,110 of 24,855 pets (4.5%)** had a weight. Of the cat, dog, rabbit and hamster weights, about **24% look wrong** (244 of 1,023; 27 Nov pull, cat limit 12 kg), for example 205 cats at 13–120 kg that look like they were typed in ons (1 ons = 100 g, so 10× too high). Valid coverage is about **3.5%**.

That hurts in two places:

- **Us:** Shop "for your pet" recommendations and AI triage read this one value. When it's empty they fall back to something weaker; when it's wrong they give wrong answers (a "45 kg" cat counts as a large animal for Shop). Weight also goes stale: 56% of pets are under 12 months old, and a kitten's weight from three months ago is wrong.
- **Owners:** they can't see whether their pet is growing, gaining or losing weight, or whether the weight is in a healthy range. Most of all they want to know "is my pet fat?" (Hex).

**Goal:** more pets have a **valid, recent** weight (coverage and freshness first), and owners get a reason to keep logging it (trend and range).

In this PRD, **"pets"** means pet profiles whose owner account isn't deleted, with internal accounts excluded (user IDs 1–20, 23, 25, 27, 57, 81, 1175 and 18843, `VIRTUAL` accounts, and the nicknames TailUs by Tailtopia, TailTeman, TailCek and TailTips). §1 and §4 counts were pulled before IDs 23, 25, 27, 57, 1175 and 18843 were added; the difference is a handful of pets.

## 2. User journeys

Terms such as *band*, *plausible range* and *launch wave* are defined in §3.

**UJ-1. Sari's new kitten gets its first weigh-in.**
Sari, 22, lives in Bekasi. She creates a profile for Mochi, a 3-month-old kitten, on Saturday evening. Pet creation doesn't ask for weight.

1. On Sunday at 10:00 she gets a push: "Waktunya timbang Mochi ⚖️". She has no pet scale.
2. She taps it. The app opens Mochi's weight view with the weight form already open, date set to today. A one-line tip says to weigh herself holding Mochi, then subtract her own weight.
3. She steps on the bathroom scale twice and types "2,1". The field shows **kg** next to the number. She saves.
4. The chart shows one dot at 2.1 kg and the message "Catat lagi untuk melihat tren berat Mochi". There's no band: Mochi is under 12 months.
5. Two weeks later (Mochi is under 6 months) the next reminder comes. After the second weigh-in she sees a line going up.

**UJ-2. Budi's cat Oyen already had a weight.**
Budi typed 4.5 kg on Oyen's profile in October. Oyen is 3 years old.

1. After 1.5.6, Oyen's Health Records show a weight record of 4.5 kg, dated the day Budi last edited the profile, labelled "Dari profil".
2. His weight card shows 4.5 kg with its date. In the weight view, the chart shows one dot inside the shaded band "Kisaran umum kucing dewasa: 3–5,4 kg".
3. His October record is more than 30 days old, so Budi gets the weigh-in reminder during the launch wave. After he logs a new weight, reminders come monthly.

**UJ-3. Dewi adds weight from Shop.**
Dewi browses Shop ("Toko") for her cat Milo. The "for your pet" block shows the card "Isi berat badan Milo biar pilihannya lebih pas".

1. She taps it. The weight form opens as a sheet over Shop.
2. She saves 6 kg. The sheet closes, she is still in Shop, and the recommendations refresh using Milo's body size.

**UJ-4. Rudi's cat had a "20 kg" weight.**
Rudi typed "20" for his 2-month-old kitten in October (probably 20 ons = 2 kg).

1. At migration, 20 kg is outside the plausible range for cats. Read as ons it's 2 kg, which is inside the cat range, so the weight record is created as 2 kg, labelled "Dari profil". Rudi isn't told anything.
2. The record is older than 14 days, so he gets a weigh-in reminder in the launch wave.
3. He types "25". The form warns "Berat 25 kg jarang untuk kucing. Mungkin maksudnya 2,5 kg?" He taps "Ya, 2,5 kg" and saves 2.5 kg.

**UJ-5. Rina weighs her hamster in grams.**
Rina's Syrian hamster Kiko lives on Rina's kitchen scale.

1. The weight form shows **g** next to the field. She types 135 and saves.
2. The chart reads in grams. There's no band (bands are for cats and dogs only).

**UJ-6. Andi picks his dog's size once.**
Andi's dog Bruno is a 4-year-old mixed breed.

1. Andi logs 12 kg. The weight view asks "Ukuran Bruno?" with Kecil / Sedang / Besar, nothing pre-selected.
2. He picks Sedang. The chart shows the band "Kisaran umum anjing sedang: 10–25 kg". The dot is inside.
3. He can change the size later from the weight view.

**UJ-7. Oyen loses weight.**
A month later Budi logs 3.7 kg, down from 4.5 kg.

1. The chart shows the drop. The dot is still inside the band. The app says nothing about the change: a gaining / losing verdict is out of scope.
2. If a later weight drops below 3 kg, the dot sits under the shading. No text says it is below. The caption under the band is the same as always: "Gemuk atau kurusnya Oyen dilihat dari bentuk badan, bukan angka saja. Kalau ragu, tanya dokter hewan." No diagnosis, no alarm.

## 3. Glossary

- **Weight record:** a Health Record of type `WEIGHT`: date + weight + optional note. Stored as whole grams.
- **Profile weight:** `pet_profiles.weight_kg`. After 1.5.6 it is derived: it always equals the latest weight record, in kg.
- **Latest record:** the weight record with the latest **record date** (not save time).
- **Weight card:** the summary card above the category grid on the Health Record page (FR-360).
- **Weight view:** the full weight page that opens from the weight card: full chart, band, dog size and the weight records (FR-360).
- **Typical band:** a shaded range on the chart: 3–5.4 kg for adult cats, or the range for the dog's chosen size. Never called "ideal", and never turned into an above / below verdict (FR-361).
- **Plausible range:** a wide per-species range (Appendix C) used to catch typing mistakes. A value outside it gets a soft warning; at migration it is auto-corrected if a reading fits, otherwise cleared (FR-366).
- **Valid weight:** a profile weight inside the species' plausible range (Appendix C). §7's coverage metric counts these.
- **No-weight species:** `FISH`, `INSECT`, `SPIDER`, `CRAB`, `HERMIT_CRAB`. Weight doesn't apply to them (FR-358).
- **Age groups:** reminders and freshness split at 6 months (*under 6 months* / *6 months or older*). The band uses **adult** = 12 months or older. Pets without a birthday count as 6 months or older and as adult.
- **Fresh weight:** the latest record date is at most 21 days ago (pet under 6 months) or 45 days ago (6 months or older).
- **Weigh-in reminder:** the new reminder kind `WEIGH_IN` on the 1.5.0 health reminder system.
- **Launch:** the day the 1.5.6 server is deployed. The migration (FR-366) runs at deploy.
- **Launch wave:** the first weigh-in reminders for pets that exist at launch, spread over 21 days starting on the day the **1.5.6 app is released** in the app stores (FR-363).
- **Ons:** Indonesian everyday unit, 1 ons = 100 g. Likely source of many ×10 weights.
- **Dates:** all dates and times are WIB, as in 1.5.0.
- **Number format:** body text uses English number format (2.1 kg, 1,250 g). Quoted Indonesian UI text and typed input use Indonesian format ("2,1 kg", "1.250"). FR-359 sets how typed input is read.

## 4. What exists today

| Area | Current state |
|---|---|
| Storage | `pet_profiles.weight_kg` `NUMERIC(5,2)`, nullable, > 0 and ≤ 200 (`V20260818_0517__add_pet_profile_weight.sql`). The profile DTOs accept 0.1–200. No weight history and no weight-specific timestamp: only the profile's last-edit time. |
| Where it's set | Only Edit pet profile (`pet_profile_edit_page.dart`), field "Berat badan (kg)", hint "Opsional. Dipakai untuk merekomendasikan produk yang pas." The field is pre-filled with the current weight and sent again on every Save. The create API accepts `weightKg`, but the create page doesn't send it. |
| Comma bug | The app saves `double.tryParse(text)` (still so on `dev_1.5.4`). "4,5" or "4.5 kg" return nothing, so no weight is sent and Save still succeeds. Hex agreed (2026-12-01) to hotfix it before 1.5.6, outside this PRD (Appendix B). Weight is never logged on the server, so what owners typed can't be recovered. |
| Data quality (30 Nov pull, cat limit 12 kg; §1 uses the 27 Nov pull) | Cats, dogs, rabbits and hamsters with a weight (1,035): 788 in range, 216 look ×10 (e.g. cats at 20 = probably 20 ons), 17 look like grams or ×100, 14 junk. 84% of cat weights are whole numbers. For cats, weight ÷ 10 fits the cat's age in about 6 of 10 cases (129 of 207). |
| When weights were set | 63% of weighed pets were last edited within 1 hour of creation. Pets created in August (before the field existed) reached only 0.4% coverage later. |
| Health Records | Types `VACCINE`, `DEWORM`, `MENSTRUATION`, `NEUTER`, `CUSTOM`, `VET_VISIT`. The DB CHECK constraint needs a migration for a new type. Old clients don't get `VET_VISIT` records in their list. Page `/profile/health`: 6 category cards, then "SEMUA CATATAN · TERBARU". 826 pets (3.3%) have any record. |
| Health reminders (1.5.0) | One daily run at 10:00 WIB, category `PET_REMINDER`, tiers 1–8, at most one push per pet per day for tiers 3–8 (no per-user cap), movable reminders defer up to 3 days. Version-gated per device token, with a launch queue for late updaters. Species other than cat and dog get no system-generated reminders. ⚠️ **No reminders have been sent yet:** the production switch `health_reminder_settings.enabled` is off. Dev will turn it on with the 1.5.4 release (12-02). Weigh-in reminders run on the same switch. |
| Shop "for your pet" | Body size from weight: < 10 kg small, 10–25 medium, > 25 large (`ProfileFacts.bodySizeOf`). No weight → skips the size step and shows the card "Isi berat badan {pet} biar pilihannya lebih pas", which opens Edit pet profile. The card has no tracking events. |
| Repurchase reminder | Not part of this feature. `DepletionForecast` reads the weight, but the repurchase scan is off (`SHOP_REPURCHASE_SCAN_ENABLED` defaults to false), so it gains nothing from 1.5.6. |
| Breeds and dog size | Breed is free text (≤ 60 characters); the app offers 39 cat and 43 dog breeds with no size information. The human-age card asks for a 4-tier dog size each time and doesn't save it; it isn't changed here. |
| AI triage | Sends weight to the model rounded to 0.1 kg (`GeminiDeveloperApiClient.weightLabel`). A 50 g hamster becomes "0.0" or "0.1 kg". |
| App | `isCompleteForReco` (= birthday **and** weight) in `pet_profile.dart`. `[DEV]` list any other screen that shows the profile weight or sends owners to Edit pet profile for weight (e.g. profile-completeness prompts). In 1.5.6 each one shows the latest record in the pet's unit, or opens the weight form. |

## 5. Features

### FR-358: Weight record type

- New Health Record type **`WEIGHT`** (Indonesian "Berat badan", English "Weight"). Fields: **date** (any date up to today, WIB; no lower limit, because birthdays are often guessed) (Albar, 2026-12-01), **weight** (unit per FR-359), **note** (optional, same limits as other record notes). No photo. No "Next date" field: the next weigh-in reminder comes from FR-363.
- **Storage:** each record stores the weight as **whole grams** (2.15 kg = 2,150 g; 135 g = 135 g), so nothing is rounded (Albar, 2026-12-01).
- **One weight record per pet per date.** Saving a new weight, or editing a record's date, onto a date that already has one replaces that record and shows a short notice (Appendix A). If two saves for the same date arrive at once, the later one wins.
- Owners can edit (date, weight, note) and delete weight records like other records. After any create, edit or delete, the profile weight is recalculated (FR-362).
- **Not available for no-weight species** (`FISH`, `INSECT`, `SPIDER`, `CRAB`, `HERMIT_CRAB`): the type doesn't appear anywhere, and these pets get no weigh-in reminder and no Shop weight card (Albar, 2026-11-30). Every other species can log weight.
- **Species change** (1.5.0 allows changing a pet's species) (Albar, 2026-12-01):
  - Records keep their stored grams and are shown in the new species' unit (FR-359).
  - To a no-weight species: the weight card, weight records and reminders disappear and the profile weight is cleared. Records are kept and come back if the species changes back.
  - Dog size is kept, but only used while the pet is a dog.
  - To generic `OTHER` with records: the unit is fixed to kg.
  - The next weigh-in reminder is recomputed from the latest record, as after an edit (FR-363).
- **Where weight records show** (Hex, 2026-12-03; was Albar, 2026-12-01): in the weight view's record list, and on the Diary timeline and calendar with the weight icon. They **don't appear in the Health Record page's "SEMUA CATATAN · TERBARU" list**: the weight card above it already shows the latest weight and opens the full list, so the list isn't filled with repeated weigh-ins. The category filter on that page has no weight option either. Tapping a weight record (weight view or Diary) opens the weight form in edit mode. They don't drive milestones.
- **Record-type dropdown:** "Berat badan" is listed in the "Jenis" dropdown of the generic "Tambah catatan" form (before "Lainnya"). Choosing it switches the form to the weight form (FR-359) (Albar, 2026-12-01).
- Database and icon changes: Appendix B (New record type).

**AC1** Mochi (cat) has a weight record of 2.1 kg on 30 Nov. Sari saves 2.3 kg for 30 Nov. Mochi has one record for 30 Nov, at 2.3 kg, and the replace notice shows.
**AC2** A pet whose species is `FISH` never sees the Weight type (card, view, "Jenis" option) or a weigh-in reminder. For a cat, a weight record of 2.1 kg appears in the weight view and on the Diary timeline, and tapping it opens the weight form in edit mode; it doesn't appear in the Health Record page's "SEMUA CATATAN · TERBARU" list.
**AC3** Sari can't pick a date after today for a weight record.
**AC4** Mochi has records on 20 and 30 Nov. Sari edits the 20 Nov record's date to 30 Nov. Mochi now has one record for 30 Nov (the edited one), and the replace notice shows.
**AC5** Budi changes Oyen's species from cat to `FISH`. The weight card, weight records and reminders disappear and the profile weight is empty. He changes it back to cat: the records show again, and the profile weight equals the latest one.

### FR-359: Weight form

The same form is used from the weight card and view (FR-360), the "Jenis" dropdown (FR-358), the reminder (FR-363) and the Shop card (FR-365). It opens as a sheet over the current page. Saving shows the existing health-record save toast; editing and deleting use the existing record edit and delete flow, including its delete confirmation.

- **Unit is fixed by species** and shown right next to the field (Albar, 2026-11-30):

| Unit | Species |
|---|---|
| **kg** | `CAT`, `DOG`, `RABBIT`, `CHICKEN`, `DUCK`, `CIVET`, `OTTER`, `GOAT`, `SHEEP`, `COW` |
| **g** | `HAMSTER`, `GUINEA_PIG`, `SUGAR_GLIDER`, `BIRD`, `LIZARD`, `SNAKE`, `TURTLE`, `FROG`, `HEDGEHOG`, `MOUSE`, `SQUIRREL` |
| **Owner picks once** | `OTHER` (species unknown): on the first weight entry the owner picks kg or g; it then stays fixed for that pet. A pet whose first record was migrated from the profile is fixed to kg. |

Units for `OTTER`, `GOAT`, `SHEEP`, `COW`, `FROG`, `MOUSE` and `SQUIRREL` follow typical adult weights (Albar, 2026-12-01).

- **Gram species show kg from 1,000 g** (Albar, 2026-12-01). Input stays in grams. Anywhere a weight is shown (latest weight, list, chart axis), a value of 1,000 g or more is displayed in kg (45,000 g → "45 kg"). This covers large tortoises and iguanas.
- **How weights are displayed:**
  - kg: up to 2 decimals, trailing zeros trimmed, Indonesian comma ("2,1 kg", "4 kg", "2,15 kg").
  - g: whole numbers ("135 g").
  - Grams shown in kg (1,000 g or more): grams ÷ 1,000, up to 2 decimals, rounded half up ("1.255 g" → "1,26 kg").
  - One chart uses one unit: if any record of a gram species is 1,000 g or more, the whole chart is in kg.
- **Precision:** kg allows up to 2 decimals; g allows whole numbers only.
- **No-scale tip:** one line under the field (Appendix A), and on the empty weight view (FR-360), for kg species only. Gram species (hamsters, birds, geckos…) are weighed on a kitchen scale, so they don't see it (Albar, 2026-12-01).
- **Reading the number** (Albar, 2026-11-30). A space or the unit typed after the number is ignored ("4,5 kg" → 4.5).
  - **kg field:** one "," or "." is the decimal separator: "4,5" and "4.5" both mean 4.5. Trailing zeros don't count towards the 2-decimal limit ("1.250" → 1.25). More than 2 decimals ("4,567") is an error ("Maksimal 2 angka di belakang koma"); more than one separator ("1.250,5") shows "Masukkan angka yang benar, contoh 2,5".
  - **g field:** a "," or "." followed by exactly 3 digits is a thousands separator, as Indonesians write it ("1.250" or "1,250" → 1,250 g; "12.500" → 12,500 g). Any other decimal is not a whole number of grams: see the soft warning below.
  - Anything that isn't a number shows a field error (Appendix A, per unit). Save never silently drops the value.
- **Soft warning:** checked on Save, before the hard limits, so a value above 200 kg can still get a suggestion (AC14).
  - It shows when the value is outside the species' plausible range (Appendix C), above the hard limit, or a decimal in a g field.
  - **Suggestion:** the warning suggests another reading of the number if that reading lands inside the plausible range. Readings are tried in this order:
    - kg species: first as ons (÷ 10), then as grams (÷ 1,000)
    - g species: first as kg (× 1,000), then as ons (× 100). For example, a hamster at "0,15" → 150 g, and at "1" → 100 g

    The suggestion is rounded to the unit's precision. "Ya, {suggested}" saves the suggested value. "Tetap {value} {unit}" saves the typed value, and is only offered when the typed value can be stored (within the hard limits, and whole in a g field); otherwise the second button is "Ubah".
  - If no reading fits, the warning asks the owner to check, with "Simpan" (only if storable) and "Ubah".
  - The app never changes a value without the owner's tap. Species with no plausible range (Appendix C) get no range warning.
- **Hard limits:** > 0, and ≤ 200 kg (200,000 g), as today. Farm animals above 200 kg can't be logged in 1.5.6. A typed value outside the hard limits with no suggestion shows a field error: "Berat harus lebih dari 0" or "Berat maksimal 200 kg" (Albar, 2026-12-01).
- **{species} in warnings** uses the app's existing Indonesian species names (kucing, anjing, kelinci, hamster…). For pets in the "Lainnya" groups it uses the specific species name (e.g. musang).

**AC6** Sari types "2,1" for Mochi (cat). 2.1 kg is saved.
**AC7** Sari types "2,1 kg". 2.1 kg is saved.
**AC8** Sari types "dua". The field shows "Masukkan angka yang benar, contoh 2,5" and nothing is saved. Typing "0" shows "Berat harus lebih dari 0". For a goat (no plausible range), "250" shows "Berat maksimal 200 kg".
**AC9** Rudi types "20" for his cat. The warning "Berat 20 kg jarang untuk kucing. Mungkin maksudnya 2 kg?" shows. "Ya, 2 kg" saves 2 kg; "Tetap 20 kg" saves 20 kg.
**AC10** Rina types "135" for Kiko (hamster). The unit is g, no warning shows, and 135 g is saved.
**AC11** Rina types "0,15" for Kiko. The warning suggests 150 g, with "Ya, 150 g" and "Ubah" (no "Tetap"). A guinea pig owner who types "1.250" saves 1,250 g with no warning.
**AC12** An owner of an `OTHER` pet logs a first weight and picks g. Every later weight form for that pet shows g with no picker.
**AC13** Budi types "4,567" for a cat. The field shows "Maksimal 2 angka di belakang koma". If he types "1.250" instead, 1.25 kg is saved with no error.
**AC14** A cat owner types "4500". It's above the hard limit, but read as grams it's 4.5 kg: the warning suggests 4.5 kg with "Ya, 4,5 kg" and "Ubah".
**AC15** A tortoise owner saves 45000 g. The latest weight and the chart show "45 kg". A record of 1255 g shows as "1,26 kg"; a cat record of 4.10 kg shows as "4,1 kg".

### FR-360: Weight card and weight view

Weight gets two surfaces (Albar, 2026-12-01): a **weight card** on the Health Record page and a **weight view** that opens from it. Layout details are `[DESIGN]`.

- **Weight card:** a summary card **above the 6-card category grid**, so weight isn't a lone seventh card at the bottom. Tapping the card opens the weight view; its "Catat berat" button opens the weight form.
  - **Header** (Hex, 2026-12-03): a small purple scale icon (18 dp, outlined, no background block) right before the title "Berat badan", then "+ Catat berat" on the right. The same outlined scale icon is used wherever weight has an icon (record rows, Diary, inbox).
  - **Spacing** (Hex, 2026-12-03): 8 dp from the weight card to the "KATEGORI" label (12 including the label's own 4 dp top padding). The gap between the category grid and "SEMUA CATATAN · TERBARU" is tightened the same way, from 20 to 8 (today 24 including the label padding, now 12). The two section labels ("KATEGORI", "SEMUA CATATAN · TERBARU") go from 11 to 13 sp, and the category cards get shorter: fixed height 100 dp (today about 125), icon circle 40 (today 44) with a 20 icon, 8 dp padding (today 12 top and bottom, 6 sides), 8 dp from icon to name as today (Hex, 2026-12-03). The Konsultasi card subtitle changes from "Gejala & dokter" to "Cek Cepat" (EN "Quick Check"), the app's existing name for the AI quick check that the card already opens (`/triage`); change the id and en values of `healthConsultCardSubtitle` (Hex, 2026-12-03).
  - **Category card look and health colours** (Hex, 2026-12-03): each category card takes a light tint of its category colour with a matching border, and the icon sits in a white 40 dp circle with a faint shadow; grid and height as above. Selected filter: 2 dp border in the icon colour. The health record colours change **app-wide** (category cards, record list, Diary timeline capsules, calendar cells), icon / card background / card border:

    | Type | Icon | Card background | Card border |
    |---|---|---|---|
    | Vaksin (`VACCINE`) | #4A7BD8 blue | #E1EBFB | #BFD3F4 |
    | Obat Cacing (`DEWORM`) | #22A06B green | #DAF1E5 | #ADDDC4 |
    | Sterilisasi (`NEUTER`) | #845EC9 purple | #EBE2FA | #D1BFF0 |
    | Berahi (`MENSTRUATION`) | #E0527A rose | #FBE1EA | #F0B9CC |
    | Konsultasi (`CONSULT`) and Kontrol dokter (`VET_VISIT`) | #E8833A orange | #FDE6D3 | #F4C9A4 |
    | Lainnya (`CUSTOM`) | #1E9AA8 teal | #D9EFF1 | #A9DAE0 |

    Weight (`WEIGHT`) uses the brand purple, like Sterilisasi; the two are told apart by their icons.
  - **Record card icons** (Hex, 2026-12-03): the record cards in "SEMUA CATATAN · TERBARU" show their type's icon in its colour on the type's card background, the same as the category cards. Today every record shows 🐾 (consults 🏥). Done records stay faded as today. Nothing else on the page changes.

| Card state | What the card shows |
|---|---|
| No records | Empty state message and "Catat berat" |
| One record | Latest weight with its date, **no chart** (Hex, 2026-12-03: a single dot on an empty band looks unfinished), the message "Catat lagi untuk melihat tren berat {pet}", and "Catat berat" |
| Two or more records | Latest weight with its date, a small chart with band shading if any, and "Catat berat" |

  The card shows no band caption and no size question; those live in the weight view.
- **Weight view:** title "Berat badan". From top to bottom:
  - the latest weight and its date, large, at the top of the chart card (same style as the weight card; numbers only, no trend) (Hex, 2026-12-03);
  - the full chart with the band and its caption (FR-361);
  - the dog size question or the chosen size with "Ubah ukuran" (dogs only, FR-361);
  - the weight records, newest first, grouped in one card, each row with weight, note (if any), date and the "Dari profil" label if migrated; rows don't repeat the scale icon or the "Berat badan" type name (Hex, 2026-12-03) `[DESIGN]`. The label is removed once the owner edits that record (Albar, 2026-12-01). Tapping a record opens the weight form in edit mode, where it can also be deleted;
  - "Catat berat".
- **Weight view with no records** (Hex, 2026-12-03): the chart card shows a faint placeholder chart (light gridlines and a dashed line, no numbers) with the scale icon and the empty message under it; below the card, the no-scale tip (kg species only). The page doesn't sit empty `[DESIGN]`.
- **Deep links:** the reminder (FR-363) opens the weight view with the form open. The weight view itself is reachable by deep link `[DEV]`.
- **Chart:** all weight records, all time, no range switcher (Albar, 2026-11-30). Dots for records, a line between them. The axis must make a 0.1 kg change visible for kg species: a competitor got complaints for showing whole kg only, which hid a kitten's 0.2 kg change (Hex). Small pets get finer steps; larger pets may use wider gridlines. Gram species use grams, or kg for the whole chart once any record reaches 1,000 g (FR-359).
- **One record:** the weight view's chart is never empty while there's a record: it shows the single dot (and band, if any). The weight card shows no chart until there are two records.
- **No verdicts:** neither surface says whether the pet is gaining, losing or stable, or whether it is above or below the band (Hex).

**AC16** Oyen has one migrated record of 4.5 kg. The weight card shows 4.5 kg with its date, no chart, and the message "Catat lagi untuk melihat tren berat Oyen". In the weight view, the record shows the label "Dari profil".
**AC17** Mochi has records of 1.2, 1.4 and 1.6 kg. In the weight view's chart the three dots are visibly apart, and the axis labels step in 0.1 kg.
**AC18** Oyen goes from 4.5 kg to 3.7 kg. No text about the change appears.

### FR-361: Typical band

- **Cats:** shaded band **3–5.4 kg**, label "Kisaran umum kucing dewasa: 3–5,4 kg", with a note that large breeds such as Maine Coon can weigh more (Hex, 2026-12-01).
  - **Not "ideal":** 3.6–5.4 kg is the North American *average* (8–12 lb), not a vet-defined ideal; vet bodies judge each cat by body condition score instead (Appendix C).
  - **Lower edge 3 kg:** cats in Southeast Asia are smaller (a Malaysian clinic sample averaged 4.3 kg; in our data the median adult cat is 4 kg and a quarter are 3 kg or less). With 3.6 kg as the floor, about 6 in 10 of our adult cats would sit outside the band.
- **Dogs:** a typical band for the dog's size (Albar, 2026-11-30):
  - **Kecil** 1 to under 10 kg; **Sedang** 10 to under 25 kg; **Besar** 25 to 45 kg (both edges included). The 1 kg floor and 45 kg ceiling are Albar's judgement, and giant dogs (above 45 kg) sit above the large band. The cat band includes both edges (3 and 5.4 kg are inside).
  - The cut-offs follow Shop's sizes (< 10 / 10–25 / > 25 kg), which roughly match published size classes (Appendix C). The human-age card's 4-band set (< 9 / 9–23 / 23–41 / > 41) is not used.
- **Why "typical", not "ideal" (cats and dogs):** no vet body defines an ideal weight by species or size class; the ideal is set per animal with a body condition score (BCS). A band says how heavy most adults are, not whether this pet is fat, so it only partly answers "is my pet fat?". A real ideal range would need breed or BCS, both out of scope.
- **Dog size:** the owner picks it once, in the weight view, the first time the band would show ("Ukuran {pet}?": Kecil / Sedang / Besar).
  - Nothing is pre-selected (Hex, 2026-12-01: breed is free text and there is no breed → size list). No band shows (on the card or in the view) until the owner picks.
  - The question can't be dismissed, but it doesn't block logging weight.
  - The owner can change the size from the weight view ("Ubah ukuran"); a read-only pet can't. It is stored per pet `[DEV]`.
  - Size is **never** derived from the dog's weight, because that would make an overweight small dog look normal.
  - No new field on Edit pet profile. Shop keeps its own weight-based size (Hex), so the two can differ.
- **Age:** the band shows only if the pet was 12 months or older **on the latest record's date**, so an adult band is never drawn against a kitten weight. Pets without a birthday count as adult (as in 1.5.0).
- **No band** for any other species.
- **No above / below text** (Hex, 2026-12-01): when a weight is outside the band, the dot simply sits outside the shading. Nothing says "above" or "below", there are no alarm colours and no consult link.
- **Band caption:** whenever a band shows (weight view only), one fixed line under it, whatever the weight: "Gemuk atau kurusnya {pet} dilihat dari bentuk badan, bukan angka saja. Kalau ragu, tanya dokter hewan." (Appendix A).

**AC19** Oyen (cat, 3 years, 4.5 kg) shows the band "Kisaran umum kucing dewasa: 3–5,4 kg" and, in the weight view, the band caption.
**AC20** Oyen's latest weight is 2.8 kg. The dot sits below the shading. No text says it is below the band, and the caption is the same as at 4.5 kg.
**AC21** Mochi (cat, 3 months) shows no band.
**AC22** Bruno (dog, 4 years, mixed breed) has no size. The weight view asks "Ukuran Bruno?" with nothing selected. After Andi picks Sedang, the band 10–25 kg shows.
**AC23** Andi changes Bruno's size to Kecil. The band becomes 1–10 kg, and the 12 kg dot sits above the shading with no "above" text.
**AC24** Kiko (hamster) never shows a band or a size question.
**AC25** Luna (cat) turns 12 months on 1 Dec. Her latest record is dated 20 Nov, so no band shows. After a record dated 2 Dec, the band shows.

### FR-362: Profile weight follows the latest record

- `pet_profiles.weight_kg` always equals the **latest record**, converted from grams to kg and rounded half up to 2 decimals, with a minimum of 0.01 kg so a pet under 5 g still has a weight. It is recalculated after every weight record create, edit or delete, and when a species change hides or restores records (FR-358). With no weight records left it becomes empty.
- Shop "for your pet" and `isCompleteForReco` keep reading this one value; their logic doesn't change (Hex).
- **AI triage:** its logic doesn't change. Only the weight label changes: it sends the latest record's exact weight in the pet's unit, with **no rounding** (e.g. "4,35 kg", "135 g"), instead of rounding to 0.1 kg (Albar, 2026-12-01; Hex agreed 2026-12-01).

**AC26** Oyen has records 4.5 kg (1 Oct) and 3.7 kg (1 Nov). The profile weight is 3.7. Budi deletes the 1 Nov record; the profile weight becomes 4.5. He deletes the last one; the profile weight is empty and Shop shows the "add weight" card.
**AC27** Budi edits the 1 Oct record's date to 5 Nov. That record is now the latest, and the profile weight equals it.
**AC28** Kiko's latest record is 135 g. The record shows 135 g, the profile weight is 0.14 kg (rounded half up), and AI triage receives "135 g". A 3 g gecko's profile weight is 0.01 kg.

### FR-363: Weigh-in reminder

New reminder kind **`WEIGH_IN`** on the 1.5.0 health reminder system: same daily run at 10:00 WIB, category `PET_REMINDER`, same mute, routing and version gating. It needs the health reminder switch on (§4; turned on with 1.5.4).

- **Who gets it:** every pet that can log weight (FR-358). This is a deliberate exception to 1.5.0's rule that species other than cat and dog get no system-generated reminders (Albar, 2026-11-27).
  - Gated **per device token** for app 1.5.6 or later, as in 1.5.0.
  - Read-only, deceased or paused pets follow the 1.5.0 pause rules.
  - No per-user cap (as in 1.5.0): an owner with several pets can get one weigh-in reminder per pet on the same day.
- **Interval** (Albar, 2026-11-27 and 2026-11-30): **14 days** if the pet is under 6 months, otherwise **30 days**. Age is taken on the date the interval is counted from (see Next due date below).
- **Next due date:**
  - **After a weight record is saved** (any entry point): latest record date + interval. If that date is already past (e.g. a backdated record), due = save date + interval.
  - **After an edit or delete:** recomputed from the new latest record. If none is left, the pet is treated as having no weight (below).
  - **After a reminder is sent or dropped and no weight is saved** (see Priority): next due = that reminder's original planned date (before any deferral) + interval.
  - **Pets with no weight record:** first due **the day after the pet is created** (D+1), then the same interval until a first weight is saved.
  - **Launch wave:** pets that exist at launch get their first due date spread evenly over **21 days** starting on the day the 1.5.6 app is released in the app stores, so the wave reaches updated phones (Albar, 2026-11-30 and 2026-12-01), e.g. by pet ID `[DEV]`, if they have no weight record (including pets whose weight was cleared at migration, FR-366) or their migrated record's date + interval is already past.
  - **Late updaters:** a device that updates to 1.5.6 after its pet's planned date follows 1.5.0's launch queue.
- **Priority:** a new **lowest tier** (tier 9), below every 1.5.0 kind, and **movable** (Albar, 2026-11-30).
  - If the pet's day is taken (another reminder, birthday, anniversary, milestone push, recall day), it moves to the next free day for up to 3 days.
  - After that it is dropped (`expired_defer`).
  - It never displaces another reminder.
- **Satisfied:** saving any weight record (any record date) while a weigh-in reminder is planned cancels it (`satisfied`), and the next due date is planned from the new latest record.
- **Tap:** opens the pet's weight view with the weight form already open, date today, weight empty (Albar, 2026-11-30). The 1.5.0 routing rules apply (pet switch, unsaved-form toast, gone or read-only pet → inbox with toast).
- **Copy:** Appendix A. As with 1.5.0 reminders, an in-app inbox item is written too; it uses the same title and body as the push, with the weight icon (Albar, 2026-12-01).
- New `NotificationType` values mapped in `PushCategory.of`, a rebuilt `ck_notifications_type`, and `kPushDirectTypes` (Appendix B).

**AC29** Sari creates Mochi on Saturday 5 Dec at 20:00 WIB. On Sunday 6 Dec at 10:00 she gets "Waktunya timbang Mochi ⚖️".
**AC30** Sari ignores it. Mochi is 3 months old, so the next weigh-in reminder comes on 20 Dec.
**AC31** Sari logs 2.1 kg on 22 Dec, dated 22 Dec. The next weigh-in reminder is due 5 Jan (Mochi is still under 6 months on 22 Dec).
**AC32** Oyen (3 years) has a record dated 1 Dec, saved on 1 Dec. The next weigh-in reminder is due 31 Dec.
**AC33** Mochi's vaccine reminder is planned for the same day as her weigh-in reminder. The vaccine reminder is sent, and the weigh-in reminder moves to the next free day. If no day is free within 3 days, it is dropped and the next one is planned 14 days after its planned date.
**AC34** Tapping the weigh-in push opens Mochi's weight view with the form open and today's date.
**AC35** Kiko (hamster) gets weigh-in reminders. A pet of species `FISH` never does.
**AC36** At launch, about 23,800 pets in the launch wave are spread over 21 days; no day plans much more than 1/21 of them.
**AC37** Kiko is 8 months old. Rina logs her weight the day before a planned reminder. The reminder is cancelled (`satisfied`), and the next due date is 30 days after the new record's date.
**AC38** On 10 Jan, Budi logs a weight for Oyen dated 1 Dec. 1 Dec + 30 days is already past, so the next weigh-in reminder is due 9 Feb (10 Jan + 30 days).
**AC39** Budi has a 1.5.6 phone and a 1.5.4 tablet. The weigh-in push goes only to the phone.

### FR-364: Weight leaves Edit pet profile

- Remove the weight field ("Berat badan (kg)") and its hint from Edit pet profile in the 1.5.6 app. The 1.5.0 "Status Kesehatan" group that sat below it moves up `[DESIGN]`; the rest of the page doesn't change.
- After 1.5.6 the only ways to set weight are weight records: the weight card and view, the "Jenis" dropdown, the weigh-in reminder and the Shop card.
- No weight field is added anywhere else (§6 Non-goals).

**AC40** On 1.5.6, Edit pet profile has no weight field. All other fields and the Status Kesehatan group are unchanged apart from their position.

### FR-365: Shop "add weight" card opens the weight form

- The Shop card "Isi berat badan {pet} biar pilihannya lebih pas" opens the weight form (FR-359) **as a sheet over Shop**. After saving, the sheet closes, the owner stays in Shop, and "for your pet" refreshes using the new weight (Albar, 2026-11-30).
- Closing the sheet without saving changes nothing.
- The card's copy doesn't change. It shows when the profile weight is empty, except for no-weight species, which never see it.

**AC41** Dewi taps the card for Milo, saves 6 kg, and is still in Shop. "For your pet" now uses the small-size step, and the card is gone.
**AC42** Dewi opens the sheet and closes it without saving. She is still in Shop and the card is still there.
**AC43** A pet of species `FISH` never shows the "add weight" card.

### FR-366: Migrating existing weights

A one-off job at launch, following the 1.5.0 backfill precedent (bypasses the write rate limit, publishes no milestone events, sends no pushes).

- For every pet with a profile weight:
  - **In the species' plausible range** (Appendix C), or a species with no range: create a weight record with that weight (converted to grams), dated the **profile's last-edit date (WIB)**, marked as migrated (label "Dari profil"). The profile weight is unchanged.
  - **Outside the range: auto-correct if a reading fits, otherwise clear** (Albar, 2026-12-01; Hex agreed 2026-12-01). The values were typed into a kg field, so the form's **kg** readings (FR-359) are tried for every species, in order: ÷ 10 (ons), then ÷ 1,000 (grams).
    - A reading is used if it lands inside the species' plausible range, with no age check (Albar, 2026-12-01). Corrected values are rounded to whole grams.
    - If a reading fits, create the record with the corrected value, dated and labelled as above. The profile weight becomes the corrected value.
    - If none fits, create **no** record and **clear** the profile weight. These pets join the launch wave (FR-363).
    - Owners aren't told either way (Albar, 2026-11-30).
  - **No-weight species:** no record, profile weight cleared.
- **Known limits:**
  - The last-edit date can be later than when the weight was really entered, if the profile was edited afterwards. That is the only timestamp that exists.
  - With the cat plausible maximum at 15 kg, about 31 cats at exactly 13, 14 or 15 kg migrate unchanged, including about 15 kittens whose values look ×10. Albar accepted this (2026-11-30): owners correct them with the next weigh-in.
  - Auto-correction is a best guess. In the form the owner confirms a suggestion; at migration nobody does. In the 30 Nov data about 30 corrected values would still not fit the pet's age (about 21 kittens above 4 kg, 7 adult cats below 2 kg, 3 cats at 0.1–0.2 kg). Albar accepted this (2026-12-01): corrected records look like any migrated record, and the next weigh-in fixes a wrong one.
- **Expected** (27–30 Nov data, cat limit 15 kg):
  - About 819 cat, dog, rabbit and hamster weights migrate unchanged (788 in range at 12 kg, plus 31 cats at 13–15 kg).
  - Of the about 216 out-of-range weights, about 215 are corrected (198 cats, 14 hamsters, 2 dogs, 1 rabbit) and 1 is cleared (a rabbit at 169 kg).
  - Of the 87 weights of other species: about 6 (fish, insects) are cleared, about 58 (`OTHER`, `OTTER`) have no range and migrate as is, and about 23 are checked against Appendix C (their outcomes are in the job report).
- Until 1.5.6 ships, out-of-range values stay as they are (Albar, 2026-12-01; Hex agreed 2026-12-01). A comma-bug hotfix before 1.5.6 only fixes new input; existing values wait for this migration.
- Each migrated record stores its source (`migration`) and whether it was corrected, for metrics and support. The job reports counts per species: migrated unchanged, corrected, cleared, skipped.

**AC44** Oyen (cat) has 4.5 kg, profile last edited 12 Oct. After the job: one weight record 4.5 kg dated 12 Oct with "Dari profil"; profile weight 4.5.
**AC45** Rudi's kitten has 20 kg. After the job: one weight record of 2 kg (÷ 10 is inside the cat range) with "Dari profil", and profile weight 2. A rabbit with 169 kg fits no reading (16.9 kg or 0.169 kg are both outside 0.3–10 kg), so after the job it has no weight record, an empty profile weight, and a first weigh-in reminder planned in the launch wave.
**AC46** Running the job sends no pushes and creates no milestone or overdue items.
**AC47** Kiko (hamster) has 0.15 kg on the profile (in range: 150 g). After the job, the record is 150 g.

### FR-367: Old app versions

- **Old clients don't get `WEIGHT` records** in their Health Record list, as with `VET_VISIT`, so the unknown type can't crash the old app or be edited into a Custom record.
- **Old apps' Edit pet profile** still shows the profile weight, which equals the latest weight record.
- **Weight sent from an old app** (Albar, 2026-12-01): old apps send the weight again on every profile Save.
  - The server compares the sent weight with the current profile weight **before** validating it. The same value (compared at 2 decimals), or no value, creates nothing, doesn't move the reminder and never blocks the Save. This matters for tiny pets: a 50 g hamster's profile weight is 0.05 kg, below today's 0.1 kg minimum.
  - A different value creates a weight record dated today. The update API's minimum drops from 0.1 to 0.01 kg. The record follows the one-per-date rule, and the profile weight then follows FR-362.
  - No plausibility warning is possible on old apps; the value is stored as sent.
  - For no-weight species, a sent weight is ignored without an error. For a generic `OTHER` pet with no unit chosen yet, the unit becomes kg.
- Old devices don't receive weigh-in reminders (FR-363 gate per device token).

**AC48** On a 1.5.4 app, Budi changes Oyen's weight from 4.5 to 4.8 kg on Edit pet profile on 10 Dec. A weight record 4.8 kg dated 10 Dec exists, and the profile weight is 4.8.
**AC49** On a 1.5.4 app, Budi only renames Oyen and saves; the weight field still shows 4.8. No weight record is created and the next weigh-in reminder date doesn't change. Rina renames Kiko (hamster, 50 g, profile 0.05 kg) on a 1.5.4 app; the Save succeeds.
**AC50** A 1.5.4 app opening Health Records for a pet with weight records shows the other records and no weight records, without errors.

### FR-368: Tracking

All events go to our own server through `Analytics.capture`. For each event, register it in the event catalog, add the app constant, and make sure the comparison test passes. Nothing depends on PostHog. **Weight values are never sent in events** (health data).

| Event | When | Properties |
|---|---|---|
| `health_record_saved` (existing) | Weight record saved | existing properties with `type` = `WEIGHT`; new: `unit` (kg / g), `suggestion_shown`, `suggestion_accepted`, `kept_out_of_range`, `replaced_same_date`. `entry` gets new values `weight_card`, `weight_view`, `record_type_dropdown`, `shop_weight_card` `[DEV]` exact naming |
| `health_record_deleted` (existing) | Weight record deleted | `type` = `WEIGHT` |
| `weight_view_opened` (new) | Weight view opened | `pet_species`, `record_count`, `band_shown`, `source` (weight_card / reminder / deep_link) |
| `weight_unit_selected` (new) | `OTHER` pet's unit picked on first entry | `unit` |
| `weight_dog_size_selected` (new) | Dog size picked or changed | `size`, `is_change` |
| `shop_weight_card_shown` (new) | Shop "add weight" card shown | `pet_species` |
| `shop_weight_card_tapped` (new) | Card tapped | `pet_species` |
| `health_reminder_sent`, `health_notification_sent`, `health_notification_opened`, `health_reminder_cancelled` (existing) | Weigh-in reminder sent, opened or cancelled | `reminder_kind` / `notification_kind` = `WEIGH_IN`; `origin` gets `launch_wave` `[DEV]` |

- Records created by the server (migration, old-app saves) fire no app event. §7's record metrics are computed from the database, where each record stores its source (`app`, `old_app`, `migration`) `[DEV]`; migrated records don't count as weigh-ins.
- **Reminder attribution:** a weight saved within 30 minutes of opening a weigh-in reminder is attributed to it, the same rule as 1.5.0.
- `health_profile_field_updated` no longer fires for weight in 1.5.6 (the field is gone). Weight changes are tracked through `health_record_saved`.
- `health_category_filtered` doesn't change: weight is a card above the grid, not a category.

**AC51** Each event fires once, at the moment listed, with the listed properties and no weight value. Staging builds report to the staging data store and debug builds report nothing, as for all events today.

### Cross-cutting checks

**AC52** A pet with no birthday is treated as adult: 30-day reminder interval, and a band if it is a cat, or a dog with a chosen size.
**AC53** Every weight shown anywhere uses the pet's unit (FR-359), except that gram species show kg from 1,000 g, with Indonesian decimal commas (e.g. "2,15 kg").
**AC54** Weight records, reminders and the band follow the pet: switching pets in the app switches all of them.
**AC55** A read-only pet's weight card and view are viewable, but "Catat berat" follows the 1.5.0 read-only rule.
**AC56** "Today" for the record date and for reminders is the WIB date, as in 1.5.0.

## 6. Non-goals

These go to the Roadmap backlog.

- A gaining / losing / stable verdict, or any message about weight change (Hex).
- An above / below verdict against the band (Hex, 2026-12-01).
- Pre-selecting dog size from breed (Hex, 2026-12-01).
- Target weight, body condition score (BCS) self-check, vet PDF export, weight milestones or post prompts (Hex).
- A breed-by-breed ideal weight table: many Indonesian cats and dogs are mixed breed, so cat / dog + size is enough for now (Hex). No "ideal" band for any species (Hex, 2026-12-01).
- A weight field on pet creation, the pet profile card or Diary (Hex; Albar, 2026-11-27).
- A two-field "you + pet minus you" calculator (Albar, 2026-11-30).
- Chart range switches (3M / 6M / 1Y) (Albar, 2026-11-30).
- Admin settings for bands, ranges or reminder intervals (Albar, 2026-11-30).
- Weights above 200 kg (cows and other large farm animals).
- Photos on weight records.

## 7. Success

All metrics use "pets" as defined in §1 (owner not deleted, internal accounts excluded), **minus no-weight species**, which can never have a weight (Albar, 2026-12-01).

| Metric | Baseline | Target |
|---|---|---|
| **Valid weight coverage:** pets with a valid profile weight ÷ pets | Launch day, after migration (expected ~4.5%; ~3.5% on 27 Nov before migration) | **10% within 60 days of launch** (Albar, 2026-12-01) |
| **Freshness:** pets with a fresh weight (≤ 21 days if under 6 months, ≤ 45 days otherwise) ÷ pets | Not measurable before 1.5.6 (no weight dates) | Report from launch; no target |
| **Weigh-ins per weighed pet per month** | — | Report; no target |
| **Repeat logging:** weighed pets with 2+ weight records within 60 days of their first | — | Report; no target |
| **Reminder funnel:** weigh-in reminders delivered → opened → weight saved (attributed) | — | Report; no target |
| **Shop card:** shown → tapped → weight saved | — (card has no events today) | Report; no target |

The target is 10%, not 15%, because reminders come two weeks or a month after each entry, so most second-round reminders land after day 30 (Albar, 2026-12-01). It assumes health reminders are switched on with 1.5.4 (§4); if they aren't, the target is re-set.

**Counter-metrics (guardrails):**
- `PET_REMINDER` mute rate and push opt-outs don't rise after launch.
- Vaccine and deworming reminders displaced by `WEIGH_IN`: must be 0 (it is the lowest tier).
- Share of new weights saved with "Tetap" (kept out of range) after the warning.

## 8. Open questions

None open. Closed on 2026-12-01: migration auto-correction and the comma-bug hotfix (Hex agreed); health reminders not sent because the switch is off, to be turned on with 1.5.4; weight card above the category grid; records stored as whole grams; weight records on the Diary timeline; dog size not pre-selected (no breed → size list); AI triage gets the exact weight (Hex agreed); real numbers FR-358 to FR-368; copy approved.

## Appendix A. Copy

All copy approved by Albar (2026-11-30, coaching session). Weights use Indonesian decimal commas.

| Place | Bahasa Indonesia | English |
|---|---|---|
| Record type, "Jenis" option, weight card title, weight view title | Berat badan | Weight |
| Add button | Catat berat | Log weight |
| Form title | Catat berat {pet} | Log {pet}'s weight |
| Konsultasi category card subtitle (existing key `healthConsultCardSubtitle`, new values; Hex, 2026-12-03) | Cek Cepat | Quick Check |
| Form field | Berat (with unit kg / g shown next to the field) | Weight |
| Note field | (existing note label) | (existing) |
| No-scale tip (kg species only) | Tidak punya timbangan hewan? Timbang dirimu sambil menggendong {pet}, lalu kurangi berat badanmu. | No pet scale? Weigh yourself holding {pet}, then subtract your own weight. |
| Field error, kg (not a number) | Masukkan angka yang benar, contoh 2,5 | Enter a valid number, e.g. 2.5 |
| Field error, kg (more than 2 decimals) | Maksimal 2 angka di belakang koma | Use at most 2 decimal places |
| Field error, g (not a number) | Masukkan angka bulat dalam gram, contoh 135 | Enter a whole number of grams, e.g. 135 |
| Unit picker (OTHER, first entry) | Satuan berat {pet}: kg · g / Tidak bisa diubah setelah disimpan. | {pet}'s weight unit: kg · g / Can't be changed after saving. |
| Warning with suggestion | Berat {value} {unit} jarang untuk {species}. Mungkin maksudnya {suggested}? · Ya, {suggested} · Tetap {value} {unit} (or Ubah when the value can't be stored) | {value} {unit} is rare for a {species}. Maybe you meant {suggested}? · Yes, {suggested} · Keep {value} {unit} (or Edit) |
| Warning without suggestion | Berat {value} {unit} jarang untuk {species}. Cek lagi sebelum menyimpan. · Simpan · Ubah | {value} {unit} is rare for a {species}. Check it before saving. · Save · Edit |
| Same-date notice | Berat tanggal ini sudah ada, kami ganti dengan yang baru. | There was already a weight for this date, so we replaced it. |
| One-record nudge | Catat lagi untuk melihat tren berat {pet}. | Log again to see {pet}'s weight trend. |
| Migrated label | Dari profil | From profile |
| Empty state | Belum ada catatan berat. Catat berat {pet} untuk mulai memantau. | No weight logged yet. Log {pet}'s weight to start tracking. |
| Cat band | Kisaran umum kucing dewasa: 3–5,4 kg / Ras besar seperti Maine Coon bisa lebih berat. (changed by Hex, 2026-12-01) | Typical range for adult cats: 3–5.4 kg / Large breeds such as Maine Coon can weigh more. |
| Dog band | Kisaran umum anjing {ukuran}: {min}–{max} kg | Typical range for {size} dogs: {min}–{max} kg |
| Dog size question | Ukuran {pet}? · Kecil · Sedang · Besar / Ubah ukuran | {pet}'s size? · Small · Medium · Large / Change size |
| Band caption (cats and dogs; new, Hex 2026-12-01) | Gemuk atau kurusnya {pet} dilihat dari bentuk badan, bukan angka saja. Kalau ragu, tanya dokter hewan. | Whether {pet} is too heavy or too light shows in body shape, not just the number. If you're unsure, ask a vet. |
| Push title | Waktunya timbang {pet} ⚖️ | Time to weigh {pet} ⚖️ |
| Push body, no weight yet | Catat berat {pet} supaya kamu bisa pantau tumbuh kembangnya. | Log {pet}'s weight so you can follow how they grow. |
| Push body, has weight | Yuk timbang {pet} lagi dan lihat perkembangannya. | Weigh {pet} again and see how they're doing. |
| In-app inbox item (approved 2026-12-01) | Same title and body as the push | Same as the push |
| Hard-limit errors (approved 2026-12-01) | Berat harus lebih dari 0 · Berat maksimal 200 kg | Weight must be more than 0 · Maximum weight is 200 kg |
| {species} in warnings (approved 2026-12-01) | Existing Indonesian species names (kucing, anjing, kelinci, hamster…); "Lainnya" pets use the specific species (e.g. musang) | Existing English species names |
| Save, edit, delete | (existing health-record save toast, edit flow and delete confirmation) | (existing) |
| Shop card (existing) | Isi berat badan {pet} biar pilihannya lebih pas | Add {pet}'s weight for better picks |

## Appendix B. Notes for developers

Paths are from the code baselines in §0. `[DEV]` re-check on the current branch.

- **Comma bug:** `features/profile/presentation/pet_profile_edit_page.dart` saves `double.tryParse(_weightController.text.trim())` (~L173 on `dev_1.5.4`); the field uses `TextInputType.numberWithOptions(decimal: true)` (~L575) and is pre-filled with the current weight (~L105). The new form must apply FR-359's reading rules and show an error or warning instead of sending nothing. **Hotfix before 1.5.6 (Hex agreed 2026-12-01):** on today's field, read input with FR-359's kg rules (accept "," or ".", ignore a typed unit, show a field error instead of silently saving nothing).
- **Server:** `profile/dto/PetProfileUpdateRequest.java` and `PetProfileCreateRequest.java` validate 0.1–200; `profile/service/ProfileService.java` writes weight only when not null (~L124, ~L236). After 1.5.6, the update API compares a sent weight with the current profile weight **before** validation, lowers the minimum to 0.01, and creates a weight record only when the value differs (FR-367). `weight_kg` is only written by the weight record service (FR-362). The create API's `weightKg` is ignored after 1.5.6 (no app sends it).
- **New record type:** weight value as whole grams; migration rebuilding the `health_records.type` CHECK constraint (as for `VET_VISIT`); icon in `health_record_icons.dart` (`Icons.monitor_weight_outlined`); old clients filtered from the list as for `VET_VISIT`; the 1.5.6 Health Record page also leaves `WEIGHT` out of its "SEMUA CATATAN" list (FR-358). In `health_list_page.dart`, the two `SizedBox(height: 20)` before the section labels become 8; `_sectionLabel` font size 11 → 13; the category grid uses `mainAxisExtent: 100` instead of `childAspectRatio: 0.82`, with the icon circle 40 / icon 20 and card padding 8 (`AppSpacing.sm`) (FR-360). Health colours: change the colours in `features/profile/domain/health_record_icons.dart` `kHealthRecordIcons` (the single table shared by the category cards, record list, Diary timeline capsules and calendar cells) to the FR-360 table, add the card background and border colours as tokens, and give `WEIGHT` an entry (outlined scale, brand purple). The "several records that day" marker `kHealthRecordGenericIcon` keeps its colour. In `health_list_page.dart` `_recordCard`, replace the 🐾 / 🏥 emoji with `healthRecordIconFor(type)` (icon and colour) on the type's card background; keep the 0.55 opacity for done records. Store the `OTHER` pet's chosen unit and the dog size per pet `[DEV]` (where).
- **Reminders:** new `ReminderKind` `WEIGH_IN` (tier 9, movable, like 1.5.0 suggestions); new `NotificationType` values mapped in `PushCategory.of`; rebuild `ck_notifications_type`; add to `kPushDirectTypes`. This CHECK rebuild has been missed several times before; cover it with a test. Launch wave: a plan per pet, spread over 21 days after the migration.
- **Migration:** one-off launch job like the 1.5.0 health-reminder backfill: bypasses the write rate limit, publishes no milestone events, sends no pushes. Record date = profile last-edit date (WIB). Mark records as migrated for the "Dari profil" label and for metrics.
- **Shop:** the "add weight" card (`missing() = "WEIGHT"`) opens the weight form sheet instead of Edit pet profile, and is hidden for no-weight species; refresh `ProfileRecommendationService` results after save.
- **AI triage:** `GeminiDeveloperApiClient.weightLabel` (today `setScale(1)` + " kg"): send the exact record value in the pet's unit, no rounding.
- **Species codes:** `PetSpecies` (`pet_profiles.pet_species`), 27 values on `dev_1.5.4`.
- **Rules doc:** the bands, plausible ranges, units and intervals are also kept in `2.数据算法/体重规则.md`.

## Appendix C. Reference ranges

From Albar's research (2026-11-30) and Hex's check (2026-12-01). The dog, rabbit and hamster plausible ranges are the ones the 27–30 Nov counts used. For cats, the §1 and §4 counts used 12 kg; this PRD and FR-366's expected counts use 15 kg. The other ranges are proposals built from vet-cited adult and birth weights; a few are judgement (marked).

**Bands (FR-361):**
- **No vet body sets a weight range.** WSAVA, the Association for Pet Obesity Prevention and VCA judge each animal by a 9-point body condition score (5 = ideal); a pet's ideal weight is individual.
- **Cats:** PetMD's "average cat weight" is 8–12 lb (3.6–5.4 kg), most around 10 lb, with the vet to judge the individual cat. A Cats Protection page gives no fixed range, only body-condition checks. North American cats are heavy (University of Guelph, JAVMA 2019, 19 million cats: 8-year-old domestic males averaged 5.5–6.1 kg). Southeast Asian data is thin: a Malaysian clinic sample of 59 healthy cats averaged 4.3 kg (1.8–6.8 kg); Thai pet-care guides say 3–5 kg. Our adult cats (owner-entered, Dec 2026, n = 367): median 4 kg, quartiles 3 and 5 kg. Hence 3–5.4 kg, labelled "typical".
- **Dogs:** the FR-361 cut-offs roughly match Royal Canin and Montoya et al. 2023 (Front Vet Sci), which come from pet-food companies or have industry co-authors; no vet body sets dog size classes.

**Plausible ranges (FR-359 warning, FR-366 migration):**

| Species | Range | Note |
|---|---|---|
| `CAT` | 0.1–15 kg | Upper limit is judgement, below the heaviest cats on record, about 21 kg (Albar, 2026-11-30) |
| `DOG` | 0.5–90 kg | |
| `RABBIT` | 0.3–10 kg | Judgement |
| `HAMSTER` | 5–250 g | Dwarf 5–80, Syrian 20–250 |
| `GUINEA_PIG` | 50–2,000 g | |
| `SUGAR_GLIDER` | 15–200 g | |
| `BIRD` | 8–1,500 g | Canary to giant pigeon |
| `CHICKEN` | 0.03–6.5 kg | |
| `DUCK` | 0.03–6.5 kg | |
| `TURTLE` | 5–120,000 g | Aquatic turtles to large tortoises; shown in kg from 1,000 g |
| `LIZARD` | 2–10,000 g | Gecko to adult iguana; shown in kg from 1,000 g |
| `SNAKE` | 5–3,000 g | Weak sources |
| `CIVET` | 0.07–7 kg | Wild weights; captive may be heavier |
| `HEDGEHOG` | 10–1,000 g | |
| Others (`OTHER`, `FROG`, `MOUSE`, `SQUIRREL`, `OTTER`, `GOAT`, `SHEEP`, `COW`) | none | No range warning; migrated as is |

## Appendix D. Decision log

| Point | Decision | Who, date | Where |
|---|---|---|---|
| Range | Cats: typical band 3–5.4 kg (not "ideal"). Dogs: typical band by size (Kecil / Sedang / Besar on Shop's cut-offs), size picked by the owner, not pre-selected, never derived from weight. From 12 months (age on the latest record's date). No band for pets under 12 months or for other species. No above / below text; one fixed band caption | Albar, 2026-11-30; Hex, 2026-12-01 | FR-361 |
| Reminder rules | Every 14 days under 6 months, 30 days otherwise; first one the day after creation; also for pets with no weight; 21-day launch wave; lowest tier (9), movable; gated per device token | Albar, 2026-11-27 and 2026-11-30 | FR-363 |
| Migrating old weights | Dated the profile's last-edit date, labelled "Dari profil"; out-of-range values auto-corrected when a reading (÷ 10, ÷ 1,000) fits the range, with no age check; otherwise not migrated and the profile weight cleared. Comma bug hotfixed before 1.5.6 | Albar, 2026-11-30 and 2026-12-01; Hex agreed 2026-12-01 | FR-366 |
| Editing / deleting | Profile weight follows the latest record by date; empty when none is left. AI triage gets the exact weight | Hex; Albar, 2026-11-30; Hex agreed 2026-12-01 | FR-362 |
| Unit and input | Unit fixed by species (kg or g; `OTHER` picks once); g shown in kg from 1,000 g; kg 2 decimals, g whole; "," or "." as decimal in kg, thousands in g; soft warning with suggestions; records stored as whole grams; ≤ 200 kg | Albar, 2026-11-30 and 2026-12-01 | FR-358, FR-359 |
| Where weight records show | Weight view and Diary timeline / calendar; not the Health Record page's "SEMUA CATATAN" list | Hex, 2026-12-03 (was Albar, 2026-12-01: list too) | FR-358 |
| Old app versions | `WEIGHT` records hidden from old clients; an old app's weight becomes a record only when it changed; no weigh-in reminders on old devices | Albar, 2026-11-30 and 2026-12-01 | FR-367 |
| Metrics | Valid coverage 10% within 60 days (no-weight species excluded, baseline = launch day after migration); freshness, weigh-ins per pet per month, repeat logging, reminder funnel, Shop card; guardrails; events through `Analytics.capture` | Albar, 2026-11-30 and 2026-12-01 | §7, FR-368 |

## Change log

| Date | Who | Change |
|---|---|---|
| 2026-11-30 | Albar | First draft (placeholder IDs FR-W01 to FR-W11, AC1 to AC46), from Hex's direction (2026-11-26), the analyst/PM discussion (27–30 Nov) and the coaching session (30 Nov). |
| 2026-11-30 | Albar | Review: launch wave 21 days confirmed; cat plausible maximum 15 kg (was 12); weight records not on Diary (OQ-5 closed); repurchase reminder noted as not part of this feature (old OQ-8 removed, OQs renumbered). |
| 2026-11-30 | Albar | Number reading: kg treats one "," or "." as decimal (trailing zeros ignored); g treats a separator + 3 digits as thousands ("1.250" = 1,250 g). Field errors split per unit. |
| 2026-11-30 | Albar | Copy approved (OQ-9 closed). Changed: warnings use "Berat {value} {unit} jarang untuk {species}. Mungkin maksudnya {suggested}?"; cat and dog out-of-band lines start with the pet's name and end "Kalau ragu, konsultasikan ke dokter hewan." (dog line without "tiap ras berbeda"). |
| 2026-12-01 | Albar | Finishing pass (decision check, handoff / data reconciliation, rubric and adversarial reviews). Decided: records stored as whole grams (OQ-4 closed); old-app weight becomes a record only when it changed; species-change rules; gram species shown in kg from 1,000 g. Fixed: next-due rules for backdated, edited, ignored and dropped cases; "satisfied" = any save while planned; launch defined; gating per device token; OQ-2 made a development gate with a fallback; band age taken on the latest record's date; band edges no longer overlap; Shop card hidden for no-weight species; suggestion checked before the hard limit; §1 figures and the "pets" definition; UJ-2 timing; migration split of the 87 other-species weights; dog "typical" rationale; delivery folder; Appendix D decision log; metrics. ACs renumbered AC1 to AC56. |
| 2026-12-01 | Albar | Polish (structure and prose): glossary entries for valid weight, launch wave, age groups and number format; FR-359 bullets in check order; one name per thing (Shop, comma bug, species vs record type, weigh-in reminder, "message" for text); duplicates between FRs and appendices removed; OQ-1 spelled out. No decisions, numbers or copy changed. |
| 2026-12-01 | Albar | Recommendations on the open questions. OQ-1: auto-correct out-of-range weights at migration (form readings + cat age check; about 148 corrected, 68 cleared), leave values until 1.5.6, hotfix the comma bug now. OQ-2: target lowered to 10% within 60 days. OQ-3 closed: weight card above the category grid. OQ-6: dog size never pre-filled from weight. OQ-7: AI triage gets the exact weight, no rounding. UJ-4 and AC45 updated; "auto-correcting old weights" removed from non-goals. (OQ-1(a) superseded by the next row.) |
| 2026-12-01 | Albar | OQ-1(a): auto-correction uses the form's rule with no age check (about 215 corrected, 1 cleared; about 30 corrections still look implausible for the pet's age, accepted). OQ-1(c): comma bug already reported to dev; hotfix recommended in the PRD (§4, OQ-1). |
| 2026-12-01 | Albar | Final review fixes. Decided: weight card (summary) vs weight view (full chart, band message, dog size, records), FR-360; weight records appear in "SEMUA CATATAN · TERBARU" and on the Diary timeline and calendar like vaccines (OQ-5 changed); "Berat badan" listed in the "Jenis" dropdown; hard-limit errors and inbox item approved. Fixed: tiny pets (compare before validation, API minimum 0.01, profile weight minimum 0.01 kg); display rules; chart axis wording; dog size picker states; old-app saves for no-weight and `OTHER` pets; migration report and record source; tracking `entry` values and `weight_view_opened`; §0 triage wording; data-pull labels; AC53 exception; push title emoji in quotes. |
| 2026-12-01 | Albar | Remaining gaps decided: breed-pre-selected dog size shows the band straight away; "Dari profil" removed once a record is edited; launch wave starts when the 1.5.6 app is released; coverage excludes no-weight species, baseline = launch day after migration; no-scale tip for kg species only; record date any date up to today. Also: band edges, migration rounding to whole grams, original planned date after deferral, due date after a species change, reminder attribution (30 minutes, as 1.5.0), metrics from the database, create API `weightKg` ignored, other weight screens `[DEV]`. |
| 2026-12-01 | Hex | Review. Decisions: migration auto-correction and comma-bug hotfix agreed; AI triage exact weight agreed; health reminders depend on the switch turned on with 1.5.4; dog size not pre-selected; **cat band 3–5.4 kg labelled "typical", not "ideal" (3.6–5.4 kg is the North American average; vet bodies use body condition score; local cats are smaller)**; no above / below text for cats or dogs, one fixed band caption instead. Real numbers FR-358 to FR-368 (were FR-W01 to FR-W11). Internal accounts aligned. References to other documents replaced by the facts they pointed to. Code re-checked on `dev_1.5.4`. AC19, AC20, AC23 updated. |
| 2026-12-01 | Hex | Final check: UJ-5 band wording, AC52 (dogs need a size), two leftover references to other documents removed. |
| 2026-12-01 | Hex | **Marked final.** Rules synced to `2.数据算法/体重规则.md`. |
| 2026-12-03 | Hex | UI review: weight records no longer listed in the Health Record page's "SEMUA CATATAN · TERBARU" (weight view and Diary only; FR-358, AC2, Appendix B, Appendix D); weight card header uses a small outlined scale icon before the title, and the two section gaps on the Health Record page shrink from 24 to 12 (FR-360). |
| 2026-12-03 | Hex | Step 3 redone on the UI: the weight card shows no chart with one record (FR-360 table, UJ-2, AC16); the weight view shows the latest weight large above the chart and groups the records in one card without repeated icons or type names (FR-360). |
| 2026-12-03 | Hex | UI review: Health Record page section labels 11 → 13 sp and shorter category cards (100 dp) (FR-360, Appendix B). |
| 2026-12-03 | Hex | UI review: the Konsultasi category card subtitle becomes "Cek Cepat" / "Quick Check" (FR-360, copy). |
| 2026-12-03 | Hex | UI review: the empty weight view shows a placeholder chart card and the no-scale tip (FR-359, FR-360). |
| 2026-12-03 | Hex | UI review: category cards take the "category tint" look (P2) and the health record colours change app-wide (FR-360 table, Appendix B). |
| 2026-12-03 | Hex | UI review: record cards show their type icon and colour instead of 🐾 / 🏥 (FR-360, Appendix B). |

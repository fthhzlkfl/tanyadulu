# TanyaDulu: Design Spec

> *"Ask first."* Know what's in your food before you order.

A no-login web app that checks Malaysian and Singaporean dishes against saved dietary profiles. It shows Green/Amber/Red cards, flags hidden ingredients, and gives the user questions to ask the vendor.

**Deadline:** submit Saturday 21 Nov 2026. The owner is away 22–27 Nov, and the live URL must keep working for the presentation. Freeze the code after submitting.

## Data and AI
- **Hybrid.** The curated database (`src/data/dishes.json`, 108 dishes across 14 cuisines: Malay, Chinese, Indian, Peranakan, Indonesian, Thai, Japanese, Korean, Vietnamese, Middle Eastern, Western, American, Mexican, desserts) is the main source. The first 30 have 2–3 recipe sources each; the 78 added on 19 Nov have one Wikipedia article each (two recipe sources for Sup Tulang and Chicken Chop). Pork, bacon and wine are listed as hidden ingredients where Malaysian outlets commonly sell halal versions. Dishes built on meats the app cannot tag (e.g. duck, turkey) are left out so vegetarian checks stay correct. Gemini is a lower-confidence fallback that runs only when the user taps "Check with AI".
- Curated entries were drafted, then a person found sources for each dish (recipe sites and Wikipedia, listed in `SOURCES-CHECKLIST.md`). A person spot-checks every Red and Amber claim against the cited sources and sets `"verified": true`. Google Search grounding (`scripts/add_sources.py`) is not on Gemini's free tier, so the live AI check gives no web sources.
- Some dishes always contain meat but the type varies by stall (hot dog, tacos, burrito, briyani, murtabak, roti john, ramen, banh mi). They carry a `meat` tag so vegetarians get Red, while the specific meats stay as may-contain (someone avoiding beef gets Amber).
- The AI returns **ingredient data in the dish format, never a verdict**. Only the dish name is sent to it, never the user's profile.
- The core flow (curated dishes) has no external dependency. If the AI fails, the app shows a friendly "Ask the vendor" card.

## Verdict rules (`src/lib/verdict.js`, the only place colors are decided)
| Color | Word | Meaning |
|---|---|---|
| 🟢 Green | ✅ No known conflicts | Nothing in the typical recipe conflicts with the profile. Never says "safe". |
| 🟡 Amber | ⚠️ Check first | A hidden ingredient that's common but varies by stall, a high health level, or unverified AI data. |
| 🔴 Red | ⛔ Avoid | An allergen or strict-diet conflict that is part of the standard recipe. |

- The worst color wins, and **every** reason is listed.
- Allergens are **severe by default**, and "Not sure" also counts as severe. Severe allergies get a cross-contact note on Green cards.
- Health goals (sugar, sodium and cholesterol as `high/medium/low`) can only produce **Amber**. Only `high` triggers it.
- AI-sourced dishes are **never Green** (capped at Amber, with a "not verified" reason).
- **Typed allergies** are matched as whole words (plus common Malay names, e.g. coconut → santan/kerisik, MSG → ajinomoto) against the dish's ingredient lines, notes, name and description: in the usual recipe or description → **Red**; only among hidden ingredients → **Amber**; **not found → Amber "We can't check for X"** when severe/not sure, or a note when mild. The app never shows "No known conflicts" for something it can't check. Each typed allergy adds an allergy-priority vendor question.
- **Halal has two layers:** the ingredient verdict (pork/lard/alcohol), plus a certification note on **every** card for halal profiles.

## Profiles
- 10 fixed allergens, each mapped to ingredient tags: peanut, tree nuts, shellfish, molluscs, fish, egg, dairy, wheat/gluten, soy, sesame.
- **Typed allergies (added 18 Nov):** up to 5 per profile, 2–30 characters, each with the same optional severity ("Not sure" counts as severe). Saved on the device in `profile.custom`, editable and removable in onboarding and Settings. A typed word that names a listed allergen (e.g. "prawns", "peanuts") ticks that box instead. Typed allergies are **never sent to the AI**.
- **My profile page (added 19 Nov):** opened from the avatar in the header. Shows the active person's allergies (severity, clarifications, note), typed allergies, diet and health goals as one label, with a person switcher, **Clarify** per listed allergy, and **Edit profile**.
- **Clarifications per listed allergy:**
  - *Which ones affect you?* Shellfish (prawns/shrimp, crab, shrimp paste), tree nuts (cashew, almond, candlenut), molluscs (cockles, squid, oyster sauce), fish (fish, anchovies, fish sauce), dairy (milk, ghee/butter). An ingredient is skipped **only when its text clearly names unticked kinds and none of the ticked ones** (longest phrase first, so "shrimp paste" is paste). Unclear text is still flagged. A skipped ingredient is shown as "Not counted: … You said only … affect you." At least one kind must stay ticked.
  - *Small traces are OK:* **mild allergies only**. Hidden or possible ingredients become a note; ingredients in the usual recipe still give Red. Ignored if the severity is later changed to severe or not sure.
  - *Note for yourself:* up to 120 characters, shown on the profile page only.
- Diets: halal, no beef, vegetarian, vegan. Health goals: low sugar, low sodium, low cholesterol.
- Up to 5 profiles, each with a name and a neutral emoji avatar. No age field. Stored in the browser's `localStorage` only.
- **Group Table Mode:** tick who's at the table. Shows a worst-color summary, one row per person, and merged, de-duplicated vendor questions.

## Interface
- Search uses Fuse.js over names and aliases, with a suggestion list (never auto-picks). Voice uses the Web Speech API and fills the same search box.
- Vendor-question screen: large text in Bahasa Melayu with English underneath, made to show to the seller.
- Accessibility: Normal/Large text, color + icon + word on every verdict, tap targets of at least 48px, plain language, English interface.
- **Icons:** interface and verdict icons (settings, info, mic, ask the vendor, close, and the three verdict marks: tick, exclamation, no-entry) are one small inline-SVG set drawn in `currentColor`, so they render identically on every phone and take the brand colors. Food, allergen, diet and avatar emoji (🥜 🦐 🧓) stay emoji, because there they are content, not chrome.
- **Browser surfaces** use the palette: `::selection` in highlighter yellow, `caret-color` and `accent-color` in ink, `scrollbar-color` ink-2 on paper.
- One-time disclaimer (always reachable from ⓘ), a privacy statement, and a settings screen (edit or delete profiles, text size, reset all data).

## Visual system (the allergen label)
Source of truth for `src/styles.css`. Chosen from the **use scene, not the category**: outdoors at a stall, bright sun, one hand, a seller glancing at the screen. So the app looks like a printed food label: light tan paper, coffee-brown ink, bold rules (light brown palette, chosen by the owner). **Light only, on purpose** (no dark mode). Replaced the earlier cream/kopitiam look on 18 Nov after a /design-review rated it AI slop D (the default "warm cream + chunky font + rounded boxes" template).

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f4ede4` | Page (light tan) |
| `--paper-2` | `#e9dfd2` | Pressed and sunken controls |
| `--ink` | `#3b2f26` | Coffee brown: text, rules, primary buttons, selected chips (11:1) |
| `--ink-2` | `#6b5a4b` | Soft brown: secondary text and placeholders (5.7:1) |
| `--rule-soft` | `#d6c8b6` | Thin separators inside lists |
| `--mark` / `--hover` | `#dcc9b1` / `#ebe0d2` | Sand highlight: text selection, focus halo, row hover |
| `--link` / `--link-visited` | `#1f4e9a` / `#6a3ea1` | Source links (visited is distinct) |
| `--ok` / `--warn` / `--stop` | `#00703c` / `#9a4a00` / `#b3261e` | **Verdict only**: the band fill and verdict marks. The only color in the app. White text on each is AA. |

- **Type:** **Archivo** at condensed width (75%), 800–900, for the wordmark (uppercase), headings, the verdict word (uppercase) and vendor numbers. **Atkinson Hyperlegible** (400/700, by the Braille Institute, designed for low-vision readers) for all other text. Scale: verdict 3.1rem · question/h1 2.45rem · h2 1.55rem · section 1.25rem · body 1rem (16px; 19px in Large mode).
- **Rules, not boxes:** an 8px black bar under the header; one 3px black frame per result (the label); an 8px rule under the verdict band; 2px rules under section titles; 1px soft rules between list rows. Lists (popular dishes, reasons, people, settings) are ruled rows, never cards or pills.
- **Radius:** 0 on structure; 4px on controls (inputs, buttons, chips) only.
- **Verdict marks:** a circle for no-conflict and avoid, a square for check-first, so shape carries meaning beyond color.
- **Checklist inputs:** onboarding choices are drawn checkboxes in a ruled two-column list, ticked in black.
- **Motion:** one moment only: the verdict band prints in from left to right (380ms clip-path wipe, `cubic-bezier(0.65,0,0.35,1)`), off under `prefers-reduced-motion`. No bounce, no hover animation.
- **Focus:** a 3px black outline plus a yellow highlighter halo on `:focus-visible`; programmatic focus (verdict, first vendor question) shows no box for touch users.
- **Never:** cream or warm-tinted grounds, gradients, pills, dashed bubbles, colored left borders, drop shadows, emoji as interface icons, a second accent color.

## Screens (information hierarchy)
The user is standing at a stall, often one-handed, in sunlight, with the seller waiting. Each screen has one obvious next step.

```
 first visit                                every later visit
     │                                            │
     ▼                                            ▼
 Onboarding (5 steps) ──── Done ────────────▶  Home ◀───────────────┐
  1 Welcome + text size                         │  type / say / tap  │
  2 Disclaimer ("I understand")                 ▼  a popular dish    │
  3 Name + icon                              Result ── "Check another dish"
  4 Allergies (+ optional severity)             │
  5 Diet + health goals                         ├─▶ Ask the vendor (full-screen, ✕ back to Result)
                                                ├─▶ tap a safer dish ──▶ Result (that dish)
 Header (every screen after onboarding):        └─▶ no match ─▶ "Check with AI" ─▶ Result (AI) or "couldn't check" card
   wordmark → Home · ⓘ → About modal · ⚙ → Settings ──"Back"──▶ Home
```

| Screen | 1st (what the eye lands on) | 2nd | 3rd | Folded / secondary |
|---|---|---|---|---|
| **Home** | Question "What are you about to order?" + the search field | Popular dishes, then Browse by cuisine (14 cuisine buttons with counts; tapping one lists its dishes, tapping again closes it) | Who you're checking for (profile chips, Group Table toggle; only with 2+ profiles) | One-line explanation of what the app checks |
| **Home, typing** | Suggestion list (tap one, never auto-picked) | "Check with AI (less reliable)" button | — | — |
| **Result** | The signboard: verdict word + icon, dish name, one plain line ("1 clash with the usual recipe") | Full-width **Ask the vendor** button | "Why" list, reds first, notes last and muted (group: "Who can eat it", one row per person) | "Order it another way" (tips + safer dishes), "About this dish" (description, sources) |
| **Vendor screen** | "Maaf, boleh saya tanya?" | Numbered questions in large Malay | English under each, small | ✕ Close |
| **Onboarding step** | Step title | The choices (large tiles) | Primary button (Next / Done) | Back, progress bar |
| **Settings** | Profiles list (tap to edit, add a person) | Text size | About & privacy | Reset all data (bottom, red outline) |

Rule: nothing may be placed above the signboard on the Result screen except the persistent header, profile chips and the search field.

## User journey (at the stall)
| Step | User does | User feels | Spec supports it with |
|---|---|---|---|
| 1 | Opens the app at the queue (first time: 5 quick tap screens) | Rushed, a little anxious | Tap tiles, no account, "Not sure" severity accepted; returning users land straight on Home |
| 2 | Types, says or taps a popular dish | Wants an answer in seconds | Instant in-browser search, suggestion list, popular picks |
| 3 | Reads the verdict | 5-second gut check: "can I eat this?" | Signboard: one word + icon + one plain line, readable in sunlight |
| 4 | Taps **Ask the vendor**, turns the phone to the seller | Exposed, doesn't want to hold up the queue | Full-screen big Malay text; **questions sorted by danger: allergy statements first, then diet (halal, pork, lard, beef, vegetarian), then health requests; top 3 shown large, a "More questions (N)" button reveals the rest** |
| 5 | Gets an answer, orders or switches dish | Relief, or a quick re-plan | ✕ back to Result; "Order it another way" tips and safer dishes one tap away |
| 6 | Comes back next time | Trust ("it remembered me") | Profiles saved on the device; Group Table remembers who was ticked |

Time horizons: **5 seconds** = the signboard word. **5 minutes** = a whole order with the seller, including group questions. **Long term** = the disclaimer and "never says safe" wording keep trust honest when a stall's recipe differs.

## Interaction states (what the user sees)
| Feature | Loading | Empty | Error | Success | Partial |
|---|---|---|---|---|---|
| **Search** | n/a (instant, in-browser Fuse.js) | Fewer than 2 characters: popular picks + one-line explanation | n/a | Suggestion list, tap to pick | 1+ matches: list plus "None of these? Check with AI" |
| **No match** | — | "'<query>' is not in our verified list" + "Check '<query>' with AI (less reliable)" | — | — | — |
| **Check with AI** | **Grey placeholder signboard in the exact spot of the verdict**: "Checking <dish>…" with a muted ⏳ icon, the word "Checking" (never a verdict word), no color fill; AI button disabled until the answer or error arrives | — | Amber signboard "We couldn't check this dish" + reason (quota, unreachable, not configured, not a dish) + "Ask the vendor" with questions built from the profile(s) | Normal result with "AI estimate · not verified" tag, capped at Amber | — |
| **Result** | n/a (computed instantly) | Green: one plain line, no "Why" list | — | Signboard + Ask the vendor + Why | Group: some people green, some not → "Not suitable for everyone" |
| **Group Table** | — | Nobody ticked: "Tick at least one person at the table." | — | Per-person rows | — |
| **Voice** | "Listening… say the dish name." + red mic | Nothing heard: mic resets, field unchanged | Mic blocked or unsupported: mic button hidden (unsupported) or resets (blocked) | Words fill the search box, suggestions appear | — |
| **Saved profiles** | — | First visit: onboarding | Storage blocked (private mode): app works for this visit only | Straight to Home | — |
| **No signal** | — | — | Opening the app with no signal shows the browser's offline page (accepted for v1). Once loaded, curated dishes, verdicts and the vendor screen keep working offline; only "Check with AI" fails, with the amber "couldn't check" card. | — | — |

## Responsive and accessibility
- **Layout:** one centered column, max 540px, 16px side gutters, on every viewport. Phones get the full width; tablets and desktops show the same phone-shaped column, deliberately, because the app is used at a stall, not at a desk. No horizontal scrolling at 320px. Below 380px: allergen tiles go to one column, the avatar grid goes to 4 across, and the signboard verdict shrinks to 2rem.
- **Touch:** every control is at least 48px tall (search and mic 60px); chips and pills at least 44px.
- **Contrast:** body text at least 4.5:1 (ink on paper 21:1, ink-2 about 9:1); white on every verdict fill above 4.5:1; the verdict is never color alone (icon + word + color).
- **Landmarks:** `header` (wordmark, ⓘ, settings), `main` per screen, `role="search"` on the search row, `role="dialog"` with `aria-modal` on the vendor screen and About modal.
- **Focus:** a 3px coffee-brown outline plus a sand halo on every focused control. **When a result appears, focus moves to the signboard** (`tabindex="-1"`, `role="status"`), so screen readers announce "<verdict>. <dish>. <one line>". **The vendor screen moves focus to its first question when it opens, keeps Tab inside itself, closes on Escape or ✕, and returns focus to "Ask the vendor"** (or to the card's button on the "couldn't check" card). The About modal behaves the same way.
- **Language:** the Malay greeting and vendor questions carry `lang="ms"`, so screen readers pronounce them correctly.
- **Text size:** Normal (16px) / Large (19px) scales every rem value; layouts must hold at Large.
- **Motion:** honors `prefers-reduced-motion`.

## Stack
- React (Vite) frontend at the repo root, plus FastAPI at `api/index.py` (Vercel Python function) with one endpoint, `POST /api/check-dish`. No database.
- `GEMINI_API_KEY` (and an optional `GEMINI_MODEL`) are stored in Vercel's environment variables.

## Testing
- Vitest: 82 tests in 9 files: verdict rules (`verdict.test.js`), typed allergies and clarifications, the expanded dish list and search cut-off (`dishes-more.test.js`), and user-flow tests (`App.test.jsx`, `Profile.test.jsx`, `Browse.test.jsx` and others) covering focus, vendor question order and AI loading.
- `npm run check-data`: validates every dish (fields, tags, health levels, sources).
- Manual test on a real phone over mobile data before submitting.

## Future work
Camera/photo scanning, packaged-snack labels, Chinese and Tamil vendor questions, a Malay interface, ingredient tags for common typed allergies, usability testing with teenagers and seniors, and an **offline-installable PWA**, so the app opens in a food court with no signal (deferred on 18 Nov: no new service worker before the code freeze).

## Design review: NOT in scope
- **Offline PWA:** deferred to future work (D6): caching risk right before a frozen demo build.
- **Visual mockups:** not generated, because the gstack designer has no image API key.
- **Separate DESIGN.md / design consultation:** the visual system lives in this spec (D10).
- **Malay interface, Chinese/Tamil vendor text:** already future work.

## Design review: What already exists
- `src/styles.css` tokens and components (signboard, fold, chip, pick, tile, seg) implement the Visual system above.
- `Pickers.jsx` (name/avatar, allergens with severity, diet and health tiles) is shared by onboarding and settings.
- `VendorScreen.jsx` is shared by the result card and the "couldn't check" card.
- `getVerdict()` / `getGroupVerdict()` / `profileAsks()` in `src/lib/verdict.js` produce every reason and vendor question.

## Implementation Tasks
Synthesized from this review's findings. Each task comes from a specific decision above. Effort assumes feature-type work (~15–30x faster with Claude Code).

- [x] **T1 (P1, human: ~2h / CC: ~10min)**, Vendor screen: sort questions by danger (allergy statements, then diet, then health) and show the top 3 with a "More questions (N)" button
  - Surfaced by: User journey, D7 (the allergy question can be buried in group mode)
  - Files: `src/lib/verdict.js`, `src/components/VendorScreen.jsx`, `src/lib/verdict.test.js`
  - Verify: unit test that a group with peanut + halal + low sodium puts the allergy statement first; UI test that "More questions (N)" reveals the rest
- [x] **T2 (P1, human: ~3h / CC: ~15min)**, Accessibility: move focus to the signboard on every result; trap and restore focus in the vendor screen and the About modal
  - Surfaced by: Responsive and accessibility, D11
  - Files: `src/components/Result.jsx`, `src/components/VendorScreen.jsx`, `src/App.jsx`, `src/App.test.jsx`
  - Verify: UI test that `document.activeElement` is the signboard after picking a dish, and is "Ask the vendor" after closing the vendor screen
- [x] **T3 (P2, human: ~1h / CC: ~10min)**, Home: grey "Checking <dish>…" placeholder signboard and a disabled AI button while loading
  - Surfaced by: Interaction states, D5
  - Files: `src/components/Home.jsx`, `src/styles.css`, `src/App.test.jsx`
  - Verify: UI test with a pending fetch shows "Checking" and a disabled button; no verdict word is visible
- [x] **T4 (P2, human: ~3h / CC: ~20min)**, Icons: inline SVG set for settings, info, mic, ask, close and the three verdict marks; food emoji stay
  - Surfaced by: AI slop risk, D8
  - Files: new `src/components/Icons.jsx`, `App.jsx`, `Home.jsx`, `Result.jsx`, `VendorScreen.jsx`
  - Verify: screenshots in light and dark mode; the verdict mark is visible on all three signboard fills
- [x] **T5 (P3, human: ~20min / CC: ~2min)**, Styles: theme `::selection`, `caret-color`, `accent-color` and `scrollbar-color` from tokens
  - Surfaced by: AI slop risk, D9
  - Files: `src/styles.css`
  - Verify: select text and focus the search box in light and dark mode
- [x] **T6 (P2, human: ~10min / CC: ~2min)**, Vendor screen: `lang="ms"` on Malay questions and "Terima kasih"
  - Surfaced by: Responsive and accessibility, D12
  - Files: `src/components/VendorScreen.jsx`
  - Verify: inspect the DOM; a screen reader switches to its Malay voice

## Design Review Completion Summary
```
  +====================================================================+
  |         DESIGN PLAN REVIEW — COMPLETION SUMMARY                    |
  +====================================================================+
  | System Audit         | No DESIGN.md; UI scope: 6 screens + states   |
  | Step 0               | 4/10; all 7 dimensions                       |
  | Pass 1  (Info Arch)  | 3/10 → 9/10 after fixes                      |
  | Pass 2  (States)     | 3/10 → 9/10 after fixes                      |
  | Pass 3  (Journey)    | 4/10 → 9/10 after fixes                      |
  | Pass 4  (AI Slop)    | 7/10 → 9/10 after fixes                      |
  | Pass 5  (Design Sys) | 2/10 → 9/10 after fixes                      |
  | Pass 6  (Responsive) | 4/10 → 9/10 after fixes                      |
  | Pass 7  (Decisions)  | 0 new found; 0 resolved, 0 deferred           |
  +--------------------------------------------------------------------+
  | NOT in scope         | written (4 items)                            |
  | What already exists  | written                                      |
  | TODOS.md updates     | 0 items proposed (offline PWA kept as future |
  |                      | work by user decision D6)                    |
  | Approved Mockups     | 0 generated (no image API key), 0 approved   |
  | Decisions made       | 9 added to plan (D4–D12)                     |
  | Decisions deferred   | 1 (offline PWA, by user choice)              |
  | Overall design score | 2/10 → 9/10                                  |
  +====================================================================+
```
Every pass falls short of 10 only because its approved fixes (T1–T6) aren't built yet; the spec itself is design-complete. Run /design-review after implementing T1–T6 for visual QA.

### Unresolved Decisions
None. Every finding received an individual decision (D4–D12).

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|--------|---------|-----|------|--------|----------|
| CEO Review | `/plan-ceo-review` | Scope & strategy | 0 | — | — |
| Outside Review | — | Independent 2nd opinion | 0 | skipped (user declined, D3) | — |
| Eng Review | `/plan-eng-review` | Architecture & tests (required) | 0 | — | — |
| Design Review | `/plan-design-review` | UI/UX gaps | 1 | clean (approved fixes T1–T6 not yet built) | score: 2/10 → 9/10, 9 decisions |
| DX Review | `/plan-devex-review` | Developer experience gaps | 0 | — | — |

- **OUTSIDE COVERAGE:** design phase, outside voices skipped by the user (D3); no external provider ran.
- **VERDICT:** no review is CLEAR yet; design review complete with fixes pending implementation; eng review required.

NO UNRESOLVED DECISIONS

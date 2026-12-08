# Stickers, Theme Packs, and Photo Frames Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add curated transparent stickers, user uploads, photo frames, original one-click theme packs, None/plain visual options, reliable image visibility controls, and more bundled music without changing the existing release.

**Architecture:** Work in a fresh copy at `outputs/WhisperPost-customization`, based on the delivered `outputs/WhisperPost-canvas`; leave all earlier folders and ZIPs untouched. Keep the static HTML/CSS/JavaScript architecture, extend the shared artwork catalog/renderer and link codec, and use the same state and rendering path in Creator, Viewer, and standalone downloads.

**Tech Stack:** Plain HTML, CSS, and JavaScript; existing browser image compression and share codec; Node.js built-in test runner.

**Spec:** `docs/superpowers/specs/2026-10-16-stickers-themes-frames-design.md`

## Global Constraints

- Keep the current plain HTML/CSS/JavaScript application and static hosting; no server, account, build tool, or remote asset API is introduced.
- Keep user uploads compressed and embedded under the existing 512 KiB total uploaded-image limit.
- Accept only decoded and re-encoded PNG, JPEG, or WebP uploads; reject SVG and unsupported MIME types.
- Retain backward compatibility: prior states without sticker/frame/theme additions remain valid; old drawing layers continue to display; unknown sticker/frame IDs are safely ignored without preventing the letter from opening.
- Keep asset paths relative and working under GitHub Pages project subpaths.
- Bump Creator/Viewer cache query versions together whenever shared scripts or styles change.
- Use only original or explicitly cleared music and visual assets in the bundled library.
- Preserve the currently delivered `WhisperPost-canvas` directory and ZIP; make all product changes in the new customization copy.

## Review Focus

- A hidden image must remain hidden after refresh/history and expose a working Show action — Task 1 tests the layer row and toggle transition.
- A malformed or unknown sticker/frame ID must not break old and new letters — Task 2 tests safe normalization and fallback.
- A sticker link must render identically from Creator to Viewer, including when downloaded HTML is opened offline — Tasks 2 and 6 test parity and self-contained export.
- Applying a theme must not overwrite message, names, uploaded images, or image transforms — Task 5 tests preservation.
- Legacy drawing layers must remain visible even after the drawing tool is removed — Task 3 tests decode/render compatibility.

---

## Execution setup

- [x] Copy `outputs/WhisperPost-canvas` to sibling `outputs/WhisperPost-customization`; exclude `.superpowers` and keep the source folder and its ZIP untouched.
- [x] Verify the new copy contains Creator, Viewer, all current assets, regression tests, and this spec/plan before editing it.

### Task 1: None choices and reliable layer visibility

**Files:**
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css` (only if the new select labels need styling)
- Modify: `shared.js` (paper and envelope design normalization only if required)
- Test: `tests/regression.test.js`

**Interfaces:**
- Consumes: current Creator `state`, `syncInputs()`, `render()`, and canvas editor layer list.
- Produces: persisted values `envelopeDesign: "plain"`, `waxSeal: "none"`, `paper: "plain"`, `watermark: "none"`, and `texture: "none"`; layer rows whose action label matches their actual visibility.

- [x] **Step 1: Add failing regression tests**

Add tests named `none and plain options persist and render without optional decoration` and `hidden image layer has a Show action and can be shown after rerender`. Assert all five values round-trip through the existing letter codec; no wax, watermark, ornament pattern, or paper texture is rendered when its value is none/plain; clicking Show changes `visible` to true and updates the row label back to Hide.

- [x] **Step 2: Run the targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="none and plain|hidden image layer" tests/regression.test.js`
Expected: FAIL because the current Creator options/state handling does not implement these values and visibility row transitions.

- [x] **Step 3: Implement the None/plain options and visibility update**

Add explicit options to the relevant selects and include them in defaults, randomization exclusions where appropriate, `syncInputs()`, and state updates. Map `paper: "plain"` to an intentionally untextured neutral paper appearance. Ensure the layer list is rebuilt from committed state after every Show/Hide action, undo, redo, and normal Creator rerender; derive the button label from current state rather than a stale closure.

- [x] **Step 4: Run the targeted tests and the full suite**

Run: `node --test tests/regression.test.js`
Expected: all tests pass, including the two new cases.

---

### Task 2: Sticker catalog, original transparent assets, and share support

**Files:**
- Create: `sticker-catalog.js`
- Create: `assets/stickers/` with a small starter set of original transparent SVG artwork
- Modify: `shared-canvas.js`
- Modify: `canvas-renderer.js`
- Modify: `creator/index.html`
- Modify: `viewer/view.html`
- Modify: `viewer/viewer.js`
- Modify: `tests/regression.test.js`

**Interfaces:**
- Produces: `window.WhisperPostStickers.resolve(id)` returns a catalog item `{ id, name, category, src }` or `null`; normalized sticker layers use `{ id, surface, kind: "sticker", stickerId, x, y, width, height, rotation, z, visible? }`.
- Consumes: existing `WhisperPostCanvas.normalizeArtwork()` and `renderSurface(root, state, surface, options)`; Viewer and Creator load the same catalog before rendering.

- [x] **Step 1: Add failing tests for catalog lookup and share round-trip**

Add tests named `sticker catalog resolves bundled ids and rejects unknown ids`, `sticker layers round-trip through the share codec`, and `legacy artwork without stickers remains readable`. Assert a valid bundled ID resolves to a relative path; an unknown ID is omitted safely; a sticker layer preserves all transform/visibility data through encode/decode; and existing image and stroke fixtures still normalize.

- [x] **Step 2: Run the targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="sticker catalog|sticker layers|legacy artwork" tests/regression.test.js`
Expected: FAIL because there is no sticker catalog or sticker layer kind.

- [x] **Step 3: Add the static catalog and original starter artwork**

Create a catalog with stable lowercase IDs, labels, categories, and project-relative asset paths. Add eight general transparent SVG motifs (two each in floral, ribbon, star, and seal categories) plus three original transparent SVG accents for each of the four theme packs, for 20 sticker assets total. Use only paths registered in the catalog; do not load arbitrary paths from share payloads.

- [x] **Step 4: Extend normalization and shared rendering**

Teach `normalizeArtwork()` to accept `kind: "sticker"` only when `stickerId` resolves through the catalog, preserving normalized transforms and optional visibility. Render stickers through the common layer renderer on all three surfaces. Keep existing image and legacy stroke handling unchanged.

- [x] **Step 5: Wire Creator and Viewer catalog loading and verify tests**

Load `sticker-catalog.js` with relative paths before renderer/controller scripts in Creator and Viewer. Run: `node --test tests/regression.test.js`. Expected: all tests pass and the share codec retains existing v6/v7 payload behavior.

---

### Task 3: Sticker tray and simpler image editor

**Files:**
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css`
- Modify: `canvas-editor.js`
- Modify: `canvas-renderer.js` (if sticker insertion needs shared helper only)
- Modify: `tests/regression.test.js`

**Interfaces:**
- Consumes: `WhisperPostStickers.resolve(id)`, normalized sticker layer schema, and current image compression API.
- Produces: sticker tray add actions on the selected surface; image uploads remain supported; no new drawing tool; persisted legacy strokes remain rendered and editable only as existing artwork layers.

- [x] **Step 1: Add failing Creator integration tests**

Add tests named `Creator offers bundled stickers and image uploads but no drawing tool`, `adding a sticker creates a catalog-backed layer on the active surface`, and `legacy stroke layers still render without exposing a drawing tool`. Assert the active surface is used, the new item is selectable, and old stroke data still displays.

- [x] **Step 2: Run the targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="Creator offers|adding a sticker|legacy stroke" tests/regression.test.js`
Expected: FAIL because the Creator has no sticker tray and still exposes the Draw tool.

- [x] **Step 3: Replace Draw controls with a categorized sticker tray**

Remove the Draw tool and ink-color controls from Creator markup and editor event setup. Keep Select/Edit mode, layer operations, upload, transforms, and undo/redo. Render sticker cards from the static catalog and add the selected sticker to the current surface centered at 50%/50%, sized to fit within 30% of the surface, with an `sticker-<time>-<random>` layer ID and z-index 40 (built-in placements use lower z-index values).

- [x] **Step 4: Keep legacy stroke rendering and verify tests**

Do not remove stroke decoding or rendering. Update Creator cache references together. Run: `node --test tests/regression.test.js`. Expected: new stickers can be added and moved, legacy strokes remain visible, and the UI has no new-drawing action.

---

### Task 4: Photo frames bound to uploaded image layers

**Files:**
- Create: `frame-catalog.js`
- Create: `assets/frames/` with transparent frame overlays
- Modify: `shared-canvas.js`
- Modify: `canvas-renderer.js`
- Modify: `canvas-editor.js`
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `viewer/view.html`
- Modify: `viewer/viewer.js`
- Modify: `tests/regression.test.js`

**Interfaces:**
- Produces: `window.WhisperPostFrames.resolve(id)` returns `{ id, name, src }` or `null`; image layers may include `frameId`, defaulting to `"none"`.
- Consumes: current image layer data URL and normalized transform; frame and image are one selectable layer.

- [x] **Step 1: Add failing frame binding tests**

Add tests named `photo frame stays attached to image through transform and visibility`, `none frame renders the original image without an overlay`, and `unknown frame id does not break its uploaded image`. Assert frame ID survives normalization/share round-trip, transform and visibility apply to the combined layer, and invalid IDs fall back to none.

- [x] **Step 2: Run the targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="photo frame|none frame|unknown frame" tests/regression.test.js`
Expected: FAIL because image layers do not carry frame metadata.

- [x] **Step 3: Add catalog and a concise initial set of frames**

Add `none` plus four distinct transparent frame assets with IDs `instant-photo`, `oval`, `ornate`, and `botanical`. Catalog IDs are validated before use; SVG assets are bundled project content only.

- [x] **Step 4: Render the frame as part of the image layer**

Render photo and frame overlay inside one `data-layer-id` wrapper so move, resize, rotate, hide/show, ordering, and delete operate on the complete composition. Keep the uploaded image aspect ratio and retain the existing compression limit.

- [x] **Step 5: Add Creator frame selection and verify tests**

Expose a frame selector after image upload/selection; changing frame updates the selected image layer and is undoable. Load the frame catalog in Creator and Viewer. Run: `node --test tests/regression.test.js`; expected all frame and previous upload tests pass.

---

### Task 5: Original theme presets and expanded local music

**Files:**
- Create: `theme-presets.js`
- Create: `assets/audio/` additions and `assets/audio/ATTRIBUTION.md`
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css`
- Modify: `shared.js` (only if paper/theme normalization needs a new value)
- Modify: `tests/regression.test.js`

**Interfaces:**
- Produces: `window.WhisperPostThemes.all()` returns the four built-in preset definitions; `window.WhisperPostThemes.apply(presetId, state)` returns a new letter state.
- Theme apply preserves recipient, sender, greeting, closing, message, uploaded image layers, their transforms, and protection settings; only preset-owned appearance/music fields and sticker accents change.

- [x] **Step 1: Add failing preset and music tests**

Add tests named `theme preset applies visual fields and preserves letter content and custom images`, `unknown theme preset leaves the letter unchanged`, and `music menu references every bundled track`. Assert there are four presets (wizarding, web hero, cosmic heroes, storybook); `None` values remain valid; every referenced music file exists and attribution metadata is present.

- [x] **Step 2: Run targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="theme preset|unknown theme|music menu" tests/regression.test.js`
Expected: FAIL because theme preset module and added track references do not exist.

- [x] **Step 3: Add theme definitions and application behavior**

Create four original generic presets mapping to existing palette, envelope, seal, paper, watermark, texture, ornament, sticker accent, and optional music IDs. Applying a preset changes only fields in its definition; preserve all letter content, custom layer payloads/transforms, and protection settings. Unknown IDs return an unchanged clone.

- [x] **Step 4: Add three additional original ambient music tracks**

Add three distinct original local WAV loops named `letter-celesta.wav`, `gentle-guitar.wav`, and `soft-strings.wav`; record their composition and release status in `assets/audio/ATTRIBUTION.md`, expose them in Creator, Viewer, and randomization, and keep `none` as the default. All audio paths remain relative and bundled.

- [x] **Step 5: Add the theme picker and verify tests**

Add a compact preview/apply control for each preset and preserve current saved draft behavior. Load the theme module before Creator logic. Run: `node --test tests/regression.test.js`; expected content-preservation, asset-path, and prior creator/viewer tests pass.

---

### Task 6: Full compatibility, standalone export, and new release ZIP

**Files:**
- Modify: `viewer/viewer.js`
- Modify: `creator/index.html`
- Modify: `viewer/view.html`
- Modify: `tests/regression.test.js`
- Create: `outputs/WhisperPost-customization.zip`

**Interfaces:**
- Viewer uses the same sticker/frame catalogs as Creator. Standalone downloaded HTML embeds resolved bundled sticker and frame artwork and uploaded image data, so it opens without network access.
- Release copy path is `outputs/WhisperPost-customization`; earlier `WhisperPost-canvas` source and ZIP remain untouched.

- [x] **Step 1: Add failing export and static deployment tests**

Add tests named `standalone download embeds sticker and frame resources`, `Creator and Viewer use identical catalog versions and relative assets`, and `previous v6/v7 links remain readable with sticker/frame state`. Assert no exported data image or bundled frame/sticker requires an external URL; assert all script/style/catalog paths are relative and Creator/Viewer versions match.

- [x] **Step 2: Run the targeted tests and confirm they fail**

Run: `node --test --test-name-pattern="standalone download|identical catalog|previous v6/v7" tests/regression.test.js`
Expected: FAIL until export inlines static visual assets and all catalog references are wired.

- [x] **Step 3: Make standalone export self-contained**

When building the downloaded snapshot, resolve and inline every sticker and frame currently used, preserve uploaded image data URLs, and retain the cloned computed styles. Keep Share and download behavior independent of external APIs.

- [x] **Step 4: Run all tests and JavaScript syntax checks**

Run: `node --test tests/regression.test.js`
Run: `node --check shared.js; node --check shared-canvas.js; node --check sticker-catalog.js; node --check frame-catalog.js; node --check theme-presets.js; node --check canvas-renderer.js; node --check canvas-editor.js; node --check creator/creator.js; node --check viewer/viewer.js`
Expected: all regression tests pass and every syntax check exits successfully.

- [x] **Step 5: Inspect Creator → share → Viewer → download flow**

Manually check sticker add/select/transform/hide/show, custom transparent upload, each frame, each theme, None/plain controls, audio preview, old link decode, and standalone download. Check desktop and narrow viewport; test opening the downloaded HTML offline; inspect all relative paths.

- [x] **Step 6: Build and validate a new archive without overwriting prior releases**

Create `outputs/WhisperPost-customization.zip` from the new customization copy only. Confirm required application pages, assets, tests, credits, and spec/plan are included; exclude `.superpowers` progress metadata; reject absolute paths and confirm prior archives retain their file size/timestamp.

## Self-review

- **Spec coverage:** None/plain values and Show/Hide are Task 1; catalog IDs, original stickers, safe normalization, and codec support are Task 2; remove Draw UI but preserve legacy strokes and add sticker tray/uploads are Task 3; frame catalog/binding/None is Task 4; four generic packs and three cleared audio tracks are Task 5; parity, offline export, static paths, browser checks, and isolated ZIP are Task 6.
- **Review focus:** Each of the five risks has a named test in the task that owns that behavior.
- **Type consistency:** Sticker and frame resolvers are introduced before editor/viewer consumers; sticker layer schema is shared by normalizer, codec, renderer, and UI; theme apply takes and returns letter state; standalone export consumes renderer/catalog output.
- **Limits:** Tasks remain independently testable; implementation adds no dependency, service, or build step. Existing archives and the delivered project copy are never edited.

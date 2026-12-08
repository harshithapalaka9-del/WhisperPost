# WhisperPost Canvas Decoration Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a static-hosted editor for positioning existing decorations, inserting images, and drawing on envelope and paper surfaces, with consistent Creator, Viewer, share-link, and download output.

**Architecture:** Keep the existing HTML/CSS/JavaScript app and add shared artwork normalization/rendering plus a Creator-only interaction controller. Store normalized placements for built-in decorations and normalized custom image/stroke layers in the letter state; new share links put encoded artwork in the URL fragment while the Viewer continues reading old `?l=` links.

**Tech Stack:** Plain HTML, CSS, JavaScript, browser Canvas/Image APIs, SVG vector paths, existing Node `node:test` regression suite.

**Spec:** `docs/superpowers/specs/2026-10-15-canvas-decoration-editor-design.md`

## Global Constraints

- Work only in `WhisperPost-canvas`; leave `WhisperPost-corner-fix` and earlier archives untouched.
- Retain plain HTML/CSS/JavaScript, static hosting, and no build step or backend.
- Keep URLs and assets relative so GitHub Pages project subpaths continue to work.
- Keep legacy links and stored drafts valid when artwork fields are absent.
- Keep the bow/ribbon on the wax-seal face, stamp on the address face, and wax seal on the reverse; envelope base patterns remain fixed.
- Compress images in the browser and keep them embedded in shared/downloaded letters; reject unsupported, corrupt, or over-limit inputs with clear feedback.
- Keep downloaded HTML self-contained and render shared artwork consistently in Creator and Viewer.

## Review Focus

- Old `?l=` URLs and drafts missing artwork fields still open unchanged (Task 1 tests).
- Invalid layer data and out-of-range transforms cannot break rendering or escape the surface (Task 1 tests).
- Oversized or unsupported images fail without losing the current draft (Task 4 tests).
- Pointer/touch drags do not trigger page scrolling or accidentally start while typing; keyboard controls can move and transform the selection (Task 3 tests/manual checks).
- Viewer and standalone download preserve built-in placements, custom art, layer order, and envelope face orientation (Task 5 tests).

---

### Task 1: Artwork schema and share-state compatibility

**Files:**
- Create: `shared-canvas.js`
- Modify: `shared.js`
- Modify: `creator/creator.js`
- Modify: `creator/index.html`
- Modify: `viewer/viewer.js`
- Modify: `viewer/view.html`
- Test: `tests/regression.test.js`

**Interfaces:**
- `window.WhisperPostCanvas.normalizeArtwork(placements, layers)` returns `{ placements, layers }` with invalid records omitted and valid normalized values clamped. A placement may include `visible: false`; absence means visible.
- A transform has `{ x, y, width, height, rotation, z }`; `x`, `y`, `width`, and `height` are normalized fractions, `rotation` is degrees, and `z` is an integer. `x`/`y` are the top-left anchor and clamp to `0..1-width` / `0..1-height`; the surface clips rotated corners.
- Built-in placement keys are stable surface-qualified ids such as `envelope.front.stamp`, `envelope.back.wax`, `envelope.back.bow`, `envelope.front.ornament`, `envelope.back.ornament`, `paper.watermark`, and `paper.corners`.
- Custom image layers have `{ id, surface, kind: "image", x, y, width, height, rotation, z, src }`; stroke layers replace `src` with `{ points, color, width }`, where points use normalized `x`/`y` values. `surface` is `"envelope.front"`, `"envelope.back"`, or `"paper"`.
- `window.WhisperPostCanvas.normalizeTransform(value)` returns a safely clamped transform; dimensions are 0.02–1, rotation -180–180, and z 0–99.

- [x] **Step 1: Add failing schema and codec tests**

Add tests named `artwork normalizer clamps transforms and drops malformed records`, `shared codec round-trips placements and image/stroke layers`, `legacy share payloads without artwork decode with empty artwork`, and `share payload reader prefers fragment data and falls back to the legacy query`.

- [x] **Step 2: Run the new tests and confirm they fail**

Run: `node --test tests/regression.test.js`
Expected: the three new assertions fail because artwork normalization and packed fields are absent.

- [x] **Step 3: Implement artwork normalization and backward-compatible packing**

Add normalization in `shared-canvas.js`; write new payloads as codec version 7 and continue accepting existing version 6 payloads, including optional `placements`/`layers`. Load `shared-canvas.js` before `shared.js` in Creator and Viewer.

- [x] **Step 4: Add fragment link support while retaining old query links**

Creator writes new `l` payloads to `#l=...`; Viewer reads the fragment first and falls back to the current `?l=...` query. Keep unrelated URL parameters and current local draft behavior intact.

- [x] **Step 5: Run regression tests**

Run: `node --test tests/regression.test.js`
Expected: all tests pass, including the three artwork/legacy tests.

### Task 2: Shared artwork rendering and selectable decoration targets

**Files:**
- Create: `canvas-renderer.js`
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css`
- Modify: `viewer/view.html`
- Modify: `viewer/viewer.js`
- Modify: `viewer/viewer.css`
- Test: `tests/regression.test.js`

**Interfaces:**
- `window.WhisperPostCanvas.renderSurface(root, state, surface, options)` renders custom image/stroke layers for `surface` (`"envelope.front"`, `"envelope.back"`, or `"paper"`) and applies placement transforms to the matching built-in decoration elements. `options.interactive` defaults to `false`.
- Mark built-in decoration elements with stable `data-decoration-id` values matching Task 1 placement keys. Keep envelope face-flip parent transforms and the envelope's base design layer unchanged.
- Viewer calls the shared renderer in read-only mode; Creator calls it in editor mode.

- [x] **Step 1: Add failing renderer-parity tests**

Add tests named `shared renderer applies built-in placement and visibility to its face`, `shared renderer draws embedded image and vector stroke on their selected surface`, and `creator and viewer load shared renderer with stable envelope and paper decoration ids`.

- [x] **Step 2: Run tests and confirm new checks fail**

Run: `node --test tests/regression.test.js`
Expected: new checks fail because renderer script and stable wrappers are not present.

- [x] **Step 3: Mark decoration elements and add the shared renderer**

Wrap only movable built-ins (stamp, wax, bow, front/back ornaments, watermark, corners) without changing their present face or stacking defaults. Render artwork through SVG/HTML-safe elements; create stroke geometry as SVG paths, and set image sources only from normalized data URLs.

- [x] **Step 4: Connect read-only Viewer rendering and Creator preview rendering**

Call `renderSurface` after existing envelope and paper rendering in both apps; absent artwork must leave existing visuals unchanged.

- [x] **Step 5: Run regression tests**

Run: `node --test tests/regression.test.js`
Expected: all renderer parity checks pass; legacy appearance checks remain green.

### Task 3: Creator selection, transforms, layers, and history

**Files:**
- Create: `canvas-editor.js`
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css`
- Test: `tests/regression.test.js`

**Interfaces:**
- `window.WhisperPostCanvasEditor.mount({ roots, readState, commitState, announce })` returns `{ setTool(tool), setSurface(surface), undo(), redo(), destroy() }`. `roots` contains front-envelope, back-envelope, and paper surface elements; `surface` is `"envelope.front"`, `"envelope.back"`, or `"paper"`; `tool` is `"select"`, `"draw"`, or `"image"`.
- `commitState(nextArtwork)` passes a normalized `{ placements, layers }` snapshot to Creator; Creator merges it into letter state, saves, and rerenders.
- The layer list uses stable ids and labels, selects overlapping items, and allows reorder/delete for custom layers. Built-in decoration deletion maps to the matching existing state choice only when safe; otherwise expose hide/show while preserving its style choice.
- Pointer/touch transforms use normalized surface coordinates and commit one history action when the gesture ends; keyboard arrows move the selected object, Shift+arrows move farther, and `[`/`]` rotate by 5 degrees. Enter/Space selects a focused layer; Delete removes a selected removable layer.

- [x] **Step 1: Add failing geometry, history, and input-filter tests**

Add tests named `canvas editor commits normalized move and rotation transforms`, `canvas undo and redo restore artwork snapshots`, and `canvas editor ignores keyboard shortcuts in form fields`.

- [x] **Step 2: Run tests and confirm new checks fail**

Run: `node --test tests/regression.test.js`
Expected: new editor tests fail because the controller API is missing.

- [x] **Step 3: Add selection and transform tool controls**

Add edit-mode controls with front/back/paper surface selection, selection, draw and image tools, keyboard shortcuts, and accessible resize/rotate buttons. Pointer drag moves; resize buttons preserve the current aspect ratio; rotation buttons rotate. Commit one history action at pointer-up. Ignore gestures originating in inputs, textareas, buttons, and select controls. Apply `touch-action:none` only to the active drawing canvas during edit mode, never to the whole page.

- [x] **Step 4: Add layer list, z-order, delete/hide, and bounded history**

Implement a 50-step snapshot history for committed artwork changes; discard redo entries after a new edit. Save each commit through existing Creator local draft persistence. Keep initial previews non-interactive until Edit mode is enabled.

- [x] **Step 5: Run regression tests and verify keyboard paths**

Run: `node --test tests/regression.test.js`
Expected: all tests pass; manually verify arrow/rotation/delete shortcuts and confirm typing in Creator fields remains unaffected.

### Task 4: Image insertion and freehand drawing

**Files:**
- Modify: `canvas-editor.js`
- Modify: `shared-canvas.js`
- Modify: `creator/index.html`
- Modify: `creator/creator.js`
- Modify: `creator/creator.css`
- Test: `tests/regression.test.js`

**Interfaces:**
- `window.WhisperPostCanvas.compressImage(file, limits)` accepts PNG, JPEG, or WebP `File` objects and returns `{ src, width, height, byteLength }`; reject other, corrupt, or zero-byte inputs.
- Use maximum image dimension 1600 px and maximum combined compressed image data 512 KiB. Re-encode in-browser to WebP where supported, preserve transparency, and report if the output remains above the cap.
- Freehand strokes store normalized points and use the active ink color; cap each stroke at 1200 points by sampling while drawing.
- New images are initially centered on the selected active surface, fit within it, and retain their aspect ratio.

- [x] **Step 1: Add failing image-validation and stroke-sampling tests**

Add tests named `image layer validation accepts safe embedded raster data only`, `image budget rejects payloads above 512 KiB without mutating the draft`, and `stroke sampling caps stored points at 1200`.

- [x] **Step 2: Run tests and confirm new checks fail**

Run: `node --test tests/regression.test.js`
Expected: new import/drawing checks fail because limits and sampling are not implemented.

- [x] **Step 3: Implement image picker, compression, and safe validation**

Use `createImageBitmap` and an offscreen canvas; release bitmap resources after conversion. Never insert raw file contents or untrusted SVG markup. Check total current image bytes before committing an imported layer and keep the existing artwork unchanged when rejected.

- [x] **Step 4: Implement freehand vector drawing and point sampling**

Capture pointer events only in Draw mode on the active surface, map points to normalized coordinates, sample densely spaced input points, and finalize one stroke layer per gesture. Add undo integration through the Task 3 controller.

- [x] **Step 5: Run regression tests and verify image/drawing workflows**

Run: `node --test tests/regression.test.js`
Expected: all tests pass; manually check transparent PNG/WebP, an unsupported file, an over-limit image, drawing, and undo.

### Task 5: Viewer/download parity and release archive

**Files:**
- Modify: `viewer/viewer.js`
- Modify: `viewer/viewer.css`
- Modify: `creator/index.html`
- Modify: `viewer/view.html`
- Modify: `tests/regression.test.js`
- Create: `../WhisperPost-canvas.zip`

**Interfaces:**
- Viewer reads new fragment links and legacy query links and passes normalized artwork to the shared renderer.
- Standalone download embeds both rendered envelope faces and the rendered letter in its HTML snapshot, with uploaded image data URLs preserved in cloned markup.
- Bump Creator/Viewer cache query versions together for every new shared JS/CSS asset.

- [x] **Step 1: Add failing share, download, and static-path tests**

Add tests named `viewer prefers new fragment state and falls back to legacy query state`, `viewer includes a styled letter download action and embedded export stylesheet`, and `editor assets remain relative and Creator/Viewer cache versions match`.

- [x] **Step 2: Run tests and confirm new checks fail**

Run: `node --test tests/regression.test.js`
Expected: new link and export checks fail until Viewer integration is complete.

- [x] **Step 3: Integrate Viewer and standalone export**

Ensure shared artwork layers are inert in the Viewer and preserve z-order; keep background effects and 3D envelope flip independent from artwork transforms. Download the already-rendered front and reverse envelope faces plus the paper, preserving data-image sources and styles without an external runtime dependency.

- [x] **Step 4: Run full regression and syntax checks**

Run: `node --test tests/regression.test.js`
Run: `node --check shared.js; node --check shared-canvas.js; node --check canvas-renderer.js; node --check canvas-editor.js; node --check creator/creator.js; node --check viewer/viewer.js`
Expected: all regression tests pass and every syntax check exits successfully.

- [ ] **Step 5: Inspect static deployment and browser flows** (automated path checks completed; live browser interaction could not be confirmed because the available Edge session showed a low-memory warning.)

Open the local Creator and generated Viewer; verify a legacy link, moving/resizing/rotating built-ins, adding an image, drawing, undo/redo, refresh persistence, and matching Viewer/download output at desktop and narrow widths. Check all CSS/JS references are relative and no backend/build dependency was added.

- [x] **Step 6: Create and validate the new ZIP**

Create `WhisperPost-canvas.zip` from the new project copy only. Verify the ZIP includes all HTML/CSS/JS/assets/tests and no absolute machine paths; leave existing archives untouched.

## Self-review

- Spec coverage: placement map and custom layers are Task 1; shared Creator/Viewer rendering and fixed envelope base patterns are Task 2; transforms, layer management, accessibility, touch, and history are Task 3; image security/limits and freehand paths are Task 4; backward-compatible sharing, standalone export, static deployment, and deliverable archive are Task 5.
- Type consistency: all artwork state flows through `{ placements, layers }`; `normalizeArtwork` is the codec/renderer boundary; Creator editor uses the same normalized snapshot; Viewer renderer consumes it read-only.
- Review focus tests are assigned to Tasks 1, 3, 4, and 5; manual checks cover browser-only APIs and responsive interaction.
- No server, account, external image URL, rich text, crop/filter, or base envelope redesign is included.

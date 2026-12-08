# WhisperPost Canvas Decoration Editor

## Goal

Add a lightweight, Canva-inspired editor to WhisperPost so a creator can personalize the envelope and letter by placing existing decorations, inserting images, and drawing. Preserve the current working build as an untouched baseline and keep the app deployable as a static GitHub Pages site.

## User experience

- A creator chooses the envelope front, envelope back, or paper as the active design area.
- Existing movable decorations are the stamp, wax seal, bow/ribbon, selected envelope ornaments, paper watermark, and paper corner details. They can be selected and moved, resized, rotated, reordered, or removed where removal is meaningful. The envelope's established face rules remain: the bow/ribbon ornament belongs on the wax-seal face; stamp remains on the address face; wax seal remains on the reverse. Envelope base patterns remain fixed.
- The creator can add a local image, freehand vector strokes, and use a layer list to select, reorder, and manage overlapping artwork. Dragging moves objects; keyboard and visible buttons resize and rotate them accessibly.
- Undo and redo cover object additions, removals, drawing, and transforms. Normal text and theme controls remain unchanged.
- Controls are usable with pointer, touch, and keyboard. The editor must not intercept ordinary scrolling or text entry when the canvas is not being manipulated.

## Architecture and state

- Retain the plain HTML/CSS/JavaScript architecture and static hosting model; add no server requirement or build step.
- Store optional `placements` and `layers` in the letter state. `placements` maps stable built-in decoration ids (including front/back identity) to normalized surface coordinates, transforms, and optional visibility; absent visibility means visible. `layers` is an ordered list of user-created image/stroke records with a stable id, surface (`envelope.front`, `envelope.back`, or `paper`), normalized transform, and kind-specific data. Normalized coordinates let designs scale with the surface.
- Add a shared rendering/serialization path used by Creator, Viewer, and standalone HTML download so all three show the same objects and transforms. Existing built-in ornaments continue to use current markup/state; their transforms come from `placements`, so they are not duplicated as user-created layers.
- Keep legacy links and stored drafts valid when `placements` or `layers` is absent. Unknown or malformed artwork entries are ignored safely; invalid data must not stop the letter from opening.
- Compress inserted images in the browser before embedding them in a new `l` share-link fragment, avoiding large request URLs on static hosts. The Viewer continues to accept existing `?l=` links. Enforce a documented total artwork payload limit with a clear message and preserve the draft if it is exceeded. No image upload leaves the device.
- Include layer payloads in the existing downloaded HTML snapshot and preserve images as embedded data so the download remains self-contained.

## Interaction and visual design

- Editing is explicit: a select/edit mode makes objects selectable without making the whole preview draggable.
- Drag moves the selected item; resize buttons preserve aspect ratio; rotation buttons and keyboard shortcuts rotate. The layer list and controls provide keyboard-accessible selection and management.
- The active layer has a visible focus outline and handles; inactive art does not gain duplicate ornamentation. Layer order is explicit and stable after transforms.
- Freehand drawing is stored as vector paths to remain sharp and keep payloads smaller than rasterized strokes.
- Images fit within the selected surface on insertion, retain aspect ratio, and can be cropped by the user only if this can be supported without introducing a large image-editing dependency; otherwise cropping is excluded from the first version.

## Compatibility and safeguards

- Work only in the new `WhisperPost-canvas` copy; do not edit or replace `WhisperPost-corner-fix` or earlier archives.
- Keep URLs and assets relative so GitHub Pages project subpaths continue to work.
- Sanitize accepted image types by decoding/re-encoding supported raster images; reject unsupported, corrupt, or oversized files with actionable feedback.
- Limit drawing point density and image dimensions/payload size to protect responsiveness and share-link length, including when the browser falls back to the codec's uncompressed encoding path.
- Motion/reduced-motion preferences and existing visual layout remain respected.

## Verification

- Add regression coverage for old states without layers, round-trip serialization of image/stroke layers, normalized transforms, invalid/oversized payload handling, and consistent Creator/Viewer/download rendering hooks.
- Run existing regression tests and JavaScript syntax checks; verify the app's static relative paths and a representative legacy share link.
- Verify Creator and Viewer behavior at desktop and narrow/mobile widths, including selection, move/resize/rotate controls, drawing, upload validation, undo/redo, share, and standalone download.

## Out of scope for the first version

- Collaboration, accounts, cloud image storage, or a backend.
- Arbitrary third-party web image URLs, text boxes with rich editing, filters, masks, or professional crop tools.
- Replacing the existing theme/decoration system or changing the envelope's front/back semantics.

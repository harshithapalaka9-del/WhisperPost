# WhisperPost Stickers, Theme Packs, and Photo Frames

## Status

Design proposal for user review. No product code has been changed for this feature set.

## Goal

Make letter customization quicker and more polished by replacing freehand drawing with a curated transparent sticker library, adding photo frames and complete visual theme presets, and fixing the reported layer visibility control. Preserve WhisperPost's static GitHub Pages deployment and keep previous shared letters readable.

## Agreed direction

- Remove the freehand drawing tool from the Creator interface and stop offering new drawing layers. Preserve legacy drawing layers already in a link so old letters continue to render and download.
- Provide bundled transparent stickers and allow creators to upload their own PNG, JPEG, or WebP images. Bundled assets are designed/generated for WhisperPost and stored in the project; users do not need to search external sites.
- Keep share links self-contained for user-uploaded images. Bundled assets are represented by stable asset IDs in the link and resolved from the static site, avoiding embedding a copy of each bundled sticker in every link.
- Provide frame choices for uploaded photos, with the frame applied to that photo as one movable/resizable layer.
- Add one-click visual theme presets with original, generic motifs (for example, wizarding, web hero, cosmic heroes, and storybook). Do not bundle third-party character art, franchise logos, or scraped sticker packs. Creators can add files they have rights to use.
- Add `None`/plain choices for envelope design, wax seal, paper theme, watermark, and paper texture.
- Fix image Show/Hide so the control always reflects the layer's current state after a toggle and after rerender.
- Expand the built-in music selection with additional locally bundled tracks that are cleared for inclusion.

## User experience

### Sticker library

The Creator offers a searchable or category-filtered sticker tray with previews and an Add action. Stickers have transparent backgrounds and categories such as florals, ribbons, stars, seals, and theme accents. Added stickers appear on the currently selected surface and can be moved, resized, rotated, reordered, hidden, shown, or deleted using the existing editor controls. Users can upload a custom image and use it through the same layer workflow.

### Photo frames

Uploaded photos can optionally use a frame style, including no frame. The frame and photo remain one layer for selection, transform, visibility, ordering, and deletion. Aspect ratio is preserved. Initial scope does not include cropping, masks, arbitrary frame uploads, or image editing filters.

### Theme presets

A preset previews its palette and motifs, then applies its documented visual choices in one action. It may set envelope style/palette, wax, paper theme, watermark, texture, ornament accents, and suggested music. Applying a preset preserves letter text, sender/recipient fields, custom uploaded images, and their transforms. Presets use original generic art and do not imitate named characters or logos.

### None choices and visibility

`None` means the corresponding optional visual is omitted. `Plain` is used where an unstyled base surface is clearer than absence, especially paper and envelope base choices. Hiding any layer leaves its layer-list row present with a `Show` action. The button label and visibility state update together after every action, refresh, undo, or redo.

## Architecture and data flow

- Keep the current plain HTML/CSS/JavaScript application and static hosting; no server, account, build tool, or remote asset API is introduced.
- Add a small static sticker catalog mapping stable asset IDs to relative asset paths, labels, categories, and preview metadata. Validate IDs against that catalog before rendering. Paths must resolve under GitHub Pages project subpaths and local project use.
- Extend normalized artwork layers with a sticker kind and catalog asset ID. Keep existing image data URL layers and legacy stroke layers readable. Encode new sticker references through the existing share codec. Creator, Viewer, and standalone download use the same catalog resolution and layer renderer.
- Keep user uploads compressed and embedded under the existing 512 KiB total uploaded-image limit. Display a clear size message and leave the current draft unchanged when the limit is exceeded.
- Store an optional frame ID on an image layer; allow only IDs in the bundled frame catalog. Render the image and frame together within one transformed layer.
- Store theme presets in a static data module. Theme application updates only the settings owned by the preset and preserves letter content and custom artwork.
- Retain backward compatibility: prior states without sticker/frame/theme additions remain valid; old drawing layers continue to display; unknown sticker/frame IDs are safely ignored without preventing the letter from opening.
- Downloaded HTML remains standalone. Any bundled sticker/frame used in a download must be embedded or converted to an inline representation so the downloaded document does not depend on a live site connection.

## Asset and content safeguards

- Accept only decoded and re-encoded raster uploads already supported by the current editor; reject SVG and unsupported MIME types.
- Bundle transparent raster or sanitized SVG assets authored for the project. If SVG is used internally, it must be trusted project content and must not be accepted as arbitrary uploaded SVG markup.
- Keep stickers visually restrained and distinct at the small sizes used in letter previews. Include light/dark and colorful options where useful; avoid packs consisting only of emoji glyphs.
- Use only original or explicitly cleared music and visual assets in the bundled library. Provide asset credits/licenses in a project attribution file when required.

## Verification

- Regression tests cover the `Show` label/state after hide/show and history restoration; none/plain defaults and rendering; sticker catalog ID validation; sticker share round-trip and Creator/Viewer parity; photo frame binding through transform/order/visibility; theme application preserving message and custom uploads; and legacy drawing layer display.
- Test a custom image at the size limit and above it, plus transparent image rendering in Creator, Viewer, and standalone download.
- Check static relative paths, absence of network requirements, old link decoding, responsive controls, and archive contents.
- Run the existing regression suite and JavaScript syntax checks; manually smoke-test the full Creator → share link → Viewer → download flow.

## Out of scope

- Remote sticker search, third-party hotlinking, shared online asset storage, accounts, or cloud synchronization.
- Trademarked character/logo bundles or scraped assets.
- Freehand drawing UI for new letters (legacy drawing data remains supported).
- Cropping, background removal, filters, multi-user collaboration, or a full Canva editor.

## Open product choice

The theme presets should ship as a small curated starter set (approximately four) so the first release stays focused. More packs can be added later as original asset collections without changing the editor architecture.

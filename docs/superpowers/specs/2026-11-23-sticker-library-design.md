# Sticker Library Organization

## Intent

Make the existing 126-sticker library easy to browse and reuse without removing user assets or changing the letter editor's visual style.

## Goals

- Replace the crowded single tray experience with clear entry points: Featured, categories, WhisperPost originals, and user uploads.
- Keep search available across the collection and show category counts.
- Add Favorites and Recently used for quick access.
- Make transparent artwork easy to inspect with larger previews on a checkerboard surface.
- Preserve saved letter links, current sticker placement/editing, and static GitHub Pages deployment.

## Non-goals

- No external image requests, new theme packs, or changes to existing sticker files.
- No account-based syncing; favorites and recent items remain local to the browser.
- No new generated artwork in this pass.

## Approaches

- **Recommended: organized library panel.** Add Featured, category, source, Favorites, and Recent views within the existing editor. This keeps the current architecture and makes the collection easier to navigate.
- **Separate sticker browser page.** Gives artwork more room but takes users away from the letter preview and adds navigation complexity.
- **Curated-only tray.** Simpler at first glance, but hides existing user-provided stickers and makes the larger library harder to reach.

The recommended approach was selected because it preserves the current editor and every sticker while making common browsing paths visible.

## Implementation choices

- Keep the existing name search and add category/source filters and counts.
- Store favorites and recent sticker IDs in local storage; do not add them to the recipient's shared letter.
- Feature a small curated set without deleting or hiding the rest from the All view.
- Use checkerboard thumbnail backgrounds only in the library, not in the finished letter.

## Follow-up ideas

“Surprise me” and palette-matched sticker suggestions are possible later enhancements. They are not part of this pass unless requested.

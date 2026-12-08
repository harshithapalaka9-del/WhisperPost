# Original WhisperPost sticker artwork

This build adds nine locally bundled transparent PNG decorations under `assets/stickers/generated/`. They are original illustrations made for WhisperPost and organized into the existing Florals, Ribbons, Seals, Decorative, and Characters categories. They do not require a network request.

`generated-sticker-inline-data.js` is loaded only when a letter containing one of these decorations is downloaded as a standalone HTML file. This keeps ordinary creator and viewer loads small while preserving artwork in exports.

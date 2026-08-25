# WhisperPost v11 — Magical Digital Letters

WhisperPost is a static HTML/CSS/JavaScript cinematic letter experience.

## v11 is a structural rebuild of the creator/viewer flow

### Creator
- Left column is the **controls only** and has its own scrollbar.
- Center column is the **envelope scene**.
- Right column is the **actual letter preview** and has its own scrollbar.
- Paper Theme, Border, Texture, Watermark, Corner Detail and Ink Color modify the actual letter preview.
- Envelope front is intentionally a plain rectangular address face with recipient, sender and stamp.
- Envelope back is a rectangular body with a triangular top closing flap and a centered wax seal.
- Stamp exists only on the front.
- Wax seal exists only on the back.
- Inner Lining was removed because the current interaction never exposes the inside of the sealed envelope.

### Viewer
The viewer has a deterministic sequence:

`Enter the moment → Passcode (if enabled) → Desk → Pick up → Turn it over → Break the seal → Letter`

Each step has its own click handler. The viewer does not depend on CSS `display` collisions between scenes.

### Sharing
Creator generates a compressed URL containing the complete letter state. The URL targets `viewer/view.html`, not the Creator Studio.

For local testing, `file://` links work only on the same computer. For a real shareable link, deploy the project to GitHub Pages. Then the generated relative viewer URL becomes public.

## Local run

Double-click `start-whisperpost.bat` and open:

`http://localhost:5515/creator/index.html`

## Envelope reference used for the design

The address/postage face is the front of a conventional envelope. The reverse contains the flaps and closure. A traditional wax seal is centered where the back flap meets the envelope body.


## v11 fixes
- Envelope palette now drives both front and back consistently.
- Viewer receives and renders the same envelope palette, wax seal, stamp, ornaments and designs.
- Wax seal is smaller and visually layered above ribbon/ornaments.
- Letter textures and corner details have stronger visual differentiation.
- Manual atmosphere selection previews immediately after user interaction.
- Added four higher-intensity magical effects.


## v12 targeted fixes
- Preserved creator envelope palette gradients on both front and back; removed the CSS rule that made them transparent.
- Viewer keeps the encoded stamp and wax-seal selections as explicit state attributes when decoding a shared link.
- Increased visual clarity of stamp and wax symbols without changing the envelope anatomy.


## v15 targeted fixes
- Palette is applied to both creator envelope faces and their surface layers.
- Viewer uses the same palette values as Creator.
- Stamp and wax selections are explicitly serialized, decoded, and rendered.
- Viewer surface layers no longer mask the palette with transparency.


## v15 critical fixes
- Envelope palette is forced onto both physical envelope faces and paper surface layers using important inline/CSS declarations.
- Creator share links carry explicit `ep`, `st`, `ws`, and `wc` values in addition to the compressed payload.
- Viewer overlays those explicit values when present, preventing selected stamp/palette/wax choices from being lost.
- Cache-busted creator/viewer CSS and JS URLs use `?v=14`.

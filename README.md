# ✉ WhisperPost 

**A magical digital letter experience designed to feel like receiving a real letter from someone special.**

🌐 **Live Demo:** https://harshithapalaka9-del.github.io/WhisperPost/

WhisperPost turns a simple digital message into a small interactive experience: choose the envelope, personalize the letter, share a generated link, and let the recipient discover the letter through a cinematic viewer.

---

## ✨ What WhisperPost Does

WhisperPost has two separate experiences:

### 🖋 Creator Studio

The sender creates and personalizes the letter.

- Custom envelope palettes
- Ten refined envelope designs: Botanical Garden, Celestial Night, Royal Filigree, Scalloped Lace, Silk Ribbon, Art Nouveau, Velvet Damask, Agate Veil, Engraved Gold, and Embossed Ivory
- Expanded envelope ornaments, including gilded foil and silk bows
- Stamps and wax seals
- Nine paper themes and six paper textures
- Expanded borders and corner details
- Watermarks
- Paper textures
- Body typography and a selectable signature font for the sender's name
- Ink colors
- Ambient sounds
- Magical visual effects
- Live letter preview
- Compressed shareable letter state
- Downloadable, styled HTML letter and print-to-PDF support

### ✉ Letter Viewer

The recipient experiences the letter rather than simply opening a webpage.

```text
Enter the moment
      ↓
Passcode (when enabled)
      ↓
Desk
      ↓
Pick up the letter
      ↓
Turn the envelope over
      ↓
Break the wax seal
      ↓
Read the letter
```

The envelope follows a conventional physical structure:

- **Front:** recipient, sender and postage/stamp
- **Back:** envelope flap and wax-seal closure

---

### 🔗 Shareable Letter

WhisperPost serializes the letter configuration into a compressed URL.

```text
Creator
      ↓ (letter configuration)
State Serialization
      ↓ (compressed URL)
Share Link
      ↓
Viewer
      ↓
Reconstructed Letter
```
The recipient does not need access to the Creator Studio. The shared URL opens the viewer experience directly.

---

## 🏗️ Architecture

WhisperPost is intentionally lightweight and does not require a backend server.

```mermiad
flowchart LR
  A[Creator Studio] --> B[Letter State]
  B --> C[Compression / Encoding]
  C --> D[Shareable URL] 
  D --> E[Viewer]
  E --> F[Interactive Envelope]
  F --> G[Letter]
```

### Project structure

```text
WhisperPost/
|-- assets/
|  |-- audio/
|  |__ image/
|-- creator/
|   |-- index.html
|   |-- creato.css
|   |__ creator.js
|-- viewer/
|   |-- view.html
|   |-- viewer.css
|   |__ viewer.js
|-- index.html
|-- shared.js
|-- start-whisperpost.bat
|__ README.md
```

---

## ⚙ Technology Stack
- **HTML5** — application structure
- **CSS3** — layout, animation, visual styling and responsive presentation
- **JavaScript** — state management and interaction logic
- **Web Audio/ HTML Audio** — ambient sound and interaction logic
- **URL state encoding** — portable shareable letter state
- **GitHub Pages** — public static deployment

No backend or database is required for the current version.

---

## 🎨 Design Philosophy
WhisperPost is built around the idea that a digital letter should feel like an **object with a journey**, not just a text box.

The visual experience separates:

1. **The envelope** — anticipation
2. **The seal** — physical closure
3. **The interaction** — discovery
4. **The paper** — personality
5. **The message** — the actual content

The project also deliberately keeps the physical envelope anatomy recognizable:

```text
FRONT
┌──────────────────────────┐
│                      ✉  │
│                     STAMP│
│       TO / FROM          │
│                          │
│                          │
└──────────────────────────┘

BACK
┌──────────────────────────┐
│\                        /│
│ \                      / │
│  \        WAX         /  │
│   \                  /   │
└──────────────────────────┘
```

---

## 🚀 Running Locally

Clone or download the repository.

Then run:

```text
start-whisperpost.bat
```

Open:

```text
http://localhost:5515/creator/index.html
```

For deployment, the project is currently published through GitHub Pages.

---

## 🌐 Deployment

**Live project:**

https://harshithapalaka9-del.github.io/WhisperPost/

The current release is a static GitHub Pages deployment, so the Creator and Viewer can be hosted without a traditional application server.

---

## 🔐 Engineering Notes

The project deliberately keeps the current architecture simple:

- No database
- No user accounts
- No backend API
- Letter configuration travels with the share URL
- Creator and Viewer are separated into independent pages
- Audio and visual assets are stored locally in the repository

This makes WhisperPost easy to deploy and easy to inspect as a frontend engineering project.

---

## 📌 Current Release

### v2.0.0 — Personalization Update

This release builds on v1.0.0 with expanded creator customization, image and sticker support, richer exports, and a more resilient viewer entry flow.

The project remains a static, backend-free Creator → Share → Viewer experience. A recipient can open a shared link directly or paste the link into the Viewer when opening the Viewer page without a letter URL.

---

## 🔮 Future Ideas

Possible future directions, for future releases:

- Custom domains
- Optional persistent letters
- Expiring/private links
- More envelope and paper collections
- Accessibility improvements
- Mobile-first refinements
- Optional server-side storage

---

## 👨‍💻 Author

**Harshitha Palaka**

Engineering student focused on Cybersecurity, IoT, Blockchain and emerging technologies.

---

## 📄 License

WhisperPost is released under the MIT License.


# v2.0.0 — Customization update

This copy adds a curated transparent-sticker tray, compressed image uploads, photo frames, and a selectable, draggable stamp. Use **None** where you want a plain envelope, paper, texture, watermark, wax seal, or photo frame. Hidden artwork can be shown again from its layer row. Ambient audio can be boosted up to 2.5×; add your own stickers and music by registering their files in the local asset catalogs and sound maps.

The Creator includes three original local music loops (celesta, gentle guitar, and soft strings), plus user-provided ambience, fantasy, birthday, Christmas celebration, and party tracks. Audio is served locally without a remote playback service. Shared Viewer links preserve the chosen design, while downloaded HTML embeds the bundled sticker and frame SVG artwork, uploaded image data, and the selected typography. The font binaries and their individual SIL Open Font License files are in `assets/fonts/`.


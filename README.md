# ✉ WhisperPost 

**A magical digital letter experience designed to feel like receiving a real letter from someone special.**

🌐 **Live Demo:** https://github.com/harshithapalaka9-del/WhisperPost/

WhisperPost turns a simple digital message into a small interactive experience: choose the envelope, personalize the letter, share a generated link, and let the recipient discover the letter through a cinematic viewer.

---

## ✨ What WhisperPost Does

WhisperPsot has two separate experiences:

### 🖋 Creator Studio

The sender creates and personalizes the letter.

- Custom envelope palettes
- Envelope designs and ornaments
- Stamps and wax seals
- Paper themes
- Borders and corner details
- Watermarks
- Paper textures
- Body and signature typography
- Ink colors
- Ambient sounds
- Magical visual effects
- Live letter preview
- Compressed shareable letter state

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

WhsiperPost serializes the letter configuration into a compressed URL.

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
⚙ 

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

### v1.0.0 — Magical Final

This release represents the current stable public version of WhisperPost.

The focus of v1.0.0 is the complete Creator → Share → Viewer experience rather than adding unnecessary backend complexity.

---

## 🔮 Future Ideas

Possible future directions, without changing the current stable release:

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

No license has been added to the repository yet.



# ✉️ WhisperPost

### A Digital Letter Experience — From Envelope to Message

WhisperPost is a browser-based digital letter creation and sharing application designed to recreate the experience of receiving a physical letter.

Instead of sending a plain text message, users can design an envelope, personalize the letter, add decorative elements and ambient sounds, and share an interactive letter experience through a generated link.

**Live Demo:**  
https://harshithapalaka9-del.github.io/WhisperPost/

---

## ✨ Overview

WhisperPost follows a simple workflow:

**Create → Customize → Share → Discover → Read**

It provides two separate interfaces:

- **Creator Studio:** For creating and customizing digital letters.
- **Letter Viewer:** For recipients to open and experience shared letters through an interactive envelope.

The application uses a static frontend architecture. It does not require a traditional backend server or database for its current sharing workflow.

---

## 🖋️ Creator Studio

The Creator Studio provides tools to personalize the appearance and presentation of a letter.

### Envelope Customization
- Multiple envelope designs and visual styles.
- Customizable envelope colors and palettes.
- Decorative ornaments and details.
- Stamps and wax seals.
- Front and back envelope presentation.

### Letter Customization
- Multiple paper themes and textures.
- Decorative borders and corner details.
- Watermarks and background styling.
- Body typography and signature fonts.
- Customizable ink colors.
- Live letter preview.

### Canvas Editor
- Canvas-based decoration editing.
- Draggable decorative elements.
- Sticker placement and customization.
- Image uploads.
- Photo frames.
- Selectable and draggable stamps.
- Layer-based decoration management.

### Audio and Visual Effects
- Ambient background music.
- Multiple sound themes.
- Audio volume controls.
- Interactive visual effects.
- Locally stored audio assets.

### Export Options
- Downloadable styled HTML letters.
- Print-to-PDF support.
- Embedded artwork and uploaded image data in supported exports.

---

## ✉️ Interactive Letter Viewer

The Letter Viewer is designed to make receiving a digital letter feel more personal.

### Recipient Experience

```text
       Open Viewer
            |
            v
      Enter the Moment
            |
            v
   Passcode (if enabled)
            |
            v
           Desk
            |
            v
    Pick Up the Letter
            |
            v
    Turn the Envelope
            |
            v
     Break the Wax Seal
            |
            v
       Read the Letter
```

The envelope follows a recognizable physical structure:

- **Front:** Recipient details, sender details and postage.
- **Back:** Envelope flap and wax-seal closure.

The recipient can experience the envelope interaction before reading the actual message.

---

## 🔗 Shareable Letter System

WhisperPost uses URL-based letter sharing.

The letter configuration is serialized, compressed and encoded into a shareable URL.

### Sharing Workflow

```mermaid
flowchart TD
    A[Creator Studio] --> B[Customize Letter]
    B --> C[Generate Letter State]
    C --> D[Compress and Encode State]
    D --> E[Generate Shareable URL]
    E --> F[Recipient Opens Link]
    F --> G[Letter Viewer]
    G --> H[Reconstruct Letter]
    H --> I[Interactive Experience]
```

### Important Characteristics

- No database is required for the current sharing workflow.
- The shared link carries the letter configuration.
- Recipients do not need access to the Creator Studio.
- Shared links open the Viewer experience.
- The Viewer can also accept a pasted letter link when opened separately.

**Privacy note:** Anyone who obtains a shareable letter URL may be able to access its contents. Avoid including passwords, confidential information or sensitive personal data in letters.

---

## 🏗️ Architecture

WhisperPost uses a lightweight static frontend architecture.

| Component | Responsibility |
|---|---|
| Creator Studio | Letter creation and customization |
| Canvas Editor | Decorative element editing |
| Shared JavaScript modules | Common letter state and rendering functionality |
| URL encoding | Letter state serialization and sharing |
| Letter Viewer | Recipient-side interactive experience |
| Local assets | Images, fonts, stickers and audio |

### Project Structure

```text
WhisperPost/
│
├── assets/
│   └── audio/
│
├── creator/
│   └── Creator Studio files
│
├── viewer/
│   └── Viewer files
│
├── docs/
│   ├── generated-stickers.md
│   ├── user-supplied-assets.md
│   └── superpowers/
│
├── tests/
│   └── regression.test.js
│
├── canvas-editor.js
├── canvas-renderer.js
├── shared-canvas.js
├── shared-letter.css
├── shared.js
├── audio-volume.js
├── asset-inline-data.js
├── font-inline-data.js
├── sticker-catalog.js
├── sticker-library.js
├── sticker-inline-data.js
├── generated-sticker-inline-data.js
├── frame-catalog.js
│
├── index.html
├── start-whisperpost.bat
├── CHANGELOG.md
├── LICENSE
└── README.md
```

*Note: This is a simplified overview. Some files and assets have been grouped to keep the structure readable.*

---

## ⚙️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, layouts and animations |
| JavaScript | Application logic and interactions |
| Canvas API | Canvas-based editing and rendering |
| Web Audio / HTML Audio | Ambient audio playback |
| URL Encoding and Compression | Shareable letter state |
| SVG | Decorative graphics and visual elements |
| GitHub Pages | Static application hosting |

---

## 🚀 Running Locally

### Requirements
- Windows, macOS or Linux.
- A modern web browser.
- Git (optional, if cloning the repository).

### Option 1: Clone the Repository

```bash
git clone https://github.com/harshithapalaka9-del/WhisperPost.git
```

Navigate into the project directory:

```bash
cd WhisperPost
```

### Option 2: Run on Windows

Run the included batch file:

```text
start-whisperpost.bat
```

Open the Creator Studio at:

```text
http://localhost:5515/creator/index.html
```

A local HTTP server is used to serve the application files.

---

## 🌐 Deployment

WhisperPost is deployed using **GitHub Pages**.

The application is hosted as a static website, allowing the Creator Studio and Letter Viewer to operate without a traditional application server.

- **Homepage:** GitHub Pages deployment.
- **Creator Studio:** `/creator/`
- **Letter Viewer:** `/viewer/`

---

## 🔐 Engineering Considerations

The current architecture deliberately avoids unnecessary backend complexity.

- No traditional backend API.
- No database dependency for letter sharing.
- No user-account requirement.
- Letter configuration is carried through the shareable URL.
- Creator and Viewer are separated into independent interfaces.
- Static assets are maintained within the repository.
- Local audio and visual assets reduce dependence on external media services.

This approach keeps deployment simple while allowing the application to provide a rich interactive experience.

---

## 🧪 Testing

The repository includes regression tests for checking application behavior.

```text
tests/
└── regression.test.js
```

Testing should cover the complete workflow:

1. Create a letter.
2. Customize the envelope and paper.
3. Add decorations and stickers.
4. Configure ambient audio.
5. Generate a shareable link.
6. Open the link in the Viewer.
7. Verify that the letter configuration is reconstructed correctly.
8. Test supported export options.

---

## 📌 Current Release

### v2.0.0 — Customization Update

The v2.0.0 release expands the original letter creation experience with:

- Expanded envelope and paper customization.
- Canvas decoration editing.
- Sticker library and image uploads.
- Photo frames.
- Draggable stamp customization.
- Additional ambient audio options.
- Styled letter exports.
- Improved Viewer entry experience.
- Direct shareable letter links.

---

## 🔮 Future Improvements

Potential areas for future development:

- Mobile-first interface refinements.
- Improved accessibility and keyboard navigation.
- Further performance optimization.
- Additional envelope, paper and sticker collections.
- Optional persistent letter storage.
- Custom domain support.
- Optional privacy controls and expiring links.

These are possible future improvements, not features currently claimed as implemented.

---

## 👩‍💻 Author

**Harshitha Palaka**

Engineering student interested in Cybersecurity, IoT, Blockchain and emerging technologies.

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

<div align="center">

# 💗 1 Year — A Little Drive for Us

### An anniversary gift for my favorite human, **Nicole Valdez**.

**A little island. A year of memories. A place for us to return to.**

[**🌸 Visit Our Anniversary Website**](https://itsmeeremiyaaaa.github.io/Anniversary-Website-Gift/)

![GitHub Pages](https://img.shields.io/badge/Hosted_on-GitHub_Pages-8b5cf6?style=flat-square)
![Made with love](https://img.shields.io/badge/Made_with-♥-ec4899?style=flat-square)
![Three.js](https://img.shields.io/badge/Built_with-Three.js-222222?style=flat-square)

</div>

---

## 💌 The Story Behind This Gift

This is a **personalized anniversary website for Jeremiah and Nicole**, built to celebrate our first year together through the photos, words, little moments, and memories we have shared.

Instead of putting everything on a single page, this gift turns those memories into **places you can explore**. Take a little drive, stop beside a familiar landmark, open a photo, read a letter, or listen to the music.

The website is still growing. As we spend more time together and make new memories, I want to keep adding to it—slowly making this little world more beautiful and more ours.

> **Para sa atoa.** A place to remember the moments we have shared, and to leave room for the memories still ahead.

## ✨ What You Can Explore

| Place | What you will find |
| --- | --- |
| **🌳 The island** | A drivable 3D world with blue-purple lighting, glowing lanterns, trees, petals, bridges, and water. |
| **🗺️ The map** | A way to find your bearings as you explore. |
| **⚒️ The anvil workshop** | Our relationship story, a timeline of memories, photos, and letters. |
| **🫧 The cauldron** | Favorite times, food, milestones, and a photo gallery of moments together. |
| **💗 The heart monument** | A space for our video memory. |
| **⛲ The wishing fountain** | Wishes, hopes, and thoughts for the years ahead. |
| **🪑 The bench** | **Letters for Nicole**, including the original personal letter. |
| **🍪 The bakery** | A place for favorite food and shared food memories. |
| **🎵 The jukebox** | Music playback for the anniversary soundtrack. |
| **🎳 The bowling lane** | A little activity to play while exploring. |
| **⚔️ The sword and skull** | A reset interaction for starting again. |

Some sections still contain **placeholders** for future photos, messages, favorite foods, and songs. They are spaces to fill as the gift grows.

## 🚗 How to Enjoy It

1. **Open the website** and follow the opening prompt.
2. **Drive around the island** and discover its landmarks.
3. **Follow the interaction prompts** to open a memory or activity.
4. **Open photos** to view them more closely and browse the gallery.
5. **Take your time with the letters.** They are part of the reason this little world exists.

### Controls

| Input | How to use it |
| --- | --- |
| **Keyboard** | **WASD** or **arrow keys** to drive; follow the displayed interaction prompts. |
| **Mouse** | Click buttons, open photos, and drag the view where supported. |
| **Touch** | Use the touch driving controls and tap available interaction buttons. |
| **Controller** | Use a compatible gamepad and follow the displayed controller prompts. |

**Phone support:** touch controls are included, but compatibility and performance still need testing on physical Android and iPhone devices. Loading speed and visual smoothness depend on the device and connection.

## 🌐 Play Online

**Live website:** [itsmeeremiyaaaa.github.io/Anniversary-Website-Gift](https://itsmeeremiyaaaa.github.io/Anniversary-Website-Gift/)

The finished website is hosted with **GitHub Pages**. The deployment workflow publishes **`site/`** when changes reach `main`.

> When changing the source, run **`npm run build`** and commit the updated **`site/`** files. The deployment workflow publishes the existing build; it does not rebuild the game.

## 💻 Run the Finished Website Locally

### Windows

1. Install **Python 3** if it is not already available.
2. Download or clone this repository.
3. Double-click **`Start Localhost.cmd`**.
4. Open the localhost address it prints. Keep the server window running while playing.

### From a Terminal

Run this from the repository folder:

```bash
python serve.py
```

The complete built website lives in **`site/`**. Serve that folder through HTTP instead of opening the HTML file directly.

## 🛠️ Development Setup

**Requirements:** Node.js **22.12 or later**, npm, and a browser that supports the project's 3D rendering features.

```bash
# Download the project
git clone https://github.com/ItsmeEremiyaaaa/Anniversary-Website-Gift.git
cd Anniversary-Website-Gift

# Install dependencies
npm ci

# Create your local configuration
cp .env.example .env

# Start the development server
npm run dev
```

On **Windows PowerShell**, you can use `Copy-Item .env.example .env` to create the configuration file.

### Build & Preview

```bash
# Generate the finished website in site/
npm run build

# Preview the build locally
npm run preview
```

## 📁 Project Guide

```text
Anniversary-Website-Gift/
├── sources/                    # Website and game source
│   ├── Game/                   # World, interactions, controls, and UI
│   ├── data/anniversary.js      # Personal messages and content selections
│   └── style/                  # Interface styles
├── static/                     # Public assets copied into the build
│   └── assets/                 # Anniversary photos, video, and audio
├── site/                       # Finished website served by GitHub Pages
├── tests/                      # Regression check and letter fixture
├── .github/workflows/pages.yml # GitHub Pages deployment
├── .env.example                # Local configuration template
├── serve.py                    # Local server for the finished website
└── Start Localhost.cmd         # Windows launch shortcut
```

## 🖼️ Adding More Memories

**Personal content** is configured in **`sources/data/anniversary.js`**. Public images, audio, and video belong under **`static/assets/`**.

To add or update a memory:

1. Place the media file under **`static/assets/`**.
2. Update its content entry with the file path, caption, or message.
3. Rebuild with **`npm run build`**.
4. Check the result locally before publishing the updated build.

Use **web-sized copies** of photos and videos to keep loading manageable. The included heart video is a compressed web copy; the original remains on the author's PC.

**Saved letter drafts:** edits saved through the letter editor stay in that browser's local storage. They do not automatically sync across devices or update the repository. The original letter remains available separately.

## ✅ Included Check

The touch-input regression check covers **vertical pinch distance** and **cancelled touches**:

```bash
node tests/mobile-pointer.test.cjs
```

This check does not replace a full playthrough or testing on real phones.

## 🌱 Still Growing With Us

This gift has room for more:

- **More photos** from the days we spend together.
- **More letters** and little things we want to remember.
- **Our favorite songs**, meals, jokes, and shared traditions.
- **More polish** for the island, its interactions, and the phone experience.

The goal is to keep making something meaningful for us, one memory at a time.

## 🙏 Inspiration & Credits

The original 3D world and its creative foundation come from **[Bruno Simon's folio-2025](https://github.com/brunosimon/folio-2025)**, released under the **MIT License**.

This project adapts that foundation into a personal anniversary gift with custom memories, photos, messages, and interactions. See **[`license.md`](license.md)** and the included asset license notices for the original licensing information.

**Anniversary photos, messages, and personal media are personal content.** The upstream project's license should not be treated as permission to reuse those personal materials.

Raw photo collections, local settings, backups, and dependencies are excluded from this repository. Media included in the website is publicly accessible through the repository and hosted site.

---

<div align="center">

**Made with love, for Nicole. 💗**

*One year of us—and more memories to come.*

</div>

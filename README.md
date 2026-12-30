<div align="center">

<img src="assets/branding/z_logo_preview.png" width="112" alt="Ignes Z Logo" />

# Ignes

**Offline-first Android car head-unit launcher & interactive web dashboard (`1024×600` landscape)**

[![Platform](https://img.shields.io/badge/Android-6.0%2B%20(API%2023–34)-3DDC84?logo=android&logoColor=white)](#build-the-android-panel-apk)
[![Package](https://img.shields.io/badge/Package-app.ignes.panel-0A84FF)](#build-the-android-panel-apk)
[![License](https://img.shields.io/badge/License-MIT%20(code)-F2F2F7)](LICENSE)
[![Zero Build Step](https://img.shields.io/badge/Web-Zero%20Framework%20%2F%20Offline-FF6A2B)](#run-the-web-preview)

</div>

---

**Ignes** is a sleek, dark obsidian dashboard and launcher designed for aftermarket Android car panels (`1024×600` / `1280×720` landscape screens). It runs identically in any desktop browser (with a simulator bezel & controls) and packaged as a standalone offline Android APK (`app.ignes.panel`) with an embedded loopback asset server, sticky immersive fullscreen, and automotive ACC/quick-boot auto-start.

## Screenshots

| Android Panel (`1024×600` edge-to-edge) | Car Library (live paint repainting) |
| :---: | :---: |
| ![Ignes Panel Home](assets/screenshots/panel-home.png) | ![Ignes Car Library](assets/screenshots/car-library.png) |

| Music Waves Visualizer | Sport Mode (`0–100` & Tachometer) |
| :---: | :---: |
| ![Ignes Music Waves](assets/screenshots/music-waves.png) | ![Ignes Sport Mode](assets/screenshots/sport-mode.png) |

| Engine OBD-II Diagnostics | Desktop Preview Deck |
| :---: | :---: |
| ![Ignes Engine OBD](assets/screenshots/engine-obd.png) | ![Ignes Desktop Preview](assets/screenshots/desktop-home.png) |

---

## Features

- **Hero Car Studio (32 Models):** Browse Honda, Suzuki, Toyota, Kia, Hyundai, Changan, and MG models with real-time HTML5 `<canvas>` glossy repainting (`paint.png` masks, **12 paint presets** + custom color picker) preserving specular highlights and studio floor reflections.
- **Headlight Flares:** Optical blue-white headlight bloom positioned from each car's `manifest.json` lamp coordinates, toggled via Headlights / Night Mode.
- **Custom Alloy Wheels:** Choose between Original + **6 procedural rim designs** (*Six-spoke*, *Twin five-spoke*, *Ten-spoke*, *Mesh*, *Five-spoke*, *Turbine*) in **10 metallic finishes** mapped onto each car's wheel ellipses.
- **Perspective Pakistani Number Plates:** Real-time affine-warped front plates for **Islamabad (ICT)**, **Punjab**, **Karachi (Sindh)**, and **Plain** styles.
- **7 Built-in Colour Themes:** *Classic* (`#0A84FF`), *Ember* (`#FF6A2B`), *Racing red* (`#FF3B30`), *Amber* (`#FFB020`), *Ice blue* (`#4FC8FF`), *Green* (`#3DDC84`), and *Violet* (`#A57BFF`).
- **Iridescent Music Wave Visualizer:** Smooth multi-ribbon wave & horizon reflection canvas paired with an optional Web Audio ambient night-drive demo track.
- **Sport Mode:** Curved RPM tachometer arc, live top shift-light strip, and `0–60` / `0–80` / `0–100` demo launch timer with persistent best times (`localStorage`).
- **Engine Diagnostics Screen:** 12 live simulated OBD-II gauges with tap-to-explain tooltips, Check Engine fault-code preview & Clear confirmation dialog, and coolant/shift warning steppers.
- **Welcome Sound & Start-up Logo:** Plays chimes (`glass`, `deep`, `rise`), goodbye audio, **40 brand voice greetings**, **94 driver name clips**, and **40 airline boarding greetings**; plus **15 brand logos** or chrome initial glow-in.
- **Customizable Home Widgets:** 4 tile slots under the car displaying Drive time, Date, Outside temp, GPS/OBD Speed, RPM, Coolant, Battery, Fuel, Throttle, Load, Oil temp, AFR, Intake, Timing, or Boost.
- **Android Panel Integration:**
  - Registers `HOME` + `DEFAULT` + `LAUNCHER` so it can serve as either a regular app or your default car-panel launcher.
  - Embedded `127.0.0.1` `AssetServer.java` serves bundled assets cleanly offline — zero `file://` CORS or `<canvas>` tainting issues on Android 6.0 through Android 14 (API 23–34).
  - Sticky immersive fullscreen, `FLAG_KEEP_SCREEN_ON`, display cutout support, hardware acceleration, and auto-play audio enabled.
  - `BootReceiver` listens for `BOOT_COMPLETED`, `QUICKBOOT_POWERON`, and common aftermarket ACC-on intents (`com.fyt.boot.ACCON`, `com.glsx.boot.ACCON`, `xy.android.acc.on`, `com.xyauto.acc.on`, `autochips.intent.action.QB_POWERON`, etc.).
  - Hardware Back button routes through `window.IgnesBack()` to step cleanly back to Home.

> **Simulation Note:** The current release runs telemetry, OBD gauges, GPS speed, Sport timer, and map route animation in **offline demo mode** rather than connecting to physical Bluetooth ELM327 adapters, hardware GPS, or system `MediaSession`. PRs adding native Android bridges are very welcome!

---

## Project Structure

```text
.
├── web/                              # Zero-dependency HTML/CSS/JS dashboard
│   ├── index.html
│   ├── styles.css
│   ├── server.py                     # Local dev server with proper MIME types
│   ├── data/
│   │   ├── ignis_meta.json           # Bundled car/audio/icon metadata
│   │   └── ignis_meta.js             # Offline script-tag bundle (zero fetch CORS)
│   ├── js/
│   │   ├── app.js                    # All 13 screens, telemetry loop & state
│   │   ├── renderer.js               # Paint masking, rims, plates & lamps canvas engine
│   │   ├── visualizer.js             # Iridescent ribbon wave & starfield canvas
│   │   └── audio.js                  # MP3 greetings player + ambient demo synth
│   └── assets/                       # Fonts (Figtree OFL), car models, logos & audio
├── android/                          # Minimal native Android WebView APK wrapper
│   ├── AndroidManifest.xml           # Launcher, HOME & head-unit ACC-on intents
│   ├── build-apk.ps1                 # Offline build script (aapt2 + javac + d8 + apksigner)
│   ├── make_icons.py                 # Generates Z logo mipmap PNGs (48–192 px)
│   ├── res/                          # Adaptive vector icon (API 26+) & mipmap PNGs
│   └── src/app/ignes/panel/
│       ├── AssetServer.java          # Loopback HTTP asset server (127.0.0.1)
│       ├── BootReceiver.java         # Cold-boot & ACC wake launcher
│       └── MainActivity.java         # Immersive fullscreen WebView + JS bridge
├── assets/
│   ├── branding/z_logo_preview.png
│   └── screenshots/
├── .github/ISSUE_TEMPLATE/bug_report.md
├── CONTRIBUTING.md
├── LICENSE
└── .gitignore
```

---

## Run the Web Preview

Requires **Python 3** (no `npm` or build tools needed):

```bash
python web/server.py 8787
```

Open:
- **Desktop simulator view:** `http://127.0.0.1:8787`
- **Edge-to-edge panel view (`1024×600`):** `http://127.0.0.1:8787/?panel=1`

---

## Build the Android Panel APK

No Gradle required — `android/build-apk.ps1` compiles directly using standard Android SDK build tools (`aapt2`, `javac`, `d8`, `zipalign`, `apksigner`).

### Prerequisites
- **JDK 11 or 17** (`javac`, `jar`, `keytool`)
- **Android SDK** with `platforms/android-34` and `build-tools/34.0.0`
- **Python 3** with `Pillow` (`pip install pillow`) if regenerating mipmap icons

### Build (Windows PowerShell)

```powershell
$env:ANDROID_HOME = "C:\path\to\android\sdk"
$env:JAVA_HOME    = "C:\path\to\jdk"
$env:IGNES_KEYSTORE_PASS = "your-strong-password"

powershell -ExecutionPolicy Bypass -File .\android\build-apk.ps1
```

This creates a signed, aligned APK at `./Ignes.apk` (with **v1 + v2 + v3** signatures, compatible with Android 6.0 through Android 14). Pass `-SkipIcons` to reuse the included mipmap PNGs without Pillow.

> **Security Reminder:** Keep your generated `android/ignes.keystore` and password private (already ignored by `.gitignore`). Back up your keystore so future app updates can keep the same signing certificate.

### Install on an Android Car Panel
1. Upload your built `Ignes.apk` to **GitHub Releases** (don't commit `.apk` binaries to git), or copy it directly onto a USB drive.
2. Install via your panel's file manager, or over ADB:
   ```bash
   adb install -r Ignes.apk
   ```
3. Launch **Ignes** and optionally set it as your default **Home** app in Android settings.

---

## Assets, Trademarks & License

- **Source code** (`web/*.html`, `web/*.css`, `web/server.py`, `web/js/*`, `android/*`): licensed under the **[MIT License](LICENSE)**.
- **Figtree font** (`web/assets/fonts/`): Copyright 2022 The Figtree Project Authors, licensed under the **SIL Open Font License 1.1** (`web/assets/fonts/OFL.txt`).
- **Car imagery, brand names, logos, and voice clips** under `web/assets/`: car manufacturers' names and logos belong to their respective owners and are **not** covered by the MIT License. No car maker endorses this project. If redistributing commercially or strictly under MIT, replace `web/assets/` with your own original or appropriately licensed assets.

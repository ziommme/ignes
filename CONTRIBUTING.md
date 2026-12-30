# Contributing to Ignes

Thank you for helping improve **Ignes**!

## How to Contribute
1. Fork this repository and create a branch (`git checkout -b feat/my-change`).
2. Test UI changes in the web preview (`python web/server.py 8787`, then open `http://127.0.0.1:8787` or `?panel=1` for `1024×600` head-unit mode).
3. If modifying Android wrapper code (`android/src/` or `android/AndroidManifest.xml`), rebuild locally with `android/build-apk.ps1` and verify on an Android 6–14 device or emulator.
4. **Never commit** keystores (`*.keystore`, `*.jks`), passwords, or compiled APKs into the git tree.
5. Open a Pull Request describing what changed, screenshots for UI updates, and how you tested it.

## Ideas Welcome
- Real Bluetooth ELM327 OBD-II bridge (`JavascriptInterface`) replacing simulated gauges.
- Real Android `LocationManager` GPS speed & `MediaSession` / `NotificationListenerService` track metadata.
- Linux/macOS shell build script (`build-apk.sh`) alongside `build-apk.ps1`.
- Additional original car models and regional number plate styles.

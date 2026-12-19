# GAUR Locks

A lock-screen and Android UI customisation companion, designed first for Samsung Galaxy J8 (Android 10).

## First release
- Lock-screen studio with live preview, clock styles, date, shortcuts and wallpaper choices.
- Always-On Display (AOD) visual editor with clock, glow and brightness controls.
- Full-screen Control Center preview with switchable layouts, editable quick tiles, brightness and volume controls.
- Theme gallery: One UI-inspired, HyperOS-inspired, iOS-inspired, Oxygen-inspired, Material and Neon Glass.
- Background lighting, blur, transparency, accent colour and tile-size controls.
- Settings are stored locally on the device/browser; no account or sign-in required.
- Android WebView APK shell for the Galaxy J8.

## Important Android limitations
This first release is a customisation studio and interactive preview. Android 10 does not let an ordinary third-party app silently replace Samsung's privileged lock screen, Samsung Always On Display, or the system Quick Settings panel. The app can provide its own full-screen Control Center experience; system-wide overlay, screen-off AOD, and gesture integration require additional native Android components, user-granted permissions and device testing. Those features must not be represented as active until implemented and tested.

The app does not unlock the phone or bypass its secure lock screen. Keep Samsung's PIN, pattern, password and biometric security enabled.

## Build
GitHub Actions builds a debug APK on pushes to `main` that change `android/**`. The APK loads the hosted web studio at https://gaur-os.pages.dev. The Pages workflow deploys `web/` when Cloudflare Actions secrets are configured.

## Repository
https://github.com/raghav4069/Gaur-OS

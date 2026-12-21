# GAUR OS

This repository contains two standalone Android customisation apps:

- **GAUR Locks** — lock-screen/AOD style editor and Control Center companion.
- **Gaur Island** — Dynamic Island-style floating pill for Android, initially targeted at Samsung Galaxy J8 / Android 10.

## Gaur Island starter build

The first native milestone includes:
- Animated dark glass pill overlay with tap-to-expand and drag-to-reposition.
- Live battery percentage and charging state from Android battery broadcasts.
- Optional notification access that surfaces incoming notification title and preview.
- Separate app entry and permission setup screen.
- Android 8.0+ compatibility target; designed for the Galaxy J8 Android 10 environment.

### Permissions and limitations

Gaur Island requires the user to grant **Display over other apps**. Notification previews require the user to enable **Notification access** in Android Settings. Notification content is private and only shown after that explicit permission. Android and Samsung may restrict background starts, overlay behavior, and automatic startup; device testing is required. This is an initial working foundation, not the full 400-feature roadmap. Music controls, call-state UI, media sessions, richer notification actions, theme editor, and extensive customization remain future milestones.

## Build APKs

Open **Actions → Build GAUR Locks and Gaur Island APKs → Run workflow**. The workflow builds two separate debug APK artifacts:
- `GAUR-Locks-debug-APK`
- `Gaur-Island-debug-APK`

You can also build locally with Java 17 and Gradle 8.9:

```bash
gradle -p android :app:assembleDebug
gradle -p android :island:assembleDebug
```


## Gaur Island 1.1.0 feature update

Implemented in the Android app module:
- Live clock with 12/24-hour preference and optional date.
- Battery percentage, charging state, power-connected indicator, temperature, and healthy-battery status.
- Notification preview toggle, app label, title and body preview (requires notification access).
- User-adjustable island width, panel opacity, and corner radius.
- Six accent presets: ice blue, violet, rose, amber, white, and mint.
- Optional entry/tap animations and notification vibration.
- Optional reboot auto-start (requires overlay permission; Android background-start restrictions may still apply).
- Drag-to-position with saved screen coordinates.
- Expanded/collapsed interaction and persistent foreground service notification.

These are implemented features, not a claim that all 400 roadmap items are complete. The remaining roadmap needs staged development and device testing, especially media-session controls, call UI, app-specific notification actions, theme editor, gestures, and Samsung-specific behavior.

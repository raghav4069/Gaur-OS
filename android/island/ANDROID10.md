# Gaur Iceland — Android 10 build

Target device: Samsung Galaxy J8 (SM-J810G), Android 10 / API 29.

This is the Android 10-compatible Gaur Island starter module, branded as **Gaur Iceland**. It is not yet a complete port of Ajitpal's Dynamic Island Android project; upstream Android 12+ APIs and features still require compatibility work.

Compatibility configuration:
- minSdk 26 (Android 8.0+)
- targetSdk 29 (Android 10)
- compileSdk 35
- Java 17 toolchain in CI

The floating overlay requires the user to grant overlay permission. Notification previews require enabling notification access in Android Settings. The upstream MIT licence and copyright notice must remain with any adapted source.

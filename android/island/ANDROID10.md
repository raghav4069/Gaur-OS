# Android 10 compatibility build

Target device: Samsung Galaxy J8 (SM-J810G), Android 10 / API 29.

This module is a native Android implementation, not a binary port of the upstream Android 12+ project. It retains the existing Gaur Island interface and features in this repository.

Compatibility configuration:
- minSdk 26 (Android 8.0+)
- targetSdk 29 (Android 10)
- compileSdk 35
- Java 17 toolchain in CI

The floating overlay uses `TYPE_APPLICATION_OVERLAY` on Android 8.0+ and requires the user to grant the overlay permission. Notification previews require the user to enable the notification-listener service in Android Settings. The app's existing feature set is limited to the controls implemented in this module; unsupported upstream features are not claimed as included.

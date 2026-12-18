# GAUR OS

A cloud-connected phone dashboard with a Samsung-inspired glass interface.

## Live services
- Website: https://gaur-os.pages.dev
- Cloudflare API: https://gaur-os-control.rgaur8321.workers.dev
- GitHub: https://github.com/raghav4069/Gaur-OS

## Implemented
- Responsive phone-style web dashboard and Android WebView shell.
- Cloudflare Worker API for email/password account registration and login.
- D1 database tables for users, hashed-password records, sessions, and multiple virtual-phone profiles.
- Private phone-profile listing and creation for signed-in accounts.
- A requested 260 GiB storage quota recorded per profile (not physically allocated disk space).
- WhatsApp Web and Google Play website shortcuts.
- Account-synced custom HTTPS web app and browser-game launcher: add, launch, and remove apps from the GAUR OS Launchpad; entries sync through D1.
- Explicit runtime status so the UI does not fabricate Android, CPU, RAM, or storage telemetry.

## Not yet provided
The custom app library currently launches HTTPS websites and browser games in a new browser tab. It does **not** install native APK files. This project is **not a bootable Android cloud phone yet**. It does not currently run WhatsApp as an installed Android app or provide an installable Google Play Store inside a virtual device. Those require a compatible, properly licensed/certified Android virtualization host. Real CPU/core/RAM readings and actual persistent 260 GiB disk storage also depend on that host. Cloudflare Pages, Workers and D1 provide the website, API and account metadata; they do not provide an Android VM or GPU.

WhatsApp Web is a web shortcut, not an Android installation. The Google Play shortcut opens the official Play Store website; it does not install Android apps into GAUR OS.

## Android APK
The GitHub Actions workflow **Build GAUR OS APK** creates a debug WebView APK. It loads the live Cloudflare Pages website, so web updates appear in the APK without rebuilding it. The APK is not a standalone Android virtual machine.

## Cloudflare backend
- Worker source: `backend/worker.js`
- D1 schema: `backend/schema.sql`
- Wrangler configuration: `backend/wrangler.toml`
- The GitHub deployment workflow can deploy the Worker when `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are configured as repository Actions secrets. The currently deployed Worker was published through the connected Cloudflare session.
- Never commit API tokens, passwords, session tokens, or other secrets.

## Cloud gaming
The UI has a provider-independent placeholder. Actual streaming requires a separate supported streaming host and a WebRTC/session adapter. No always-free or 24/7 GPU capacity is promised.

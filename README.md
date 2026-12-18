# GAUR OS

A hybrid, cloud-connected Android-style experience with a premium glass interface.

## Project status
- Web experience: responsive launcher-style dashboard and app drawer.
- Android client: lightweight WebView APK shell (Android 6.0+, designed to run on Android 10 / Galaxy J8).
- Cloud gaming: streaming integration interface and provider contract. Actual gameplay requires a separately hosted, GPU-enabled Android/Windows streaming service with compatible game licensing, Play services where required, and game/anti-cheat support. Cloudflare Pages/Workers do not provide Android GPU emulation.
- Guest mode: no account required for the starter experience; settings are stored locally in the browser.

## Run the website
Open `web/index.html` in a browser or deploy the `web/` directory to Cloudflare Pages.

Suggested Cloudflare Pages project name: `gaur-os` (expected URL: `https://gaur-os.pages.dev`, once configured and deployed).

## Build the Android APK
The GitHub Actions workflow **Build GAUR OS APK** builds a debug APK on pushes and manual runs. Download it from the workflow run's Artifacts section.

## Cloud gaming status
The dashboard includes a provider connection entry point. To enable real cloud gameplay, deploy a compatible streaming host and implement its WebRTC signaling/API adapter in `web/cloud-gaming.js`. No COD Mobile compatibility is promised: it depends on the remote Android image, Google certification/services, region, game policy and anti-cheat.

## Cloudflare deployment
Create a Cloudflare Pages project named `gaur-os` and connect this repository with the build output directory set to `web` and no build command. Alternatively, use Wrangler with Cloudflare API credentials stored as GitHub Actions secrets.

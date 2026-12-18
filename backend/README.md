# GAUR OS control plane (Cloudflare)

This Worker is the account and virtual-phone metadata API. It supports email/password signup, login, session tokens, and multiple private phone profiles.

## Setup
1. Create a Cloudflare D1 database named `gaur-os-control`.
2. Run `schema.sql` against that database.
3. Replace the D1 database ID in `wrangler.toml`.
4. Deploy this Worker and configure the Pages frontend to use its HTTPS API origin.

## Important runtime boundary
This service does **not** run Android. It records virtual-phone profiles and a requested 260 GiB quota value; it does not allocate that storage. A separate Android virtualization provider must be integrated before WhatsApp, Google Play, real CPU/RAM telemetry, or a bootable phone can work. Google Play must run in a compatible, properly licensed environment.

## Security follow-up before public launch
Add email verification, password reset, rate limiting, abuse protection, session revocation/logout, account deletion, and a production review of CORS and authentication. Never commit secrets or provider credentials.
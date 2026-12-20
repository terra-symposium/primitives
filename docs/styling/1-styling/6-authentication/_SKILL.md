---
name: terra-social-sso
description: Configure independent Google or Microsoft sign-in for Terra Auth consumers.
metadata:
  related-files:
    - packages/auth/src/server.mjs
    - packages/auth/src/server.d.ts
    - packages/auth/src/docs-hosted-server.mjs
    - packages/auth/src/docs-hosted-dialog.jsx
    - packages/auth/README.md
skill: true
---

# Configure independent social sign-in

Use this skill to onboard an independent Terra Auth consumer to Google or Microsoft sign-in, or diagnose a redirect mismatch. Inspect the consumer's server, environment configuration and deployment URLs first.

## Set up each consumer

1. Keep every consumer independent. The package is a reusable auth primitive; it does not proxy social sign-in through the Terra Symposium Website and consumers do not need Terra's provider credentials, callback, database, or secrets. Each consumer runs its own auth server, database, and session secret. For independent Google consent branding and admin control, create a dedicated Google Cloud project for each application. Separate OAuth clients inside one project still share that project's displayed app name, support email, and policy links. The GCP project name and OAuth client name do not set the consent-screen brand; the Google Auth Platform Branding settings do. Use the consumer's name and ownership, including for non-Terra applications. Terra Auth's central handoff helpers are optional and must not be used when the consumer requires independent social sign-in.
2. In Google Auth Platform, create or select the consumer's dedicated Google Cloud project. Choose the appropriate owner and organisation, or No organisation for an independently owned project. Set Branding to the consumer's name, a support email the consumer controls, and that consumer's privacy and terms links. Configure Audience and only the needed scopes, then create a Web application client. For an External app in Testing, add intended test accounts; only listed users can authorize until publishing. Check Google's branding, verified-domain, and app verification requirements before production. Use an account or organization controlled by the consumer when ownership must be independent of Terra. Register the exact `{BETTER_AUTH_URL}/api/auth/callback/google` URI for each environment. Use HTTPS in production and a permitted loopback URI for local development. Store that app's `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in its server-side secret store. Never reuse another application's secret or expose it to browser code.
3. For Microsoft, create a Web application registration in Microsoft Entra for that consumer, add `{BETTER_AUTH_URL}/api/auth/callback/microsoft` as a redirect URI, and configure `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` in that consumer's server-side secret store. Verify tenant and audience requirements with the application owner.
4. Configure the consumer's `BETTER_AUTH_URL`, trusted origins and unique `BETTER_AUTH_SECRET`. Use `createTerraAuth` or `createDocsAuth` with the consumer's database and provider configuration. The shared package can discover complete credential pairs from the runtime environment. Respect explicit provider opt-outs. Mount the instance’s handler at the local /api/auth/[...all] route and use the local /api/auth/terra-providers endpoint for discovery. Start social sign-in with Better Auth on that same origin. Apply the database schema required by the enabled plugins and configure email delivery callbacks where required. Verify the consumer’s routes and UI use local social mode.
5. Use the consumer's own deployment secret manager. If creating credentials or changing provider registrations requires an interactive security check, have the authorized operator complete it. Keep secret values out of logs, source, command arguments and task descriptions. Never export another application's secrets to bootstrap a consumer.

## Verify

Check that the consumer's provider discovery and sign-in buttons reflect its configured providers. Complete a real sign-in and verify the local session and sign-out. Check that the authorization request uses this consumer's client ID and exact local callback URI, and that it goes directly to the provider from this consumer's origin. Confirm the Google consent screen displays the consumer name and that consumer's support and policy links; it must not display Terra Symposium unless the consumer itself is Terra Symposium. A client name in the console does not control consent branding. Test development and production separately. If credentials or console access are unavailable, report that provisioning is incomplete and do not claim the consumer is independent yet.

See [Google's OAuth web server guide](https://developers.google.com/identity/protocols/oauth2/web-server) and the package README for details.

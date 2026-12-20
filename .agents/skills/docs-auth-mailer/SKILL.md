---
name: docs-auth-mailer
description: Configure and verify a Docs consumer's email verification delivery using the shared auth package and its project database.
metadata:
  related-files:
    - packages/auth/src/docs-service.mjs
    - packages/auth/src/docs-hosted-server.mjs
    - packages/auth/src/docs-config.mjs
    - packages/auth/README.md
    - packages/auth/tests/docs-service.test.mjs
---

# Configure a Docs auth mailer

Use this skill when a Docs consumer cannot register or receive a verification code, or when enabling verified registration for a new project. Inspect the related package source and the consumer's `docs.auth` settings before changing configuration. Preserve unrelated worktree changes.

## Choose the delivery adapter

1. Confirm that auth points to the consumer's existing SQLite or PostgreSQL database. Keep database credentials and private contents, the Better Auth secret, SMTP credentials, and account credentials in the project's secret store. A local SQLite filename may be public, but its file and contents must stay private. Never print secret values, commit them, or put them in task text.
2. For a consumer using `@terra-symposium/auth/docs/service`, set `emailVerification.required` (default `true`) and provide `SMTP_URL` and `SMTP_FROM` through its runtime environment, or pass a `sendVerificationOTP` callback. `emailVerification.smtpUrlEnv`, `emailVerification.fromEnv`, `DOCS_AUTH_SMTP_URL_ENV`, and `DOCS_AUTH_SMTP_FROM_ENV` change the variable names. The service opens the project database and, when no callback is passed, a Nodemailer SMTP transport. It does not use a separate auth database. This adapter does not read `BREVO_SMTP_KEY` directly.
3. For a hosted Docs runtime using `@terra-symposium/auth/docs/hosted-server`, provide `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and optionally `SMTP_FROM`. When `BREVO_SMTP_KEY` is present, its fallback matches Website's Brevo SMTP host, port 587, and account username. Optional `NODEMAILER_DKIM` configures the same DKIM selector as Website. A host may instead supply its own `sendVerificationOTP` callback to `createDocsAuth`.
4. For Julianna, inspect `server.mjs` and use the shared `createHostedDocsOtpSender` adapter with optional `NODEMAILER_DKIM`. Load these values through Website's command-scoped Infisical wrapper. From the Website repository root, run `node scripts/setup/with-secrets.mjs development -- env PORT=37631 BETTER_AUTH_URL=http://127.0.0.1:37631 pnpm --dir /path/to/julianna run dev`, replacing the path with the actual checkout. Use the same wrapper for Julianna's `auth:migrate` command. Do not copy secret values into a local `.env` or command arguments.

## Verify

1. Run `terra-docs-auth migrate --yes` from the consumer project against its configured database before registration. Check that the auth and `docs_auth_access` tables exist without listing user records or secret values.
2. Start the consumer, open a fresh browser session, register with an email address the operator controls, and confirm that a six-digit code arrives. Enter the code and sign in. Confirm that the first verified account receives the Docs owner role and that later accounts receive reader access. If the sender is unavailable, registration should fail with a clear service error before creating a usable session.
3. Run `pnpm --filter @terra-symposium/auth test:all` from Styling while the configured Julianna test server is available. The package's Playwright suite covers the staged form and OTP UI; the real mail delivery check above is separate. Run the consumer's build and inspect the resulting sign-in page.
4. If delivery fails, check the secret store's key names, the selected environment, `BETTER_AUTH_URL`, and the application's server logs. Report the failing stage without displaying credential values or verification codes.

The package README documents the auth policy and adapters. The [Docs consumer authentication guide](https://github.com/Terra-Symposium/docs/tree/development/docs/0-consumer/0-installation/4-authentication.mdx) documents settings and CI overrides. For the Julianna procedure, inspect its `server.mjs`, `package.json`, and README at the actual checkout, plus Website's `astro/src/lib/server/runtime.ts` (`getMailer()`) and `scripts/setup/with-secrets.mjs`. Website's `getMailer()` is the reference for its Brevo and DKIM transport; use the consumer's configured database for auth records.

# Changelog

## 0.5.0

### Minor Changes

- 14cc740: Move the shared auth package into Styling and add Docs auth setup, migration, and browser-flow support.
- 14cc740: Export the staged application auth flow and move its Playwright behavior coverage into the Auth package.

### Patch Changes

- 52712f3: Support native profile select fields and add synthetic browser regressions for shared account stages.

## 0.4.3

- Preserve explicit provider disable settings when environment credentials are present.

## 0.4.2

- Enable Google and Microsoft by default when their credentials are configured.
- Discover enabled providers automatically in the shared application gate.

## 0.4.1

- Add the hosted application gate and full-page light and dark authentication presentation.

- Allow apps to configure shared email verification and password reset delivery callbacks.
- Pass the app name, advanced cookie settings, and Google OAuth scopes through the shared factory.

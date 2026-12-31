# Browser test runtime

The browser-test runtime is pinned as follows:

- Node.js `24.24.0` LTS (Krypton), recorded in `.nvmrc`.
- npm `11.21.3`, bundled with the selected Node.js release.
- `@playwright/test` `1.66.1`, pinned in `package.json` and `package-lock.json`.
- Playwright Chromium `161.0.8219.4` (browser revision `1260`), supplied by the pinned Playwright release.

## Local commands

Install and activate Node.js `24.24.0`, then verify it with `node --version`. From the repository root, run:

```text
npm ci
npx playwright install chromium
npx playwright test
```

The browser install command uses the Chromium revision associated with the locked Playwright version. The browser test suite is not part of this version-pinning task; `npx playwright test` becomes runnable when the real-app tests are implemented.

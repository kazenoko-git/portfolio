# Deployment

This portfolio is a static Astro site (`output: 'static'` in `astro.config.mjs`) configured for Cloudflare Pages (`wrangler.jsonc`).

## Prerequisites

- Node.js `24.16.0` (see `.node-version`, or `^24.16.0 || >=26.3.0` in `package.json`)
- npm dependencies installed via `npm ci`

## Build and Verify

Run the same checks used in CI (`.github/workflows/check.yml`):

```sh
npm ci
npm run check
npm run lint
npm run build
npm test
```

`npm run build` runs `prebuild` (`npm run portrait:update`) and outputs the static site to `./dist`.

## Local Preview

- Astro preview:

  ```sh
  npm run preview
  ```

- Cloudflare Pages local preview via Wrangler:

  ```sh
  npm run preview:cloudflare
  ```

## Deploy to Cloudflare Pages

### Automated CI/CD (GitHub Actions)

On pushes to `main` (and manual/scheduled runs on `main`), `.github/workflows/check.yml` runs checks, builds the site, and triggers the Cloudflare Pages deploy hook stored in the `CLOUDFLARE_PAGES_DEPLOY_HOOK` repository secret.

### Manual Deploy via Wrangler

After running `npm run build`, deploy `./dist` to the `kazenoko` Pages project:

```sh
npx wrangler pages deploy dist --project-name kazenoko
```

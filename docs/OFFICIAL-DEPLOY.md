# EdgeOne Pages — Official Deployment

Official builds pull the private `@resume-forge/commercial` package at build time.
The open-source repo never contains commercial source code.

## GitHub Actions setup

1. Create a **read-only Deploy Key** on the `resume-commercial` private repo
2. Add repository secrets to `resume`:
   - `COMMERCIAL_DEPLOY_KEY` — private key for Deploy Key
3. Add repository variables to `resume`:
   - `COMMERCIAL_REPO` — e.g. `git@github.com:YOUR_ORG/resume-commercial.git`
   - `COMMERCIAL_REF` — e.g. `v0.1.0` (optional, defaults in workflow)

Workflow: [`.github/workflows/build-official.yml`](../.github/workflows/build-official.yml)

Artifacts:
- `official-dist` — static site (`dist/`)
- `edgeone-functions` — EdgeOne Pages Functions (`functions/`)

## EdgeOne Pages

1. Connect GitHub repo `resume`
2. Use custom build command: `npm run build:official`
3. Output directory: `dist`
4. Upload `functions/` to Pages Functions (synced from commercial package during build)
5. Set environment variables: `RSA_PRIVATE_KEY`, `PAYMENT_SECRET`, etc.

## Local official dev

```bash
export COMMERCIAL_LOCAL_PATH=../resume-commercial
npm run dev:official
```

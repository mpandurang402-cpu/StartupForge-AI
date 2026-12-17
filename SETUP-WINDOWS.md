# Windows setup (PowerShell)

Requirements: Node.js 20 LTS or newer (https://nodejs.org) and npm (bundled).

1. Right-click the zip > Extract All. Put it in a SHORT path such as C:\dev\ (avoid deep OneDrive folders).
2. Copy your own `.env.local` into the extracted `MVP-BUILDER-4` folder (it is not included: it holds your secrets).
3. In PowerShell:

    cd C:\dev\MVP-BUILDER-4
    npm install
    npm run dev

   Production check:

    npm run build
    npm run start

Notes
- Use npm. The project has both package-lock.json and a stale pnpm-lock.yaml; if you deploy on Vercel and it picks pnpm, delete pnpm-lock.yaml.
- If PowerShell blocks npm scripts: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
- `fix-nextjs16-params.sh` (a one-time bash migration script) was left out; it is not needed to run the app.
- `brew install google-cloud-sdk` in FIREBASE-ADMIN-SETUP.md is the macOS way; on Windows install the Google Cloud SDK installer instead.

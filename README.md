[![codecov](https://codecov.io/gh/daostack/common-backend/branch/tests/graph/badge.svg?token=9a9qZ3uSs1)](https://codecov.io/gh/daostack/common-backend)

# Installation
1) Extract relevant env files to ./env - see `Env set up` in notion.
 a) You might need to create empty folder in `functions/src/shared/configs/env`
 b) install avn: npm install -g avn avn-nvm avn-n
2) Install firebase tools globally: `npm install -g firebase-tools`
 a) login: `firebase login`
3) Install dependencies: `cd functions; npm ci; npm run prepare:hooks`
4) Run `tsc`
5) Sync env files: `npm run use:dev` (see them below)
6) open 2 terminals:
 a) npx tsc -w
 b) NODE_ENV=local-dev FIRESTORE_EMULATOR_HOST=localhost:8080 firebase emulators:start

# public Dev env
If you want to have a safe dev space for tests, use the dedicated Firebase project for it (make sure you have the relevant env files from `Env set up` in Notion)
1) `firebase use dev`
2) `npm run use:dev`
3) `npm run deploy:dev`

# E2E tests
1) Run the firebase emulators with `npm run dev`
2) Compile the firebase functions in backgroun with `npm run build:watch`
3) Run the tests in watch mode with `npm run test-e2e`

Optional: Set `TRIGGERS_TIMEOUT_MS` env variable to a lower value to execute tests faster, at the expense of increasing the likelyhood of missing a trigger while
asserting a condition.

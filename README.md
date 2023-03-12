# Installation
1) Extract relevant env files to ./env - see `Env set up` in notion.
 a) You might need to create empty folder in `functions/src/shared/configs/env`
 b) install avn: npm install -g avn avn-nvm avn-n
2) Install firebase tools globally: `npm install -g firebase-tools`
 a) login: `firebase login`
3) Install dependencies: `cd functions; npm ci; npm run prepare:hooks`
4) Run `tsc`
5) Sync env files: `npm run use:dev` (see them below)
6) install docker and run a Redis container: `docker run --name common-redis -p 6379:6379 -d redis` or `docker start common-redis` if this container is already installed.
7) open 2 terminals:
 a) npx tsc -w
 b) NODE_ENV=local FIRESTORE_EMULATOR_HOST=localhost:8080 firebase emulators:start

# public Dev env
If you want to have a safe dev space for tests, use the dedicated Firebase project for it (make sure you have the relevant env files from `Env set up` in Notion)
1) `firebase use dev`
2) `npm run use:dev`
3) `npm run deploy:dev`

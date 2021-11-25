# Installation
1) Extract relevant env files to ./env - see `firebase basecamp` in notion.
2) Install firebase tools globally: `npm install -g firebase-tools`
 a) login: `firebase login`
3) Install dependencies in:
 a) root folder: `npm ci`
 b) functions folder: `cd functions; npm ci`
 c) types folder: `cd types; npm ci`
4) Sync env files: `npm run use:staging`
6) Run emulators in dev mode: `npm run dev`

*That's it !!*


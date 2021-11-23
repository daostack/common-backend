# Installation
First, put 3 env files here: **functions/src/constants/env**

`firebase init`
  - enable emulators, functions, firestore
  - enable all emulators except auth,
  - use TypeScript
  - download emulators now
 
`npm i`
`firebase use staging`
`tsc -w` (in a separate window)
`NODE_ENV=dev firebase emulators:start`

*That's it !!*


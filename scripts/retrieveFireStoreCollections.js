/* eslint-disable no-console */

/*
    HOW TO USE THE SCRIPT

    [from the project's root]:
        node ./scripts/retrieveFireStoreCollections.js {list of collections separated by spaces}

    Then you'll have (if exists in the FireStore) an enlisted collections in the './scripts/retrieved_collections' directory
    (prettified .json files with a corresponded names for each collection)

    Notes: you should have a Node.js installed for using the script
*/
const fs = require('fs');
const https = require('https');

const collectionsList = process.argv.splice(2);
const fireStoreUrlTemplate = 'https://firestore.googleapis.com/v1/projects/common-daostack/databases/(default)/documents';
const DEST_DIR = './scripts/retrieved_collections';

if (collectionsList.length === 0) {
    console.log('[Error]: Collection name(s) wasn\'t provided! Nothing to retrieve.');
    process.exit(1);
}

if (!fs.existsSync(DEST_DIR)) fs.mkdirSync(DEST_DIR);

collectionsList.map((collection) => {
    https
        .get(
            `${fireStoreUrlTemplate}/${collection}`,
            (res) => {
                let data = '';

                res.on('data', (chunk) => {
                    data += chunk;
                });

                res.on('end', () => {
                    const retrievedDocs = JSON.parse(data).documents;
                    const destFilePath = [DEST_DIR, `${collection}.json`].join('/');

                    fs.writeFileSync(destFilePath, JSON.stringify(retrievedDocs, null, 4));
                });
            }
        )
        .on('error', (err) => {
            console.log('[Error]: ' + err.message);
        });
});

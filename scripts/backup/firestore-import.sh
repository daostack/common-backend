# Imports a 'firestore export' created by the `gcloud firestore export` into a project.
# 1. A local archive file is copied into a bucket in the target project. (it needs to be downloaded from the source firestore proejct)
# 2. The Target Project Firestore db imports the content of the archive.

# Requirements:
# 1. gloud command line tool
# 2. Logged in to gcloud
# 3. Target project needs to have firestore setup.
# 4. Target project needs to have Cloud Storage bucket setup.

# this directory
SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)
# we store the firebase exported data in the payloads directory
SAVE_PATH="$SCRIPT_DIR/payloads"
# we store the firebase exported data in the payloads directory
FILE_NAME='2021-12-19T13:45:19-0500(EST)' # $(ls $SAVE_PATH | grep 2021 | tail -n 1)
# 
BUCKET='gs://common-migration-test.appspot.com/restore'

echo "path ${SAVE_PATH}/$FILE_NAME"
if [ -z $FILE_NAME ]; then
  echo "No File Found $FILE_NAME"
else
  echo "Uploading $FILE_NAME to $BUCKET"
  # upload directory to bucket
  gsutil -m cp -r "${SAVE_PATH}/${FILE_NAME}" $BUCKET
  # import data from archive
  echo "Runing import"
  gcloud firestore import "$BUCKET/$FILE_NAME"
fi

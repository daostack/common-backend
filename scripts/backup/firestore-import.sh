# Imports a 'firestore export' created by the `gcloud firestore export` into a project.
# 1. A local archive file is copied into a bucket in the target project. (it needs to be downloaded from the source firestore proejct)
# 2. The Target Project Firestore db imports the content of the archive.

# Requirements:
# 1. gloud command line tool
# 2. Logged in to gcloud
# 3. Target project needs to have firestore setup.
# 4. Target project needs to have Cloud Storage bucket setup.

PROJECT_ID='common-gq-test'
BUCKET_NAME='restore'
FILTER=2022 # filter by year (2022)

# this directory
SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)
# we store the firebase exported data in the payloads directory
LOCAL_EXPORT_PATH="$SCRIPT_DIR/payloads"
# we store the firebase exported data in the payloads directory
BUCKET="gs://$PROJECT_ID.appspot.com/$BUCKET_NAME"

echo `gcloud config set project ${PROJECT_ID}`

echo "finding lastest backup in $LOCAL_EXPORT_PATH"
LOCAL_EXPORT_FILE=$(ls $LOCAL_EXPORT_PATH | grep $FILTER | tail -n 1)
echo "Lastest backup is ${LOCAL_EXPORT_PATH}/$LOCAL_EXPORT_FILE"
# 
if [ -z $LOCAL_EXPORT_FILE ]; then
  echo "No File Found $LOCAL_EXPORT_FILE"
else
  echo "Uploading $LOCAL_EXPORT_FILE to $BUCKET"
  # upload directory to bucket
  gsutil -m -q -n cp -r "${LOCAL_EXPORT_PATH}/${LOCAL_EXPORT_FILE}" $BUCKET
  # import data from archive
  echo "Runing import from $BUCKET/$LOCAL_EXPORT_FILE"
  gcloud firestore import "$BUCKET/$LOCAL_EXPORT_FILE"
fi

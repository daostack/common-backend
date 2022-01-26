PROJECT_ID='common-daostack'
BUCKET_NAME='backup'
FILTER=2022 # filter by year (e.i 2022)

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)
SAVE_PATH="$SCRIPT_DIR/payloads"

CURRENT=$(gcloud config get-value project)

echo "current $CURRENT"

if [ -z $CURRENT ] | [ $CURRENT != $PROJECT_ID ]; then
  echo "Switching to $PROJECT_ID"
  echo $(gcloud config set project $PROJECT_ID)
fi

# grep here is the filter
BUCKET="gs://$PROJECT_ID.appspot.com/$BUCKET_NAME"
LATEST_FILE=$(gsutil ls ${BUCKET} | grep $FILTER | tail -n 1)

echo "latest file: $LATEST_FILE"
echo `gcloud config set project ${PROJECT_ID}`

if [ -z $LATEST_FILE ]; then
  echo "No File Found $LATEST_FILE"
else
  echo "Downloading last $LATEST_FILE to $SAVE_PATH"
  gsutil -m cp -r $LATEST_FILE $SAVE_PATH
fi

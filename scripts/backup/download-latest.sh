# SCRIPT_DIR=$( cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )
SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)
SAVE_PATH="$SCRIPT_DIR/payloads"
BUCKET='gs://common-daostack.appspot.com/backup'
# grep here isthe filter
LATEST_FILE=$(gsutil ls ${BUCKET} | grep 2021 | tail -n 1)

if [-z $LATEST_FILE ]; then
  echo "No File Found $LATEST_FILE"
else
  echo "Downloading last $LATEST_FILE to $SAVE_PATH"
  gsutil -m cp -r $LATEST_FILE $SAVE_PATH
fi

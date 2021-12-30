#!/bin/bash

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)
SAVE_PATH="$SCRIPT_DIR/payloads"
Date=$(date +"%FT%T%z(%Z)")
BUCKET="gs://common-daostack.appspot.com/backup/$Date"

if ! command -v gsutil &>/dev/null; then
	echo "$(tput setaf 1)gsutil $(tput sgr0) could not be found"
	echo "Check this out: $(tput setaf 2) https://cloud.google.com/storage/docs/gsutil_install#install $(tput sgr0)"
	exit
fi

function Backup {
	if [ ! -d $SAVE_PATH ]; then
		mkdir -p $SAVE_PATH
	fi
	PROJECT=$(gcloud config get-value project)
	echo "Backing up Firestore Database $(tput setaf 2) $PROJECT $(tput sgr0) to storage bucket ${BUCKET}"
	gcloud firestore export ${BUCKET}
}

function download {
	echo "Downloading ${BUCKET}"
	gsutil -m cp -r gs://common-daostack.appspot.com/backup/$Date "$SAVE_PATH"
}

function maybeDownload {
	echo "Download ${BUCKET}?"
	select yn in "Yes" "No"; do
		case $yn in
		Yes)
			download
			exit
			;;
		No) exit ;;
		esac
	done
}

Backup
maybeDownload

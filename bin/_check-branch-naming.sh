#!/usr/bin/env bash

declare -r LOCAL_BRANCH_NAME="$(git rev-parse --abbrev-ref HEAD)"
VALID_BRANCH_NAME_REGEX="(^CM\-[0-9]+).*"

# We need every branch name to start with GitHub task number
if [[ ! $LOCAL_BRANCH_NAME =~ $VALID_BRANCH_NAME_REGEX ]]; then
    echo "ERROR: GIT BRANCH NAME must start with a task number (CM-****)"
    exit 1
fi

exit 0

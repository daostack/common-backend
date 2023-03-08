#!/bin/bash

if [[ "$GITHUB_ACTIONS" = true ]]; then
  # GitHub Actions environment
  CURRENT_BRANCH=${GITHUB_REF##*/}
  ENV_FILE="$HOME/secrets/$CURRENT_BRANCH/env_secrets.json"
  CONFIG_FILE="$HOME/secrets/$CURRENT_BRANCH/env_config.json"
  ADMIN_KEYS_FILE="$HOME/secrets/$CURRENT_BRANCH/adminsdk-keys.json"
else
  # Local environment
  REPO_ROOT=$(git rev-parse --show-toplevel)

  # Set the input environment variable based on the command-line argument
  case $1 in
    -dev)
      ENVIRONMENT="dev"
      ;;
    -stg)
      ENVIRONMENT="staging"
      ;;
    -prod)
      ENVIRONMENT="production"
      ;;
    *)
      echo "Invalid environment. Please specify -dev, -stg, or -prod."
      exit 1
  esac

  # Set the paths to the environment files based on the input environment
  ENV_FILE="$REPO_ROOT/env/$ENVIRONMENT/env_secrets.json"
  CONFIG_FILE="$REPO_ROOT/env/$ENVIRONMENT/env_config.json"
  ADMIN_KEYS_FILE="$REPO_ROOT/env/$ENVIRONMENT/adminsdk-keys.json"

  # Check if the environment files exist
  if [ ! -f "$ENV_FILE" ] || [ ! -f "$CONFIG_FILE" ] || [ ! -f "$ADMIN_KEYS_FILE" ]; then
    echo "One or more environment files not found."
    exit 1
  fi
fi

# Set the output directory for the environment files
OUTPUTDIR="$REPO_ROOT/functions/src/shared/configs/env"

# Create the output directory if it doesn't exist
mkdir -p "$OUTPUTDIR"

# Copy the environment files to the output directory
cp -f "$ENV_FILE" "$OUTPUTDIR/env_secrets.json"
cp -f "$CONFIG_FILE" "$OUTPUTDIR/env_config.json"
cp -f "$ADMIN_KEYS_FILE" "$OUTPUTDIR/adminsdk-keys.json"

echo "Environment files copied to $ENVIRONMENT environment."

# Check if the -deploy command-line argument is present
if [[ $2 == "-deploy" ]]; then
  if [[ "$GITHUB_ACTIONS" = true ]]; then
    FIREBASE_TOKEN_VAR="FIREBASE_TOKEN_${CURRENT_BRANCH^^}"
    FIREBASE_PROJECT_ID_VAR="FIREBASE_PROJECT_ID_${CURRENT_BRANCH^^}"
    FIREBASE_APP_ID_VAR="FIREBASE_APP_ID_${CURRENT_BRANCH^^}"
    FIREBASE_TOKEN=${!FIREBASE_TOKEN_VAR}
  fi

  # Deploy to the appropriate environment based on the branch name
  case $CURRENT_BRANCH in
    dev)
      firebase use dev && firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    staging)
      firebase use staging && firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    production)
      firebase use production && firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    *)
      echo "Not deploying to Firebase. Branch name does not match an environment."
      ;;
  esac
fi

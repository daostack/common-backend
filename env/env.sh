#!/bin/bash

if [[ "$GITHUB_ACTIONS" = true ]]; then
  # GitHub Actions environment
  CURRENT_BRANCH=${GITHUB_REF##*/}
  ENV_FILE="$HOME/secrets/$CURRENT_BRANCH/env_secrets.json"
  CONFIG_FILE="$HOME/secrets/$CURRENT_BRANCH/env_config.json"
  ADMIN_KEYS_FILE="$HOME/secrets/$CURRENT_BRANCH/adminsdk-keys.json"
else
  # Local environment
  CURRENT_BRANCH=$(git symbolic-ref --short HEAD)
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

echo "$ENVIRONMENT environment files copied to environment."

case $CURRENT_BRANCH in
  dev)
    firebase use dev
    ;;
  staging)
    firebase use staging
    ;;
  production)
    firebase use production
    ;;
  *)
    echo "Feature branch, using dev by project."
    firebase use dev
    ;;
esac


# Check if the -deploy command-line argument is present
if [[ $2 == "-deploy" ]]; then

  # Deploy to the appropriate environment based on the branch name
  case $CURRENT_BRANCH in
    dev)
      firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    staging)
      firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    production)
      firebase deploy --only functions,firestore:indexes,firestore:rules,hosting
      ;;
    *)
      echo "Not deploying to Firebase. Branch name does not match an environment."
      ;;
  esac
fi

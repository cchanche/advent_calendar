#!/usr/bin/env bash
set -euo pipefail

if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  echo 'deployed=false' >>"$GITHUB_OUTPUT"
fi

: "${AWS_ACCESS_KEY_ID:?AWS_ACCESS_KEY_ID is required}"
: "${AWS_SECRET_ACCESS_KEY:?AWS_SECRET_ACCESS_KEY is required}"
: "${AWS_REGION:?AWS_REGION is required}"
: "${TF_STATE_BUCKET:?TF_STATE_BUCKET is required}"
: "${TF_STATE_KEY:?TF_STATE_KEY is required}"
: "${TF_VAR_aws_region:?TF_VAR_aws_region is required}"
: "${TF_VAR_domain_name:?TF_VAR_domain_name is required}"
: "${TF_VAR_hosted_zone_id:?TF_VAR_hosted_zone_id is required}"
: "${TF_VAR_site_bucket_name:?TF_VAR_site_bucket_name is required}"
test -f dist/index.html
test -f dist/manifest.webmanifest

current_main() {
  local head
  head=$(gh api "repos/${GITHUB_REPOSITORY}/commits/main" --jq .sha) || {
    echo "Could not check the current main commit." >&2
    exit 1
  }
  if [[ "$head" != "$GITHUB_SHA" ]]; then
    echo "Skipping deployment: main has moved on."
    return 1
  fi
}

current_main || exit 0
backend_dir=$(mktemp -d)
trap 'rm -rf "$backend_dir"' EXIT
backend_config="$backend_dir/backend.tfbackend.json"
jq -n --arg bucket "$TF_STATE_BUCKET" --arg region "$AWS_REGION" --arg key "$TF_STATE_KEY" \
  '{bucket: $bucket, region: $region, key: $key}' > "$backend_config"
terraform -chdir=infra init -lockfile=readonly -backend-config="$backend_config"
current_main || exit 0
terraform -chdir=infra apply -auto-approve
current_main || exit 0

bucket=$(terraform -chdir=infra output -raw site_bucket_name)
aws s3 cp dist/ "s3://${bucket}/" --recursive --exclude 'index.html' --exclude '*.js' --exclude 'manifest.webmanifest' --cache-control 'no-cache'
aws s3 cp dist/ "s3://${bucket}/" --recursive --exclude '*' --include '*.js' --content-type 'text/javascript; charset=utf-8' --cache-control 'no-cache'
aws s3 cp dist/manifest.webmanifest "s3://${bucket}/manifest.webmanifest" --content-type 'application/manifest+json' --cache-control 'no-cache'
current_main || exit 0
aws s3 cp dist/index.html "s3://${bucket}/index.html" --content-type 'text/html; charset=utf-8' --cache-control 'no-cache'
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  echo 'deployed=true' >>"$GITHUB_OUTPUT"
fi

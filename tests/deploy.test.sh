#!/usr/bin/env bash
set -euo pipefail

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/bin"
mkdir -p "$tmp/work/tooling" "$tmp/work/dist"
cp tooling/deploy.sh "$tmp/work/tooling/deploy.sh"
touch "$tmp/work/dist/index.html" "$tmp/work/dist/manifest.webmanifest"
cd "$tmp/work"
export PATH="$tmp/bin:$PATH" LOG="$tmp/log" COUNT="$tmp/count"
export GITHUB_OUTPUT="$tmp/output"
export GITHUB_REPOSITORY=owner/repo GITHUB_SHA=expected AWS_REGION=region
export TF_STATE_BUCKET=state TF_STATE_KEY=$'advent-calendar/"terraform".tfstate'
export AWS_ACCESS_KEY_ID=key AWS_SECRET_ACCESS_KEY=secret TF_VAR_aws_region=region
export TF_VAR_domain_name=example.com TF_VAR_hosted_zone_id=zone TF_VAR_site_bucket_name=site

cat >"$tmp/bin/gh" <<'EOF'
#!/usr/bin/env bash
set -eu
count=$(cat "$COUNT")
count=$((count + 1))
echo "$count" >"$COUNT"
if [[ "${FAIL_GH:-0}" == 1 ]]; then exit 1; fi
if [[ "$count" == "${STALE_AT:-0}" ]]; then echo old; else echo expected; fi
EOF
cat >"$tmp/bin/terraform" <<'EOF'
#!/usr/bin/env bash
set -eu
echo "terraform $*" >>"$LOG"
case "$*" in
  *'init -lockfile=readonly -backend-config='*)
    backend_config=${!#}
    jq -e --arg bucket "$TF_STATE_BUCKET" --arg region "$AWS_REGION" --arg key "$TF_STATE_KEY" \
      '. == {bucket: $bucket, region: $region, key: $key}' "${backend_config#-backend-config=}" >/dev/null
    ;;
  *'output -raw site_bucket_name') echo site ;;
esac
EOF
cat >"$tmp/bin/aws" <<'EOF'
#!/usr/bin/env bash
set -eu
echo "aws $*" >>"$LOG"
if [[ "${FAIL_AWS:-0}" == 1 ]]; then exit 1; fi
if [[ "${FAIL_INDEX:-0}" == 1 && "$3" == dist/index.html ]]; then exit 1; fi
EOF
chmod +x "$tmp/bin/gh" "$tmp/bin/terraform" "$tmp/bin/aws"

run_deploy() {
  : >"$LOG"
  : >"$GITHUB_OUTPUT"
  echo 0 >"$COUNT"
  STALE_AT="$1" bash tooling/deploy.sh
}

run_deploy 1
test ! -s "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
if TF_STATE_BUCKET= run_deploy 0; then exit 1; fi
test ! -s "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
if TF_STATE_KEY= run_deploy 0; then exit 1; fi
test ! -s "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
if FAIL_GH=1 run_deploy 0; then exit 1; fi
test ! -s "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
mv dist/index.html dist/missing-index
if run_deploy 0; then exit 1; fi
test ! -s "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
mv dist/missing-index dist/index.html
run_deploy 2
! grep -q 'apply' "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
run_deploy 3
! grep -q '^aws ' "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
run_deploy 4
grep -q '^aws s3 cp dist/ ' "$LOG"
! grep -q '^aws s3 cp dist/index.html ' "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
if FAIL_AWS=1 run_deploy 0; then exit 1; fi
! grep -q '^aws s3 cp dist/index.html ' "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
if FAIL_INDEX=1 run_deploy 0; then exit 1; fi
grep -q '^aws s3 cp dist/index.html ' "$LOG"
! grep -q 'deployed=true' "$GITHUB_OUTPUT"
run_deploy 0
test "$(tail -n 1 "$GITHUB_OUTPUT")" = 'deployed=true'
backend_config=$(sed -n 's/^terraform -chdir=infra init -lockfile=readonly -backend-config=//p' "$LOG")
test -n "$backend_config"
test ! -e "$backend_config"
grep -q '^terraform -chdir=infra apply -auto-approve$' "$LOG"
grep '^aws ' "$LOG" >"$tmp/actual"
cat >"$tmp/expected" <<'EOF'
aws s3 cp dist/ s3://site/ --recursive --exclude index.html --exclude *.js --exclude manifest.webmanifest --cache-control no-cache
aws s3 cp dist/ s3://site/ --recursive --exclude * --include *.js --content-type text/javascript; charset=utf-8 --cache-control no-cache
aws s3 cp dist/manifest.webmanifest s3://site/manifest.webmanifest --content-type application/manifest+json --cache-control no-cache
aws s3 cp dist/index.html s3://site/index.html --content-type text/html; charset=utf-8 --cache-control no-cache
EOF
diff -u "$tmp/expected" "$tmp/actual"

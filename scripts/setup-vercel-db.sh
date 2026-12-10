#!/usr/bin/env bash
# Creates a Turso database for RevTech and writes the connection into the Vercel project.
# Prerequisites: turso auth login && vercel login && vercel link
set -euo pipefail

export PATH="$HOME/.turso:$PATH"
DB_NAME="${TURSO_DB_NAME:-revtech}"
GROUP="${TURSO_GROUP:-default}"

if ! command -v turso >/dev/null; then
  echo "Install the Turso CLI first: curl -sSfL https://get.tur.so/install.sh | bash"
  exit 1
fi
if ! command -v vercel >/dev/null; then
  echo "Install the Vercel CLI first: npm i -g vercel"
  exit 1
fi

turso auth whoami >/dev/null
vercel whoami >/dev/null

if ! turso db show "$DB_NAME" >/dev/null 2>&1; then
  echo "Creating Turso database “$DB_NAME”…"
  turso db create "$DB_NAME" --group "$GROUP"
fi

DATABASE_URL="$(turso db show "$DB_NAME" --url)"
DATABASE_AUTH_TOKEN="$(turso db tokens create "$DB_NAME")"
AUTH_SECRET="$(openssl rand -hex 32)"

echo "Writing environment variables to Vercel (Production + Preview)…"
printf '%s' "$DATABASE_URL" | vercel env add DATABASE_URL production --force
printf '%s' "$DATABASE_URL" | vercel env add DATABASE_URL preview --force
printf '%s' "$DATABASE_AUTH_TOKEN" | vercel env add DATABASE_AUTH_TOKEN production --force
printf '%s' "$DATABASE_AUTH_TOKEN" | vercel env add DATABASE_AUTH_TOKEN preview --force
printf '%s' "$AUTH_SECRET" | vercel env add AUTH_SECRET production --force
printf '%s' "$AUTH_SECRET" | vercel env add AUTH_SECRET preview --force
printf '%s' "mock" | vercel env add MAIL_TRANSPORT production --force
printf '%s' "mock" | vercel env add MAIL_TRANSPORT preview --force

echo "Redeploying…"
vercel --prod

echo
echo "Done. Registration and the planning hub now use Turso."
echo "DATABASE_URL=$DATABASE_URL"

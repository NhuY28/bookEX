#!/bin/sh
set -eu

: "${DATABASE_URL:?DATABASE_URL must be set}"
: "${JWT_SECRET:?JWT_SECRET must be set}"
export DIRECT_URL="${DIRECT_URL:-$DATABASE_URL}"

echo "Applying database migrations..."
./node_modules/.bin/prisma migrate deploy

exec "$@"

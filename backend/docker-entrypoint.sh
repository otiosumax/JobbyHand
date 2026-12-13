#!/bin/sh
set -eu

echo "[entrypoint] applying database migrations"
node dist/db/migrate.js

echo "[entrypoint] seeding categories and cities"
node dist/db/seed.js

# Наполнение каталога демо-данными. Управляется переменной IMPORT_DATA,
# чтобы в проде импорт запускался отдельной задачей, а не при старте API.
if [ "${IMPORT_DATA:-0}" = "1" ]; then
  echo "[entrypoint] importing listings from data/listings.manual.json"
  node dist/importer/run.js
fi

exec "$@"

#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/.."
cd backend
rm -f shulobh.db
PYTHONPATH=. py ../scripts/seed.py

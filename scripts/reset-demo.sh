#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")/.."
rm -f shulobh.db
cd backend
PYTHONPATH=. .venv/Scripts/python.exe ../scripts/seed.py

#!/bin/bash
set -eu
cd "$(dirname "$0")"
source ./setup.sh
if [ ! -x .venv/bin/python ]; then
    python3 -m venv .venv
fi
if [ ! -f .venv/setup-complete ]; then
    .venv/bin/python -m pip install -r requirements.txt
    .venv/bin/python check_api.py
    .venv/bin/python check_split.py
    touch .venv/setup-complete
fi
echo "Open http://127.0.0.1:8010 in your browser"
exec .venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8010

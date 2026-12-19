#!/bin/bash
set -eu
cd "$(dirname "$0")"
export OLLAMA_HOST=127.0.0.1:11434
export AWS_EC2_METADATA_DISABLED=true
if ! command -v ollama >/dev/null; then
  echo "Install and open Ollama from https://ollama.com/download/mac then reopen Terminal and try again."
  exit 1
fi
if ! ollama list >/dev/null; then echo "Open Ollama first, then try again."; exit 1; fi
if ! ollama show qwen2.5:7b >/dev/null 2>&1; then ollama pull qwen2.5:7b; fi
if [ ! -x .venv/bin/python ]; then python3 -m venv .venv; fi
.venv/bin/python -m pip install -r requirements.txt 'strands-agents[ollama]==1.70.0'
echo "Loading Qwen locally..."
curl --noproxy '*' -fsS --max-time 90 http://127.0.0.1:11434/api/generate -d '{"model":"qwen2.5:7b","keep_alive":"30m","stream":false}'
export PARALI_AI=1
exec bash start.sh

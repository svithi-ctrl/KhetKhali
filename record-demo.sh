#!/bin/bash
set -eu
cd "$(dirname "$0")"
runtime="$PWD"
if [ ! -x .venv/bin/python ] || [ ! -x .runtime/bin/java ]; then
    runtime="$HOME/Desktop/ParaliSetu-final"
fi
if [ ! -x "$runtime/.venv/bin/python" ] || [ ! -x "$runtime/.runtime/bin/java" ]; then
    echo "Run bash start-ai.sh once to install dependencies. Stop it and try again."
    exit 1
fi
export PATH="$runtime/.runtime/bin:$PATH"
export JAVA_HOME="$runtime/.runtime"
export AWS_EC2_METADATA_DISABLED=true
mkdir -p .classes
javac -d .classes Dispatch.java
java -version
export PARALI_AI=0
if curl --noproxy '*' -fsS --max-time 60 http://127.0.0.1:11434/api/generate -d '{"model":"qwen2.5:7b","keep_alive":"30m","stream":false}' >/dev/null; then
    export PARALI_AI=1
    echo 'Local Qwen ready. Verify the source label on the form.'
else
    echo 'Ollama unavailable. Using rules. Open Ollama and restart for AI.'
fi
exec "$runtime/.venv/bin/python" record_demo.py

set -euo pipefail
case "$(uname -s)" in
 Darwin) platform=macos ;;
 Linux) platform=linux ;;
 *) echo "Use macOS or Linux"; exit 1 ;;
esac
case "$(uname -m)" in
 arm64|aarch64) cpu=aarch64 ;;
 x86_64) cpu=x64 ;;
 *) echo "Unsupported CPU"; exit 1 ;;
esac
if [ ! -x .runtime/bin/java ]; then
  file="amazon-corretto-21-$cpu-$platform-jdk.tar.gz"
  temp=$(mktemp -d)
  trap 'rm -rf "$temp"' EXIT
  echo "Downloading Amazon Corretto 21 locally..."
  url=https://corretto.aws/downloads
  curl -fL --retry 2 "$url/latest/$file" -o "$temp/jdk.tar.gz"
  sha=$(curl -fsSL --retry 2 "$url/latest_sha256/$file" | awk '{print $1}')
  (cd "$temp" && echo "$sha  jdk.tar.gz" | shasum -a 256 -c -)
  mkdir "$temp/jdk"
  tar xzf "$temp/jdk.tar.gz" -C "$temp/jdk" --strip-components=1
  root="$temp/jdk"
  if [ "$platform" = macos ]; then root="$root/Contents/Home"; fi
  test -x "$root/bin/java"
  mv "$root" .runtime
  rm -rf "$temp"
  trap - EXIT
fi
export JAVA_HOME="$PWD/.runtime"
export PATH="$JAVA_HOME/bin:$PATH"
java -version
mkdir -p .classes
javac -d .classes Dispatch.java

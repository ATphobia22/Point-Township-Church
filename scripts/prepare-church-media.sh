#!/usr/bin/env bash
set -Eeuo pipefail

usage() {
  cat <<'USAGE'
Usage:
  scripts/prepare-church-media.sh INPUT_MEDIA_FILE [OUTPUT_DIRECTORY]

Prepare church-owned sermon recordings for publishing with FFmpeg.

Video input:
  Produces H.264/AAC MP4 with fast-start metadata, a JPEG poster, and ffprobe JSON.

Audio-only input:
  Produces AAC/M4A audio with ffprobe JSON.

Default output directory:
  assets/sermon-media

The script never downloads from Facebook or uploads/commits files. Obtain the original
recording from an authorized church account, verify publication rights and participant
consent, then ask an authorized editor to add the output path to the CMS.
USAGE
}

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  usage
  exit 0
fi

[[ $# -ge 1 && $# -le 2 ]] || { usage >&2; exit 2; }
INPUT=$1
OUTPUT_DIR=${2:-"$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/assets/sermon-media"}

[[ -f "$INPUT" && -r "$INPUT" ]] || fail "Input file does not exist or is not readable: $INPUT"
command -v ffmpeg >/dev/null 2>&1 || fail "ffmpeg is required. Install a trusted FFmpeg build first."
command -v ffprobe >/dev/null 2>&1 || fail "ffprobe is required. Install it with FFmpeg."

mkdir -p "$OUTPUT_DIR"
[[ -d "$OUTPUT_DIR" && -w "$OUTPUT_DIR" ]] || fail "Output directory is not writable: $OUTPUT_DIR"

BASE=$(basename "$INPUT")
NAME=${BASE%.*}
SLUG=$(printf '%s' "$NAME" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')
[[ -n "$SLUG" ]] || SLUG="church-message"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
SLUG="${SLUG}-${STAMP}"

VIDEO_STREAM=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_type -of csv=p=0 "$INPUT" | head -n 1 || true)
AUDIO_STREAM=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$INPUT" | head -n 1 || true)
[[ "$VIDEO_STREAM" == "video" || "$AUDIO_STREAM" == "audio" ]] || fail "The supplied file contains neither a readable video nor audio stream."

if [[ "$VIDEO_STREAM" == "video" ]]; then
  EXT=mp4
  OUTPUT="$OUTPUT_DIR/$SLUG.$EXT"
  POSTER="$OUTPUT_DIR/$SLUG-poster.jpg"
  TEMP_OUTPUT="$OUTPUT_DIR/.$SLUG.partial.$EXT"
  TEMP_POSTER="$OUTPUT_DIR/.$SLUG.partial.jpg"
  [[ ! -e "$OUTPUT" && ! -e "$POSTER" ]] || fail "Output already exists; refusing to overwrite."
  cleanup() {
    rm -f "$TEMP_OUTPUT" "$TEMP_POSTER"
  }
  trap cleanup EXIT
  ffmpeg -hide_banner -nostdin -y -i "$INPUT" \
    -map 0:v:0 -map '0:a?' \
    -c:v libx264 -preset medium -crf 22 -pix_fmt yuv420p \
    -c:a aac -b:a 160k -ac 2 \
    -movflags +faststart -map_metadata 0 \
    -metadata title="$NAME" \
    "$TEMP_OUTPUT"
  ffprobe -v error -show_entries stream=codec_name,width,height,duration -of json "$TEMP_OUTPUT" >/dev/null
  if ! ffmpeg -hide_banner -nostdin -y -ss 1 -i "$TEMP_OUTPUT" -frames:v 1 -vf "scale='min(1280,iw)':-2" -q:v 3 "$TEMP_POSTER"; then
    ffmpeg -hide_banner -nostdin -y -ss 0 -i "$TEMP_OUTPUT" -frames:v 1 -vf "scale='min(1280,iw)':-2" -q:v 3 "$TEMP_POSTER"
  fi
  mv "$TEMP_OUTPUT" "$OUTPUT"
  mv "$TEMP_POSTER" "$POSTER"
  trap - EXIT
  METADATA="$OUTPUT.metadata.json"
else
  EXT=m4a
  OUTPUT="$OUTPUT_DIR/$SLUG.$EXT"
  TEMP_OUTPUT="$OUTPUT_DIR/.$SLUG.partial.$EXT"
  [[ ! -e "$OUTPUT" ]] || fail "Output already exists; refusing to overwrite."
  cleanup() {
    rm -f "$TEMP_OUTPUT"
  }
  trap cleanup EXIT
  ffmpeg -hide_banner -nostdin -y -i "$INPUT" \
    -map 0:a:0 -vn -c:a aac -b:a 160k -movflags +faststart -map_metadata 0 \
    -metadata title="$NAME" "$TEMP_OUTPUT"
  ffprobe -v error -show_entries stream=codec_name,channels,sample_rate,duration -of json "$TEMP_OUTPUT" >/dev/null
  mv "$TEMP_OUTPUT" "$OUTPUT"
  trap - EXIT
  METADATA="$OUTPUT.metadata.json"
fi

ffprobe -v error -show_format -show_streams -of json "$OUTPUT" > "$METADATA"
printf '\nPrepared media successfully.\n'
printf 'Media: %s\n' "$OUTPUT"
printf 'Metadata: %s\n' "$METADATA"
if [[ "$VIDEO_STREAM" == "video" ]]; then
  printf 'Poster: %s\n' "$POSTER"
fi
printf '\nCMS media_url: %s\n' "${OUTPUT#$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/}"
printf 'Publication gate: confirm rights, participant consent, metadata, and church approval before publishing.\n'

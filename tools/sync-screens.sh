#!/bin/sh
# SPDX-License-Identifier: Apache-2.0
# Refresh img/screens/ from the snapshot tests of the NeoSymbian repos (each repo's snapshots/), 540 px wide, 1:2.
# macOS (sips). Usage: tools/sync-screens.sh [workspace with the repo checkouts side by side, default ..]
set -eu
ws="${1:-..}"
dst="$(dirname "$0")/../img/screens"
mkdir -p "$dst"
# site name : repo/snapshots file. Full frames (1080x2160) are shrunk, half-size ones (539x1079) copied; an app area
# without the status bar (1080 wide, shorter) is padded to 1:2 with black first.
while read -r name src; do
  f="$ws/$src"
  [ -f "$f" ] || { echo "missing $f" >&2; exit 1; }
  w=$(sips -g pixelWidth "$f" | awk '/pixelWidth/ {print $2}')
  h=$(sips -g pixelHeight "$f" | awk '/pixelHeight/ {print $2}')
  if [ "$w" = 539 ]; then
    cp "$f" "$dst/$name.png"
  else
    [ "$h" = 2160 ] || { sips -s format png --padToHeightWidth 2160 1080 --padColor 000000 "$f" --out "$dst/$name.png" >/dev/null 2>&1; f="$dst/$name.png"; }
    sips -s format png --resampleWidth 540 "$f" --out "$dst/$name.png" >/dev/null
  fi
done <<'EOF'
home neoui/snapshots/home-pixel.png
shade neoui/snapshots/shade-pixel.png
switcher neoui/snapshots/switcher-539x1079.png
terminal neoui/snapshots/terminal-pixel.png
keyboard-en neoui/snapshots/keyboard-en-539x1079.png
keyboard-hy neoui/snapshots/keyboard-hy-539x1079.png
keyboard-ru neoui/snapshots/keyboard-ru-539x1079.png
settings neoui/snapshots/set2-root-grid.png
settings-wifi-connected neoui/snapshots/set2-wifi.png
phone-call phone/snapshots/p2-call-active.png
phone-log phone/snapshots/p2-phone-recents.png
contacts phone/snapshots/p2-contacts-list.png
messages-thread phone/snapshots/p2-msg-thread.png
clock datetime/snapshots/clk2-clock.png
calendar datetime/snapshots/cal2-b-month.png
files files/snapshots/files2-browse.png
browser-page browser/snapshots/br2-page.png
store-discover store/snapshots/store-discover.png
store-app store/snapshots/store-app.png
store-updates store/snapshots/store-updates.png
EOF
echo "updated $(ls "$dst" | wc -l | tr -d ' ') screens in $dst"

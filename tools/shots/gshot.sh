#!/bin/bash
# gshot.sh name "query"   -> lf/name.png  (real time, not virtual)
OUT="C:/Users/mikic/AppData/Local/Temp/claude/s/816970272837/scratchpad/lf/$1.png"
PROF="C:/Users/mikic/AppData/Local/Temp/claude/s/816970272837/scratchpad/prof_$1"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --use-angle=swiftshader --enable-unsafe-swiftshader --hide-scrollbars --mute-audio --user-data-dir="$PROF" --window-size=${W:-960},${H:-558} --virtual-time-budget=${B:-60000} --screenshot="$OUT" "http://127.0.0.1:8099/tools/shot.html?$2" >/dev/null 2>&1
rm -rf "$PROF"; ls -la "$OUT" | awk '{print $5,$9}'

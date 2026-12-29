# bash finish.sh RAW NAME : raw pictures -> film/NAME-1080p.mp4 and film/NAME-chromebook.mp4
set -e; cd "$(dirname "$0")"; mkdir -p film; python pixel_film.py "$1" "$1/px.mp4"; python mix.py "$1/px.mp4" "film/$2-1080p.mp4"
ffmpeg -y -loglevel error -framerate 15 -i "$1/px.mp4_px/%05d.png" -i "film/$2-1080p.mp4" -map 0:v -map 1:a -c:v libx264 -profile:v main -crf 29 -preset veryslow -tune animation -g 45 -pix_fmt yuv420p -c:a aac -b:a 80k -movflags +faststart -shortest "film/$2-chromebook.mp4"
ls -la film | awk '{print $5,$9}'; ffmpeg -hide_banner -i "film/$2-chromebook.mp4" -af volumedetect -vn -f null - 2>&1 | grep -E "Duration|mean_vol|max_vol"

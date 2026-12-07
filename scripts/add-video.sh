#!/usr/bin/env bash
# Add one video to the /videos page.
# Usage: scripts/add-video.sh <file.mp4> <category> <id> "<title>" <YYYY-MM-DD|none>
# category: ai-daily | daily-build | featured | courses
# Example: scripts/add-video.sh ai-video-landscape_2026-12-08.mp4 ai-daily daily-2026-12-08 "AI Daily: Dec 8, 2026" 2026-12-08
# Then commit content/video-library.json and public/videos/library/ and push to main. Vercel deploys on push.
set -euo pipefail
f=$1; cat=$2; id=$3; title=$4; date=${5:-none}
dir=public/videos/library/$cat; mkdir -p "$dir"
ffmpeg -y -v error -i "$f" -vf "scale=-2:min(720\,ih)" -c:v libx264 -crf 30 -preset veryfast -c:a aac -b:a 64k -movflags +faststart "$dir/$id.mp4"
ffmpeg -y -v error -ss 2 -i "$f" -frames:v 1 -vf scale=640:-2 -q:v 5 "$dir/$id.jpg"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$dir/$id.mp4")
node -e '
const fs=require("fs");const [id,cat,title,date,dur]=process.argv.slice(1);
const p="content/video-library.json";const a=JSON.parse(fs.readFileSync(p,"utf8")).filter(x=>x.id!==id);
a.push({id,category:cat,title,date:date==="none"?null:date,seconds:Math.round(dur*10)/10,src:`/videos/library/${cat}/${id}.mp4`,poster:`/videos/library/${cat}/${id}.jpg`});
fs.writeFileSync(p,JSON.stringify(a,null,1));' "$id" "$cat" "$title" "$date" "$dur"
echo "added $id"

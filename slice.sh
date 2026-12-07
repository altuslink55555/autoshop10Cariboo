#!/bin/sh
# Usage: slice.sh <n> <url-or-file>   -> site/frames/f<n>/{d,m}_0001.webp + media/f<n>_sheet.jpg
F=node_modules/ffmpeg-static/ffmpeg.exe
n=$1; src=media/film$n.mp4
case "$2" in http*) curl -s -o $src "$2";; esac
out=site/frames/f$n; rm -rf $out; mkdir -p $out
$F -y -loglevel error -i $src -vf "fps=18,scale=1920:-2:flags=lanczos" -frames:v 180 -c:v libwebp -quality 72 -compression_level 4 $out/d_%04d.webp
$F -y -loglevel error -i $src -vf "fps=9,scale=960:-2:flags=lanczos" -frames:v 90 -c:v libwebp -quality 68 -compression_level 4 $out/m_%04d.webp
$F -y -loglevel error -i $src -vf "fps=0.6,scale=480:-2,tile=3x2" -frames:v 1 -q:v 4 media/f${n}_sheet.jpg
echo "f$n: $(ls $out | grep -c d_) d, $(ls $out | grep -c m_) m, $(du -sh $out | cut -f1)"

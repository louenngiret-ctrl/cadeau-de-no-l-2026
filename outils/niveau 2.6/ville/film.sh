#!/bin/bash
cd /home/claude/ville
nice -n 4 ./rendu ville.bin film.txt 1920 1080 0 0 1e9 0 x 2>/tmp/film.err | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 25 -i - -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -movflags +faststart -an "/home/claude/ville/dezoom.mp4" && echo FILM OK > /tmp/film2.log

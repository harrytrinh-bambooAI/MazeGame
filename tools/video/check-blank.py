#!/usr/bin/env python3
"""Dò màn trống (VID-03): mỗi giây lấy vùng game của khung 1920x1080, ảnh xám có stddev < 3 là giây trống.
Dùng: python3 tools/video/check-blank.py <video.mp4>... ; thoát mã 1 nếu có giây trống. Builder gọi sau khi dựng."""
import os, subprocess, sys, tempfile
from PIL import Image, ImageStat


def blank_seconds(mp4):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', 'fps=1,crop=1000:520:150:150,scale=50:26,format=gray', os.path.join(d, '%04d.png')], check=True)
        return [i for i, f in enumerate(sorted(os.listdir(d))) if ImageStat.Stat(Image.open(os.path.join(d, f)).convert('L')).stddev[0] < 3]


if __name__ == '__main__':
    bad = 0
    for f in sys.argv[1:]:
        b = blank_seconds(f)
        print(f'{os.path.basename(f)}: {len(b)} giây trống' + (f' (từ giây {b[0]} đến {b[-1]})' if b else ''))
        bad += len(b)
    sys.exit(1 if bad else 0)

# -*- coding: utf-8 -*-
"""生成知识点页通用背景图 bg-lesson.png（海滩/岛屿风）。用法：python _gen_bg.py"""
import math, os, random
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
W, H = 1920, 1080

def lerp(a, b, t):
    return tuple(int(a[i] + (b[i]-a[i])*t) for i in range(3))

def vgrad(d, y0, y1, top, bottom):
    for y in range(y0, y1):
        t = (y - y0) / max(1, (y1 - y0))
        d.line([(0, y), (W, y)], fill=lerp(top, bottom, t))

def main():
    im = Image.new("RGB", (W, H), (255, 255, 255))
    d = ImageDraw.Draw(im)
    # 天空
    vgrad(d, 0, 600, (120, 200, 245), (208, 240, 252))
    # 太阳 + 光晕
    cx, cy = 1630, 200
    for r, a in [(360, 38), (260, 55), (185, 85)]:
        sun = Image.new("RGBA", (r*2, r*2), (0,0,0,0))
        ImageDraw.Draw(sun).ellipse([0,0,r*2,r*2], fill=(255, 241, 170, a))
        im.paste(sun, (cx-r, cy-r), sun)
    d.ellipse([cx-80, cy-80, cx+80, cy+80], fill=(255, 238, 140))
    d.ellipse([cx-88, cy-88, cx+88, cy+88], outline=(255, 244, 170), width=6)
    # 云
    for ccx, ccy, s in [(260, 190, 1.15), (780, 150, 0.9), (1180, 250, 1.0), (430, 330, 0.7), (950, 380, 0.65)]:
        for dx, dy, r in [(-70, 10, 46), (0, -6, 58), (70, 10, 44), (0, 22, 50)]:
            d.ellipse([ccx+dx*s-r*s, ccy+dy*s-r*s, ccx+dx*s+r*s, ccy+dy*s+r*s], fill=(255,255,255,255))
    # 海鸟
    for bx, by in [(520, 260), (590, 300), (640, 270)]:
        d.arc([bx, by, bx+34, by+14], start=200, end=340, fill=(90,110,120), width=4)
        d.arc([bx+16, by-2, bx+52, by+12], start=200, end=340, fill=(90,110,120), width=4)
    # 海面
    vgrad(d, 600, 820, (86, 178, 220), (132, 208, 234))
    # 左侧小岛 + 棕榈树 + 小屋
    d.ellipse([120, 660, 520, 762], fill=(150, 200, 150))
    d.ellipse([150, 690, 490, 748], fill=(238, 210, 150))
    d.line([(300, 730), (320, 660), (340, 590), (350, 525)], fill=(116, 88, 58), width=16, joint="curve")
    tip = (352, 520)
    for ang in range(-170, 10, 24):
        a = math.radians(ang)
        midx, midy = tip[0] + math.cos(a)*70, tip[1] + math.sin(a)*70
        endx, endy = tip[0] + math.cos(a)*118 + 14, tip[1] + math.sin(a)*118 + 46
        d.line([tip, (midx, midy), (endx, endy)], fill=(80, 150, 78), width=10, joint="curve")
        d.line([tip, (midx, midy), (endx, endy)], fill=(110, 175, 100), width=4, joint="curve")
    d.ellipse([340, 522, 360, 542], fill=(120, 88, 50))
    d.ellipse([356, 524, 374, 542], fill=(120, 88, 50))
    d.rectangle([184, 692, 236, 722], fill=(240, 200, 150))
    d.polygon([(176, 692), (210, 660), (244, 692)], fill=(222, 160, 104))
    d.rectangle([204, 704, 216, 722], fill=(150, 100, 60))
    d.rectangle([190, 700, 200, 710], fill=(120, 170, 200))
    # 波浪线
    for row in range(4):
        yy = 640 + row*46
        for x0 in range(-80, W, 120):
            d.arc([x0, yy-16, x0+120, yy+16], start=200, end=340, fill=(255,255,255,85), width=5)
    # 帆船剪影
    d.polygon([(900, 660), (980, 660), (960, 700), (920, 700)], fill=(120, 80, 50))
    d.line([940, 660, 940, 570], fill=(110, 80, 50), width=5)
    d.polygon([(942, 575), (942, 652), (1000, 652)], fill=(250, 240, 220))
    d.polygon([(938, 578), (938, 652), (884, 652)], fill=(250, 240, 220))
    # 沙滩
    vgrad(d, 820, H, (250, 224, 176), (236, 203, 148))
    d.arc([-140, 800, 2060, 950], start=180, end=360, fill=(255,255,255,150), width=12)
    random.seed(7)
    for _ in range(70):
        x, y = random.randint(0, W), random.randint(875, H-20)
        r = random.randint(2, 4)
        d.ellipse([x, y, x+r, y+r], fill=(255, 244, 214))
    for px in [80, 1700, 1830]:
        d.line([(px, 870), (px-6, 820)], fill=(90, 150, 80), width=5)
        d.line([(px, 870), (px+8, 822)], fill=(90, 150, 80), width=5)
        d.ellipse([px-14, 812, px+2, 832], fill=(110, 170, 95))
        d.ellipse([px, 810, px+16, 830], fill=(110, 170, 95))
    im.save(os.path.join(OUT, "bg-lesson.png"), "PNG", optimize=True)
    print("saved bg-lesson.png", os.path.getsize(os.path.join(OUT, "bg-lesson.png")))

main()

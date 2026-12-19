# -*- coding: utf-8 -*-
"""从每关的 blocks 截图（关卡-图形化）裁出左侧「关卡地图」，生成 <slug>-map.png。
用于关卡页「想办法」步骤展示关卡图（区别于目标图 goal）。
用法：python _make_map.py
裁剪：左侧 55%（约 0-880px），全高。
"""
import os, json
from PIL import Image

ROOT = r"d:/01 work/CodeCombat所有关卡/新手冒险岛/junior"
MAP_RATIO = 0.55  # 左侧地图占比


def load_islands():
    root = os.path.dirname(ROOT)
    isl = json.load(open(os.path.join(root, "data", "islands.json"), encoding="utf-8"))
    ans = json.load(open(os.path.join(root, "data", "answers.json"), encoding="utf-8"))
    no2slug = {}
    for s, v in ans.items():
        no2slug[v["no"]] = s
    out = []
    start = 1
    for i in isl:
        order = i["order"]
        n = int(i["portal"]["count"].split("/")[1])
        slugs = [no2slug[no] for no in range(start, start + n)]
        start += n
        out.append((order, slugs))
    return out


def main():
    for order, slugs in load_islands():
        d = os.path.join(ROOT, "assets", "island-%02d" % order)
        if not os.path.isdir(d):
            print("skip", order, "(no assets dir)")
            continue
        for slug in slugs:
            src = os.path.join(d, "%s-blocks.png" % slug)
            if not os.path.exists(src):
                print("missing", src)
                continue
            im = Image.open(src)
            w = int(im.size[0] * MAP_RATIO)
            crop = im.crop((0, 0, w, im.size[1]))
            dst = os.path.join(d, "%s-map.png" % slug)
            crop.save(dst)
    print("done")


if __name__ == "__main__":
    main()

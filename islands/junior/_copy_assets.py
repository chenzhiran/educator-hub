# -*- coding: utf-8 -*-
"""把 12 座岛的截图按 slug 重命名，复制到 junior/assets/island-XX/。
用法：python _copy_assets.py
三类截图：目标-* -> goal / 关卡-图形化-* -> blocks / 关卡-真实代码-* -> code。
岛 1-6 文件名用中文名，岛 7-12 用英文名，这里统一用「去掉前缀后以 slug+'-' 开头」精确匹配。
"""
import os, re, json, shutil

ROOT = r"d:/01 work/CodeCombat所有关卡/新手冒险岛"
JUNIOR = os.path.join(ROOT, "junior")
ASSETS = os.path.join(JUNIOR, "assets")

PREFIXES = {"goal": "目标-", "blocks": "关卡-图形化-", "code": "关卡-真实代码-"}


def load_islands():
    """返回 [(order, 源文件夹名, [slug...]), ...]"""
    isl = json.load(open(os.path.join(ROOT, "data", "islands.json"), encoding="utf-8"))
    ans = json.load(open(os.path.join(ROOT, "data", "answers.json"), encoding="utf-8"))
    no2slug = {}
    for s, v in ans.items():
        no2slug[v["no"]] = s
    dirs = {}
    for d in os.listdir(ROOT):
        m = re.match(r"^(\d{2})-", d)
        if m and os.path.isdir(os.path.join(ROOT, d)):
            dirs[int(m.group(1))] = d
    out = []
    start = 1
    for i in isl:
        order = i["order"]
        n = int(i["portal"]["count"].split("/")[1])
        slugs = [no2slug[no] for no in range(start, start + n)]
        start += n
        out.append((order, dirs[order], slugs))
    return out


def find_file(imgdir, files, slug, prefix):
    for f in files:
        if f.startswith(prefix) and f[len(prefix):].startswith(slug + "-"):
            return f
    return None


def main():
    os.makedirs(ASSETS, exist_ok=True)
    for f in ("junior_logo.png", "qr.png"):
        src = os.path.join(ROOT, f)
        if os.path.exists(src):
            shutil.copy(src, os.path.join(ASSETS, f))
            print("copy", f)

    copied = 0
    for order, folder, slugs in load_islands():
        src_dir = os.path.join(ROOT, folder, "images")
        dst_dir = os.path.join(ASSETS, "island-%02d" % order)
        os.makedirs(dst_dir, exist_ok=True)
        files = os.listdir(src_dir)
        for slug in slugs:
            for kind, prefix in PREFIXES.items():
                fn = find_file(src_dir, files, slug, prefix)
                if not fn:
                    print("MISSING", folder, slug, kind)
                    continue
                dst = os.path.join(dst_dir, "%s-%s.png" % (slug, kind))
                shutil.copy(os.path.join(src_dir, fn), dst)
                copied += 1
    print("done, copied", copied, "images")


if __name__ == "__main__":
    main()

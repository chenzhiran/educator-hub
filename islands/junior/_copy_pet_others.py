# -*- coding: utf-8 -*-
"""把 pet/（重命名成干净文件名）与 kouda-enlightenment/others/ 复制到 junior/assets/。
用法：python _copy_pet_others.py
"""
import os, shutil

ROOT = r"d:/01 work/CodeCombat所有关卡/新手冒险岛"
ASSETS = os.path.join(ROOT, "junior", "assets")

PET_MAP = {
    "Codecombat-Pets-Frog-01.png": "frog.png",
    "Codecombat-Pets-Mimic-01.png": "mimic.png",
    "Codecombat-Pets-Phoenix-01.png": "phoenix.png",
    "Codecombat-Pets-Yetibab-01.png": "yeti.png",
    "KindlingElementalPaperDoll.png": "fire-elemental.png",
    "MAR09-Rat Paper Doll.png": "rat.png",
    "Pantera Cub_PaperDoll.png": "pantera.png",
    "Polar-bear-cub-paper-doll.png": "polar-bear.png",
    "Tiger Cub_PaperDoll.png": "tiger.png",
    "baby-griffin-paper-doll.png": "griffin.png",
    "blue-fox-paper-doll.png": "fox.png",
    "cougar-paper-dolls.png": "cougar.png",
    "dragonling.png": "dragonling.png",
    "duck_paper_doll.png": "duck.png",
    "pugicorn-paper-doll.png": "pugicorn.png",
    "raven-paper-doll.png": "raven.png",
    "turtle.png": "turtle.png",
    "wolf-pup-paper-doll.png": "wolf.png",
}

src_pet = os.path.join(ROOT, "pet")
dst_pet = os.path.join(ASSETS, "pet")
os.makedirs(dst_pet, exist_ok=True)
n = 0
for old, new in PET_MAP.items():
    s = os.path.join(src_pet, old)
    if os.path.exists(s):
        shutil.copy(s, os.path.join(dst_pet, new))
        n += 1
    else:
        print("MISSING pet:", old)
print("pet copied:", n)

src_oth = os.path.join(ROOT, "kouda-enlightenment", "others")
dst_oth = os.path.join(ASSETS, "others")
if os.path.exists(dst_oth):
    shutil.rmtree(dst_oth)
shutil.copytree(src_oth, dst_oth)
print("others copied:", len(os.listdir(dst_oth)))

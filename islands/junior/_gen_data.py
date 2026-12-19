# -*- coding: utf-8 -*-
"""生成 data.js：12 岛 → 节(课) → 关卡 的完整课程结构。
用法：python _gen_data.py
"""
import json, io, re, random, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _kn_content as KC

ROOT = r"d:/01 work/CodeCombat所有关卡/新手冒险岛"
ans = json.load(open(ROOT + "/data/answers.json", encoding="utf-8"))
islands = json.load(open(ROOT + "/data/islands.json", encoding="utf-8"))
# 173 关中文描述（tr/*.json：slug -> {n, d}）
tr = {}
for f in ["1-4", "5-8", "9-12"]:
    tr.update(json.load(open(ROOT + "/data/tr/%s.json" % f, encoding="utf-8")))

# 岛主题色
COLORS = {
    1: ("#2b8fce", "#e3f3fb", "🏖️"), 2: ("#e8a33d", "#fdf2dd", "🏝️"),
    3: ("#d9604a", "#fce9e4", "🏜️"), 4: ("#ef7f2a", "#fdecdd", "🔥"),
    5: ("#4c9a4a", "#e7f3e5", "🌿"), 6: ("#c0563f", "#f7e7e2", "🪨"),
    7: ("#5b7fb8", "#e5ecf7", "❄️"), 8: ("#2aa8a0", "#e0f4f1", "💧"),
    9: ("#7d8ac7", "#e9ecf8", "⛄"), 10: ("#6e8f5a", "#e9f0e2", "🌱"),
    11: ("#2f9e8f", "#e0f2ef", "🐚"), 12: ("#2fae6e", "#e2f4ea", "💎"),
}

# ============ 课程划分：每岛 -> 若干节(课) ============
# lesson: (id, 标题, 本课知识点, [关卡slug...])，每课 2-3 关，后面难度大的岛末尾 1-2 关
# 每个岛屿末尾另加「知识点复习课」(review) 与「结课考试课」(exam)，全课程末尾加「结课测试」(final)
LESSONS = {
    1: [
        ("01-01", "认识顺序 · 向前走", "顺序与方向", ["the-gem", "go-go-go"]),
        ("01-02", "拐个弯 · 绕障碍", "顺序与方向", ["two-gems", "elbow"]),
        ("01-03", "闪亮 · 走方块", "顺序与方向", ["shiny", "gem-square"]),
        ("01-04", "目标不只是宝石", "顺序与方向", ["the-raft", "x-marks-the-spot"]),
        ("01-05", "先做什么 · 走长路", "顺序与方向", ["gems-first", "walk-it-off"]),
    ],
    2: [
        ("02-01", "认识参数 · 走几步", "参数", ["go-smart", "steps"]),
        ("02-02", "旅行家 · 长廊", "参数", ["hiker", "long-hall"]),
        ("02-03", "改步数 · 绕行", "参数", ["step-change", "go-around"]),
        ("02-04", "大宝石阵 · 转弯", "参数", ["big-gem-square", "turns"]),
        ("02-05", "迷宫 · 一个方块", "参数", ["snake-maze", "one-block"]),
    ],
    3: [
        ("03-01", "认识 hit · 敲木箱", "hit 攻击目标", ["knock-knock", "open-and-shut", "doors"]),
        ("03-02", "开门闯关", "hit 攻击目标", ["open-up", "airlock", "no-keys"]),
        ("03-03", "打坏人", "hit 攻击目标", ["bad-guys", "hall-monitor", "clean-up"]),
        ("03-04", "血量与小心", "hit 攻击目标", ["just-a-scratch", "brave", "wise"]),
        ("03-05", "强化 · 挑着打", "hit 攻击目标", ["careful", "heart-up", "tough"]),
        ("03-06", "一次一个 · 选对手", "hit 攻击目标", ["one-at-a-time", "choose-your-battles"]),
    ],
    4: [
        ("04-01", "认识 spin · 转着打", "spin 旋转", ["spin-to-win", "whirlwind", "twister"]),
        ("04-02", "十字路口 · 旋涡", "spin 旋转", ["vortex", "busy-intersection", "badder-guy"]),
        ("04-03", "龙卷风", "spin 旋转", ["two-big", "tornado", "cyclone"]),
        ("04-04", "转着打 · 综合", "spin 旋转", ["hit-and-spin", "hurricane"]),
    ],
    5: [
        ("05-01", "认识 zap · 电它", "zap 远程攻击", ["zap-gap", "easy-pickings", "advantage"]),
        ("05-02", "打靶 · 炸药", "zap 远程攻击", ["hit-me-up", "zap-it", "target-practice"]),
        ("05-03", "炸药 · 后退", "zap 远程攻击", ["tnt", "kaboom", "back-up"]),
        ("05-04", "后退 · 引诱", "zap 远程攻击", ["monster", "lure-it", "its-a-trap"]),
        ("05-05", "连锁 · 瞄准", "zap 远程攻击", ["friends", "careful-aim"]),
        ("05-06", "连锁 · 电王", "zap 远程攻击", ["chain-reaction", "zap-master"]),
    ],
    6: [
        ("06-01", "认识循环", "循环入门", ["loopy", "more-times", "right-up"]),
        ("06-02", "循环抓宝石", "循环入门", ["square-wave", "grabber", "smasher"]),
        ("06-03", "一直转 · 顺线", "循环入门", ["spin-eternally", "down-the-line", "tall-wave"]),
        ("06-04", "高浪 · 清路", "循环入门", ["clearing-the-way", "restraint", "fern"]),
        ("06-05", "写循环", "循环入门", ["scratch-loop", "regular-path"]),
        ("06-06", "循环对决", "循环入门", ["detonations", "showdown"]),
    ],
    7: [
        ("07-01", "循环的位置", "复杂循环", ["loop-after", "loop-before", "crab-season"]),
        ("07-02", "中间循环", "复杂循环", ["lurker", "loop-middle", "snack-time"]),
        ("07-03", "双循环", "复杂循环", ["double-loop", "loot-loop", "gem-weave"]),
        ("07-04", "巢穴系列", "复杂循环", ["short-and-tall", "vault", "dragonfly-nest"]),
        ("07-05", "巢穴 · 连电", "复杂循环", ["cube-nest", "crab-nest"]),
        ("07-06", "连电 · 循环王", "复杂循环", ["rapid-fire", "loop-master"]),
    ],
    8: [
        ("08-01", "认识 if · 如果", "条件入门", ["if-only", "seer", "both-sides"]),
        ("08-02", "抬头 · 看清楚", "条件入门", ["scout", "eyes-up", "look-alive"]),
        ("08-03", "圈里看 · 视野", "条件入门", ["treasure-finder", "look-loops", "sight-range"]),
        ("08-04", "看得远 · 看后面", "条件入门", ["look-past-it", "farsight"]),
        ("08-05", "全看见", "条件入门", ["visionary", "take-that"]),
    ],
    9: [
        ("09-01", "等于 · 做选择", "复杂条件", ["equals", "decisions", "gems-only"]),
        ("09-02", "再等于 · 空罐子", "复杂条件", ["crabs-only", "more-equal", "empty-pot"]),
        ("09-03", "往返 · 不等于", "复杂条件", ["to-and-fro", "strike-force", "not-equals"]),
        ("09-04", "别炸鸡", "复杂条件", ["why-did", "the-chicken", "cross-the-ocean"]),
        ("09-05", "绕开 · 鸡蛋", "复杂条件", ["to-avoid", "eggsplosions", "cube-conditions"]),
        ("09-06", "别打宝石 · 隧道", "复杂条件", ["dont-hit-gems", "tunnel-vision"]),
        ("09-07", "农夫市场", "复杂条件", ["farmers-market"]),
        ("09-08", "如果王", "复杂条件", ["if-master"]),
    ],
    10: [
        ("10-01", "认识 while · 边看边做", "while 循环", ["while-time", "waits-for", "no-one"]),
        ("10-02", "while 循环 · 排排箱", "while 循环", ["while-loops", "control-time", "zap-until-chicken"]),
        ("10-03", "清空 · 羽毛", "while 循环", ["crate-rows", "elimination", "feathers"]),
        ("10-04", "一直找", "while 循环", ["whiling-away", "keep-going"]),
        ("10-05", "一直做", "while 循环", ["set-to-blast", "while-inside"]),
        ("10-06", "致富", "while 循环", ["getting-rich"]),
        ("10-07", "while 王", "while 循环", ["while-master"]),
    ],
    11: [
        ("11-01", "血量 · 回血", "比较运算符", ["tough-enough", "into-the-jello", "healer"]),
        ("11-02", "小于", "比较运算符", ["double-batch", "tireless", "less-than"]),
        ("11-03", "量距离", "比较运算符", ["catching-breath", "buffet", "scratch-scratch"]),
        ("11-04", "走对步", "比较运算符", ["go-the-distance", "zags"]),
        ("11-05", "走回来", "比较运算符", ["greater-than", "return-distance"]),
        ("11-06", "综合 · 英雄", "比较运算符", ["scattered", "greater-hero"]),
    ],
    12: [
        ("12-01", "认识变量 · 步数", "变量", ["variables", "step-boxes", "very-vary"]),
        ("12-02", "变量螺旋 · 设步数", "变量", ["variable-spiral", "set-your-steps", "type-variables"]),
        ("12-03", "装名字 · 记下来", "变量", ["not-my-type", "more-variables", "looking-sharp"]),
        ("12-04", "看和记", "变量", ["label-your-look", "look-and-see"]),
        ("12-05", "电王 · 记忆", "变量", ["zap-smart", "memory"]),
        ("12-06", "综合 · 代码达人", "变量", ["vary-all", "code-master"]),
    ],
}

# 每岛末尾追加的「知识点复习课」与「结课考试课」（无主关卡）
REVIEW = {o: ("%02d-R" % o, "单元 %d · 知识点复习" % o) for o in range(1, 13)}
EXAM = {o: ("%02d-E" % o, "单元 %d · 结课考试" % o) for o in range(1, 13)}
FINAL = ("00-F", "全课程结课测试")

# ============ 岛1 关卡详细讲解文案（story / goal / steps / think / explain） ============
# 文案全部用老师视角，标点用常规符号（不用「」），方便老师照着读。
ISLAND1_DETAIL = {
    "the-gem":       dict(story="小英雄来到阳光海岸，看到一颗闪闪发光的宝石。", goal="指挥小英雄走到宝石那里，把宝石收起来。", steps=["right","down","right"], think=["先找一找：英雄在哪儿？宝石在哪儿？", "想一想：要先往哪边走，再往哪边走？", "一步一格，慢慢排，不着急。"], explain="顺序很重要：先往右，再往下，最后再往右，英雄就正好走到宝石上。要是先往下再往右，就走偏啦。"),
    "go-go-go":      dict(story="路上有好几颗宝石，小英雄要加油啦！", goal="走远一点，把路上的宝石都收起来。", steps=["right","up","right","right"], think=["先看宝石在哪个方向。", "想一想：先往哪边走，中间在哪里拐弯？", "一步一格，把顺序排好。"], explain="路线变长，更要把顺序记牢：右、上、右、右，一步一步都不会错。"),
    "two-gems":      dict(story="这次有两颗宝石，小英雄要跑两趟啦。", goal="走远一点，一次拿到两颗宝石。", steps=["right","right","right","up","down","down"], think=["先找到两颗宝石都在哪儿。", "想一想：先走到哪一颗，再走到哪一颗？", "按顺序一颗一颗拿。"], explain="两颗宝石在一条折线路上：先一直向右，再向上拿第一颗，再向下、向下拿第二颗，顺序不能乱。"),
    "elbow":         dict(story="前面的路拐了个弯，小英雄要拐个弯过去。", goal="拐一个弯，走到宝石那里。", steps=["down","down","left"], think=["宝石在小英雄的下方偏左。", "想一想：先往哪边走，走到哪儿再拐弯？", "把拐弯分成两步来想。"], explain="拐弯就是把两步下和一步左接起来，顺序对了，弯就拐过去了。"),
    "shiny":         dict(story="前面有东西挡住了路，得绕过去拿闪亮的宝石。", goal="绕过障碍，把宝石收起来。", steps=["left","left","down","right"], think=["宝石在左下方，但中间不能直走。", "想一想：要绕哪条路过去？", "先向左，再向下，最后向右。"], explain="有障碍时要绕路：左、左、下、右，一步一步绕到宝石。"),
    "gem-square":    dict(story="宝石围成了一个方块，小英雄要绕着走一圈。", goal="沿着方块路走一圈，收满宝石。", steps=["right","up","left","left","down","down","right","right"], think=["宝石围着一条方块路。", "想一想：走一个方块要先往哪边，再往哪边？", "把每一步按顺序排好。"], explain="走方块就是先右、再上、再左、再下，按顺序排好，就能绕一圈收满宝石。"),
    "the-raft":      dict(story="这次不是拿宝石，是要走到木筏那里。", goal="走到木筏（X）那里。", steps=["up","right","right"], think=["这次目标是木筏，不是宝石。", "想一想：木筏在哪个方向？", "先向上，再向右、向右。"], explain="这次的目标是到达 X：上、右、右，走完就到了。"),
    "x-marks-the-spot": dict(story="红色 X 标记了一个神秘地点，小英雄要找到它。", goal="走到红色 X 那里。", steps=["up","up","right","right","right","down","down","left"], think=["红色 X 在右上方，路有点绕。", "想一想：先往上，再往右，最后怎么回到 X？", "一步一格，一个都别漏。"], explain="路更长，把每一步按上、右、下、左的顺序排好，一个都不漏，就到 X 了。"),
    "gems-first":    dict(story="先拿宝石，再去 X，顺序可不能反。", goal="先拿宝石，再走到 X。", steps=["right","right","up","down","down","up","right"], think=["这次有两件事：拿宝石、到 X。", "想一想：先做哪件，再做哪件？", "顺序就是规则。"], explain="宝石优先就是先做收宝石，再做去 X，顺序本身就是答案。"),
    "walk-it-off":   dict(story="这是一条长长的路，小英雄要慢慢走。", goal="走一条长路，拿到宝石。", steps=["up","up","up","right","right","right","right","down","down","down","left"], think=["这条路很长。", "想一想：一直向上，再一直向右，再向下，最后向左。", "数好每一步的方向，别漏。"], explain="长路更要一步一步排顺序：上三次、右四次、下三次、左一次，数好就不会错。"),
}

# ============ 岛2-12 关卡文案自动生成 ============
_SCENE = {
    1: "阳光海岸", 2: "琥珀群岛", 3: "赤沙之地", 4: "烈焰海岸",
    5: "荒野丛林", 6: "红岩深谷", 7: "冷岩隘口", 8: "清凉水域",
    9: "雪境群岛", 10: "苔原裂谷", 11: "绿升环礁", 12: "翡翠之冠",
}

def _analyze(code):
    """返回 (steps, has_loop, has_if, has_var)。steps 仅纯 go() 顺序代码时非空。"""
    lines = [l.strip() for l in code.split("\n") if l.strip()]
    has_loop = any(("for " in l or "while " in l) for l in lines)
    has_if = any("if " in l for l in lines)
    has_var = any(re.match(r"^[a-zA-Z_]\w*\s*=\s*", l) for l in lines)
    steps = []
    if not (has_loop or has_if or has_var):
        acc, ok = [], True
        for l in lines:
            m = re.match(r"^go\(['\"](\w+)['\"](?:\s*,\s*(\d+))?\)$", l)
            if not m:
                ok = False
                break
            d = m.group(1)
            n = int(m.group(2)) if m.group(2) else 1
            acc += [d] * n
        if ok:
            steps = acc
    return steps, has_loop, has_if, has_var

def _concept(kp):
    for key, c in [("hit", "hit"), ("spin", "spin"), ("zap", "zap"),
                   ("循环", "loop"), ("while", "loop"), ("条件", "if"),
                   ("比较", "if"), ("变量", "var"), ("参数", "move"), ("顺序", "move")]:
        if key in kp:
            return c
    return "move"

_THINK = {
    "move": ["先找一找：英雄在哪儿？目标在哪儿？", "想一想：先往哪边走，再往哪边走？", "一步一格，把顺序排好。"],
    "hit":  ["先看看：要敲的东西在哪个方向？", "用 hit 敲开它，再往前走。", "看清顺序：先敲还是先走。"],
    "zap":  ["zap 可以远程打，不用走太近。", "先打掉挡路的，再往前走。", "看清楚：别打到自己人。"],
    "spin": ["spin 能转着圈打一圈。", "先转到敌人那一边，再出手。", "看清方向，别转反了。"],
    "loop": ["找一找：哪几步在重复做？", "把重复的步骤放进循环里。", "循环的次数要写对。"],
    "if":   ["先看一看：旁边有什么？", "用 if 判断，看到了才动手。", "不同的情况，做不同的事。"],
    "var":  ["把要记的数，放进变量这个“小盒子”。", "变量能记住数，代码就不用重写。", "改一改变量的值，代码就跟着变。"],
}

_STORY_HOOK = {
    "move": "准备出发，走一走。",
    "hit": "要敲开路上的东西。",
    "zap": "要用电光远程打一打。",
    "spin": "要转着圈打一打。",
    "loop": "要学会让动作重复做。",
    "if": "要先看清楚再动手。",
    "var": "要学用小盒子记数。",
}

def gen_detail(slug, v, order, kp, trd):
    name = v["name"]
    code = v["code"]
    steps, has_loop, has_if, has_var = _analyze(code)
    c = _concept(kp)
    scene = _SCENE[order]
    trd = trd.replace("`", "")

    story = "小英雄来到%s，%s" % (scene, _STORY_HOOK[c])
    goal = trd if trd else ("指挥小英雄走到目标那里。" if c == "move" else "看清目标，动手完成任务。")

    if c == "move":
        if steps:
            dirs = {"right": "右", "down": "下", "up": "上", "left": "左"}
            route = "、".join(dirs.get(x, x) for x in steps)
            explain = "路线是：%s，按顺序一步一步走，就到目标了。" % route
        else:
            explain = "用数字告诉英雄走几步，按顺序走，就能到达目标。"
    elif c == "hit":
        explain = "用 hit 对准目标敲，敲完再走，一路敲过去就过关啦。"
    elif c == "zap":
        explain = "用 zap 远程电击，把目标都打掉，再往前走。"
    elif c == "spin":
        explain = "用 spin 转着圈打，把周围的敌人都打掉。"
    elif c == "loop":
        explain = "把重复的步骤放进循环，写对次数，动作就会自动重复很多遍。"
    elif c == "if":
        explain = "用 if 先看清楚再动手：条件对了就做，条件不对就跳过。"
    else:  # var
        explain = "用变量记住数，代码变短、也更好改。"

    return dict(story=story, goal=goal, steps=steps, think=_THINK[c], explain=explain)

# ============ 知识点 PPT 文案（自动生成） ============
# 每个概念的 slides 池：短标题 t + 图解 fig + 讲解文字 text + 宠物图 pet（干净文件名，不含 .png）。
# 主课每课取 3 张（按课号做种洗牌，保证相邻课不重复），复习课取全部。
# fig 类型：dir/seq/wrong/obj/long/turn/obstacle/square/num/hit/zap/spin/loop/if/var/cmp
# text 用老师口吻、语气有趣生动，方便上课照着讲。
_CONCEPT_SLIDES = {
    "move": [
        ("顺序", "seq", "代码是一步一步来的：先做什么、再做什么，排好队就不会乱。就像早上先穿袜子、再穿鞋。", "turtle"),
        ("四个方向", "dir", "上、下、左、右，就是地图上的四条路。认准方向，英雄才不会走丢。", "duck"),
        ("拐个弯", "turn", "路不会一直是直的，拐弯就是把两步接起来：先走到拐角，再换个方向。", "frog"),
        ("绕障碍", "obstacle", "前面有石头挡着？别硬撞，绕过去就行。先看看哪条路能走通。", "fox"),
        ("走方块", "square", "宝石围成了一个方块，绕着边走一圈就能全部收下。顺序对了，一个都不漏。", "cougar"),
        ("数字=走几步", "num", "go 后面加个数字，就是告诉英雄走几步。写 3 就是连走 3 格。", "wolf"),
        ("目标不只宝石", "obj", "有时目标是木筏、是红色的 X，不一定是宝石。先看清楚要去哪儿。", "pantera"),
        ("先做什么", "seq", "两件事摆在一起，谁先谁后很重要。先拿宝石、再去 X，顺序本身就是答案。", "turtle"),
        ("长路慢慢走", "long", "路越长越要数清楚：上几下、右几下，一步一格别心急。", "frog"),
    ],
    "hit": [
        ("敲一敲", "hit", "hit 就是敲。看见木箱、门、坏人，用 hit 敲开它们。", "mimic"),
        ("敲完再走", "seq", "先敲开路、再往前走，顺序是：敲、走、再敲、再走。", "turtle"),
        ("敲对方向", "dir", "敲之前先看清目标在哪个方向，对准了再出手，才不会敲空。", "fox"),
        ("敲开门", "hit", "门关着过不去？用 hit 敲一下，门就开了。", "mimic"),
        ("打坏人", "hit", "坏人在前面挡路，用 hit 敲它，把它打跑。", "tiger"),
        ("挑着打", "seq", "敌人多的时候不要慌，一次敲一个，挑着打更安全。", "cougar"),
        ("血量与小心", "if", "敲之前先看看自己的血：血多就上，血少就躲一躲。", "polar-bear"),
        ("强化自己", "num", "先把自己变强、再出手，打起来更轻松，也不怕挨打。", "tiger"),
        ("一次一个", "seq", "别一次打一群，一次瞄准一个，稳扎稳打最靠谱。", "rat"),
    ],
    "zap": [
        ("远远地打", "zap", "zap 是远程电击，隔得远也能打，不用走近，安全又省事。", "phoenix"),
        ("电它", "hit", "看见目标，一道电光过去就搞定，又快又准。", "phoenix"),
        ("后退", "dir", "打之前先后退一步，拉开距离再出手，更安全。", "raven"),
        ("打靶", "zap", "远处有靶子？用 zap 瞄准，一下一个准。", "fire-elemental"),
        ("炸药", "if", "有炸药要小心，先判断一下再打，别把自己炸到。", "phoenix"),
        ("连锁", "seq", "一个接一个，电光连成一片，连锁反应威力大。", "fire-elemental"),
        ("后退 · 引诱", "dir", "先退后、把敌人引过来，再出手，一举拿下。", "raven"),
        ("瞄准", "zap", "zap 也要瞄得准，方向对了才能打中，别浪费电光。", "duck"),
        ("电王", "zap", "把 zap 用熟，你就是远程电击小能手。", "phoenix"),
    ],
    "spin": [
        ("转一圈", "spin", "spin 就是转一圈，把身边的敌人都打到。", "yeti"),
        ("转着打", "hit", "转起来打，四面八方都能照顾到，一个都跑不掉。", "polar-bear"),
        ("转对方向", "dir", "转之前想清楚，往哪边转才能打到敌人。", "yeti"),
        ("十字路口", "dir", "站在十字路口，转一圈就能打到四条路。", "tiger"),
        ("龙卷风", "spin", "转得够快就像龙卷风，一路扫过去，挡都挡不住。", "yeti"),
        ("综合转", "seq", "先转再走、或者先走再转，顺序安排好了才顺。", "polar-bear"),
        ("转着闯关", "spin", "一路转、一路走，把路上的敌人都清掉。", "tiger"),
        ("别转反", "dir", "方向别转反啦，转错方向就打不到目标，白忙一场。", "fox"),
        ("转圈高手", "spin", "多练几次，你也能转得又快又准。", "yeti"),
    ],
    "loop": [
        ("重复做", "loop", "一样的事做很多遍，写一遍再让它循环，省事又不出错。", "dragonling"),
        ("循环几次", "num", "循环要写对次数：想走 3 次，就循环 3 遍。", "dragonling"),
        ("循环抓宝石", "loop", "宝石排成一排？用循环一颗一颗收，手不酸。", "griffin"),
        ("清路", "loop", "路上障碍多，循环一路敲过去，很快就能清干净。", "griffin"),
        ("写循环", "loop", "把重复的步骤圈起来、放进循环里，写一遍顶十遍。", "raven"),
        ("循环对决", "seq", "先循环走、再循环打，循环套循环，威力翻倍。", "dragonling"),
        ("循环的位置", "seq", "循环放在前面还是后面，结果会不一样，要想清楚再放。", "griffin"),
        ("双循环", "loop", "一个循环里面还能再放一个循环，像俄罗斯套娃。", "raven"),
        ("循环王", "loop", "把循环用熟，再复杂的关卡也难不倒你。", "dragonling"),
    ],
    "if": [
        ("如果…就…", "if", "if 就是如果：看到宝石，就去拿；没看到，就跳过。", "fox"),
        ("看清楚再做", "if", "先看清楚旁边有什么，再决定怎么做，不急着出手。", "fox"),
        ("等于/不等于", "cmp", "== 是等于、!= 是不等于，用来比一比两样东西是不是一样。", "raven"),
        ("抬头看", "dir", "抬头看看上面有没有目标，看见了再动手。", "duck"),
        ("视野", "if", "英雄能看多远？在视野内的才动手，看不见的先等等。", "fox"),
        ("全看见", "if", "把四周都看清楚，再做出最好的选择，稳稳过关。", "raven"),
        ("比较大小", "cmp", "大于、小于，比一比就知道该往哪边走。", "polar-bear"),
        ("量距离", "cmp", "量一量离目标有多远，再决定走几步，不多不少。", "turtle"),
        ("如果王", "if", "if 用得好，各种情况都能应对，判断力满分。", "fox"),
    ],
    "var": [
        ("小盒子", "var", "变量就像一个小盒子，能把数字装进去、记下来。", "pugicorn"),
        ("记步数", "num", "把要走的步数装进变量，代码就不用一遍遍重写。", "pugicorn"),
        ("记下来", "var", "给数字起个名字，下次直接用名字，不用再想一遍。", "mimic"),
        ("设步数", "var", "先设好步数、再用变量，想改的时候改一处就行。", "pugicorn"),
        ("装名字", "num", "变量能装数字，也能给数字起个好记的名字。", "rat"),
        ("看和记", "if", "先看清楚、再记下来，用的时候直接拿，很方便。", "pugicorn"),
        ("改一改", "var", "变量的值可以改，改一次，代码就跟着变。", "mimic"),
        ("存钱罐", "var", "变量像存钱罐，存进去、取出来，都装在里面。", "pugicorn"),
        ("变量达人", "var", "把变量用熟，代码又短又清楚，一眼就看懂。", "mimic"),
    ],
}

def _slide(t, fig, text, d=None):
    s = dict(t=t, fig=fig, text=text)
    if d is not None:
        s["d"] = d
    return s

def _goals(order, c):
    prog = KC.CONCEPT_GOAL[c]
    yw, sx = KC.UNIT_GOAL[order]
    ab = KC.UNIT_ABILITIES[order]
    return ["编程：" + prog, "语文：" + yw, "数学：" + sx, "能力：" + "、".join(ab)]

def gen_knowledge():
    kn = {}
    for order, lessons in LESSONS.items():
        c = _concept(lessons[0][2])
        pool = _CONCEPT_SLIDES[c]
        n = len(pool)
        yw_pool = KC.UNIT_CHINESE[order]
        sx_pool = KC.UNIT_MATH[order]
        nyw, nsx = len(yw_pool), len(sx_pool)
        ab = KC.UNIT_ABILITIES[order]
        for i, (lid, title, lkp, slugs) in enumerate(lessons):
            # 编程知识点：按顺序窗口取 5 张，第一课取最基础的（如第一课含「四个方向」）
            start = (i * 2) % n
            code = [_slide(pool[(start + j) % n][0], pool[(start + j) % n][1], pool[(start + j) % n][2]) for j in range(5)]
            # 语文 / 数学：每课取 2 张，按课号错开，避免相邻课重复
            yw = [yw_pool[(i * 2 + j) % nyw] for j in range(2)]
            sx = [sx_pool[(i * 2 + j) % nsx] for j in range(2)]
            kn[lid] = dict(
                goals=_goals(order, c),
                abilities=ab,
                code=code,
                chinese=[_slide(*s) for s in yw],
                math=[_slide(*s) for s in sx],
            )
    # 复习课：本岛概念全部 slides 汇总 + 全部语文/数学
    for order in range(1, 13):
        c = _concept(LESSONS[order][0][2])
        pool = _CONCEPT_SLIDES[c]
        kn[REVIEW[order][0]] = dict(
            goals=_goals(order, c),
            abilities=KC.UNIT_ABILITIES[order],
            code=[_slide(t, f, x) for t, f, x, _ in pool],
            chinese=[_slide(*s) for s in KC.UNIT_CHINESE[order]],
            math=[_slide(*s) for s in KC.UNIT_MATH[order]],
        )
    return kn

KNOWLEDGE = gen_knowledge()

# ============ 课堂练习生成 ============
_ACT = {
    "move": ("🚶", "走"), "hit": ("👊", "敲"), "zap": ("⚡", "电"),
    "spin": ("🌀", "转"), "loop": ("🔁", "循环"), "if": ("🤔", "判断"), "var": ("📦", "变量"),
}
_ALL_ACTIONS = ["🚶", "👊", "⚡", "🌀", "🔁", "🤔", "📦"]

def _bfs_unique(grid):
    """grid 3x3 list[str]，'H'英雄 'G'宝石 '#'墙 '.'空地。返回 (最短距离, 最短路径条数)。"""
    from collections import deque
    R = C = 3
    start = end = None
    for r in range(R):
        for c in range(C):
            if grid[r][c] == "H":
                start = (r, c)
            elif grid[r][c] == "G":
                end = (r, c)
    dist = {start: 0}
    ways = {start: 1}
    q = deque([start])
    while q:
        r, c = q.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] != "#":
                nd = dist[(r, c)] + 1
                if (nr, nc) not in dist:
                    dist[(nr, nc)] = nd
                    ways[(nr, nc)] = ways[(r, c)]
                    q.append((nr, nc))
                elif dist[(nr, nc)] == nd:
                    ways[(nr, nc)] += ways[(r, c)]
    return dist.get(end, 10 ** 9), ways.get(end, 0)

def _transforms(g):
    """返回 g 的 8 种对称（旋转+镜像）。"""
    out = [g]
    for _ in range(3):
        g = [list(row) for row in zip(*g[::-1])]
        out.append(g)
    for base in list(out):
        out.append([row[::-1] for row in base])
    return out

def _emoji_grid(g):
    return [["🦸" if c == "H" else "💎" if c == "G" else "🪨" if c == "#" else "" for c in row] for row in g]

def _move_question(rnd, kind):
    """生成单道移动题。kind: 0=pick方向 1=pickseq 2=seq寻路"""
    if kind == 0:
        dirs = [("right", "→", "右"), ("down", "↓", "下"), ("up", "↑", "上"), ("left", "←", "左")]
        di = rnd.randrange(4)
        dname, dglyph, dcn = dirs[di]
        gem = {"right": [1, 2], "down": [2, 1], "up": [0, 1], "left": [1, 0]}[dname]
        g1 = [["", "", ""], ["", "", ""], ["", "", ""]]
        g1[1][1] = "🦸"; g1[gem[0]][gem[1]] = "💎"
        return dict(type="pick", grid=g1, prompt="点一个箭头，让英雄走到宝石",
                    options=["→", "↑", "↓", "←"], correct=["→", "↑", "↓", "←"].index(dglyph),
                    good="对啦！宝石在英雄的%s边，要往%s走。" % (dcn, dcn),
                    bad="再想想：宝石在英雄的哪一边？")
    if kind == 1:
        base = [["H", "#", "."], [".", "G", "."], [".", ".", "."]]
        t2 = _transforms(base)[rnd.randrange(8)]
        return dict(type="pickseq", grid=_emoji_grid(t2), prompt="哪条路能走到宝石？（有石头挡着）",
                    options=[["d", "r"], ["r", "d"]], correct=0,
                    good="对啦！先往下、再往右，正好到宝石。",
                    bad="这条路第一步就撞石头啦，换一条试试。")
    bases = [
        [["H", ".", "#"], ["#", ".", "G"], ["#", "#", "#"]],
        [["H", "#", "."], [".", ".", "."], ["#", "#", "G"]],
    ]
    for base in bases:
        for t in _transforms(base):
            d, w = _bfs_unique(t)
            if d >= 2 and w == 1:
                return dict(type="seq", grid=_emoji_grid(t),
                            prompt="按顺序点箭头，把英雄送到宝石（别撞石头）",
                            good="太棒了！顺序排对了，拿到宝石啦！")
    t = bases[0]
    return dict(type="seq", grid=_emoji_grid(t),
                prompt="按顺序点箭头，把英雄送到宝石（别撞石头）",
                good="太棒了！顺序排对了，拿到宝石啦！")

def _move_quiz(lid, seed):
    import random
    rnd = random.Random(seed)
    return [_move_question(rnd, 0), _move_question(rnd, 1), _move_question(rnd, 2),
            _move_question(rnd, 0), _move_question(rnd, 2)]

# 每个概念六问：看到目标→选对动作（emoji 版，不识字也能做），主课取 3 题、考试取 6 题
_CONCEPT_QS = {
    "move": [
        ("💎", "宝石就在前面，用哪个动作走过去？", "🚶", "对啦！用 go 走。", "走路选 🚶。"),
        ("⭐", "想去拿星星，用哪个动作？", "🚶", "对啦！走过去拿。", "走过去选 🚶。"),
        ("🏁", "要到终点，用哪个动作？", "🚶", "对啦！走就能到。", "走选 🚶。"),
        ("👣", "一步一格往前走，用哪个动作？", "🚶", "对啦！go 就是走。", "走选 🚶。"),
        ("🛣️", "沿着路走，用哪个动作？", "🚶", "对啦！沿着路走。", "走选 🚶。"),
        ("🎁", "去捡礼物，用哪个动作？", "🚶", "对啦！走过去捡。", "走选 🚶。"),
    ],
    "hit": [
        ("📦", "看到木箱挡路，用哪个动作敲开它？", "👊", "对啦！用 hit 敲开木箱。", "hit 是「敲」，再想想用哪个。"),
        ("👾", "坏人在前面，用哪个动作打它？", "👊", "对啦！用 hit 打坏人。", "打坏人是「敲」，选 👊。"),
        ("🚪", "门关着，用哪个动作打开？", "👊", "对啦！用 hit 敲开门。", "开门要用「敲」哦。"),
        ("🧱", "墙挡住路，用哪个动作敲掉？", "👊", "对啦！hit 能敲掉障碍。", "敲障碍选 👊。"),
        ("🐜", "虫子在旁边，用哪个动作打？", "👊", "对啦！用 hit 打虫子。", "打虫子要「敲」哦。"),
        ("🦀", "螃蟹爬过来，用哪个动作？", "👊", "对啦！hit 敲螃蟹。", "敲螃蟹选 👊。"),
        ("🪵", "木头挡在路中间，用哪个动作敲碎它？", "👊", "对啦！hit 敲碎木头。", "敲东西选 👊。"),
        ("🗿", "石像挡住去路，用哪个动作敲开？", "👊", "对啦！hit 敲开石像。", "敲石头选 👊。"),
        ("🏰", "城堡大门锁着，用哪个动作敲开？", "👊", "对啦！hit 敲开大门。", "开门要敲哦。"),
        ("👹", "大怪物冲过来，用哪个动作打？", "👊", "对啦！hit 打怪物。", "打怪物选 👊。"),
    ],
    "zap": [
        ("🎯", "远处有目标，用哪个动作打它？", "⚡", "对啦！用 zap 远程电击。", "打远处要「电」，选 ⚡。"),
        ("🕳️", "隔着大坑打过去，用哪个动作？", "⚡", "对啦！zap 能隔着坑打。", "隔空打要用「电」哦。"),
        ("👾", "目标离得远，用哪个动作最方便？", "⚡", "对啦！zap 不用走近就能打。", "远程攻击选 ⚡。"),
        ("🐔", "远处有只鸡，用哪个动作打？", "⚡", "对啦！zap 能电到远处的鸡。", "远程打鸡选 ⚡。"),
        ("🎈", "天上飞的目标，用哪个动作？", "⚡", "对啦！zap 能打到飞着的目标。", "打飞的选 ⚡。"),
        ("🪨", "隔着石头打，用哪个动作？", "⚡", "对啦！zap 隔空也能打。", "隔空打选 ⚡。"),
        ("🐍", "蛇在远处，用哪个动作远程打？", "⚡", "对啦！zap 远程电蛇。", "远程打选 ⚡。"),
        ("🦇", "蝙蝠在天上飞，用哪个动作打？", "⚡", "对啦！zap 电到天上的蝙蝠。", "打飞的目标选 ⚡。"),
        ("🎲", "远处的靶子，用哪个动作瞄准打？", "⚡", "对啦！zap 瞄准远程打。", "远程瞄准选 ⚡。"),
        ("🕸️", "隔着一张网打过去，用哪个？", "⚡", "对啦！zap 隔空也能打。", "隔空打选 ⚡。"),
    ],
    "spin": [
        ("🌀", "身边一圈都是敌人，用哪个动作？", "🌀", "对啦！用 spin 转着圈打。", "一圈敌人要「转」，选 🌀。"),
        ("👾", "四面八方都有怪，用哪个动作打？", "🌀", "对啦！spin 转一圈全打掉。", "转圈打选 🌀。"),
        ("🔃", "想一次打一圈，用哪个动作？", "🌀", "对啦！spin 转起来打一圈。", "打一圈要「转」哦。"),
        ("💫", "转一圈打周围的怪，用哪个？", "🌀", "对啦！spin 转起来。", "转圈选 🌀。"),
        ("🪐", "把自己转起来打一圈，用哪个？", "🌀", "对啦！用 spin。", "转选 🌀。"),
        ("🎠", "像转盘一样转着打，用哪个？", "🌀", "对啦！spin 转圈打。", "转圈选 🌀。"),
        ("🌪️", "想卷起一阵风打一圈，用哪个？", "🌀", "对啦！spin 转出龙卷风。", "转一圈选 🌀。"),
        ("⚔️", "四面都有敌人，用哪个一次打一圈？", "🌀", "对啦！spin 转圈全打。", "转圈打选 🌀。"),
        ("🎡", "像摩天轮一样转着打，用哪个？", "🌀", "对啦！spin 转起来。", "转选 🌀。"),
        ("🛞", "把轮子转起来打一圈，用哪个？", "🌀", "对啦！spin 转轮子打。", "转圈选 🌀。"),
    ],
    "loop": [
        ("💎💎💎", "宝石好多颗，想重复捡，用哪个？", "🔁", "对啦！用循环重复捡。", "重复做要「循环」，选 🔁。"),
        ("🔢", "一样的动作做好多遍，用哪个？", "🔁", "对啦！循环能让动作重复。", "做好多遍要「循环」哦。"),
        ("📜", "不想一遍遍写，用哪个让代码重复？", "🔁", "对啦！循环最省事。", "省事就用「循环」🔁。"),
        ("🎵", "副歌重复唱，代码用什么重复？", "🔁", "对啦！循环像副歌。", "重复选 🔁。"),
        ("🍪", "做 10 块一样的饼干，用哪个？", "🔁", "对啦！循环重复做。", "重复做选 🔁。"),
        ("🪜", "一层层爬楼梯，用哪个重复？", "🔁", "对啦！循环重复爬。", "重复选 🔁。"),
        ("🍩", "做 10 个一样的甜甜圈，用哪个重复？", "🔁", "对啦！循环重复做。", "重复选 🔁。"),
        ("🚂", "火车一节节车厢重复接，用哪个？", "🔁", "对啦！循环像一节节车厢。", "重复接选 🔁。"),
        ("🧱", "一砖一砖重复砌墙，用哪个？", "🔁", "对啦！循环重复砌。", "重复砌选 🔁。"),
        ("📅", "每天重复做早操，代码用什么？", "🔁", "对啦！循环像每天做操。", "每天重复选 🔁。"),
    ],
    "if": [
        ("👀", "先看清楚再决定，用哪个？", "🤔", "对啦！用 if 先判断再动手。", "先看再决定是「判断」，选 🤔。"),
        ("🚦", "看到了才动手，用哪个？", "🤔", "对啦！if 是「如果…就…」。", "如果就做，选 🤔。"),
        ("🔀", "不同情况做不同事，用哪个？", "🤔", "对啦！if 能分情况。", "分情况用「判断」哦。"),
        ("🌧️", "下雨就带伞，用哪个判断？", "🤔", "对啦！if 判断下雨。", "判断选 🤔。"),
        ("🚪", "是门才开，用哪个判断？", "🤔", "对啦！if 先看是不是门。", "判断选 🤔。"),
        ("🍎", "是苹果才吃，用哪个判断？", "🤔", "对啦！if 判断苹果。", "判断选 🤔。"),
        ("🔍", "先看清楚再决定，用哪个？", "🤔", "对啦！if 先看再决定。", "先看再决定选 🤔。"),
        ("🦁", "是狮子才躲开，用哪个判断？", "🤔", "对啦！if 判断是不是狮子。", "判断选 🤔。"),
        ("🧸", "是玩具才捡，用哪个判断？", "🤔", "对啦！if 判断玩具。", "判断选 🤔。"),
        ("🌙", "天黑就回家，用哪个判断？", "🤔", "对啦！if 判断天黑。", "判断选 🤔。"),
    ],
    "var": [
        ("🔢", "想记住一个数，用哪个？", "📦", "对啦！变量像小盒子，能记数。", "记数要「变量」，选 📦。"),
        ("📦", "把数字装进小盒子，用哪个？", "📦", "对啦！变量就是小盒子。", "小盒子就是「变量」📦。"),
        ("👣", "代码要记走几步，用哪个？", "📦", "对啦！变量帮你记住步数。", "记步数要「变量」哦。"),
        ("🏷️", "给数字贴个名字，用哪个？", "📦", "对啦！变量给数起名字。", "起名字选 📦。"),
        ("🧺", "把东西收进篮子记着，用哪个？", "📦", "对啦！变量像篮子。", "记着选 📦。"),
        ("💰", "存钱进小猪罐，用哪个？", "📦", "对啦！变量像存钱罐。", "存起来选 📦。"),
        ("🪙", "把金币数存起来，用哪个？", "📦", "对啦！变量存金币数。", "存数选 📦。"),
        ("📏", "记住一段长度，用哪个？", "📦", "对啦！变量记长度。", "记数选 📦。"),
        ("🎒", "把东西放进书包记着，用哪个？", "📦", "对啦！变量像书包。", "记着选 📦。"),
        ("🧮", "算盘上的数先记下来，用哪个？", "📦", "对啦！变量先记数。", "记数选 📦。"),
    ],
}

def _make_pickact(target, prompt, correct, good, bad, rnd):
    distractors = [a for a in _ALL_ACTIONS if a != correct]
    rnd.shuffle(distractors)
    opts = [correct] + distractors[:3]
    rnd.shuffle(opts)
    return dict(type="pickact", target=target, prompt=prompt,
                options=opts, correct=opts.index(correct), good=good, bad=bad)

def _concept_quiz(lid, c, seed):
    import random
    rnd = random.Random(seed)
    qs = list(_CONCEPT_QS[c])
    rnd.shuffle(qs)
    return [_make_pickact(target, prompt, correct, good, bad, rnd) for target, prompt, correct, good, bad in qs[:5]]

def gen_exam_quiz(c, seed, n=10):
    import random
    rnd = random.Random(seed)
    if c == "move":
        return [_move_question(rnd, i % 3) for i in range(n)]
    pool = list(_CONCEPT_QS[c])
    rnd.shuffle(pool)
    out = [_make_pickact(target, prompt, correct, good, bad, rnd) for target, prompt, correct, good, bad in pool[:6]]
    for _ in range(n - 6):
        out.append(_move_question(rnd, 0))
    return out

def gen_final_quiz(seed):
    import random
    rnd = random.Random(seed)
    out = []
    for c in ["move", "hit", "zap", "spin", "loop", "if", "var"]:
        target, prompt, correct, good, bad = rnd.choice(_CONCEPT_QS[c])
        out.append(_make_pickact(target, prompt, correct, good, bad, rnd))
    for _ in range(3):
        out.append(_move_question(rnd, 0))
    return out

def gen_quizzes():
    quizzes = {}
    for order, lessons in LESSONS.items():
        for lid, title, lkp, slugs in lessons:
            c = _concept(lkp)
            if c == "move":
                quizzes[lid] = _move_quiz(lid, order * 100 + len(quizzes))
            else:
                quizzes[lid] = _concept_quiz(lid, c, order * 100 + len(quizzes))
    for order in range(1, 13):
        c = _concept(LESSONS[order][0][2])
        quizzes[EXAM[order][0]] = gen_exam_quiz(c, 9000 + order)
    quizzes[FINAL[0]] = gen_final_quiz(7777)
    return quizzes

QUIZZES = gen_quizzes()

# ============ 生成 ============
no2slug = {}
for s, v in ans.items():
    no2slug[v["no"]] = s

# slug -> 课号（供关卡页反查、搜索定位）
lesson_of = {}
for order, lessons in LESSONS.items():
    for lid, title, lkp, slugs in lessons:
        for s in slugs:
            lesson_of[s] = lid

# 岛 -> 主关卡 slug（按 no 顺序）
start = 1
island_slugs = {}
for isl in islands:
    n = int(isl["portal"]["count"].split("/")[1])
    slugs = [no2slug[no] for no in range(start, start + n)]
    island_slugs[isl["order"]] = slugs
    start += n

def jsq(s):
    return json.dumps(s, ensure_ascii=False)

out = []
out.append("window.JUNIOR = {")
out.append("  brand: '扣哒启蒙',")
out.append("  brandSub: '计算思维启蒙 · 教师教学中心',")
out.append("  islands: [")

for isl in islands:
    order = isl["order"]
    color, soft, icon = COLORS[order]
    lessons = LESSONS[order]
    out.append("    {")
    out.append("      order: %d, slug: %s, en: %s, zh: %s," % (order, jsq(isl["slug"]), jsq(isl["en"]), jsq(isl["zh"])))
    out.append("      kp: %s, kpDesc: %s," % (jsq(isl["kp"]), jsq(isl["kp"].split("（")[0] if "（" in isl["kp"] else isl["kp"])))
    # 知识点描述：islands.json 的 kp 是 "顺序（把代码步骤排对先后）"
    kp_full = isl["kp"]
    kp_short = kp_full.split("（")[0] if "（" in kp_full else kp_full
    kp_desc = kp_full.split("（")[1].rstrip("）") if "（" in kp_full else ""
    out.append("      color: %s, colorSoft: %s, icon: %s," % (jsq(color), jsq(soft), jsq(icon)))
    out.append("      lessons: [")
    for lid, title, lkp, slugs in lessons:
        out.append("        { id: %s, title: %s, kp: %s, levels: %s, ready: true, type: 'level' }," % (jsq(lid), jsq(title), jsq(lkp), jsq(slugs)))
    rid, rtitle = REVIEW[order]
    out.append("        { id: %s, title: %s, kp: '复习', levels: [], ready: true, type: 'review' }," % (jsq(rid), jsq(rtitle)))
    eid, etitle = EXAM[order]
    out.append("        { id: %s, title: %s, kp: '考试', levels: [], ready: true, type: 'exam' }," % (jsq(eid), jsq(etitle)))
    out.append("      ]")
    out.append("    },")
out.append("  ],")
out.append("  finalExam: { id: %s, title: %s, type: 'final' }," % (jsq(FINAL[0]), jsq(FINAL[1])))
out.append("  courseCount: %d," % (sum(len(LESSONS[o]) for o in LESSONS) + 12 + 12 + 1))

# levels 全量
out.append("  levels: {")
for isl in islands:
    order = isl["order"]
    for s in island_slugs[order]:
        v = ans[s]
        trd = tr.get(s, {}).get("d", "").replace("`", "")
        detail = ISLAND1_DETAIL.get(s) or gen_detail(s, v, order, isl["kp"], trd)
        rec = dict(no=v["no"], name=v["name"], code=v["code"], island=order,
                   desc=trd, lesson=lesson_of.get(s, ""))
        rec["story"] = detail["story"]
        rec["goal"] = detail["goal"]
        rec["steps"] = detail["steps"]
        rec["think"] = detail["think"]
        rec["explain"] = detail["explain"]
        out.append("    %s: %s," % (jsq(s), jsq(rec)))
out.append("  },")

# knowledge
out.append("  knowledge: %s," % jsq(KNOWLEDGE))
out.append("  quizzes: %s," % jsq(QUIZZES))
out.append("  lessonOf: %s," % jsq(lesson_of))
out.append("  img: function(islandOrder, slug, kind){ var n = islandOrder < 10 ? '0'+islandOrder : ''+islandOrder; return 'assets/island-'+n+'/'+slug+'-'+kind+'.png'; },")
out.append("  flatLevels: function(){ var r=[]; var self=this; this.islands.forEach(function(is){ is.lessons.forEach(function(l){ l.levels.forEach(function(s){ var v=self.levels[s]; if(v) r.push({slug:s, level:v, island:is, lesson:l}); }); }); }); return r; },")
out.append("};")

with io.open(ROOT + "/junior/data.js", "w", encoding="utf-8") as f:
    f.write("\n".join(out))
print("written data.js, islands=%d, levels=%d" % (len(islands), len(ans)))

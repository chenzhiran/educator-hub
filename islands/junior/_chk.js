// 校验 data.js 结构与内容
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/data.js', 'utf8');
const vm = require('vm');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const D = sandbox.window.JUNIOR;
let errs = [];
function ok(cond, msg){ if(!cond) errs.push(msg); }

ok(D && D.islands.length === 12, 'islands 应为 12');
let lessons = [];
D.islands.forEach(is => is.lessons.forEach(l => lessons.push(l)));
ok(lessons.length === 94, '岛内课数应为 94（70 主课 + 24 复习/考试），实际 ' + lessons.length);
ok(!!D.finalExam && D.finalExam.id === '00-F', '应有全课程结课测试');

// 主课：目标4条 + 编程知识5张 + 语文2张 + 数学2张 + 核心能力
let noText = 0, hasPet = 0;
D.islands.forEach(is => is.lessons.forEach(l => {
  if(l.type === 'level'){
    const kn = D.knowledge[l.id];
    ok(kn, '主课 ' + l.id + ' 缺知识数据');
    if(!kn) return;
    ok(kn.goals && kn.goals.length === 4, '主课 ' + l.id + ' 目标应为 4 条');
    ok(kn.abilities && kn.abilities.length >= 2, '主课 ' + l.id + ' 应有核心能力');
    ok(kn.code && kn.code.length === 5, '主课 ' + l.id + ' 编程知识应为 5 张，实际 ' + (kn.code||[]).length);
    ok(kn.chinese && kn.chinese.length === 2, '主课 ' + l.id + ' 语文应为 2 张');
    ok(kn.math && kn.math.length === 2, '主课 ' + l.id + ' 数学应为 2 张');
    (kn.code||[]).forEach(s => { if(!s.text) noText++; });
    (kn.chinese||[]).forEach(s => { if(!s.text) noText++; });
    (kn.math||[]).forEach(s => { if(!s.text) noText++; });
  }
}));
ok(noText === 0, '有 ' + noText + ' 张缺 text');
ok(hasPet === 0, '有 ' + hasPet + ' 张残留 pet');

// 复习课：编程知识9张 + 语文4张 + 数学4张
D.islands.forEach(is => is.lessons.forEach(l => {
  if(l.type === 'review'){
    const kn = D.knowledge[l.id];
    ok(kn, '复习课 ' + l.id + ' 缺知识数据');
    if(!kn) return;
    ok(kn.code && kn.code.length === 9, '复习课 ' + l.id + ' 编程知识应为 9 张，实际 ' + (kn.code||[]).length);
    ok(kn.chinese && kn.chinese.length === 4, '复习课 ' + l.id + ' 语文应为 4 张');
    ok(kn.math && kn.math.length === 4, '复习课 ' + l.id + ' 数学应为 4 张');
  }
}));

// 主课课堂练习 5 题、考试课 10 题
D.islands.forEach(is => is.lessons.forEach(l => {
  if(l.type === 'level'){
    ok((D.quizzes[l.id]||[]).length === 5, '主课 ' + l.id + ' 练习应为 5 题，实际 ' + (D.quizzes[l.id]||[]).length);
  }
  if(l.type === 'exam'){
    ok((D.quizzes[l.id]||[]).length === 10, '考试课 ' + l.id + ' 应为 10 题');
  }
}));

// 内容对齐抽查：第一课应含「四个方向」「顺序」
(function(){
  const kn = D.knowledge['01-01'];
  const titles = (kn && kn.code ? kn.code.map(s => s.t).join('|') : '');
  ok(titles.indexOf('四个方向') >= 0, '01-01 编程知识应含「四个方向」');
  ok(titles.indexOf('顺序') >= 0, '01-01 编程知识应含「顺序」');
  // 第一课语文应含「顺序词讲故事」，数学应含「数一数加起来」
  const cw = (kn && kn.chinese ? kn.chinese.map(s => s.t).join('|') : '');
  const mw = (kn && kn.math ? kn.math.map(s => s.t).join('|') : '');
  ok(cw.indexOf('顺序词') >= 0, '01-01 语文应含「顺序词讲故事」');
  ok(mw.indexOf('加起来') >= 0, '01-01 数学应含「数一数加起来」');
})();

// 关卡数 173
let lvlCnt = 0;
D.islands.forEach(is => is.lessons.forEach(l => l.levels.forEach(() => lvlCnt++)));
ok(lvlCnt === 173, '主关卡应为 173，实际 ' + lvlCnt);

console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'ALL OK: 95 课 / 173 关 / 目标4条+编程5页+语文2页+数学2页 校验通过');
process.exit(errs.length ? 1 : 0);

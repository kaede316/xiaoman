'use strict';
// 题目编号是匹配规则与页面之间的约定。保留选项原值，跳过用 null。
const frequency = ['没有','偶尔几天','一半以上的日子','几乎每天','说不清'];
const intervals = ['0 天','1～6 天','7～11 天','12～14 天',''];
const frequencyHint = '过去两周，有多少天你有这样的感受？';
function daily(id, label, title, hint = frequencyHint) {
  return {id, label, title, hint, options:frequency, intervals};
}

const questions = [
  daily('Q01','当下感受','做以前喜欢的事时，我还能感到有趣。','过去两周，有多少天是这样？如果没机会做，可以跳过。'),
  daily('Q02','当下感受','生活里有些小事让我觉得开心。'),
  daily('Q03','未来期待','想到接下来几天，我有一点盼头。'),
  daily('Q04','未来期待','有想做的事，但我找不到合适的时间。'),
  daily('Q05','现实压力','我担心收入或必要开销。'),
  daily('Q06','现实压力','工作或家庭里的事情让我一直绷着。'),
  daily('Q07','休息','休息时，我觉得自己在浪费时间。'),
  daily('Q08','休息','留出空闲后，我能逐渐放松下来。','过去两周，有多少天是这样？如果没有空闲，可以跳过。'),
  daily('Q09','情感连接','我能找到一个愿意听我说话的人。'),
  daily('Q10','情感连接','即使身边有人，我也觉得孤单。'),
  daily('Q11','自主选择','我能留一点时间，做自己想做的事。'),
  daily('Q12','自主选择','我的一天几乎都在完成别人需要我做的事。'),
  {id:'Q13',label:'你的选择', title:'最近，你最想减轻哪方面的负担？',
   hint:'选一件此刻最在意的事就好。', multipleColumns:true, keepTogether:'减轻',
   options:['经济或工作','休息','人际关系','缺少盼头','自己的时间','其他','暂时没有','说不清'],
   topics:['work','rest','connection','hope','time','other','fine',null]},
  {id:'Q14',label:'日常生活',title:'最近的状态对吃饭、睡觉、工作或照顾自己有多大影响？',
   hint:'回想过去两周，哪些日常的事做起来比平时费劲？',
   options:['没有','有一点','比较明显','很大','说不清']},
  {id:'Q15',label:'安全',title:'过去两周，你有没有过希望自己不再醒来，或想伤害自己、结束生命的念头？',
   hint:'可以跳过。选择「有」或「说不清」会先看到支持信息。这里没有人实时接收回答。',
   options:['有','没有','说不清']}
];
const questionById = Object.fromEntries(questions.map(q => [q.id, q]));
const safetyIndex = questions.findIndex(q => q.id === 'Q15');
const needsSupport = answer => answer === 0 || answer === 2;
const needsAppointment = answer => answer === 2 || answer === 3;

// 渲染反馈时再生成独立的编号映射。区分没有、跳过和不确定。
function byQuestion(values) {
  return Object.fromEntries(questions.map(({id}, i) => [id, values[i] ?? null]));
}

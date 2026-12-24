'use strict';
// 只从有效回答选择观察，不求总分。每条文案都带参与匹配的题号。
const focusOnly = {
  work: ['先理清最挂心的一件事','你想先减轻经济或工作上的压力。','如果是开销，先确认最近一笔必要支出的日期和金额。如果是工作，试着问一句「这两件事，哪件需要先做？」'],
  rest: ['给休息留一点位置','你把休息选作了眼下最想照顾的事。','挑一件可以留到明天的事。空出的十分钟，用来听听歌、坐一会儿，或者什么都不做。'],
  connection: ['找个人说说话','你想先照顾自己在人际关系里的感受。','如果有合适的人，可以试着说「我今天有点累，能听我说十分钟吗？先不用帮我想办法。」也可以先写给自己看。'],
  hope: ['从一点点好奇开始','你想先聊聊最近少了些盼头的感觉。','有一件你还愿意试一次的事吗？一首没听完的歌、附近没走过的路都可以。今天想不到也没关系。'],
  time: ['留一个自己能做主的时刻','你希望能有些时间留给自己。','下一次排日程时，先给自己留一小段空白。到时候再决定怎么用。'],
  other: ['从自己的话开始','列出的几项没能说清你最在意的事。','如果愿意，试着在纸上补完「这周我希望少操心的一件事是……」这句话。纸留给自己就好。'],
  fine: ['按自己的节奏来','你目前没有特别想先减轻的负担。','今天不需要给自己添任务。可以停在这里，也可以读一篇漫画。'],
  unknown: ['暂时不下结论','这次还没有足够的回答来整理具体建议。','可以再看看自己的回答，也可以就停在这里。说不清楚也没关系。']
};
const littleTime = '可以先选一件只要五分钟就能开始的事，看看这周有没有一个可行的空档。没有空档，也可以找人商量分担一件事。';
const easierStart = '先想想上一次做起来还不错的事。挑最轻松的一小步，比如打开那本书读一页，不必要求自己读完。';
const conversation = '身边有合适的人时，可以试试这句话「我想说说这两天发生的事。你能先听一听，等我说完再给建议吗？」';
const anotherWay = '可以在纸上写下最想让人听见的一句话。如果暂时找不到合适的人，点「寻求帮助」看看其他支持方式。';

function suggest(a) {
  const focus = questionById.Q13.topics[a.Q13] ?? null;
  // 没有选项、说不清和跳过均不满足下面的频次条件。
  const often = id => a[id] === 2 || a[id] === 3;
  const rare = id => a[id] === 0 || a[id] === 1;
  const some = id => a[id] === 1 || often(id);
  const combined = [], individual = [], resources = [];
  function put(list, topic, source, key, ...copy) {
    list.push({topic,source,key,copy});
  }

  // 跨主题线索只陈述两种同时存在的体验，不从一种推断另一种的原因。
  if (often('Q05') && often('Q07')) {
    put(combined,'rest',['Q05','Q07'],'moneyRest','惦记着开销，也想歇一会儿',
      '你常担心收入或必要开销。停下来休息时，你又常觉得这段时间被浪费了。',
      '如果有一笔开销反复冒出来，可以只记下下次需要核对的日期。到那天再看，今天不必反复算。');
  }
  if (rare('Q03') && often('Q04')) {
    put(combined,'hope',['Q03','Q04'],'hopeNoTime','有想做的事，却总找不到空',
      '你很少盼着接下来几天，也常有想做的事却找不到合适的时间。这两件事可以同时发生。',
      '想想最近一次被挤掉的安排。要是能少做一件不着急的事，你愿意把这点时间留给什么？暂时想不到也可以。');
  }
  if (often('Q12') && often('Q10')) {
    put(combined,'connection',['Q12','Q10'],'givingAndLonely','忙着回应别人，也会孤单',
      '你常忙着做别人需要的事，即使身边有人，也常觉得孤单。',
      '如果有合适的人，可以直接说「今天我想先聊聊我的事，你方便听一会儿吗？」还没有合适的人，也可以先把话留给自己。');
  }
  if (often('Q07') && rare('Q08')) {
    put(combined,'rest',['Q07','Q08'],'restGuilt','给休息留一点位置',
      '你常在休息时觉得自己在浪费时间。即使有空，也很少能慢慢放松下来。',
      '先把最挂心的一件事写下来，标出下次处理的时间。然后给自己留十分钟，休息完不用补做别的事。');
  }
  if (rare('Q03') && some('Q01') && !(rare('Q01') && rare('Q02'))) {
    put(combined,'hope',['Q03','Q01'],'enjoyNow','还没开始时，很难有所期待',
      '你很少盼着接下来的日子。可做起以前喜欢的事时，'+(often('Q01')?'常常':'偶尔')+'还能感到有趣。这两种感受可以同时存在。',
      easierStart);
  }
  if (rare('Q01') && rare('Q02')) {
    put(combined,'hope',['Q01','Q02'],'littleJoy','最近，乐趣少了些',
      '这两周，喜欢的事和日常的小事都很少让你感到开心。',
      '可以把这两周的变化告诉信得过的人。如果这种感受持续，或已经困扰到你，也值得约专业人员聊聊。');
  }
  if (often('Q05') && often('Q06')) {
    put(combined,'work',['Q05','Q06'],'workAndMoney','先理清最挂心的一件事',
      '你常惦记着收入和开销，工作或家里的事也常让你绷着。',
      '挑一件今天能确认的事，比如一笔账单的截止日，或一项任务能否延期。剩下的事留到需要处理时再看。');
  }
  if (often('Q10') && often('Q09')) {
    put(combined,'connection',['Q09','Q10'],'lonelyTogether','有人听，也会感到孤单',
      '你经常能找到愿意听你说话的人，也常在人群里感到孤单。',conversation);
  }
  if (often('Q10') && rare('Q09')) {
    put(combined,'connection',['Q09','Q10'],'fewListeners','想被听见的时候',
      '你常感到孤单，也很少找得到愿意听你说话的人。',anotherWay);
  }
  if (rare('Q11') && often('Q12')) {
    put(combined,'time',['Q11','Q12'],'othersFirst','把自己的事也放进日程',
      '这两周，你常忙着回应别人的需要，很少能把时间留给自己。',
      '下次收到一个不太紧急的请求时，可以先说「让我看一下安排，晚点回复你」。给自己留一点选择的时间。');
  }
  if (often('Q04') && (rare('Q11') || often('Q03'))) {
    const limited = rare('Q11');
    put(combined,'time',['Q04', limited?'Q11':'Q03'],'wantTime','有想做的事，也需要时间',
      limited?'你常有想做的事，却找不到空档，能自己安排的时间也少。':'你常常对接下来的日子有期待，但也常找不到时间去做想做的事。',littleTime);
  }
  if (often('Q06') && rare('Q08')) {
    put(combined,'rest',['Q06','Q08'],'stillTense','事情停了，人还绷着',
      '工作或家里的事常让你紧绷。即使空下来，也很少能放松。',
      '收工前写下下一步从哪儿开始，合上手边的东西。留一小段不用回复消息的时间，哪怕只是喝杯水。');
  }

  if (often('Q05')) put(individual,'work',['Q05'],'bills','先看看最挂心的一笔开销',
    '过去两周，你经常担心收入或必要开销。','在自己的纸上写下最近一笔必要支出的日期和金额，先确认是否真有缺口。这里不需要填写财务信息。');
  if (often('Q06')) put(individual,'work',['Q06'],'pressure','给手上的事排个先后',
    '工作或家里的事情常让你绷着。','想想今天最不能耽误的一件事。其他事情里，挑一件和相关的人商量能不能推迟或分担。');
  if (often('Q07')) put(individual,'rest',['Q07'],'guilt','给休息留一点位置',
    '你常在休息时觉得自己在浪费时间。',focusOnly.rest[2]);
  if (rare('Q08')) put(individual,'rest',['Q08'],'unwind','空下来，也需要一点过渡',
    '这两周，你很少能在空闲时慢慢放松。','选一个很短的过渡，比如下班后去楼下走一圈。没有放松下来也不用勉强。');
  if (rare('Q03')) put(individual,'hope',['Q03'],'expectation','从一点点好奇开始',
    '你提到，最近很少有盼着接下来几天的感觉。',focusOnly.hope[2]);
  if (rare('Q01')) put(individual,'hope',['Q01'],'interest','看看最近的兴趣变化',
    '你很少从以前喜欢的事里感到乐趣。','可以先换一种更省力的方式接触它，也可以停一停。如果这种变化持续困扰你，找专业人员谈谈也可以。');
  if (rare('Q02')) put(individual,'hope',['Q02'],'smallJoy','日常里的感受',
    '你提到，这两周很少有小事让你感到开心。','不用给自己定一个开心的目标。可以先想想，最近有没有哪一刻稍微轻松一点。');
  if (rare('Q09')) put(individual,'connection',['Q09'],'ear','找个人说说话',
    '这两周，你很少能找到愿意听你说话的人。',anotherWay);
  if (often('Q10')) put(individual,'connection',['Q10'],'lonely','有人在身边，也有孤单的时候',
    '你提到，即使身边有人，也经常感到孤单。',conversation);
  if (often('Q04')) put(individual,'time',['Q04'],'busy','给想做的事找个空档',
    '你常常有想做的事，却找不到合适的时间。',littleTime);
  if (rare('Q11')) put(individual,'time',['Q11'],'ownTime','留一个自己能做主的时刻',
    '你很少能留一点时间做自己想做的事。',focusOnly.time[2]);
  if (often('Q12')) put(individual,'time',['Q12'],'requests','在答应之前停一停',
    '你常觉得一天都在忙别人需要你做的事。','下次有人请你帮忙时，先问清楚什么时候需要，再看看自己有多少余力。');

  if (often('Q01') || often('Q02')) {
    const enjoys = often('Q01');
    put(resources,'hope',[enjoys?'Q01':'Q02'],'enjoy',
      '留住做起来有趣的事',enjoys?'你在做喜欢的事时，常能感到乐趣。':'生活里的小事常能让你开心。',
      '下次有空，还可以给这件小事留个位置。');
  }
  if (often('Q03')) put(resources,'hope',['Q03'],'future','给盼着的事留点时间',
    '这两周，你常常对接下来的日子有所期待。','可以想想最近在等哪件事，愿意的话把它安排进日程。');
  if (often('Q08')) put(resources,'rest',['Q08'],'pause','那些能放松的时刻',
    '你常能在空闲时慢慢放松下来。','想一想上次感到放松时身边有什么。下次愿意的话，可以再给自己这样的时间。');
  if (often('Q09')) put(resources,'connection',['Q09'],'resource','记住这份陪伴',
    '你常能找到愿意听你说话的人。','想见对方时，发一句「哪天有空，一起吃个饭？」就好。');
  if (often('Q11')) put(resources,'time',['Q11'],'choice','属于你的时间',
    '你常能给自己留一点时间。','这段时间怎么过，可以等到那一刻再决定。');

  // Q13 表达偏好。若证据不足，只回应选中的主题，不替用户补原因。
  const candidates = [...combined,...individual];
  const selected = [];
  if (focus) {
    const match = candidates.find(row => row.topic === focus);
    if (match) selected.push({...match,source:['Q13',...match.source]});
    else put(selected,focus,['Q13'],focus,...focusOnly[focus]);
  }
  const conflicts = candidate => selected.some(row =>
    row.topic === candidate.topic || row.source.some(id => candidate.source.includes(id))
  );
  // 只选一条补充观察。明确没有想改变的事时，尊重其选择。
  const remaining = focus === 'fine' ? resources : [...candidates,...resources];
  for (const candidate of remaining) {
    if (selected.length === 2) break;
    if (!conflicts(candidate)) selected.push(candidate);
  }
  if (!selected.length) put(selected,'unknown',[],'unknown',...focusOnly.unknown);
  return selected;
}

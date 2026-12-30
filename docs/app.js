'use strict';
const $=id=>document.getElementById(id);
const main=$('app'), topbar=$('top'), footer=$('bottom'), overlay=$('overlay');
const paths={
 moon:'<path d="M20.8 14.2A9 9 0 0 1 9.7 3a9.1 9.1 0 1 0 11.1 11.2ZM17 2v6m-3-3h6"/>',
 switchTopic:'<path d="M7 20V4m-4 4 4-4 4 4M17 4v16m-4-4 4 4 4-4"/>',
 heart:'<path d="M20.8 4.8a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/>',
 book:'<path d="M12 6C8 3 5 4 2 4.5v14c3-.7 6-1 10 1.5 4-2.5 7-2.2 10-1.5v-14C19 4 16 3 12 6Zm0 0v14"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 leaf:'<path d="M20.7 3.5C15 7 7 2.5 4 11a7 7 0 0 0 11 7c5-3 5.5-9 5.7-14.5ZM3 21c3-5 7-8 12-11"/>',
 sprout:'<path d="M12 21c0-6 0-9 3-12M12 18C10 9 6 8 2 8c0 5 3.3 8 9.5 8M12 14c0-8 4-11 10-11 0 6-3 10-10 11"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
 check:'<path d="m5 12 5 5L20 7"/>',
 enlarge:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 talk:'<path d="M21 11.5a8.8 8.8 0 0 1-9 8.5 11 11 0 0 1-4.6-1L3 21l1.3-5a8.7 8.7 0 0 1-1.3-4.5A8.8 8.8 0 0 1 12 3a8.8 8.8 0 0 1 9 8.5Z"/><path d="M8 12h.1m4 0h.1m4 0h.1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 10v6m0-10v.1"/>'
};
function icon(key){return `<svg class="icon" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;}
const logo=`<svg aria-hidden="true" class="brandmark" width="44" height="46" viewBox="0 0 52 52" fill="none"><g stroke="#47664a" stroke-width="2" stroke-linecap="round"><path d="M22 47Q23 24 36 11M26 32Q20 23 9 19M24 39Q29 29 44 29"/></g><path d="M22 31Q8 33 4 17Q21 17 22 31M26 37Q32 23 49 27Q39 41 26 37" fill="#55805b"/><path d="M25 26Q17 21 22 13Q29 16 25 26M30 18Q24 11 30 6Q35 10 30 18M33 13Q34 4 42 3Q42 11 33 13M30 20Q35 12 45 15Q42 22 30 20M27 27Q31 19 40 22Q36 29 27 27" fill="#dda339"/></svg>`;
const sun=`<svg class="sun" viewBox="0 0 48 33" aria-hidden="true" fill="none" stroke="#ce8c26" stroke-width="2.3" stroke-linecap="round"><path d="M2 28q20-1 43 0M10 27a13 13 0 1 1 26 0" fill="#f9cb61"/><path d="m4 15 3 2m5-12 3 5m9-8-.5 5m11-2-2.5 5m10 5-4 2"/></svg>`;
const stroke=`<svg aria-hidden="true" class="stroke" viewBox="0 0 186 15" preserveAspectRatio="none"><path fill="#e6aa3c" d="M2 10Q79 -6 184 6L175 9Q94 3 5 14Z"/><path d="M12 14Q82 6 163 10" stroke="#df9e27" stroke-width="1.2" fill="none"/></svg>`;
const el=(act,txt,cls='link',attrs='')=>`<button type="button" class="${cls}" data-action="${act}" ${attrs}>${txt}</button>`;
const ref=Object.values(art).map(src=>{const img=new Image();img.src=src;return img;});
document.documentElement.style.setProperty('--meadow','url("'+art.meadow+'")');
for(const key of new Set(stories.map(s=>s.cover || 'stories'))){
 document.documentElement.style.setProperty('--cover-'+key,'url("'+art[key]+'")');
}
let answers, index, started, completed, editing, safetyStatus, view, layout='grid', story=0, ending=-1, expanded=false;
let helpReturn=null, modalFocus, draft=null, lastAnswerTap=null;
// 反馈偏好与原答分开。只在确认修改、主动清除或离开页面时重置。
let actionMode, alternateTopic, direction, quietReturn, readingReturn, still=false;
function savePlace(){
 return {view,y:scrollY,details:[...main.querySelectorAll('details')].map(t=>t.open),
   focus:[...document.querySelectorAll('button')].indexOf(document.activeElement)};
}
function restorePlace(place){
 if(!place){show('home');return;}
 show(place.view);
 main.querySelectorAll('details').forEach((el,i)=>el.open=!!place.details[i]);
 document.querySelectorAll('button')[place.focus]?.focus({preventScroll:true});
 scrollTo(0,place.y);
}
function openQuiet(){
 quietReturn=savePlace();
 show('quiet');
}
function closeQuiet(){
 const back=quietReturn;quietReturn=null;
 restorePlace(back);
}
document.addEventListener('change',event=>{
 if(event.target.id==='still-window')still=event.target.checked;
});
function resetPreferences(){
  actionMode='original';
  alternateTopic=false;direction='do';
}
function reset(){
 resetPreferences();
 filter='all';story=0;quietReturn=null;readingReturn=null;still=false;
 lastAnswerTap=null;
 answers=questions.map(()=>null);index=0;started=false;completed=false;editing=false;
 safetyStatus=null;draft=null;modalFocus=null;ending=-1;helpReturn=null;expanded=false;
}
function header(v){
 const home=v==='home', reading=v==='story', doing=['quiz','review','result'].includes(v);
 const nav=(act,txt,active)=>el(act,txt,'navitem',active?'aria-current="page"':'');
 return `<div class="wrap bar"><button class="brand" data-action="home" aria-label="小满首页">${logo}<span>小满</span></button>
 <nav aria-label="主导航">${nav('home','首页',home)}${nav('resume','状态自检',doing)}${nav('library','生活漫画',reading)}${nav('about','关于小满',false)}</nav>
 <div class="topaux">${el('help',icon('heart')+'寻求帮助','helpbtn')}${el('menu','<span></span><span></span>','menu','aria-label="打开菜单"')}</div></div>`;
}
function bottom(){
 return `<div class="wrap foot">${el('about','关于小满')}${el('privacy','隐私说明')}${el('help','寻求帮助')}<span>小满 · 读一段故事，听一听自己。</span></div>`;
}
function home(){
 const active=started?(completed&&!editing?'查看我的反馈':'继续自检'):'看看最近的自己';
 return `<section class="hero"><div class="wrap intro">
 <h1>最近，<br>你过得<span class="under">好吗${stroke}</span>？</h1>
 <p class="lead">用 15 个小问题，回望过去两周的生活。<br>也可以读个故事，或在窗边坐一会儿。</p>
 <div class="cta">${el('start',icon('sprout')+active,'btn primary')}${el('library',icon('book')+'读一段别人的故事','btn outline')}</div>
 <div class="quiet-entry">${el('quiet',icon('moon')+'今天什么都不想做','link')}</div>
 <div class="meta">${icon('clock')}自检约 3～5 分钟<i></i>${icon('lock')}回答仅留在本页</div>
 ${started?el('clear','清除本次回答','link smallclear'):''}
 </div></section>
 <section class="wrap shelf" id="shelf" tabindex="-1" aria-labelledby="shelf-title">
 <div class="shelftop"><h2 id="shelf-title">${sun}生活漫画<span id="count" aria-live="polite">${selection().length} 篇</span></h2><div class="switch" aria-label="漫画布局">
 ${['grid','list'].map((type,i)=>el(type,icon(type),'switchbtn',`aria-label="${i?'列表':'画廊'}视图" aria-pressed="${layout===type}"`)).join('')}</div></div>
 ${themeList()}<div id="collection">${collection()}</div></section>`;
}
function frame(body,cls=''){
 return `<div class="journey"><div class="paper ${cls}">${body}</div></div>`;
}
function quiz(){
  const q = questions[index];
  const selection = editing ? draft.answer : answers[index];
  const title = q.keepTogether ? q.title.replace(q.keepTogether, '<span class="phrase">$&</span>') : q.title;
  const confirmEdit = editing ? el('next','更新反馈','btn primary',selection===null?'disabled':'') : '';
  const autoHint = !editing && index===0 ? ' 选好后自动进入下一题。' : '';
  const number = index + 1;
  const options = q.options.map((label,i) => {
    const days = q.intervals?.[i];
    return `<button type="button" data-option="${i}" aria-pressed="${selection===i}" class="option">
      <span class="radio">${icon('check')}</span>${label}${days?`<span class="days">${days}</span>`:''}</button>`;
  }).join('');
  return frame(`<div class="toolrow"><span class="kicker">${icon('sprout')} ${q.label}</span>${el('clear','退出并清除','quiet')}</div>
    <div class="progress" role="progressbar" aria-label="当前题目" aria-valuemin="1" aria-valuenow="${number}" aria-valuemax="${questions.length}" aria-valuetext="第 ${number} 题，共 ${questions.length} 题">
      ${questions.map((_,i)=>`<b class="${i<=index?'filled':''}"></b>`).join('')}<span>${number} / ${questions.length}</span>
    </div>
    <h1 id="question" tabindex="-1">${title}</h1><p class="hint" id="questionHint">${q.hint}${autoHint}</p>
    <div class="options ${q.multipleColumns?'multiple':''}" role="group" aria-labelledby="question" aria-describedby="questionHint">${options}</div>
    <div class="steps">${el('back',editing?'返回清单':index?'上一题':'返回首页','link')}<div>${el('skip','跳过','quiet skip')}${confirmEdit}</div></div>
    <p class="footnote">${icon('lock')}可跳过任何一题。回答仅留在本页，刷新即清除。</p>
    ${el('quiet',icon('moon')+'去窗边坐一会儿','link sit')}`,'quizpaper');
}

function review(){
  return frame(`<div class="toolrow"><span class="kicker">${icon('list')} 本次自检</span>${el('done','返回反馈','link')}</div>
    <h1>回看你的回答</h1><p class="hint">点一题修改，其他回答会保留。选「跳过」可清除这一题的回答。</p>
    <div class="review">${questions.map((q,i)=>`<button data-edit="${i}">
      <span class="review-label">${i+1}　${q.label}</span>
      <span>${q.title}</span><b>${q.options[answers[i]]??'已跳过'} <small>修改</small></b></button>`).join('')}</div>
    <div class="steps">${el('clear','退出并清除','quiet')}${el('done','返回反馈','btn primary')}</div>`);
}

function supportNote(){
  return `<section class="supportnote"><strong>谢谢你告诉我这些。</strong><p>即使此刻安全，也可以把近况告诉信得过的人，尽快约专业人员聊聊。如果情况变化，请先照顾眼下的安全。</p>${el('help','查看支持方式','link underline')}</section>`;
}

function impactNote(answer){
  return `<section class="impact"><strong>先照顾已经受影响的日常生活</strong>
    <p>关于吃饭、睡觉、工作或照顾自己，你选择了「${questionById.Q14.options[answer]}」。建议尽快预约全科医生或当地医院的精神心理科。就诊时可以直接说出最费劲的一件事，以及这样的情况持续了多久。</p>
    ${el('help','了解专业支持','link underline')}</section>`;
}

function actionPanel(row, values){
  const choices=actionChoices(row,values);
  const selected=choices.find(c=>c.id===actionMode) || choices[0];
  const adjustable=choices.length>1;
  const title=adjustable?'哪种做法适合现在的你？':row.key==='fine'?'就到这里也可以':'给自己一点时间';
  return `<div class="actionbox">
    <b>${icon('sprout')}${title}</b>
    ${adjustable?`<div class="modes" role="group" aria-label="选择适合此刻的做法">
      ${choices.map(c=>`<button type="button" data-mode="${c.id}" aria-pressed="${c.id===selected.id}" aria-controls="advice">${c.label}</button>`).join('')}
    </div>`:''}
    <p id="advice" aria-live="polite" aria-atomic="true">${selected.text}</p>
  </div>`;
}
function routes(row,values){
  if(['fine','unknown'].includes(row.key))return actionPanel(row,values);
  const info=perspective(row);
  const labels=[['why','想知道为什么会这样'],['do','想看看能做些什么'],['limit','有现实压力，暂时改变不了']];
  const storyLink=info.id>=0?`<button class="story-route" data-story="${info.id}">${icon('book')}<span>想看看有类似经历的人<small>读《${stories[info.id].title}》</small></span></button>`:'';
  return `<div class="directions" role="group" aria-label="现在想看什么？">
    ${labels.map(([key,label])=>`<button data-direction="${key}" aria-controls="reply" aria-pressed="${direction===key}">${label}</button>`).join('')}
    ${storyLink}
  </div><div id="reply" aria-live="polite">${direction==='do'?actionPanel(row,values):
    `<div class="actionbox"><b>${direction==='why'?'一种可能':'先顾好眼前'}</b><p>${info[direction]}</p></div>`}</div>`;
}
function changeDirection(button){
  direction=button.dataset.direction;
  const values=byQuestion(answers), row=displayedRows(values)[0];
  const box=button.closest('.routes');
  box.innerHTML=routes(row,values);
  box.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  $('reply').scrollIntoView({block:'nearest'});
}
function insight(row,i,values,canSwap){
  const [title,observation]=row.copy;
  const evidence=row.source.map(id=>{
    const q=questionById[id];
    return `<p data-evidence="${id}">${q.title}<strong>${q.options[values[id]]}</strong></p>`;
  }).join('');
  return `<section class="insight">
    <h${i+1}${i?'':' tabindex="-1"'}>${title}</h${i+1}><p>${observation}</p>
    ${evidence?`<details><summary>依据哪些回答？</summary>${evidence}</details>`:''}
    ${i===0?`<div class="routes">${routes(row,values)}</div>`:canSwap?el('swap-topic',icon('switchTopic')+'看看这件事能怎么做','swap-link link'):''}
  </section>`;
}
function displayedRows(values){
  const rows=suggest(values);
  if(alternateTopic && rows.length===2) rows.reverse();
  return rows;
}
function selectAction(button){
  const values=byQuestion(answers);
  const choice=actionChoices(displayedRows(values)[0],values).find(c=>c.id===button.dataset.mode);
  if(!choice)return;
  actionMode=choice.id;
  main.querySelectorAll('[data-mode]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  $('advice').textContent=choice.text;
  // 只在看不全时轻移滚动位置，保留键盘焦点和已展开的回答依据。
  if($('advice').getBoundingClientRect().bottom>innerHeight) $('advice').scrollIntoView({block:'nearest'});
}
function swapTopic(){
  const rows=suggest(byQuestion(answers));
  if(rows.length!==2 || rows[0].key==='fine' || requiresCheck())return;
  alternateTopic=!alternateTopic;direction='do';
  actionMode='original';
  show('result',false);
  const heading=main.querySelector('.insight h1');
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:'start'});
}
function result(){
  const values=byQuestion(answers);
  const rows=displayedRows(values);
  const canSwap=rows.length===2 && rows[0].key!=='fine';
  const skipped = answers.filter(a=>a===null).length;
  const uncertain = questions.filter((q,i)=>q.options[answers[i]]==='说不清').length;
  return frame(`<div class="toolrow"><span class="kicker">${icon('leaf')} 这两周的你</span>${el('clear','退出并清除','quiet')}</div>
    ${needsSupport(values.Q15)?supportNote():''}
    ${needsAppointment(values.Q14)?impactNote(values.Q14):''}
    ${rows.map((row,i)=>insight(row,i,values,canSwap)).join('')}
    <div class="steps resultsteps">${el('review','回看与修改','btn outline')}${el('library',icon('book')+'读篇漫画','btn primary')}</div>
    <p class="footnote">${skipped || uncertain ? '跳过 '+skipped+' 题，选「说不清」'+uncertain+' 题。':''}反馈仅供生活回顾，不能替代专业评估。</p>
    ${el('quiet',icon('moon')+'今天就到这里，去窗边坐坐','link sit')}`,'resultpaper');
}

function reader(){
 const s=stories[story], ids=selection(), position=ids.indexOf(story), next=ids[position+1];
 return `<section class="reader wrap">
 <div class="readtop">${el('return-story','返回漫画列表')}${el('zoom',icon('enlarge')+(expanded?'还原画面':'放大画面'),'quiet','aria-pressed="'+expanded+'"')}</div>
 ${expanded?'<p class="zoom-hint">可以左右滑动画面，或展开下方文字版。</p>':''}
 <div class="spread ${expanded?'bigger':''}"><div class="artscroll" ${expanded?'tabindex="0" role="region" aria-label="放大的漫画，可左右滚动"':''}><div class="artpage">${artwork(s)}</div></div>
 <div class="storycopy"><span class="kicker">${icon('book')} ${s.endings?'互动故事':'生活漫画'} · ${themes[s.theme].name} · ${position+1} / ${ids.length}</span><h1>${s.title}</h1><p>${s.summary}</p>
 <details><summary>阅读文字版</summary>${s.text.map(p=>`<p>${p}</p>`).join('')}</details>
 ${s.endings?`<div class="choose"><h2>${s.prompt}</h2><p class="choice-hint">可以不选。这里的选择不影响自检。</p>
 ${s.endings.map(([c],i)=>`<button data-choice="${i}" class="option" aria-pressed="${ending===i}">${c}</button>`).join('')}
 <div id="end" aria-live="polite">${ending>=0?`<p data-ending="${ending}">${s.endings[ending][1]}</p>`:''}</div></div>`:''}
 <div class="storyactions">${next!==undefined?`<button class="btn primary" data-story="${next}">读下一篇</button>`:''}${el('resume',started?(requiresCheck()?'回到安全确认':completed&&!editing?'回到反馈':'回到自检'):'看看最近的自己','btn outline')}${next===undefined?el('return-story','回到漫画列表','link'):''}</div></div></div></section>`;
}

// 仅列通用急救号码。来源、适用范围和核对时间见 PLAN.md，网页不请求定位。
const emergencyNumbers=[
 ['中国大陆','120'],['香港','999'],['澳门','999'],['台湾','119'],['日本','119']
];
function emergencyList(open=false){
 return `<details class="emergency-list"${open?' open':''}>
   <summary>按所在地查急救号码</summary>
   <dl>${emergencyNumbers.map(([region,number])=>`<div><dt>${region}</dt><dd>${number}</dd></div>`).join('')}</dl>
   <p>其他地区请拨当地急救电话，或请身边的人帮忙叫救护车。</p>
   <p class="verified">资料核对于 <time datetime="2026-12-26">2026-12-26</time>。请自行拨打，网页不会代拨。</p>
 </details>`;
}
const cardTexts={
 'show-company':['能陪我一会儿吗？','今天有点难熬。我还没想好怎么说，你能先陪我坐一会儿吗？'],
 'show-urgent':['请帮我叫救护车','我现在需要急救。请帮我拨打当地急救电话，陪我等到救援人员到达。']
};
function showCardButton(key){
 return el(key,icon('talk')+(key==='show-urgent'?'出示急救求助卡':'出示陪伴卡'),'btn outline show-message','aria-haspopup="dialog"');
}
function immediate(open=false){
 return `<div class="important">
   ${open?'':'<h2>如果已受伤，或可能马上伤害自己</h2>'}
   <p>请立即联系当地急救，或请人陪你去最近的急诊。远离可能伤害自己的物品，尽量待在有人陪你的地方。</p>
   ${showCardButton('show-urgent')}
   ${emergencyList(open)}
 </div>`;
}
const notLive='<p class="footnote">这里没有人实时查看你的回答，网页不会联系他人或代为呼救。</p>';
function assistance(v){
 const tag=`<div class="kicker">${icon('heart')} 寻求帮助</div>`;
 if(v==='safety')return frame(`${tag}<h1>先确认一下，你现在安全吗？</h1>
 <p>你现在有可能马上伤害自己，或已经做了伤害自己的事吗？如果有，请立即联系当地急救。</p>
 <div class="options">${el('danger','有可能，或已经受伤','option')}${el('unsure','不确定自己是否安全','option')}${el('safe','我目前安全，想继续','option')}</div>
 ${immediate()}${notLive}
 <div class="steps">${el('rethink','返回修改')}${el('clear','退出并清除','quiet')}</div>`,'support');
 if(v==='urgent')return frame(`${tag}<h1>请现在就联系当地急救</h1>
 <p>如果已经受伤或服用了过量药物，不要等待症状出现。</p>
 ${immediate(true)}${notLive}
 <div class="steps">${el('recheck','重新确认当前情况')}${el('clear','退出并清除','quiet')}</div>`,'support');
 return frame(`<div class="toolrow">${tag}${el('return-help','返回','link')}</div>
 <h1>现在可以找谁帮忙？</h1>
 <p class="hint">如果一时说不出口，可以把大字卡给身边的人看。卡片不会显示你的回答。</p>
 ${immediate()}
 <h2>想让一个人陪一会儿</h2>
 <blockquote>${cardTexts['show-company'][1]}</blockquote>
 ${showCardButton('show-company')}
 <h2>想找专业的人聊聊</h2><p>可以预约当地医院的精神心理科、身心科或全科医生。如果最近有过不想醒来或伤害自己的念头，即使眼下安全，也请尽快找专业人员聊聊。</p>${notLive}
 <div class="steps">${el('return-help','返回刚才的页面','btn primary')}${started?el('clear','退出并清除','quiet'):''}</div>`,'support');
}
function show(v,focus=true){
 view=v;main.dataset.view=v;
 topbar.hidden=footer.hidden=v==='quiet';
 topbar.innerHTML=header(v);
 main.innerHTML=({home,quiz,review,result,story:reader,quiet:quietView}[v]||(()=>assistance(v)))();
 if(v==='quiet')$('still-window').checked=still;
 footer.innerHTML=bottom();
 document.title='小满 · '+({home:'最近，你过得好吗？',quiet:'在窗边坐一会儿',quiz:'状态自检',story:stories[story].title,result:'这两周的你',review:'回看你的回答'}[v]||'寻求帮助');
 if(focus){
   window.scrollTo(0,0);
   const target=v==='quiz' ? $('question') : main;
   target.focus({preventScroll:true});
 }
}
// 编辑时保留原答案，确认才写入。新选择涉及安全时，立即显示帮助。
function safetyAnswer(){
  return editing && index===safetyIndex ? draft.answer : answers[safetyIndex];
}
function requiresCheck(){
  return needsSupport(safetyAnswer()) && safetyStatus!=='safe';
}
function finish(){
  if(requiresCheck()){
    show(safetyStatus==='urgent'?'urgent':'safety');
    return;
  }
  if(editing && answers[index]!==draft.answer){
    answers[index]=draft.answer;
    resetPreferences();
  }
  editing=false;
  draft=null;
  completed=true;
  show('result');
}
function resume(){
  if(requiresCheck() || (completed && !editing)){
    finish();
    return;
  }
  started=true;
  show('quiz');
}
function choose(value){
  if(editing) draft.answer=value;
  else answers[index]=value;
  if(index===safetyIndex) safetyStatus=null;
}
function previous(){
  if(editing){
    safetyStatus=draft.originalStatus;
    editing=false;
    draft=null;
    show('review');
    const previousButton=main.querySelector('[data-edit="'+index+'"]');
    previousButton.focus({preventScroll:true});
    previousButton.scrollIntoView({block:'center'});
  }else if(index>0){
    index--;
    show('quiz');
  }else show('home');
}
function advance(skip=false){
  if(skip) choose(null);
  const selection=editing ? draft.answer : answers[index];
  if(selection===null && !skip)return;
  if(editing || index===questions.length-1){finish();return;}
  index++;
  show('quiz');
}
function library(){
 if(view!=='home'){
   if(view==='result')filter='all';
   show('home');
 }
 $('shelf').scrollIntoView({block:'start'});$('shelf').focus({preventScroll:true});
}
function closeModal(){
 overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('modal');
 overlay.classList.remove('show-card');
 [main,topbar,footer].forEach(n=>n.inert=false);
 if(modalFocus?.isConnected)modalFocus.focus({preventScroll:true});
}
function modal(which,trigger){
 modalFocus=trigger?.isConnected?trigger:document.activeElement;
 const card=Object.hasOwn(cardTexts,which);
 const texts={
  clear:['清除这次的回答？','<p>清除后将回到首页，这次回答和反馈都无法恢复。</p><div class="steps">'+el('cancel','先不清除','link')+el('confirm-clear','确认清除','btn primary')+'</div>'],
  menu:['小满','<div class="options">'+el('home','首页','option')+el('resume','状态自检','option')+el('library','生活漫画','option')+el('quiet','去窗边坐坐','option')+el('about','关于小满','option')+el('privacy','隐私说明','option')+(started?el('clear','清除本次回答','option'):'')+'</div>'],
  about:['关于小满',`<p>小满 v1.0 · 这里有 15 个关于近况的问题、六个生活主题和 ${stories.length} 篇漫画。也可以什么都不做，在窗边坐一会儿。</p><p>小满面向成年读者。这 15 个自编问题仅供生活回顾，尚未经过专业审阅。建议根据你选的内容匹配，不能替代专业评估或治疗。</p><p>漫画里的选择只影响故事，不参与自检。</p>`+el('privacy','了解隐私说明','link underline')],
  privacy:['隐私说明','<p>回答只放在本页的临时内存里。我们不上传回答，不设置追踪，也不把回答写进网址或浏览器存储。</p><p>通过 GitHub Pages 访问时，GitHub 会出于安全目的记录访客的 IP 地址。你的答题选项不会随请求发送。</p><p>回到首页可以继续。刷新页面、离开网页或选择「退出并清除」会清掉本次回答。使用共享设备时，请在离开前主动清除。</p>'+notLive+(started?el('clear','清除本次回答','link underline'):'')]
 };
 const [t,b]=card?cardTexts[which]:texts[which];
 overlay.classList.toggle('show-card',card);
 overlay.innerHTML=card
   ? `<section class="message-sheet" role="dialog" aria-modal="true" aria-labelledby="dialogHead" aria-describedby="cardBody">
       <div class="card-bar">${icon('sprout')}${el('cancel','收起卡片','link')}</div>
       <div class="card-copy"><h2 id="dialogHead">${t}</h2><p id="cardBody">${b}</p></div>
     </section>`
   : `<div class="popup" role="dialog" aria-modal="true" aria-labelledby="dialogHead">${el('cancel',icon('close'),'x','aria-label="关闭"')}<h2 id="dialogHead">${t}</h2>${b}</div>`;
 overlay.hidden=false;document.body.classList.add('modal');[main,topbar,footer].forEach(n=>n.inert=true);overlay.querySelector('button').focus();
}
document.addEventListener('keydown',ev=>{
 if(overlay.hidden)return;
 if(ev.key==='Escape')closeModal();
 if(ev.key==='Tab'){
  const buttons=Array.from(overlay.querySelectorAll('button'));
  const edge=ev.shiftKey?0:buttons.length-1;
  if(document.activeElement===buttons[edge]){ev.preventDefault();buttons[buttons.length-1-edge].focus();}
 }
});
function help(){
 if(view==='help'||view==='urgent'){window.scrollTo(0,0);return;}
 helpReturn={
   view, y:window.scrollY,
   open:Array.from(main.querySelectorAll('details'),d=>d.open),
   pan:main.querySelector('.artscroll')?.scrollLeft || 0,
   focus:Array.from(document.querySelectorAll('[data-action="help"]')).indexOf(document.activeElement)
 };
 show('help');
}
function returnFromHelp(){
 const prev=helpReturn;
 helpReturn=null;
 if(!prev){show('home');return;}
 show(prev.view);
 main.querySelectorAll('details').forEach((d,i)=>d.open=prev.open[i]);
 const artScroll=main.querySelector('.artscroll');
 if(artScroll)artScroll.scrollLeft=prev.pan;
 document.querySelectorAll('[data-action="help"]')[prev.focus]?.focus({preventScroll:true});
 window.scrollTo(0,prev.y);
}
function setLayout(type){
 layout=type;
 main.querySelector('.stories').className='stories '+type;
 main.querySelectorAll('.switchbtn').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===type)));
}
const actions={
 quiet:openQuiet,'back-quiet':closeQuiet,
 'swap-topic':swapTopic,
 start:resume, resume:()=>{
   if(view==='story' && readingReturn?.view==='result'){
     const back=readingReturn;readingReturn=null;restorePlace(back);
   }else resume();
 }, library, help, grid:()=>setLayout('grid'),list:()=>setLayout('list'),
 home:()=>show('home'), cancel:()=>{}, next:()=>advance(),skip:()=>advance(true),
 back:previous,
 review:()=>show('review'),done:finish,
 'return-help':returnFromHelp,
 'confirm-clear':()=>{reset();show('home');},
 rethink:()=>{index=safetyIndex;show('quiz');},recheck:()=>{safetyStatus=null;show('safety');},
 danger:()=>{safetyStatus='urgent';show('urgent');},unsure:()=>actions.danger(),
 safe:()=>{safetyStatus='safe';finish();},
 'return-story':()=>{
   const previouslyOpen=readingReturn?.view==='home' && readingReturn.details[0];
   show('home');
   if(previouslyOpen && main.querySelector('.dilemma'))main.querySelector('.dilemma').open=true;
   const card=main.querySelector('[data-story="'+story+'"]');
   card.focus({preventScroll:true});
   card.scrollIntoView({block:'center'});
 },
 zoom:()=>{
   const transcriptOpen=main.querySelector('.storycopy details').open;
   expanded=!expanded;
   show('story',false);
   main.querySelector('.storycopy details').open=transcriptOpen;
   main.querySelector('[data-action="zoom"]').focus({preventScroll:true});
   main.querySelector('.readtop').scrollIntoView({block:'start'});
 }
};
// 新题目可能出现在原选项的位置。只拦截原地快速连点，键盘操作无需等待。
function repeatedAnswerTap(e, isAnswer){
 const previous=lastAnswerTap;
 lastAnswerTap=null;
 if(!e.detail)return false;
 const now=performance.now();
 if(previous && now-previous.time<300 && Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<16){
   lastAnswerTap=previous;
   return true;
 }
 if(isAnswer)lastAnswerTap={time:now,x:e.clientX,y:e.clientY};
 return false;
}
document.addEventListener('click',e=>{
 if(e.target===overlay){if(!overlay.classList.contains('show-card'))closeModal();return;}
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(repeatedAnswerTap(e,d.option!==undefined && !editing))return;
 if(!overlay.hidden){if(!overlay.contains(b))return;closeModal();}
 if(d.action){
  if(['clear','privacy','about','menu'].includes(d.action) || Object.hasOwn(cardTexts,d.action))modal(d.action,b);
  else actions[d.action]?.();
  return;
 }
 if(d.filter!==undefined){filterShelf(d.filter);return;}
 if(d.direction!==undefined){changeDirection(b);return;}
 if(d.mode!==undefined){selectAction(b);return;}
 if(d.option!==undefined){
  choose(Number(d.option));
  if(!editing){advance();return;}
  if(index===safetyIndex && requiresCheck()){show('safety');return;}
  main.querySelectorAll('[data-option]').forEach(n=>n.setAttribute('aria-pressed',String(b===n)));
  main.querySelector('[data-action="next"]').disabled=false;
 }else if(d.edit!==undefined){
  editing=true;index=Number(d.edit);
  draft={answer:answers[index],originalStatus:safetyStatus};
  show('quiz');
 }else if(d.story!==undefined){
  if(view!=='story')readingReturn=savePlace();
  if(view==='result')filter='all';
  story=Number(d.story);ending=-1;expanded=false;show('story');
 }else if(d.choice!==undefined){
  ending=Number(d.choice);
  main.querySelectorAll('[data-choice]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
  $('end').innerHTML=`<p data-ending="${ending}">${stories[story].endings[ending][1]}</p>`;
  if($('end').getBoundingClientRect().bottom>window.innerHeight)$('end').scrollIntoView({block:'nearest'});
 }
});
window.addEventListener('pagehide',()=>{closeModal();reset();show('home',false);});
window.addEventListener('pageshow',e=>{if(e.persisted){reset();show('home');}});
reset();show('home',false);

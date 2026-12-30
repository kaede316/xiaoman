'use strict';
const anthologyThemes=['family','money','work','friends'];
stories.forEach((s,i)=>Object.assign(s,{id:s.image,theme:anthologyThemes[i]}));
for(const [theme,series] of Object.entries(episodes)){
  series.forEach((episode,row)=>{
    stories.push({...episode,theme,row,id:theme+'-'+row,cover:theme});
  });
}

let filter='all';
const selection=()=>stories.map((s,i)=>i).filter(i=>filter==='all'||stories[i].theme===filter);
function themeList(){
  const button=(key,label)=>`<button type="button" data-filter="${key}" aria-pressed="${key===filter}" aria-controls="collection">${label}</button>`;
  return `<div class="filters" role="group" aria-label="按生活主题找故事">${button('all','全部')}${Object.entries(themes).map(([key,t])=>button(key,t.name)).join('')}</div>`;
}
function dilemma(){
  const t=themes[filter];
  if(!t)return '';
  return `<details class="dilemma"><summary><span>换作是你</span>${t.title}</summary>
   <p>${t.scene}</p><ul>${t.options.map(v=>'<li>'+v+'</li>').join('')}</ul>
   <p class="words">也可以试着说「${t.words}」</p></details>`;
}
function collection(){
  return `${dilemma()}<div class="stories ${layout}">${storyCards()}</div>`;
}
function filterShelf(key){
  filter=key;
  main.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===key)));
  $('collection').innerHTML=collection();
  $('count').textContent=selection().length+' 篇';
}
function storyCards(){
  return selection().map(i=>{
    const s=stories[i];
    const image=s.row===undefined
      ? `<span class="cover cover${i}${s.cover?' individual':''}" style="background-image:var(--cover-${s.cover || 'stories'});background-position:50% ${s.coverPosition || '50%'}" aria-hidden="true"></span>`
      : shot(s,0,'cover cover'+i);
    return `<button class="storyCard" data-story="${i}">${image}
      <span class="cardbody"><span class="storyname">${s.title}${s.endings?'<em>互动</em>':''}</span>
      <span class="synopsis">${s.summary}</span></span></button>`;
  }).join('');
}
// 图集按格定位。画面裁切与文字分开，文字版也可以直接选取、放大。
function shot(s,column,cls){
  const x=(column+.5)*100/3,y=(s.row+.5)*20;
  return `<span class="shot ${cls}" aria-hidden="true" style="--atlas:var(--cover-${s.theme});--cx:-${x}%;--cy:-${y}%"></span>`;
}
// 长对白按靠近中间的标点分行，避免把一个词拆成两行。文字版保持原句。
function caption(line){
  if(line.length<20)return line;
  const pauses=[...line.matchAll(/[。！？，、…]」?|」/g)]
    .map(m=>m.index+m[0].length)
    .filter(n=>n>=6 && n<=line.length-6);
  const distance=n=>Math.abs(n-line.length/2);
  const split=pauses.sort((a,b)=>distance(a)-distance(b))[0];
  return split?line.slice(0,split)+'<br>'+line.slice(split):line;
}
function artwork(s){
  if(s.row===undefined)return `<img src="${art[s.image]}" alt="${s.alt} 漫画文字版可在下方展开。">`;
  return `<div class="strip" role="img" aria-label="${s.alt} 漫画文字版可在下方展开。">${s.text.map((line,i)=>
    `<div class="panel">${shot(s,i,'scene')}<span class="line"><span>${caption(line)}</span></span></div>`).join('')}</div>`;
}

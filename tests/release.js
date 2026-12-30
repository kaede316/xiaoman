// Run with Node.js. Check the actual scripts in HTML order and the exported copy.
'use strict';
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const assert = require('node:assert/strict');
const read = path => readFileSync(path, 'utf8');
const html = read('docs/index.html');
const sources = [...html.matchAll(/<script src="([a-z]+\.js)\?v=1\.0\.0"><\/script>/g)].map(m=>read('docs/'+m[1]));
assert.equal(sources.length,9);
assert.equal((html.match(/\?v=1\.0\.0/g)||[]).length,12);
const offline = read('build/xiaoman.html');
const embedded = [...offline.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert.equal(embedded.length,sources.length);
const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="([a-z]+\.css)\?/g)];
for(const [,name] of stylesheets)assert(offline.includes('<style>'+read('docs/'+name)+'</style>'));
const harness = `
 assert.equal(stories.length,34);
 assert.equal(new Set(stories.map(s=>s.title)).size,34);
 assert.equal(new Set(stories.map(s=>s.id)).size,34);
 assert.equal(Object.keys(art).length,13);
 assert.equal(Object.keys(themes).length,6);
 const shots=new Set(), seen=new Set();
 for(const key of Object.keys(themes)){
   filter=key;
   assert.equal(episodes[key].length,5);
   assert.equal(themes[key].options.length,2);
   assert(dilemma().includes(themes[key].words));
   const ids=selection();
   for(const i of ids){
     story=i;
     const output=reader(), s=stories[i];
     assert(output.includes(s.title)&&output.includes(s.alt));
     assert(!output.includes('undefined'));
     const next=ids[ids.indexOf(i)+1];
     assert.equal(output.includes('读下一篇'),next!==undefined);
     if(next!==undefined)assert(output.includes('data-story="'+next+'"'));
     if(s.row!==undefined){
       assert.equal(s.text.length,3);
       s.text.forEach((line,k)=>{
         assert([...line].length<=26 && line.length>0 && output.includes(line));
         const wrapped=caption(line).split('<br>');
         assert.equal(wrapped.join(''),line);
         assert(wrapped.every(part=>part.length<=19),'check line wrap '+line);
         shots.add(shot(s,k,'scene'));
       });
     }
     seen.add(i);
   }
 }
 assert.equal(shots.size,90);
 assert.equal(seen.size,34);
 assert(quietView().includes('still-window'));
 reset();
 assert.equal(selection().length,34);
 for(const i of questions.keys()){index=i;assert(quiz().includes('data-option="0"'));}
 for(const [answer,key] of [[0,'safety'],[1,'result'],[2,'safety'],[null,'result']]){
   reset();index=safetyIndex;choose(answer);finish();
   assert.equal(view,key);
   if(view==='safety'){
     assert(!main.innerHTML.includes('class="directions"'));
     actions.unsure();assert.equal(view,'urgent');
     actions.home();actions.start();assert.equal(view,'urgent');
     actions.recheck();actions.safe();assert(main.innerHTML.includes('supportnote'));
   }
 }
 reset();
 const checked=new Set();
 for(let bits=0;bits<4096;bits++){
   for(let k=0;k<=8;k++){
     const values=byQuestion([...Array.from({length:12},(_,j)=>bits>>j&1?3:0),k===8?null:k,0,1]);
     for(const row of suggest(values)){
       if(checked.has(row.key))continue;
       checked.add(row.key);
       if(['fine','unknown'].includes(row.key))continue;
       const info=perspective(row);
       assert(info.id>=0 && info.why && info.limit);
       for(direction of ['why','limit','do']){
         const reply=routes(row,values);
         assert(reply.includes(stories[info.id].title));
         assert(reply.includes(direction==='do'?row.copy[2]:info[direction]));
       }
     }
   }
 }
 console.log('34 stories, 90 panels, 6 themes, 15 questions and safety transitions passed.');
`;
for(const scripts of [sources,embedded]){
  // Only synchronous view functions, no layout or native browser events here.
  const nodes={};
  const document={
    getElementById:id=>nodes[id]??={dataset:{},focus(){}},
    documentElement:{style:{setProperty(){}}},
    addEventListener(){},querySelectorAll(){return [];}
  };
  runInNewContext(scripts.join('\n')+'\n'+harness,
    {document, Image:class{}, window:{addEventListener(){},scrollTo(){}},assert,console});
}
const restored=embedded.map(src=>src.replace(/data:image\/(?:jpeg|webp);base64,[a-zA-Z0-9+/=]+/g,(url)=>{
  const find=sources.join('\n').match(/assets\/[a-z-]+\.(jpg|webp)/g);
  const bytes=Buffer.from(url.split(',')[1],'base64');
  const path=find.find(f=>readFileSync('docs/'+f).equals(bytes));
  assert(path,'embedded image differs');
  return path;
}));
assert(restored.every((s,i)=>s===sources[i]),'inline scripts differ');
console.log('Offline images, scripts and CSS match the project.');

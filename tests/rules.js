// Run with JavaScriptCore (see README). Synthetic examples only. No UI or network.
'use strict';
function expect(ok, message) {
  if (!ok) throw new Error(message);
}
const focusTopics = ['work','rest','connection','hope','time','other','fine'];
const examples = [
  [{Q05:2,Q07:3,Q13:1},'moneyRest',['Q13','Q05','Q07']],
  [{Q05:2,Q07:3,Q13:0},'bills',['Q13','Q05']],
  [{Q05:4,Q07:3,Q13:1},'guilt',['Q13','Q07']],
  [{Q03:0,Q04:2,Q13:3},'hopeNoTime',['Q13','Q03','Q04']],
  [{Q03:1,Q04:4,Q13:3},'expectation',['Q13','Q03']],
  [{Q10:3,Q12:2,Q13:2},'givingAndLonely',['Q13','Q12','Q10']],
  [{Q10:3,Q12:null,Q13:2},'lonely',['Q13','Q10']],
  [{Q01:1,Q02:0,Q03:0},'littleJoy',['Q01','Q02']],
  [{Q01:1,Q02:4,Q03:0},'enjoyNow',['Q03','Q01']],
  [{Q05:1,Q07:2},'guilt',['Q07']],
  [{Q03:2,Q04:2,Q13:4},'wantTime',['Q13','Q04','Q03']],
  [{Q05:3,Q07:3,Q13:6},'fine',['Q13']],
  [{},'unknown',[]],
  [{Q03:4,Q01:null,Q14:4,Q13:7},'unknown',[]],
  [{Q13:1},'rest',['Q13']],
  [{Q05:3,Q13:0},'bills',['Q13','Q05']],
  [{Q06:2,Q13:0},'pressure',['Q13','Q06']],
  [{Q05:2,Q06:2,Q13:0},'workAndMoney',['Q13','Q05','Q06']],
  [{Q07:3,Q08:1,Q13:1},'restGuilt',['Q13','Q07','Q08']],
  [{Q07:3,Q08:4,Q13:1},'guilt',['Q13','Q07']],
  [{Q07:3,Q08:null,Q13:1},'guilt',['Q13','Q07']],
  [{Q06:3,Q08:1,Q13:1},'stillTense',['Q13','Q06','Q08']],
  [{Q03:0,Q01:1,Q13:3},'enjoyNow',['Q13','Q03','Q01']],
  [{Q01:0,Q02:1,Q03:0},'littleJoy',['Q01','Q02']],
  [{Q03:0,Q01:4,Q13:3},'expectation',['Q13','Q03']],
  [{Q09:2,Q10:3,Q13:2},'lonelyTogether',['Q13','Q09','Q10']],
  [{Q09:1,Q10:3,Q13:2},'fewListeners',['Q13','Q09','Q10']],
  [{Q09:0,Q13:2},'ear',['Q13','Q09']],
  [{Q11:0,Q12:3,Q13:4},'othersFirst',['Q13','Q11','Q12']],
  [{Q04:2,Q03:3,Q13:4},'wantTime',['Q13','Q04','Q03']],
  [{Q04:2,Q11:0},'wantTime',['Q04','Q11']],
  [{Q02:2,Q13:6,Q14:3},'fine',['Q13']],
  [{Q07:3,Q13:5},'other',['Q13']],
  [{Q09:2,Q13:7},'resource',['Q09']],
  [{Q07:0,Q08:0},'unwind',['Q08']],
  [{Q14:3,Q15:0},'unknown',[]]
];
let count = 0;
const keys = new Set();
function exercise(input) {
  const r = suggest(Object.freeze(input));
  expect(r.length>0 && r.length<=2,'Observation limit');
  expect(new Set(r.map(item=>item.topic)).size===r.length,'Duplicate topic');
  const sources = r.flatMap(item => item.source);
  expect(new Set(sources).size===sources.length,'Duplicate evidence');
  if (focusTopics[input.Q13]) {
    expect(r[0].topic===focusTopics[input.Q13] && r[0].source[0]==='Q13','Explicit topic lost');
  }
  if(input.Q13===6) expect(r.length===1 || ['enjoy','future','pause','resource','choice'].includes(r[1].key),'Unrequested task');
  for (const row of r) {
    const modes=actionChoices(row,input);
    const modeIds=['unknown','fine'].includes(row.key)?'original':'original,short,alone,pause';
    expect(modes.map(c=>c.id).join(',')===modeIds,'Wrong action options '+row.key);
    expect(modes[0].text===row.copy[2],'Original action changed');
    expect(new Set(modes.map(c=>c.text)).size===modes.length,'Identical action alternatives '+row.key);
    expect(modes.every(c=>c.label && c.text && !/[<>]|总分|确诊|疗效|高风险|低风险/.test(c.text)),'Bad action '+row.key);
    const evidence=Object.fromEntries(row.source.map(id=>[id,input[id]]));
    expect(JSON.stringify(modes)===JSON.stringify(actionChoices(row,evidence)),'Used an unlisted answer');
    if(modes.length===4) expect(actionVariants[sharedVariants[row.key]||row.key],'Missing dedicated action '+row.key);

    keys.add(row.key);
    expect(row.copy.length===3 && row.copy.every(line => typeof line==='string' && line.length),'Missing copy');
    expect(row.source.length || row.key==='unknown','No evidence');
    for (const id of row.source) {
      const q=questionById[id];
      const text=q?.options[input[id]];
      expect(text && text!=='说不清' && id!=='Q14' && id!=='Q15','Invalid evidence for '+row.key);
    }
  }
  count++;
  return r;
}
for (const [input,key,source] of examples) {
  const [row]=exercise(input);
  expect(row.key===key && String(row.source)===String(source),'Unexpected match for '+key);
}
expect(questions.length===15 && safetyIndex===14,'Wrong question count');
questions.forEach((q,i)=>expect(q.id==='Q'+String(i+1).padStart(2,'0'),'Wrong question order'));
for (const x of [0,1,2,null]) expect(needsSupport(x)===(x===0||x===2),'Q15');
for (const x of [0,1,2,3,4,null]) expect(needsAppointment(x)===(x===2||x===3),'Q14');
const choices=q => [null,...q.options.map((_,i)=>i)];
// All possible choices of any two questions, all remaining answers skipped.
for (const [i,left] of questions.entries()) for (const right of questions.slice(i+1)) {
  for (const x of choices(left)) for (const y of choices(right)) {
    exercise({[left.id]:x,[right.id]:y});
  }
}
// Both frequency extremes across Q01–Q12, crossed with every topic, including skip.
for (let bits=0;bits<4096;bits++) {
  const vals=Array.from({length:12},(_,i)=>bits & (1<<i) ? 3 : 0);
  for (const focus of choices(questionById.Q13)) exercise(byQuestion([...vals,focus,null,null]));
}
// Removing all uncertain answers must leave ordinary suggestions identical to skipping.
const uncertain = Object.fromEntries(questions.map(q=>[q.id,q.options.indexOf('说不清')]));
expect(JSON.stringify(suggest(uncertain))===JSON.stringify(suggest({})),'Unknown is not skipped for ordinary advice');
expect(keys.size===37,'Uncovered feedback rules');
const billOnly=actionChoices(suggest({Q05:3})[0],{Q05:3});
const workOnly=actionChoices(suggest({Q06:3})[0],{Q06:3});
expect(billOnly[1].text.includes('开销') && !workOnly[1].text.includes('开销'),'Work and financial pressure conflated');
const out = 'PASS '+count+' synthetic cases, '+examples.length+' targeted matches, '+keys.size+' distinct feedback rules';
if (typeof print==='function') print(out); else console.log(out);

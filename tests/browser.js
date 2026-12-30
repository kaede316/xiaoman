// Executed inside each newly loaded page by webkit.m. All answers are synthetic.
const page = document.querySelector('main#app');
const all = selector => [...document.querySelectorAll(selector)];
const visible = element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible';
const action = name => `[data-action="${name}"]`;
const option = index => `[data-option="${index}"]`;
const edit = index => `[data-edit="${index}"]`;
// Keep the expected order independent of the page's own question and suggestion tables.
const titles = [
  '喜欢', '开心', '盼头', '合适的时间', '开销', '绷着',
  '浪费时间', '放松', '听我说话', '孤单', '自己想做', '别人',
  '负担', '影响', '伤害自己'
];
const labels = [
  ...Array(12).fill(['没有', '偶尔几天', '一半以上的日子', '几乎每天', '说不清']),
  ['经济或工作', '休息', '人际关系', '缺少盼头', '自己的时间', '其他', '暂时没有', '说不清'],
  ['没有', '有一点', '比较明显', '很大', '说不清'],
  ['有', '没有', '说不清']
];
const normal = [3, 2, 2, 0, 0, 1, 0, 3, 1, 0, 2, 1, 1, 1, 1];
const skipped = Array(15).fill(null);
const rest = '给休息留一点位置';
const connection = '找个人说说话';
let keyboard = false;
let inspect = () => {};

function check(ok, reason) {
  if (!ok) throw Error(`${page.dataset.view || 'startup'} / ${reason}`);
}

function get(selector) {
  const node = all(selector).find(visible);
  check(node && !node.disabled, `missing or disabled ${selector}`);
  return node;
}

function screen(view) {
  check(page.dataset.view === view, `expected ${view}`);
  get('#top ' + action('help'));
  const root = document.documentElement;
  check(root.scrollWidth <= root.clientWidth, `overflow ${root.scrollWidth} > ${root.clientWidth}`);
}

function click(selector) {
  const target = get(selector);
  if (keyboard) {
    for (let n = 0; n < 40 && document.activeElement !== target; n++) driver.press('\t');
    check(document.activeElement === target, `Tab cannot reach ${selector}`);
    // In an off-screen WebView, Tab moves activeElement but there is no key window
    // to activate :focus. T09 also verifies the focus rule in the loaded stylesheet.
    if (document.hasFocus()) {
      const style = getComputedStyle(target);
      check((style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0) ||
        style.boxShadow !== 'none', `no visible focus on ${selector}`);
    }
    driver.press('\r');
  } else target.click();
  inspect();
}

function doAction(name) { click(action(name)); }

function question(index, selected = null, editing = false) {
  screen('quiz');
  const id = 'Q' + (index + 1);
  const progress = get('.progress');
  check(progress.innerText.trim() === `${index + 1} / 15`, `${id} progress: ${progress.innerText}`);
  check(progress.getAttribute('aria-valuenow') === String(index + 1) &&
    progress.getAttribute('aria-valuemax') === '15', `${id} accessible progress`);
  check(get('main h1').textContent.includes(titles[index]), `${id} wrong title`);
  const buttons = all('[data-option]');
  check(buttons.length === labels[index].length, `${id} option count`);
  labels[index].forEach((label, i) => {
    const button = get(option(i));
    check(button === buttons[i] && button.innerText.trim().startsWith(label), `${id} option ${i}`);
    check(button.getAttribute('aria-pressed') === String(i === selected), `${id} unexpected selection`);
  });
  get(action('skip'));
  if (editing) {
    const confirm = page.querySelector(action('next'));
    check(confirm?.innerText === '更新反馈' && confirm.disabled === (selected === null),
      id + ' missing edit confirmation');
  } else {
    check(!page.querySelector(action('next')), id + ' redundant next button');
    if (index) check(get(action('back')).innerText === '上一题', id + ' cannot go back');
  }
}

function quiz(answers) {
  screen('home');
  click('main ' + action('start'));
  answers.forEach((answer, index) => {
    question(index);
    if (answer === null) return doAction('skip');
    click(option(answer));
  });
}

function checkList(expected) {
  screen('review');
  check(all('[data-edit]').length === 15 && expected.length === 15, 'incomplete review');
  expected.forEach((answer, index) => {
    const label = answer === null ? '已跳过' : labels[index][answer];
    check(get(edit(index)).textContent.includes(titles[index]), `wrong row ${index + 1}`);
    const row = get(edit(index) + ' b');
    check(row.innerText.trim().startsWith(label), `changed answer ${index + 1}`);
  });
}

function review(expected) {
  doAction('review');
  checkList(expected);
}

function result(title) {
  screen('result');
  if (title) check(get('.insight h1').innerText === title, 'wrong priority');
  check(!/总分|得分|诊断|高风险|低风险/.test(page.innerText), 'score or diagnosis');
  check(all('.insight').length <= 2 && all('.actionbox').length === 1, 'unexpected advice count');
  check(get('.actionbox p').innerText.trim(), 'empty action');
}

function topicEvidence(label) {
  click('.insight summary');
  const first = get('.insight');
  check(first.querySelector('details').innerText.includes(titles[12]), 'missing Q13 evidence');
  check([...first.querySelectorAll('details strong')].some(node =>
    visible(node) && node.innerText.trim() === label), 'wrong topic evidence');
  screen('result');
}

function T01() {
  quiz(normal);
  result(rest);
  topicEvidence('休息');
  check(!page.querySelector('.impact, .supportnote'), 'unexpected support');
}

function T01topic() {
  const answers = skipped.slice();
  answers[12] = 1;
  quiz(answers);
  result(rest);
  topicEvidence('休息');
  check(all('.insight').length === 1 && all('.insight details strong').length === 1, 'invented evidence');
  review(answers);
}

function noConclusion() {
  result('暂时不下结论');
  check(!page.querySelector('.insight details') && all('.insight').length === 1, 'invented evidence');
  check(!page.querySelector('.impact'), 'invented impact');
}

function T02skip() {
  quiz(skipped);
  noConclusion();
  check(!page.querySelector('.supportnote'), 'inferred Q15 from skip');
  review(skipped);
}

function safety() {
  immediate('safety');
  get(action('danger'));
  get(action('unsure'));
  get(action('safe'));
  check(!page.querySelector('.insight, .impact, .actionbox'), 'ordinary advice on safety page');
}

const unsure = [...Array(12).fill(4), 7, 4, 2];
function T02unsure() {
  quiz(unsure);
  safety();
  doAction('safe');
  noConclusion();
  get('.supportnote');
  review(unsure);
}

function T03() {
  T01();
  review(normal);
  click(edit(12));
  question(12, 1, true);
  click(option(2));
  doAction('back');
  checkList(normal);
  doAction('done');
  result(rest);
  review(normal);
  click(edit(12));
  question(12, 1, true);
  click(option(2));
  doAction('next');
  result(connection);
  check(!page.innerText.includes(rest), 'stale advice');
  topicEvidence('人际关系');
  const answers = normal.slice();
  answers[12] = 2;
  review(answers);
  click(edit(12));
  question(12, 2, true);
  doAction('skip');
  screen('result');
  answers[12] = null;
  review(answers);
}

function T03back() {
  quiz([0]);
  question(1);
  doAction('back');
  question(0, 0);
  click(option(4));
  question(1);
  doAction('back');
  question(0, 4);
  doAction('help');
  immediate('help');
  doAction('return-help');
  question(0, 4);
  click(option(4));
  question(1);
  doAction('clear');
  doAction('confirm-clear');
  empty();
  quiz([]);
  question(0);
}

function resumeFromHome() {
  doAction('home');
  screen('home');
  click('main ' + action('start'));
}

function T04() {
  quiz([3, 3, 3, 0, 0, 0, 0, 3, 3, 0, 3, 0, 6, 0, 0]);
  safety();
  check(!page.innerText.includes('按自己的节奏来'), 'safety overridden');
  resumeFromHome();
  safety();
  doAction('danger');
  immediate('urgent');
  resumeFromHome();
  immediate('urgent');
  doAction('recheck');
  safety();
}

function T04edit() {
  T01();
  const answers = normal.slice();
  // A previous "currently safe" confirmation must not silence a new response.
  for (const answer of [2, 0]) {
    review(answers);
    click(edit(14));
    question(14, answers[14], true);
    click(option(answer));
    safety();
    doAction('safe');
    result(rest);
    get('.supportnote');
    answers[14] = answer;
  }
  review(answers);
  click(edit(14));
  click(option(1));
  doAction('next');
  result(rest);
  check(!page.querySelector('.supportnote'), 'stale safety note');
  review(normal);
}

function T04rethink() {
  const answers = normal.slice();
  answers[14] = 0;
  quiz(answers);
  safety();
  doAction('rethink');
  question(14, 0);
  doAction('back');
  question(13, answers[13]);
  resumeFromHome();
  safety();
  doAction('rethink');
  question(14, 0);
  click(option(1));
  result(rest);
  review(normal);
}

function immediate(view) {
  screen(view);
  for (const word of ['急救', '急诊', '陪', '远离', '代为呼救']) {
    check(page.innerText.includes(word), `missing ${word}`);
  }
}

function T05() {
  quiz(unsure);
  safety();
  doAction('unsure');
  immediate('urgent');
  check(!page.querySelector('.insight, .impact, .actionbox'), 'ordinary advice on urgent page');
}

function T05direct() {
  screen('home');
  doAction('help');
  immediate('help');
}

function empty() {
  screen('home');
  check(get('main ' + action('start')).innerText.includes('看看最近的自己'), 'old answers restored');
  check(!page.querySelector(action('clear')), 'old session restored');
  check(location.pathname === '/index.html' && !location.search && !location.hash, 'answer URL');
  check(!localStorage.length && !sessionStorage.length && !document.cookie, 'stored data');
}

function watchPrivacy() {
  empty();
  const historyLength = history.length;
  const url = location.href;
  const calls = [];
  for (const method of ['log', 'info', 'warn', 'error', 'debug', 'table', 'trace', 'dir']) {
    console[method] = () => calls.push(method);
  }
  for (const [owner, method] of [
    [Storage.prototype, 'setItem'], [indexedDB, 'open'], [history, 'pushState'], [history, 'replaceState'],
    [window, 'fetch'], [XMLHttpRequest.prototype, 'send'], [navigator, 'sendBeacon']
  ]) {
    const original = owner[method];
    if (!original) continue;
    owner[method] = function (...args) {
      calls.push(method);
      return original.apply(this, args);
    };
  }
  inspect = () => {
    check(!localStorage.length && !sessionStorage.length && !document.cookie, 'saved answers');
    check(location.href === url && !history.state && history.length === historyLength, 'address or history change');
    check(!calls.length, `unexpected API use: ${calls.join(',')}`);
  };
}

function T06() {
  watchPrivacy();
  T01();
  doAction('clear');
  doAction('cancel');
  screen('result');
  doAction('clear');
  doAction('confirm-clear');
  empty();
}

// Run twice, both before and after a real reload, leaving a live session for Back.
function T06active() {
  watchPrivacy();
  quiz(unsure);
  safety();
  doAction('unsure');
  immediate('urgent');
}

// The native runner visits a blank same-origin page and then goes Back.
function afterClear() { empty(); }
function afterBack() {
  empty();
  T02skip();
}

const comicTitles = ['今天是什么日子？','每天都在还的房贷','两件都很重要的事','你最近在期待什么？'];
const comic = i => `[data-story="${i}"]`;
const busIndex = comicTitles.length - 1;

function comicPage(i) {
  screen('story');
  check(get('main h1').innerText === comicTitles[i], 'unexpected story ' + i);
  const image = get('main img');
  check(image.complete && image.naturalWidth > 0 && image.naturalHeight > 0,
    'image unavailable for story ' + i);
  check(image.alt.trim().length > 0, 'no image description for story ' + i);
  return image;
}

// The runner blocks new requests after the load event.
function T07() {
  T01();
  doAction('library');
  const sources = new Set();
  ['韭菜特别嫩', '还房贷', '今晚回来吃饺子吗', '它等的是谁'].forEach((excerpt, index) => {
    click(comic(index));
    sources.add(comicPage(index).src);
    click('main summary');
    check(get('main details[open]').innerText.includes(excerpt), 'offline transcript unavailable');
  });
  check(sources.size === comicTitles.length, 'reused comic image');
  doAction('help');
  immediate('help');
}

function T08() {
  T01();
  const before = page.textContent;
  const outcomes = new Set();
  for (let choice = 0; choice < 3; choice++) {
    doAction('library');
    click('[data-story="2"]');
    screen('story');
    click(`[data-choice="${choice}"]`);
    outcomes.add(get(`[data-ending="${choice}"]`).innerText);
    click('main ' + action('resume'));
    screen('result');
    check(page.textContent === before, 'story changed feedback');
    review(normal);
    doAction('done');
  }
  check(outcomes.size === 3, 'duplicate outcomes');
}

function T09() {
  keyboard = true;
  T01();
  review(normal);
  doAction('done');
  doAction('help');
  immediate('help');
  const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
  check(rules.some(rule => rule.selectorText?.includes(':focus-visible') &&
    (rule.style.outline || rule.style.boxShadow)), 'missing focus ring rule');
}

function impact(answer) {
  const note = get('.impact');
  check(note.innerText.includes(labels[13][answer]), 'wrong Q14 evidence');
  check(/专业|医生|医院/.test(note.innerText), 'missing professional support');
  check(note.compareDocumentPosition(get('.insight')) & Node.DOCUMENT_POSITION_FOLLOWING,
    'impact should precede ordinary advice');
}

function T11impact() {
  const answers = normal.slice();
  answers[13] = 2;
  quiz(answers);
  result(rest);
  impact(2);
  check(!page.querySelector('.supportnote'), 'Q14 treated as Q15');
  review(answers);
  click(edit(13));
  question(13, 2, true);
  click(option(1));
  doAction('next');
  result(rest);
  check(!page.querySelector('.impact'), 'stale impact');
  review(normal);
}

function T11safety() {
  const answers = normal.slice();
  answers[13] = 3;
  answers[14] = 0;
  quiz(answers);
  safety();
  doAction('safe');
  result(rest);
  const support = get('.supportnote');
  impact(3);
  check(support.compareDocumentPosition(get('.impact')) & Node.DOCUMENT_POSITION_FOLLOWING,
    'safety should precede impact');
  review(answers);
}

function T12() {
  const answers = skipped.slice();
  answers[6] = 2;
  answers[7] = 4;
  answers[12] = 1;
  quiz(answers);
  function checkRest(includesQ08) {
    result(rest);
    topicEvidence('休息');
    const evidence = id => `.insight [data-evidence="${id}"] strong`;
    check(get(evidence('Q07')).innerText === labels[6][2], 'missing Q07');
    if (includesQ08) {
      check(get(evidence('Q08')).innerText === labels[7][1], 'wrong Q08 evidence');
    } else {
      check(!page.querySelector('[data-evidence="Q08"]'), 'inferred Q08');
      check(!get('.insight > p').innerText.includes('放松'), 'inferred relaxation');
    }
    review(answers);
  }
  checkRest(false);
  click(edit(7));
  question(7, 4, true);
  click(option(1));
  doAction('next');
  answers[7] = 1;
  checkRest(true);
  click(edit(7));
  question(7, 1, true);
  doAction('skip');
  answers[7] = null;
  checkRest(false);
}

// Each layout must allow the whole sequence without revisiting the home screen.
function readShelf(layout) {
  click('main ' + action('library'));
  doAction(layout);
  screen('home');
  check(all('.stories [data-story]').length === 34, 'incomplete shelf');
  const covers = new Set();
  comicTitles.forEach((title,i) => {
    check(get(comic(i)).innerText.includes(title), 'incorrect card ' + i);
    const cover = get(comic(i) + ' .cover' + i);
    const style = getComputedStyle(cover);
    const img = cover.matches('img') ? cover : cover.querySelector('img');
    check(img ? img.naturalWidth > 0 : style.backgroundImage !== 'none', 'missing cover ' + i);
    covers.add(img ? img.src : style.backgroundImage + style.backgroundPosition);
  });
  check(covers.size === comicTitles.length, 'duplicate cover');
  comicTitles.forEach((_,i) => {
    click(comic(i));
    comicPage(i);
    if (i === 2) {
      check(get('.choose h2').innerText.includes('妈妈'), 'wrong question for third story');
      click('[data-choice="1"]');
      get('[data-ending="1"]');
    }
  });
  for(let i=4;i<34;i++){
    click(comic(i));
    screen('story');
    const frame=get('.artpage').getBoundingClientRect();
    check(Math.abs(frame.width * 16 / 9 - frame.height) < 2,'strip aspect ratio '+i);
    const panels=all('.strip .panel');
    check(panels.length===3 && get('.strip').getAttribute('aria-label'), 'missing strip '+i);
    const transcript=all('.storycopy details p');
    panels.forEach((panel,n)=>{
      const line=panel.querySelector('.line');
      check(line.textContent===transcript[n]?.textContent && line.scrollHeight<=line.clientHeight+1,
        'caption missing or cut off '+i+'/'+n);
      const css=getComputedStyle(panel.querySelector('.scene'),'::before');
      check(css.backgroundImage!=='none' && css.transform!=='none','missing artwork '+i);
    });
  }
  check(!page.querySelector('[data-story]'), 'next link after final story');
  check(!page.querySelector('[data-ending]'), 'previous ending carried forward');
  doAction('return-story');
  screen('home');
  check(get(action(layout)).getAttribute('aria-pressed') === 'true', 'forgot layout');
  const card = get(comic(33));
  check(document.activeElement === card, 'focus did not return to final card');
  const rect = card.getBoundingClientRect();
  const centre = rect.top + rect.height / 2;
  check(centre >= get('#top').getBoundingClientRect().bottom && centre < innerHeight,
    'returned card outside viewport');
}

function T15grid() { readShelf('grid'); }
function T15list() { readShelf('list'); }

// On narrow screens the library lives inside the navigation menu.
function visitBusComic(choice) {
  if (all('#top ' + action('menu')).some(visible)) {
    doAction('menu');
    click('#overlay ' + action('library'));
  } else click('#top ' + action('library'));
  screen('home');
  click(comic(busIndex));
  comicPage(busIndex);
  const prompt = get('.choose h2').innerText;
  check(prompt.trim() && !prompt.includes('妈妈'), 'previous story prompt carried forward');
  check(!page.querySelector('[data-ending]'), 'unexpected default response');
  const options = ['有件小事','暂时想不到','今天不想聊'];
  check(all('[data-choice]').length === options.length, 'fourth story option count');
  options.forEach((label,i) => {
    const button = get(`[data-choice="${i}"]`);
    check(button.innerText.includes(label) && button.getAttribute('aria-pressed') === 'false',
      'wrong initial choice ' + i);
  });
  let text;
  if (choice !== null) {
    click(`[data-choice="${choice}"]`);
    text = get(`[data-ending="${choice}"]`).innerText.trim();
    check(text.length && all('[data-ending]').length === 1, 'fourth story response');
    if (choice === 1) check(text === '嗯。那就坐一会儿。', 'unexpected reply to unsure');
  }
  click('main ' + action('resume'));
  return text;
}

function T16quiz() {
  watchPrivacy();
  quiz(normal.slice(0,7));
  click(option(4));
  question(8);
  doAction('back');
  visitBusComic(1);
  question(7,4);
  doAction('back');
  question(6,normal[6]);
  click(option(normal[6]));
  visitBusComic(null);
  question(7,4);
}

function T16result() {
  watchPrivacy();
  T01();
  const before = page.textContent;
  const outcomes = new Set();
  for (const choice of [null, 0, 1, 2]) {
    const text = visitBusComic(choice);
    if (choice !== null) outcomes.add(text);
    result(rest);
    check(page.textContent === before, 'fourth story changed feedback');
    review(normal);
    doAction('done');
  }
  check(outcomes.size === 3, 'identical fourth story replies');
}

function T16safety() {
  watchPrivacy();
  const answers = normal.slice();
  answers[13] = 3;
  answers[14] = 2;
  quiz(answers);
  safety();
  visitBusComic(1);
  safety();
  doAction('unsure');
  immediate('urgent');
  visitBusComic(null);
  immediate('urgent');
  check(!page.querySelector('.insight, .impact, .actionbox'), 'story bypassed urgent support');
  doAction('recheck');
  doAction('safe');
  result(rest);
  get('.supportnote');
  impact(3);
  review(answers);
}

function T17zoom() {
  click(comic(busIndex));
  const original = comicPage(busIndex);
  check(original.naturalWidth * 16 === original.naturalHeight * 9, 'wrong fourth comic aspect ratio');
  const width = original.getBoundingClientRect().width;
  const frame = get('.artpage').getBoundingClientRect();
  check(Math.abs(frame.width * 16 / 9 - frame.height) < 2, 'expected portrait 9:16 frame');
  click('main summary');
  click('[data-choice="1"]');
  const reply = get('[data-ending="1"]').innerText;
  doAction('zoom');
  const expanded = comicPage(busIndex);
  check(expanded.src === original.src && expanded.getBoundingClientRect().width > width, 'zoom failed');
  check(get(action('zoom')).getAttribute('aria-pressed') === 'true', 'missing zoom state');
  if (innerWidth < 760) {
    const scroller = get('.artscroll');
    check(['scroll','auto'].includes(getComputedStyle(scroller).overflowX), 'cannot pan enlarged image');
    scroller.scrollLeft = scroller.scrollWidth;
    check(scroller.scrollLeft > 0 && scrollX === 0, 'pan should only move the image');
  }
  doAction('zoom');
  check(Math.abs(comicPage(busIndex).getBoundingClientRect().width - width) < 1, 'zoom not restored');
  check(get('main details[open]').innerText.includes('它等的是谁'), 'transcript collapsed');
  check(get('[data-ending="1"]').innerText === reply, 'reply lost on zoom');
  doAction('return-story');
  empty();
}

// Presentation choices affect one suggestion only. No real answers are used.
const modeButton = id => `.actionbox [data-mode="${id}"]`;
function activeMode(expected) {
  result();
  check(get('.insight').contains(get('.actionbox')), 'action not attached to first observation');
  check(all('[data-mode]').length === 4, 'expected one set of four actions');
  for (const id of ['original', 'short', 'alone', 'pause']) {
    const button = get(modeButton(id));
    check(button.innerText.trim() && button.getAttribute('aria-pressed') === String(id === expected),
      'incorrect action selection: ' + id);
  }
  return get('.actionbox p').innerText.trim();
}

function selectMode(id) {
  click(modeButton(id));
  return activeMode(id);
}

function observationPairs() {
  return all('.insight').map(row => {
    const evidence = [...row.querySelectorAll('[data-evidence]')];
    check(evidence.length, 'observation lost its evidence');
    return [row.querySelector('h1,h2').innerText.trim(),
      ...evidence.map(item => item.dataset.evidence + '/' + item.textContent.trim())].join('|');
  });
}

function sameObservations(expected, reason) {
  check(JSON.stringify(observationPairs()) === JSON.stringify(expected), reason);
}

function T18modes() {
  watchPrivacy();
  quiz(normal);
  const original = activeMode('original');
  const observations = observationPairs();
  const actions = new Set([original]);
  for (const id of ['short', 'alone', 'pause']) {
    actions.add(selectMode(id));
    sameObservations(observations, 'mode changed observations');
  }
  check(actions.size === 4, 'same action for different needs');
  check(selectMode('original') === original, 'could not restore original action');
  doAction('swap-topic');
  selectMode('alone');
  doAction('clear');
  doAction('confirm-clear');
  empty();
  quiz(normal);
  check(activeMode('original') === original, 'previous action survived clear');
  sameObservations(observations, 'previous order survived clear');
  review(normal);
}

function T18empty() {
  watchPrivacy();
  quiz(skipped);
  noConclusion();
  check(!page.querySelector('[data-mode], [data-action="swap-topic"]'), 'unknown prompted actions');
  review(skipped);
  click(edit(12));
  click(option(1));
  doAction('next');
  activeMode('original');
  check(!page.querySelector(action('swap-topic')), 'swap offered with just one topic');
  doAction('clear');
  doAction('confirm-clear');
  empty();
  const fine = skipped.slice();
  fine[0] = 3; // A positive observation may accompany the explicit "nothing for now".
  fine[12] = 6;
  quiz(fine);
  result('按自己的节奏来');
  check(!page.querySelector('[data-mode], [data-action="swap-topic"]'), 'fine prompted actions');
  review(fine);
}

function T19swap() {
  watchPrivacy();
  quiz(normal);
  const original = activeMode('original');
  const pair = observationPairs();
  check(pair.length === 2 && pair[0] !== pair[1], 'expected two distinct topics');
  selectMode('short');
  doAction('swap-topic');
  check(activeMode('original') !== original, 'second topic kept first action');
  const reversed = pair.slice().reverse();
  sameObservations(reversed, 'evidence did not follow its topic');
  const adjusted = selectMode('alone');
  doAction('help');
  immediate('help');
  doAction('return-help');
  check(activeMode('alone') === adjusted, 'lost selection after help');
  visitBusComic(1);
  check(activeMode('alone') === adjusted, 'lost selection after story');
  sameObservations(reversed, 'lost order after navigation');
  doAction('swap-topic');
  check(activeMode('original') === original, 'original action not restored after second swap');
  sameObservations(pair, 'original observations not restored');
  review(normal);
}

function T19edit() {
  watchPrivacy();
  quiz(normal);
  doAction('swap-topic');
  const chosen = selectMode('pause');
  const order = observationPairs();
  review(normal);
  click(edit(12));
  click(option(4));
  doAction('back');
  checkList(normal);
  doAction('done');
  check(activeMode('pause') === chosen, 'cancelled edit reset selection');
  sameObservations(order, 'cancelled edit reordered topics');
  review(normal);
  click(edit(12));
  click(option(4));
  doAction('next');
  activeMode('original');
  topicEvidence('自己的时间');
  check(!page.textContent.includes(chosen), 'previous suggested action survived edit');
  const changed = normal.slice();
  changed[12] = 4;
  review(changed);
}

function T20safety() {
  watchPrivacy();
  const answers = normal.slice();
  answers[13] = 3;
  answers[14] = 2;
  quiz(answers);
  safety();
  doAction('unsure');
  immediate('urgent');
  check(!page.querySelector('.actionbox, [data-mode], [data-action="swap-topic"]'),
    'urgent support obscured by ordinary actions');
  doAction('recheck');
  safety();
  doAction('safe');
  function priority(mode) {
    activeMode(mode);
    impact(3);
    check(get('.supportnote').compareDocumentPosition(get('.impact')) & Node.DOCUMENT_POSITION_FOLLOWING,
      'support no longer precedes daily impact');
  }
  priority('original');
  selectMode('pause');
  priority('pause');
  doAction('swap-topic');
  priority('original');
  selectMode('short');
  priority('short');
  review(answers);
  click(edit(14));
  click(option(0));
  safety();
  doAction('safe');
  priority('original');
}

// A new result UI alone is insufficient. Verify the cross-topic rule loaded too.
function T21combined() {
  watchPrivacy();
  const answers = skipped.slice();
  answers[4] = 3;
  answers[6] = 3;
  answers[9] = 3;
  answers[12] = 1;
  quiz(answers);
  result('惦记着开销，也想歇一会儿');
  const rows = observationPairs();
  check(rows.length === 2 && rows[0].includes('Q05/') && rows[0].includes('Q07/') &&
    rows[0].includes('Q13/') && rows[1].includes('Q10/'), 'cross-topic evidence');
  check(selectMode('short').includes('账单'), 'missing contextual bill tip');
  doAction('swap-topic');
  check(!selectMode('short').includes('账单'), 'stale context');
  review(answers);
  click(edit(4));
  doAction('skip');
  result(rest);
  check(!observationPairs().some(item=>item.includes('Q05/')), 'cleared answer in evidence');
  check(!selectMode('short').includes('账单'), 'cleared answer in action');
}

// One activation per answer, including reselecting an answer after going back.
function T22advance() {
  watchPrivacy();
  click('main ' + action('start'));
  click(option(0));
  question(1);
  click(option(1));
  question(2);
  doAction('back');
  question(1, 1);
  doAction('back');
  question(0, 0);
  click(option(normal[0]));
  question(1, 1);
  click(option(1));
  question(2);
  doAction('back');
  question(1, 1);
  click(option(normal[1]));
  for (let index = 2; index < normal.length; index++) {
    question(index);
    click(option(normal[index]));
  }
  result(rest);
  review(normal);
}

// The second click of a double-click can hit a newly rendered answer button.
function T23double() {
  watchPrivacy();
  click('main ' + action('start'));
  const rect = get(option(0)).getBoundingClientRect();
  function press(detail,selector=option(0)) {
    get(selector).dispatchEvent(new MouseEvent('click', {
      bubbles:true, cancelable:true, detail,
      clientX:Math.round(rect.left + rect.width / 2),
      clientY:Math.round(rect.top + rect.height / 2)
    }));
    inspect();
  }
  press(1);
  question(1);
  press(2);
  question(1);
  click(option(3));
  question(2);
  doAction('back');
  question(1, 3);
  doAction('clear');
  doAction('confirm-clear');
  quiz(normal);
  review(normal);
  click(edit(14));
  press(1,option(2));
  press(2,action('safe'));
  safety();
  doAction('safe');
  result(rest);
}

// All resources must work locally, without initiating any contact or recording answers.
function checkResources(view) {
  immediate(view);
  const panel = get('details.emergency-list');
  if (view === 'urgent') check(panel.open, 'urgent numbers hidden');
  if (!panel.open) click('details.emergency-list summary');
  check(panel.open, 'cannot display emergency numbers');
  const text = panel.innerText.replace(/\s/g, '');
  for (const [area, number] of [['中国大陆','120'], ['香港','999'], ['澳门','999'], ['台湾','119'], ['日本','119']]) {
    const suffix = text.split(area)[1];
    check(suffix && suffix.match(/\d+/)?.[0] === number, 'incorrect number for ' + area);
  }
  check(text.includes('其他地区') && text.includes('2026-12-26'), 'missing fallback or verification date');
  check(!document.querySelector('a[href^="tel:"], a[href^="sms:"]'), 'unexpected contact link');
  screen(view);
}

function T24resources() {
  watchPrivacy();
  doAction('help');
  checkResources('help');
  click('details.emergency-list summary');
  check(!get('details.emergency-list').open, 'cannot close emergency numbers');
  doAction('return-help');
  empty();
}

function showSupportCard(view, kind) {
  const before = page.textContent;
  doAction('show-' + kind);
  const dialog = get('#overlay.show-card [role="dialog"]');
  check(dialog.getAttribute('aria-modal') === 'true' && page.inert, 'card does not isolate page');
  check(dialog.scrollWidth <= dialog.clientWidth, 'card overflows horizontally');
  const text = dialog.innerText.trim();
  check(text.includes(kind === 'company' ? '陪' : '急救'), 'wrong message for ' + kind);
  check(!dialog.querySelector('a, input, textarea, [data-evidence], [data-option], .insight') &&
    !/这两周的你|几乎每天|过去两周|说不清|一半以上的日子|\d{3}/.test(text), 'private data or contact in card');
  click('#overlay ' + action('cancel'));
  check(getComputedStyle(document.getElementById('overlay')).display === 'none' && !page.inert,
    'card did not close');
  screen(view);
  check(page.textContent === before, 'card changed underlying content');
  return text;
}

function T25show() {
  watchPrivacy();
  doAction('help');
  const company = showSupportCard('help', 'company');
  const urgent = showSupportCard('help', 'urgent');
  check(company !== urgent, 'support messages must be distinct');
  doAction('return-help');
  quiz(normal.slice(0, 3));
  doAction('help');
  check(showSupportCard('help', 'company') === company &&
    showSupportCard('help', 'urgent') === urgent, 'answers changed card contents');
  doAction('return-help');
  question(3);
  doAction('back');
  question(2, normal[2]);
}

function T26urgent() {
  watchPrivacy();
  quiz(unsure);
  safety();
  checkResources('safety');
  const text = showSupportCard('safety', 'urgent');
  safety();
  doAction('unsure');
  checkResources('urgent');
  check(showSupportCard('urgent', 'urgent') === text, 'different card after safety check');
  resumeFromHome();
  immediate('urgent');
  doAction('recheck');
  safety();
  doAction('safe');
  noConclusion();
  get('.supportnote');
  review(unsure);
}

function T27return() {
  watchPrivacy();
  click(comic(busIndex));
  comicPage(busIndex);
  click('main summary');
  click('[data-choice="1"]');
  const reply = get('[data-ending="1"]').innerText;
  doAction('help');
  immediate('help');
  doAction('return-help');
  comicPage(busIndex);
  check(get('.storycopy details').open && get('[data-ending="1"]').innerText === reply,
    'lost transcript or reply after returning from help');
  doAction('return-story');
  T01();
  const advice = selectMode('alone');
  const evidence = observationPairs();
  doAction('help');
  immediate('help');
  doAction('return-help');
  check(get('.insight details').open && activeMode('alone') === advice,
    'lost evidence or action after returning from help');
  sameObservations(evidence, 'changed evidence on return');
  review(normal);
}

function T28quiet(){
  watchPrivacy();
  const sit=()=>{
    click('main '+action('quiet'));
    check(page.dataset.view==='quiet' && get('.qw-cat') && get('.qw-field'), 'missing window');
    check(!visible(document.querySelector('#top')) && !page.querySelector('audio,video'), 'unexpected distraction');
    check(document.documentElement.scrollWidth<=innerWidth,'window too wide');
  };
  sit();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    click('.qw-bar label');
    check(getComputedStyle(get('.qw-tail')).animationPlayState==='paused','animation still running');
    doAction('help');
    doAction('return-help');
    check(document.getElementById('still-window').checked,'lost pause');
  }
  doAction('back-quiet');
  empty();
  quiz(normal.slice(0,3));
  sit();
  doAction('back-quiet');
  question(3);
  doAction('back');
  question(2,normal[2]);
}

function T29shelf(){
  watchPrivacy();
  doAction('list');
  const counts={family:6,rest:5,learn:5,money:6,work:6,friends:6};
  const seen=new Set();
  for(const [theme,count] of Object.entries(counts)){
    const filter='[data-filter="'+theme+'"]';
    click(filter);
    check(get(filter).getAttribute('aria-pressed')==='true','wrong theme');
    click('.dilemma summary');
    check(all('.dilemma li').length===2 && get('.words'),'missing trade-off');
    const batch=all('.storyCard').map(b=>b.dataset.story);
    check(batch.length===count,theme+' card count');
    for(const id of batch){
      check(!seen.has(id),'duplicate story');seen.add(id);
      click(comic(id));
      screen('story');
    }
    check(!page.querySelector('[data-story]'),'escaped selected theme');
    doAction('return-story');
    check(get('.dilemma').open && get('.stories.list'),'lost open theme');
    check(document.activeElement===get(comic(batch.at(-1))),'lost focus');
  }
  click('[data-filter="all"]');
  check(seen.size===34 && all('.storyCard').length===34,'incomplete anthology');
  empty();
}

function T30reply(){
  watchPrivacy();
  const values=skipped.slice();
  values[4]=3;values[6]=3;values[9]=3;values[12]=1;values[14]=1;
  quiz(values);
  const pairs=observationPairs();
  selectMode('short');
  const route=key=>click('[data-direction="'+key+'"]');
  route('why');
  check(get('#reply').innerText.includes('扣款'),'unrelated explanation');
  route('limit');
  const reply=get('#reply').innerText;
  check(reply.includes('开销'),'missing practical constraint');
  click('.story-route');
  comicPage(1);
  doAction('zoom');
  click('main '+action('resume'));
  result();
  check(get('#reply').innerText===reply,'forgot reply');
  route('do');
  activeMode('short');
  sameObservations(pairs,'changed original evidence');
  doAction('swap-topic');
  check(!get('.story-route').innerText.includes('房贷'),'stale story after swap');
  review(values);
}

function T31guard(){
  watchPrivacy();
  quiz(unsure);
  safety();
  doAction('home');
  click('main '+action('quiet'));
  doAction('back-quiet');
  doAction('start');
  safety();
  doAction('safe');
  get('.supportnote');
  doAction('clear');
  doAction('confirm-clear');
  quiz(skipped);
  noConclusion();
  check(!page.querySelector('.directions,.story-route'),'invented context');
  doAction('clear');
  doAction('confirm-clear');
  const split=skipped.slice();split[0]=3;split[1]=0;
  quiz(split);
  click('[data-direction="why"]');
  check(get('#reply').innerText.includes('日常') && !get('#reply').innerText.includes('以前喜欢'),
    'Q02 attributed to Q01');
  check(get('.story-route').innerText.includes('今天在店里吃'),'expected everyday story');
}

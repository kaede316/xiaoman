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

function question(index, selected = null) {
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
  check(page.querySelector(action('next'))?.disabled === (selected === null), `${id} next button state`);
}

function quiz(answers) {
  screen('home');
  click('main ' + action('start'));
  answers.forEach((answer, index) => {
    question(index);
    if (answer === null) return doAction('skip');
    click(option(answer));
    if (index === 14 && answer !== 1) return; // Q15 routes to safety on selection.
    check(get(option(answer)).getAttribute('aria-pressed') === 'true', 'selection lost');
    doAction('next');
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
  question(12, 1);
  click(option(2));
  doAction('back');
  checkList(normal);
  doAction('done');
  result(rest);
  review(normal);
  click(edit(12));
  question(12, 1);
  click(option(2));
  doAction('next');
  result(connection);
  check(!page.innerText.includes(rest), 'stale advice');
  topicEvidence('人际关系');
  const answers = normal.slice();
  answers[12] = 2;
  review(answers);
  click(edit(12));
  question(12, 2);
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
  question(0, 4);
  doAction('help');
  immediate('help');
  doAction('return-help');
  question(0, 4);
  doAction('next');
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
    question(14, answers[14]);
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
  doAction('next');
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
  check(get('main ' + action('start')).innerText.includes('开始自检'), 'old answers restored');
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

// The runner blocks new requests after the load event.
function T07() {
  T01();
  doAction('library');
  ['韭菜特别嫩', '还房贷', '今晚回来吃饺子吗'].forEach((excerpt, index) => {
    click(`[data-story="${index}"]`);
    screen('story');
    const image = get('main img');
    check(image.complete && image.naturalWidth > 0, 'offline image unavailable');
    click('main summary');
    check(page.innerText.includes(excerpt), 'offline transcript unavailable');
  });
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
  question(13, 2);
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
  question(7, 4);
  click(option(1));
  doAction('next');
  answers[7] = 1;
  checkRest(true);
  click(edit(7));
  question(7, 1);
  doAction('skip');
  answers[7] = null;
  checkRest(false);
}

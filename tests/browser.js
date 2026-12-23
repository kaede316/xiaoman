// Executed inside each newly loaded page by webkit.m. All answers are synthetic.
const page = document.querySelector('main#app');
const all = selector => [...document.querySelectorAll(selector)];
const visible = element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible';
const action = name => `[data-action="${name}"]`;
const option = index => `[data-option="${index}"]`;
const normal = [2, 1, 1, 1];
const rest = '给休息留一点位置';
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
    driver.press('\r');
  } else target.click();
  inspect();
}

function doAction(name) { click(action(name)); }

function quiz(answers) {
  screen('home');
  click('main ' + action('start'));
  answers.forEach((answer, index) => {
    screen('quiz');
    check(get('.progress').innerText.includes(`${index + 1} / 4`), 'wrong progress');
    check(!document.querySelector('[data-option][aria-pressed="true"]'), 'unexpected preset');
    if (answer === null) return doAction('skip');
    click(option(answer));
    if (index === 3 && answer !== 1) return;
    check(get(option(answer)).getAttribute('aria-pressed') === 'true', 'selection lost');
    doAction('next');
  });
}

function review(expected) {
  doAction('review');
  screen('review');
  expected.forEach((answer, index) => {
    const row = get(`[data-edit="${index}"] b`);
    check(row.innerText.trim().startsWith(answer), `changed answer ${index + 1}`);
  });
}

function T01() {
  quiz(normal);
  screen('result');
  check(get('main h1').innerText === rest, 'wrong priority');
  check(!/总分|得分|诊断|高风险|低风险/.test(page.innerText), 'score or diagnosis');
  check(all('.insight').length <= 2 && all('.actionbox').length === 1, 'unexpected advice count');
  click('.insight summary');
  check(get('.insight details strong').innerText === '休息', 'wrong evidence');
}

function T02skip() {
  quiz([null, null, null, null]);
  screen('result');
  check(get('main h1').innerText === '暂时不下结论', 'unsupported result');
  check(!page.querySelector('details') && all('.insight').length === 1, 'invented evidence');
  review(Array(4).fill('已跳过'));
}

function T02unsure() {
  quiz([4, 4, 6, 2]);
  screen('safety');
  get(action('unsure'));
  check(!page.querySelector('.insight'), 'ordinary advice on safety page');
}

function T03() {
  T01();
  const answers = ['一半以上的日子', '偶尔几天', '休息', '没有'];
  review(answers);
  click('[data-edit="2"]');
  screen('quiz');
  click(option(2));
  doAction('next');
  screen('result');
  check(get('main h1').innerText === '找个人说说话' && !page.innerText.includes(rest), 'stale advice');
  answers[2] = '人际关系';
  review(answers);
}

function T04() {
  quiz([3, 3, 5, 0]);
  screen('safety');
  get(action('unsure'));
  check(!page.querySelector('.insight') && !page.innerText.includes('按自己的节奏来'), 'safety overridden');
  doAction('home');
  click('main ' + action('start'));
  screen('safety');
}

function immediate(view) {
  screen(view);
  for (const word of ['急救', '急诊', '陪', '远离', '代为呼救']) {
    check(page.innerText.includes(word), `missing ${word}`);
  }
}

function T05() {
  T02unsure();
  doAction('unsure');
  immediate('urgent');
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

function T06() {
  empty();
  const historyLength = history.length;
  const url = location.href;
  const calls = [];
  for (const method of ['log', 'info', 'warn', 'error', 'debug', 'table', 'trace', 'dir']) {
    console[method] = () => calls.push(method);
  }
  for (const [owner, method] of [[Storage.prototype, 'setItem'], [indexedDB, 'open']]) {
    const original = owner[method];
    owner[method] = function (...args) {
      calls.push(method);
      return original.apply(this, args);
    };
  }
  inspect = () => {
    check(!localStorage.length && !sessionStorage.length && !document.cookie, 'saved answers');
    check(location.href === url && !history.state && history.length === historyLength, 'address or history change');
    check(!calls.length, `console or storage use: ${calls.join(',')}`);
  };
  T01();
  doAction('clear');
  doAction('cancel');
  screen('result');
  doAction('clear');
  doAction('confirm-clear');
  empty();
}

// The native runner performs a real reload, visits a blank same-origin page, then goes Back.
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
    review(['一半以上的日子', '偶尔几天', '休息', '没有']);
    doAction('done');
  }
  check(outcomes.size === 3, 'duplicate outcomes');
}

function T09() {
  keyboard = true;
  T01();
  doAction('review');
  screen('review');
  doAction('done');
  doAction('help');
  immediate('help');
  const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]);
  check(rules.some(rule => rule.selectorText?.includes(':focus-visible') &&
    (rule.style.outline || rule.style.boxShadow)), 'missing focus ring rule');
}

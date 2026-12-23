# 小满 · v0.3

用 15 个问题回望过去两周，也可以只读一篇生活漫画。网页面向成年中文读者，支持离线使用。没有分数、排名和诊断，也无人实时接收回答。

## 打开

浏览器直接打开 [dist/index.html](dist/index.html)，保持同目录文件完整。若想只带一个文件，执行以下命令，打开生成的 `build/xiaoman.html`。导出仅依赖 Python 3 标准库。

```sh
python3 tools/export.py
```

也可以仅在本机启动预览。

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

浏览器访问 <http://127.0.0.1:8765/>。按 Ctrl+C 停止预览。

## 自检和隐私

- 前 12 题回顾当下感受、未来期待、现实压力、休息、情感连接与自主选择。最后 3 题分别询问最想减轻的负担、日常影响与安全。每题都可以跳过。
- 反馈先照顾安全和生活受影响的情况，再从读者主动选择的主题出发。可展开「依据哪些回答？」或回改任一题。跳过与「说不清」分别记录，均不作为否定答案。安全题选「有」或「说不清」会先打开支持页。
- 回答只暂存于当前页面内存。回到首页可继续，刷新或确认清除后重置。不接账号、埋点、外部字体、在线 AI 或数据库。漫画选择不会改变自检结果。
- 三篇漫画均有文字版，原图以 9∶16 画框等比展示。第三篇有三种可切换的文字结局。

## 文件分工

| 文件 | 内容 |
| --- | --- |
| [dist/checkin.js](dist/checkin.js) | 题号、题目、选项、天数范围和支持页触发条件 |
| [dist/feedback.js](dist/feedback.js) | 按回答选择建议，去除重复主题，保留依据 |
| [dist/app.js](dist/app.js) | 答题、回改、支持页、清除与漫画导航 |
| [dist/content.js](dist/content.js) | 漫画图文及互动结局 |
| [dist/style.css](dist/style.css) | 手机与桌面布局、键盘焦点样式 |
| [PLAN.md](PLAN.md) | 题目清单、匹配示例、验收范围、版本和同步记录 |

## 回归检查

在项目根目录运行。下方命令使用 macOS 的 JavaScriptCore 和 WebKit，浏览器测试需 Xcode Command Line Tools。全部输入均为模拟数据。单文件测试只提供导出的 HTML 和测试空白页，可发现意外的外部依赖。

```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc dist/checkin.js dist/feedback.js tests/rules.js
python3 tools/export.py
python3 tests/browser.py
python3 tests/browser.py --standalone build/xiaoman.html
```

规则测试覆盖指定场景、任意两题的选项组合和前 12 题的两端频次组合。浏览器测试每版运行 19 条路径，每条覆盖 320、390、1440 像素三种宽度。测试验证程序行为。面向公众试用前仍需专业内容审阅和地区资源核验。

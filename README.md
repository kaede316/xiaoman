# 小满 · v1.0 · 公开体验版

**[打开小满 · 在线体验](https://kaede316.github.io/xiaoman/)**　手机和电脑均可直接访问，无需登录或下载。

用 15 个问题回望过去两周，读一篇生活漫画，或在麦田边的窗台看一会儿落日。网页面向成年中文读者，支持离线使用。没有分数、排名和诊断，也无人实时接收回答。

## 三个入口

- **看看最近的自己**　每题可跳过，不计分。反馈里可以了解一种可能的解释、挑选做法、看看暂时改变不了时能怎么办，或读一篇相关的故事。
- **读一段别人的故事**　34 篇漫画可按家庭生活、健康休闲、学习成长、财富、事业和人际关系筛选。展开「换作是你」，看看两种选择各自要付出什么。翻到下一篇时保留当前筛选。
- **今天什么都不想做**　没有倒计时、打卡和背景音乐。可暂停画面，也会遵循系统的减弱动态设置。自检中可以去窗边坐坐，回来接着答。

## 本地打开

浏览器直接打开 [docs/index.html](docs/index.html)，保持同目录文件完整。若想只带一个文件，执行以下命令，打开生成的 `build/xiaoman.html`。导出仅依赖 Python 3 标准库。

```sh
python3 tools/export.py
```

也可以仅在本机启动预览。

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory docs
```

浏览器访问 <http://127.0.0.1:8765/>。按 Ctrl+C 停止预览。

## 自检和隐私

- 前 12 题回顾当下感受、未来期待、现实压力、休息、情感连接与自主选择。最后 3 题分别询问最想减轻的负担、日常影响与安全。每题都可以跳过。
- 点选答案后自动前进。点「上一题」可查看原答案，重新点选即可继续。最后一题直接进入反馈或安全确认。通过「回看与修改」编辑单题时，仍可点「更新反馈」确认或点「返回清单」取消。
- 反馈先照顾安全和生活受影响的情况，再从读者主动选择的主题出发。可展开「依据哪些回答？」或回改任一题。跳过与「说不清」分别记录，均不作为否定答案。安全题选「有」或「说不清」会先打开支持页。
- 在结果页可以把原建议换成适合「时间很少」「想自己来」或「今天先歇歇」的做法。若有第二个想先处理的主题，点「看看这件事能怎么做」即可切换。原回答和帮助提示保持不变。
- 回答只暂存于当前页面内存。回到首页可继续，刷新或确认清除后重置。不接账号、埋点、外部字体服务、在线 AI 或数据库。漫画选择不会改变自检结果。
- 34 篇漫画均采用 9∶16 阅读画框，可以连续阅读、放大或切换文字版。第三篇有三种结局，第四篇[《你最近在期待什么？》](docs/assets/bus.jpg)为 9∶16 六格漫画，读完可选择回应，也可以直接离开。

## 手机阅读与求助

- 手机上的第 13 题会根据可用空间排成一列或两列。阅读漫画或查看反馈时，打开「寻求帮助」再点「返回」，可恢复展开的文字版或回答依据。
- 帮助页有「出示陪伴卡」和「出示急救求助卡」。卡片只显示固定文字，点「收起卡片」或按 Esc 回到原处。网页不会代拨、发送或读取剪贴板。
- 急救号码按所在地手动查阅，不请求定位。紧急页默认展开。五地官方来源、核对日期和人工检查清单见 [PLAN.md](PLAN.md) 第 4、6 节。离线文件中的号码为导出时的版本。

## 网站部署

GitHub Pages 的发布源选 `Deploy from a branch`，分支选 `main`，目录选 `/docs`。只将网页资源放进这个目录，测试、导出工具和项目记录留在外面。提交网页更新后，可在 Actions 查看 Pages 发布进度。

更新脚本或样式时，同步调整 `docs/index.html` 的所有脚本与样式的资源版本号和 `tests/webkit.m`、`tests/release.js` 的版本检查，避免浏览器混用旧规则和新界面。导出工具会移除版本参数，将所有资源嵌入一个文件。

在线访问时，[GitHub Pages 会出于安全目的记录访客 IP 地址](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)。网页不上传自检回答。请勿在公开的 Issues 或讨论中填写个人答题内容。

## 文件分工

| 文件 | 内容 |
| --- | --- |
| [docs/checkin.js](docs/checkin.js) | 题号、题目、选项、天数范围和支持页触发条件 |
| [docs/feedback.js](docs/feedback.js) | 按回答选择建议，去除重复主题，保留依据 |
| [docs/adapt.js](docs/adapt.js) | 根据当前主题和读者选择，给出不同的做法 |
| [docs/app.js](docs/app.js) | 答题、回改、支持页、清除与漫画导航 |
| [docs/content.js](docs/content.js) | 漫画图文及互动结局 |
| [docs/episodes.js](docs/episodes.js) 与 [docs/shelf.js](docs/shelf.js) | 30 篇三格漫画、主题筛选、图集定位和阅读 |
| [docs/themes.js](docs/themes.js) | 六种生活取舍、反馈解释和关联故事 |
| [docs/quiet.js](docs/quiet.js) 与 [docs/quiet.css](docs/quiet.css) | 以 SVG 和 CSS 绘制的安静窗景，支持暂停和减少动态 |
| [docs/style.css](docs/style.css) | 手机与桌面布局、键盘焦点样式 |
| [PLAN.md](PLAN.md) | 题目清单、匹配示例、验收范围、版本和同步记录 |

## 插画和字体

新增漫画由 AI 辅助绘制，逐格匹配的中文对白以网页文字呈现。窗景用 SVG 与 CSS 绘制。网站和单文件都内嵌中文字体子集，避免设备缺少中文字体时正文与对白变成方框。字体来自 Noto CJK 简体中文版，保留 [SIL OFL 1.1 授权与版权声明](tools/OFL.txt)。

仅更新文案时若有新增字形，可在安装了 `fonts-noto-cjk`、`fonttools` 的环境运行 `python3 tools/fonts.py` 刷新 `docs/fonts.css`，再重新导出。直接浏览和导出不需要安装字体工具。

## 回归检查

在项目根目录运行。Node 检查页面渲染与离线资源一致性，Python 和 Playwright 在 Chrome 或 Chromium 中执行同一组模拟操作。

```sh
python3 tools/export.py
node tests/release.js
node -e "require('vm').runInThisContext(['docs/checkin.js','docs/feedback.js','docs/adapt.js','tests/rules.js'].map(p=>require('fs').readFileSync(p,'utf8')).join('\\n'))"
python3 -m pip install playwright==1.53.0
python3 -m playwright install chromium
python3 tests/chromium.py
python3 tests/chromium.py --standalone build/xiaoman.html
```

推送网页、工具或测试变更会触发 [GitHub Actions 回归](https://github.com/kaede316/xiaoman/actions/workflows/regression.yml)。主分支发布后可用 `python3 tests/pages.py` 逐个比对公开资源。测试仅用模拟数据，不向线上提交回答。

下方命令使用 macOS 的 JavaScriptCore 和 WebKit，浏览器测试需 Xcode Command Line Tools。全部输入均为模拟数据。单文件测试只提供导出的 HTML 和测试空白页，可发现意外的外部依赖。

```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc docs/checkin.js docs/feedback.js docs/adapt.js tests/rules.js
python3 tools/export.py
python3 tests/browser.py
python3 tests/browser.py --standalone build/xiaoman.html
```

规则测试覆盖指定场景、任意两题的选项组合和前 12 题的两端频次组合。浏览器测试每版运行 41 条路径，每条覆盖 320×568、390×844、1440×900 三种视口。测试验证程序行为。自编题目尚未经过专业内容审阅，已核对五地通用急救资料，实体手机尚待验证。

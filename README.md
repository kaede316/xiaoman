# 小满

四个关于近况的问题，三篇可以慢慢看的生活漫画。中文静态网页，供本地体验。仅作生活回顾，不提供诊断、风险评分或实时危机响应。

## 打开

直接用浏览器打开 `dist/index.html`，保持同目录的文件完整。若需单文件版，执行下面的命令，打开生成的 `build/xiaoman.html`。无需安装第三方包。

```sh
python3 tools/export.py
```

也可以仅在本机启动预览。

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

浏览器访问 <http://127.0.0.1:8765/>。按 Ctrl+C 停止预览。

## 内容与隐私

- `dist/content.js` 维护题目、漫画文字、反馈内容和匹配规则。`dist/app.js` 处理导航、帮助分支和答题状态。`dist/style.css` 处理排版。
- 回答仅暂存在页面内存中，不使用账号、Cookie、浏览器持久存储、分析脚本或在线 AI。刷新或选择「退出并清除」后本次回答消失。漫画选择不参与反馈。
- 本地插画与漫画为本项目生成。页面使用 9∶16 画框保留完整原图。第三篇的结局由页面文字呈现。
- 使用范围、测试记录及上线前的内容审阅事项见 [PLAN.md](PLAN.md)。

## 回归检查

在安装 Xcode Command Line Tools 的 macOS 上运行。测试仅使用虚构输入与本机临时服务，利用系统 WebKit 检查 320、390、1440 像素宽度。第二条测试命令只提供单个 HTML，避免意外依赖旁边的图片和脚本。

```sh
python3 tests/browser.py
python3 tests/browser.py --standalone build/xiaoman.html
```

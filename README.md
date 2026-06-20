# 小学数学公式助手

一个通过点击符号、选择公式模板和填写数值，向 Obsidian 笔记插入 LaTeX 数学公式的插件。

## 已实现

- 常用运算、比较、分数、几何和单位符号。
- `π、r、d、C、S、²、³、°、∠、△、□` 等小学几何符号。
- 长方形、正方形、三角形、平行四边形和梯形面积/周长。
- 圆面积、半径/直径圆周长、半圆面积和半圆周长。
- 可切换“保留 π”与“π = 3.14”。
- 公式实时预览，支持行内公式和独立公式块。
- 点击后插入当前 Markdown 编辑器光标位置。

## 开发

```powershell
npm.cmd install
npm.cmd test
npm.cmd run build
```

## 安装到 Obsidian

1. 执行 `npm.cmd run build`。
2. 在你的仓库中创建 `.obsidian/plugins/elementary-math-assistant/`。
3. 复制 `main.js`、`manifest.json` 和 `styles.css` 到该目录。
4. 重启 Obsidian，在“第三方插件”中启用“小学数学公式助手”。

启用后，点击左侧功能区的 `Σ` 图标打开右侧公式面板。

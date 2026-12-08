# Canvas Fold

在 Obsidian Canvas 思维导图中，点击 **−** 折叠分支。点击 **+**，分支上的卡片和连线就会重新显示。

[English](README.md) · [简体中文](README.zh-CN.md)

| 已展开 · 点击 **−** 折叠 | 已折叠 · 点击 **+** 展开 |
| --- | --- |
| ![主题连着两个分支，减号按钮位于主题卡片的右边缘。](docs/images/branch-expanded.png) | ![画布上只显示主题，点击其右边缘的加号按钮即可重新显示两个分支。](docs/images/branch-folded.png) |

两张截图展示的是同一个主题。折叠会隐藏两个分支。展开后，它们回到原位，连线也保留左图中的实线和虚线样式。

## 折叠分支

1. 打开画布，从主题卡片的**右边缘**向子卡片画一条连线。
2. 点击主题旁的 **−** 折叠其右侧分支。点击 **+** 可再次展开。
3. 也可以选中主题，在浮动工具栏中点击**折叠右侧分支**或**展开右侧分支**。

如果两条路径都通向同一张卡片，折叠其中一条路径后，仍可通过另一条路径看到该卡片。

## 设置连线样式

选中一条或多条连线，在浮动工具栏中打开**线型**，选择**实线**或**虚线**。示例中，上方分支使用实线，下方分支使用虚线。

## 安装

需要 **Obsidian 1.15.1 或更高版本**，并在**设置 → 核心插件**中启用 **Canvas（白板）**。

- **社区插件。** 打开 [Canvas Fold 插件市场页面](https://community.obsidian.md/plugins/canvas-line-style)，选择 **Add to Obsidian（添加到 Obsidian）**，然后安装并启用插件。
- **手动安装。** 从同一 [GitHub 发布版本](https://github.com/Tang-Jay/canvas-fold/releases)下载 `main.js`、`manifest.json` 和 `styles.css`。将它们放入 `<vault>/.obsidian/plugins/canvas-line-style/`，重启 Obsidian，再到**设置 → 第三方插件**中启用 **Canvas Fold**。

## 画布如何保存

卡片、文字和位置都保存在原来的 `.canvas` 文件中。插件将折叠状态保存在父卡片的 `canvasBranchCollapsed` 字段中，将线型保存在每条已设置样式的连线的 `canvasLineStyle` 字段中。停用插件后，折叠的分支会重新显示。再次启用时会恢复保存的视图。

## 从源码构建

安装 Node.js 和 npm 后，在仓库目录中运行以下命令。

```sh
npm ci --offline
npm run build
```

构建会检查 `canvas-fold.js` 的语法，并将其复制为 `main.js`。构建无需外部依赖包。

## 许可证

[MIT 许可证](LICENSE)。

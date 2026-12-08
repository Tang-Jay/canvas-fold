# Canvas Fold

Style individual Canvas connections and fold the branches that leave a card’s right edge. Other connections can keep a shared descendant visible. The plugin works locally with the built-in Canvas core plugin in Obsidian 1.15.1 or later.

## Use it

- **Style connections.** Select one or more edges, then choose **线型** in the floating toolbar. Choose **实线** for a solid line or **虚线** for a dashed line.
- **Fold a branch.** On a card with outgoing connections on its right edge, click its circular minus button, or select the card and choose **折叠右侧分支** in the toolbar. Click the plus button or **展开右侧分支** to expand it.
- **Follow a shared branch.** If two visible paths lead to the same card, folding one path leaves that card visible through the other. Folding hides cards and edges in the view and keeps their contents and positions in the Canvas file.

The plugin saves an edge’s style as `canvasLineStyle` and a card’s fold state as `canvasBranchCollapsed` in the existing `.canvas` file. Disabling the plugin reveals folded branches. Re-enabling it applies the stored settings again.

## 中文使用说明

- 选中一条或多条连线，在浮动工具栏中点击「线型」，选择「实线」或「虚线」。
- 点击卡片右侧的减号可折叠从右边缘引出的分支，点击加号即可展开。选中该卡片后，也可以使用工具栏的折叠按钮。
- 当另一条可见路径仍通向同一张卡片时，该卡片会继续显示。折叠状态和线型保存在原画布文件中。

## Build or install manually

Run `npm run build` with Node.js and npm. The build checks the JavaScript syntax and copies the plain JavaScript source in `canvas-fold.js` to the release entry point `main.js`. It requires no package downloads.

For a manual installation, place `main.js`, `manifest.json`, and `styles.css` from the same release in `.obsidian/plugins/canvas-line-style/` in your vault. Enable **Canvas** under **Core plugins**, then enable **Canvas Fold** under **Community plugins**.

## License

Canvas Fold is available under the [MIT License](LICENSE).

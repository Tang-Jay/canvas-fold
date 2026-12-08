# Canvas Fold

Fold a branch of an Obsidian Canvas mind map with **−**. Click **+** to bring its cards and connections back into view.

[English](README.md) · [简体中文](README.zh-CN.md)

| Expanded · click **−** to fold | Folded · click **+** to expand |
| --- | --- |
| ![A topic connects to two branches. The minus button sits on its right edge.](docs/images/branch-expanded.png) | ![Only the topic is visible. The plus button on its right edge brings both branches back.](docs/images/branch-folded.png) |

The screenshots show the same topic. Folding hides both branches. Expanding restores them in place, with the solid and dashed connections you see on the left.

## Fold a branch

1. Open a Canvas and draw a connection from the **right edge** of a topic card to a child card.
2. Click **−** beside the topic to fold its right-hand branches. Click **+** to expand them again.
3. You can also select the topic and use **折叠右侧分支** (Fold right branches) or **展开右侧分支** (Expand right branches) in the floating toolbar.

If two paths reach the same card, folding one path keeps the card visible through the other.

## Style a connection

Select one or more connections. In the floating toolbar, open **线型** (Line style) and choose **实线** (Solid) or **虚线** (Dashed). In the example, the upper branch has a solid line and the lower branch has a dashed line.

## Install

Requires **Obsidian 1.15.1 or later** with **Canvas** enabled under **Settings → Core plugins**.

- **Community plugins.** Open the [Canvas Fold listing](https://community.obsidian.md/plugins/canvas-line-style), choose **Add to Obsidian**, then install and enable the plugin.
- **Manual installation.** Download `main.js`, `manifest.json` and `styles.css` from the same [GitHub release](https://github.com/Tang-Jay/canvas-fold/releases). Place them in `<vault>/.obsidian/plugins/canvas-line-style/`, restart Obsidian and enable **Canvas Fold** under **Settings → Community plugins**.

## How the Canvas is saved

Cards, text and positions stay in the original `.canvas` file. The plugin saves the fold state on the parent card as `canvasBranchCollapsed` and the line style on each styled connection as `canvasLineStyle`. Disabling the plugin reveals the folded branches. Enabling it again restores the saved view.

## Build from source

Run these commands in the repository with Node.js and npm installed.

```sh
npm ci --offline
npm run build
```

The build checks the syntax of `canvas-fold.js` and copies it to `main.js`. It requires no external packages.

## License

[MIT License](LICENSE).

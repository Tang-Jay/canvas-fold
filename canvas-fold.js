/*!
MIT License

Copyright (c) 2026 Vault tools

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const { Plugin, Menu, addIcon, removeIcon, setIcon, setTooltip } = require("obsidian");

const BUTTON = "canvas-line-style-button";
const ICON = "canvas-line-style-picker";
const DASH = "canvas-line-style-dashed";

function selectedEdges(canvas) {
  const selection = [...canvas.selection];
  return selection.every(edge => canvas.edges.get(edge.id) === edge) ? selection : [];
}

function syncEdge(edge) {
  const group = edge.lineGroupEl;
  if (!group) return;
  const style = edge.unknownData?.canvasLineStyle;
  if (style === "solid" || style === "dashed") group.dataset.canvasLineStyle = style;
  else delete group.dataset.canvasLineStyle;
}

function currentStyle(edge) {
  if (edge.unknownData?.canvasLineStyle) return edge.unknownData.canvasLineStyle;
  // Existing edges can already be dashed by a vault CSS snippet.
  const path = edge.lineGroupEl?.querySelector(".canvas-display-path");
  const dash = path?.ownerDocument.defaultView.getComputedStyle(path).strokeDasharray;
  return dash && dash !== "none" ? "dashed" : "solid";
}

function showPicker(canvas, button) {
  const edges = selectedEdges(canvas);
  if (canvas.readonly || !edges.length) return;
  const menu = new Menu().setUseNativeMenu(false);
  for (const [value, label, icon] of [["solid", "实线", "minus"], ["dashed", "虚线", DASH]]) {
    menu.addItem(item => item.setTitle(label).setIcon(icon)
      .setChecked(edges.every(edge => currentStyle(edge) === value))
      .onClick(() => {
        if (canvas.readonly) return;
        for (const edge of edges) {
          if (canvas.edges.get(edge.id) !== edge) continue;
          edge.setData({ ...edge.getData(), canvasLineStyle: value });
          syncEdge(edge);
        }
        canvas.requestSave();
      }));
  }
  const rect = button.getBoundingClientRect();
  menu.setParentElement(button).showAtPosition({ x: rect.left, y: rect.bottom });
}

function addButton(canvas) {
  const toolbar = canvas.menu.menuEl;
  if (!toolbar.childElementCount || canvas.readonly || toolbar.querySelector("." + BUTTON)) return;
  if (!selectedEdges(canvas).length) return;
  const button = toolbar.createEl("button", { cls: ["clickable-icon", BUTTON] });
  button.type = "button";
  button.setAttribute("aria-haspopup", "menu");
  setTooltip(button, "线型", { placement: "top" });
  setIcon(button, ICON);
  const edit = toolbar.querySelector(".lucide-edit")?.closest("button");
  if (edit) toolbar.insertBefore(button, edit);
  button.addEventListener("click", () => showPicker(canvas, button));
}

// Follow outgoing Canvas connections. A second visible path keeps a shared card visible.
function reachable(roots, outgoing, folded) {
  const seen = new Set(roots);
  const queue = [...seen];
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    for (const edge of outgoing.get(id)) {
      if (edge.from.side === "right" && folded.has(id)) continue;
      const child = edge.to.node.id;
      if (seen.has(child)) continue;
      seen.add(child);
      queue.push(child);
    }
  }
  return seen;
}

function bindBranchFold(canvas) {
  const toolbar = canvas.menu.menuEl;
  const hidden = new Set();
  const blockedEdges = new Set();
  const rightBranchParents = new Set();
  let rooted = new Set();
  let disposed = false;
  let queued = false;
  const cleanups = [];

  function wrap(name, decorate) {
    const original = canvas[name];
    const own = Object.hasOwn(canvas, name);
    const wrapped = decorate(original.bind(canvas));
    canvas[name] = wrapped;
    cleanups.push(() => {
      if (canvas[name] !== wrapped) return;
      if (own) canvas[name] = original;
      else delete canvas[name];
    });
  }

  function canFold(node) {
    return node && canvas.nodes.get(node.id) === node && !hidden.has(node.id) &&
      rooted.has(node.id) && rightBranchParents.has(node.id);
  }

  function toggleFold(node) {
    if (canvas.readonly || !canFold(node)) return;
    const data = node.getData();
    if (data.canvasBranchCollapsed) delete data.canvasBranchCollapsed;
    else data.canvasBranchCollapsed = true;
    node.setData(data);
    refresh();
    canvas.requestSave();
  }

  function paintFoldButton(button, collapsed) {
    const expanded = String(!collapsed);
    if (button.getAttribute("aria-expanded") === expanded) return;
    const label = collapsed ? "展开右侧分支" : "折叠右侧分支";
    setTooltip(button, label, { placement: "top" });
    setIcon(button, collapsed ? "circle-plus" : "circle-minus");
    button.setAttribute("aria-expanded", expanded);
  }

  function updateNodeButton(node) {
    const el = node.nodeEl;
    if (!el) return;
    let button = el.querySelector(":scope > .canvas-fold-handle");
    if (!canFold(node)) {
      button?.remove();
      return;
    }
    if (!button) {
      button = el.createEl("button", { cls: "canvas-fold-handle" });
      button.type = "button";
      for (const type of ["pointerdown", "mousedown", "touchstart", "dblclick"]) {
        button.addEventListener(type, event => event.stopPropagation());
      }
      button.addEventListener("click", event => {
        event.stopPropagation();
        toggleFold(node);
      });
    }
    button.disabled = !!canvas.readonly;
    paintFoldButton(button, node.unknownData?.canvasBranchCollapsed === true);
  }

  function updateButton() {
    let button = toolbar.querySelector(".canvas-fold-branch");
    const [node] = canvas.selection;
    const collapsed = node?.unknownData?.canvasBranchCollapsed === true;
    if (!toolbar.childElementCount || canvas.readonly || canvas.selection.size !== 1 || !canFold(node)) {
      button?.remove();
      return;
    }
    if (!button) {
      button = toolbar.createEl("button", { cls: ["clickable-icon", "canvas-fold-branch"] });
      button.type = "button";
      button.addEventListener("click", () => {
        const [current] = canvas.selection;
        if (canvas.selection.size === 1) toggleFold(current);
      });
    }
    paintFoldButton(button, collapsed);
  }

  function refresh() {
    if (disposed) return;
    const outgoing = new Map([...canvas.nodes.keys()].map(id => [id, []]));
    const roots = new Set(outgoing.keys());
    rightBranchParents.clear();
    for (const edge of canvas.edges.values()) {
      const from = edge.from.node.id, to = edge.to.node.id;
      if (from === to || !outgoing.has(from) || !outgoing.has(to)) continue;
      outgoing.get(from).push(edge);
      if (edge.from.side === "right") rightBranchParents.add(from);
      roots.delete(to);
    }
    const folded = new Set([...canvas.nodes.values()]
      .filter(node => node.unknownData?.canvasBranchCollapsed === true).map(node => node.id));
    // Rootless cycles have no natural branch head. Keep them accessible.
    rooted = reachable(roots, outgoing, new Set());
    for (const id of outgoing.keys()) if (!rooted.has(id)) roots.add(id);
    const visible = folded.size ? reachable(roots, outgoing, folded) : rooted;
    hidden.clear();
    for (const id of rooted) if (!visible.has(id)) hidden.add(id);
    for (const node of canvas.nodes.values()) {
      node.nodeEl?.classList.toggle("canvas-fold-hidden", hidden.has(node.id));
      updateNodeButton(node);
    }
    blockedEdges.clear();
    for (const edge of canvas.edges.values()) {
      const hide = hidden.has(edge.from.node.id) || hidden.has(edge.to.node.id) ||
        (edge.from.side === "right" && rooted.has(edge.from.node.id) && folded.has(edge.from.node.id));
      if (hide) blockedEdges.add(edge.id);
      edge.lineGroupEl?.classList.toggle("canvas-fold-hidden", hide);
      edge.lineEndGroupEl?.classList.toggle("canvas-fold-hidden", hide);
      edge.labelElement?.wrapperEl?.classList.toggle("canvas-fold-hidden", hide);
    }
    if ([...canvas.selection].some(item => hidden.has(item.id) || blockedEdges.has(item.id))) {
      canvas.updateSelection(() => {});
    }
    canvas.markViewportChanged();
    updateButton();
  }

  // Use the same visibility for drawing, marquee selection and pointer hit testing.
  wrap("setReadonly", original => (...args) => {
    const result = original(...args);
    refresh();
    return result;
  });
  wrap("getIntersectingNodes", original => (...args) => {
    const nodes = original(...args);
    return hidden.size ? nodes.filter(n => !hidden.has(n.id)) : nodes;
  });
  wrap("getIntersectingEdges", original => (...args) => {
    const edges = original(...args);
    return blockedEdges.size ? edges.filter(e => !blockedEdges.has(e.id)) : edges;
  });
  wrap("hitTestNode", original => (point, padding = 0) => {
    const node = original(point, padding);
    if (!node || !hidden.has(node.id)) return node;
    return canvas.getIntersectingNodes({ minX: point.x - padding, maxX: point.x + padding,
      minY: point.y - padding, maxY: point.y + padding }).sort((a, b) => b.zIndex - a.zIndex)[0] ?? null;
  });
  wrap("updateSelection", original => (change, ...args) => original((...params) => {
    change(...params);
    for (const item of canvas.selection) {
      if (hidden.has(item.id) || blockedEdges.has(item.id)) canvas.selection.delete(item);
    }
  }, ...args));
  wrap("requestSave", original => (...args) => {
    if (!queued) {
      queued = true;
      queueMicrotask(() => { queued = false; refresh(); });
    }
    return original(...args);
  });

  function release() {
    disposed = true;
    for (const cleanup of cleanups.reverse()) cleanup();
    toolbar.querySelector(".canvas-fold-branch")?.remove();
    for (const node of canvas.nodes.values()) {
      node.nodeEl?.classList.remove("canvas-fold-hidden");
      node.nodeEl?.querySelector(":scope > .canvas-fold-handle")?.remove();
    }
    for (const edge of canvas.edges.values()) {
      for (const el of [edge.lineGroupEl, edge.lineEndGroupEl, edge.labelElement?.wrapperEl])
        el?.classList.remove("canvas-fold-hidden");
    }
    canvas.markViewportChanged();
  }
  return { refresh, updateButton, release };
}


function bindCanvas(canvas) {
  const toolbar = canvas.menu.menuEl;
  const fold = bindBranchFold(canvas);
  const observer = new toolbar.ownerDocument.defaultView.MutationObserver(() => {
    addButton(canvas);
    fold.updateButton();
  });
  observer.observe(toolbar, { childList: true });
  addButton(canvas);
  const sync = () => {
    for (const edge of canvas.edges.values()) syncEdge(edge);
    fold.refresh();
  };
  const originalImport = canvas.importData;
  const hadOwnImport = Object.hasOwn(canvas, "importData");
  function importData(...args) {
    const result = originalImport.apply(this, args);
    sync();
    return result;
  }
  canvas.importData = importData;
  sync();
  return () => {
    observer.disconnect();
    fold.release();
    toolbar.querySelector("." + BUTTON)?.remove();
    if (canvas.importData === importData) {
      if (hadOwnImport) canvas.importData = originalImport;
      else delete canvas.importData;
    }
    for (const edge of canvas.edges.values()) {
      if (edge.lineGroupEl) delete edge.lineGroupEl.dataset.canvasLineStyle;
    }
  };
}

module.exports = class CanvasLineStyle extends Plugin {
  onload() {
    addIcon(ICON, '<path d="M10 32H90 M10 68H25 M42 68H57 M74 68H90" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>');
    addIcon(DASH, '<path d="M10 50H26 M42 50H58 M74 50H90" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>');
    const bindings = new Map();
    const refresh = () => {
      const canvases = new Set(this.app.workspace.getLeavesOfType("canvas")
        .map(leaf => leaf.view.canvas).filter(canvas => canvas?.menu?.menuEl));
      for (const [canvas, release] of bindings) {
        if (!canvases.has(canvas)) { release(); bindings.delete(canvas); }
      }
      for (const canvas of canvases) {
        if (!bindings.has(canvas)) bindings.set(canvas, bindCanvas(canvas));
      }
    };
    this.app.workspace.onLayoutReady(refresh);
    for (const event of ["layout-change", "file-open", "active-leaf-change"])
      this.registerEvent(this.app.workspace.on(event, refresh));
    this.register(() => {
      for (const release of bindings.values()) release();
      removeIcon(ICON);
      removeIcon(DASH);
    });
  }
};

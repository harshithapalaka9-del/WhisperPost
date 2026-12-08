(function (global) {
  "use strict";
  const api = global.WhisperPostCanvas;
  const clone = value => JSON.parse(JSON.stringify(value || { placements: {}, layers: [] }));
  function normalizeMove(value, dx, dy, dr = 0) {
    const t = api.normalizeTransform({ ...value, x: Number(value.x) + Number(dx), y: Number(value.y) + Number(dy), rotation: Number(value.rotation || 0) + Number(dr) });
    return t && value.visible === false ? { ...t, visible: false } : t;
  }
  function createHistory(initial, limit = 50) {
    const cap = Math.max(2, Math.min(50, limit)); let past = [api.normalizeArtwork(initial?.placements, initial?.layers)], future = [];
    return {
      commit(value) { const next = api.normalizeArtwork(value?.placements, value?.layers); if (JSON.stringify(next) === JSON.stringify(past.at(-1))) return clone(next); past.push(clone(next)); if (past.length > cap) past.shift(); future = []; return clone(next); },
      undo() { if (past.length > 1) future.push(past.pop()); return clone(past.at(-1)); },
      redo() { if (future.length) past.push(future.pop()); return clone(past.at(-1)); }
    };
  }
  function isFormTarget(target) { return !!target && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName) || !!target.isContentEditable); }
  function layerIsVisible(layer) { return !!layer && layer.visible !== false; }
  function visibilityLabel(visible) { return visible ? "Hide" : "Show"; }
  function toggleLayerVisibility(layer) { if (!layer) return false; layer.visible = !layerIsVisible(layer); return layer.visible; }
  function imageByteCount(layers) { return (Array.isArray(layers) ? layers : []).filter(x => x && x.kind === "image" && typeof x.src === "string").reduce((sum, x) => { const comma = x.src.indexOf(","); return sum + (comma < 0 ? 0 : Math.floor((x.src.length - comma - 1) * .75)); }, 0); }
  function canAddImage(layers, bytes) { return Number.isFinite(bytes) && bytes > 0 && imageByteCount(layers) + bytes <= 512 * 1024; }
  function fitImage(width, height, surfaceAspect, maxSide = .3) { const ratio = width / height, aspect = Number.isFinite(surfaceAspect) && surfaceAspect > 0 ? surfaceAspect : 1; let w = Math.min(maxSide, maxSide * ratio / aspect), h = w * aspect / ratio; if (h > maxSide) { h = maxSide; w = h * ratio / aspect; } return { width: w, height: h }; }
  function createStickerLayer(stickerId, surface, idSuffix) {
    if (!global.WhisperPostStickers?.resolve(stickerId) || !["envelope.front", "envelope.back", "paper"].includes(surface)) return null;
    const suffix = idSuffix || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    return { id: `sticker-${suffix}`, surface, kind: "sticker", stickerId, x: .35, y: .35, width: .3, height: .3, rotation: 0, z: 40 };
  }
  function setImageFrame(image, frameId) {
    if (!image || image.kind !== "image") return false;
    const frame = global.WhisperPostFrames?.resolve(frameId);
    if (!frame) return false;
    image.frameId = frame.id;
    return true;
  }

  function mount(config) {
    const roots = config.roots || {}, readState = config.readState, commitState = config.commitState;
    let surface = "envelope.front", selected = null, drawing = null, enabled = false;
    const history = createHistory(readState());
    const announce = message => config.announce && config.announce(message);
    function rootsList() { return Object.entries(roots); }
    function refresh() { const state = readState(); rootsList().forEach(([name, root]) => { global.WhisperPostCanvas.renderSurface(root, state, name, { interactive: enabled }); root.classList.toggle("canvas-editing", enabled && name === surface); root.style.touchAction = enabled && name === surface && drawing?.move ? "none" : ""; if (enabled) { root.setAttribute("tabindex", "0"); root.setAttribute("role", "group"); root.setAttribute("aria-label", `${name} design canvas`); } else root.removeAttribute("tabindex"); root.querySelectorAll("[data-layer-id],[data-decoration-id]").forEach(item => { const id = item.dataset.layerId || item.dataset.decorationId; item.classList.toggle("canvas-selected", enabled && id === selected); }); }); renderLayers(); }
    function commit(next) { const normalized = api.normalizeArtwork(next.placements, next.layers); const snapshot = history.commit(normalized); commitState(snapshot); refresh(); }
    function renderLayers() {
      const list = global.document.getElementById("canvasLayers"); if (!list) return;
      list.replaceChildren(); const state = readState();
      const builtins = { "envelope.front": ["stamp", "ornament"], "envelope.back": ["wax", "bow", "ornament"], paper: ["watermark", "corners"] }[surface] || [];
      for (const name of builtins) { const id = `${surface}.${name}`, p = state.placements[id]; addRow(id, name, !p || p.visible !== false, true); }
      for (const layer of state.layers || []) if (layer.surface === surface) addRow(layer.id, layer.kind === "image" ? "Image" : layer.kind === "sticker" ? "Sticker" : "Drawing", layerIsVisible(layer), false);
      function addRow(id, label, visible, builtin) {
        const row = global.document.createElement("div"); row.className = "canvas-layer-row" + (selected === id ? " selected" : "");
        const pick = global.document.createElement("button"); pick.type = "button"; pick.textContent = label; pick.onclick = () => { selected = id; roots[surface]?.focus(); refresh(); };
        const toggle = global.document.createElement("button"); toggle.type = "button"; toggle.textContent = visibilityLabel(visible); toggle.onclick = () => { const next = clone(readState()); if (builtin) { next.placements[id] = { ...(next.placements[id] || { x: .4, y: .35, width: .2, height: .2, rotation: 0, z: 20 }), visible: !visible }; } else { const item = next.layers.find(x => x.id === id); if (item) toggleLayerVisibility(item); } commit(next); };
        row.append(pick, toggle);
        if (!builtin) { const del = global.document.createElement("button"); del.type = "button"; del.textContent = "Delete"; del.onclick = () => { const next = clone(readState()); next.layers = next.layers.filter(x => x.id !== id); selected = null; commit(next); }; row.appendChild(del); }
      list.appendChild(row);
      }
      const frameSelect = global.document.getElementById("canvasFrame");
      if (frameSelect) { const selectedLayer = state.layers.find(layer => layer.id === selected); frameSelect.disabled = !enabled || selectedLayer?.kind !== "image"; frameSelect.value = selectedLayer?.frameId || "none"; }
    }
    function box(root, event) { const r = root.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (event.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (event.clientY - r.top) / r.height)) }; }
    function pointerDown(name, root, event) {
      if (!enabled || name !== surface || event.button > 0 || isFormTarget(event.target)) return;
      const pos = box(root, event);
      const target = event.target.closest?.("[data-layer-id],[data-decoration-id]"); if (!target) return;
      selected = target.dataset.layerId || target.dataset.decorationId;
      const current = readState(); const custom = current.layers.find(x => x.id === selected); const t = custom || current.placements[selected] || { x: pos.x - .08, y: pos.y - .08, width: .16, height: .16, rotation: 0, z: 30 };
      drawing = { move: true, root, pointerId: event.pointerId, selected, start: pos, original: clone(t), custom: !!custom };
      root.setPointerCapture?.(event.pointerId); root.style.touchAction = "none"; root.focus?.(); refresh(); event.preventDefault();
    }
    function pointerMove(name, _root, event) {
      if (!drawing || name !== surface || drawing.pointerId !== event.pointerId) return;
      if (!drawing.move) return; const p = box(drawing.root, event); const t = normalizeMove(drawing.original, p.x - drawing.start.x, p.y - drawing.start.y);
      const next = clone(readState()); if (drawing.custom) Object.assign(next.layers.find(x => x.id === drawing.selected), t); else next.placements[drawing.selected] = t;
      global.WhisperPostCanvas.renderSurface(drawing.root, next, name, { interactive: true }); event.preventDefault();
    }
    function pointerUp(name, root, event) {
      if (!drawing || name !== surface || drawing.pointerId !== event.pointerId) return;
      const gesture = drawing; drawing = null; root.style.touchAction = "";
      if (gesture.move) {
        const p = box(root, event), t = normalizeMove(gesture.original, p.x - gesture.start.x, p.y - gesture.start.y);
        const next = clone(readState()); if (gesture.custom) Object.assign(next.layers.find(x => x.id === gesture.selected), t); else next.placements[gesture.selected] = t; commit(next);
      }
    }
    rootsList().forEach(([name, root]) => { root.addEventListener("pointerdown", e => pointerDown(name, root, e)); root.addEventListener("pointermove", e => pointerMove(name, root, e)); root.addEventListener("pointerup", e => pointerUp(name, root, e)); root.addEventListener("pointercancel", e => pointerUp(name, root, e)); });
    function keydown(event) {
      if (!enabled || isFormTarget(event.target) || !selected) return;
      const delta = event.shiftKey ? .05 : .01, next = clone(readState()); let entity = next.layers.find(x => x.id === selected), builtin = false;
      if (!entity) { entity = next.placements[selected] || { x: .4, y: .35, width: .2, height: .2, rotation: 0, z: 30 }; builtin = true; }
      let changed = true;
      if (event.key === "ArrowLeft") entity.x -= delta; else if (event.key === "ArrowRight") entity.x += delta; else if (event.key === "ArrowUp") entity.y -= delta; else if (event.key === "ArrowDown") entity.y += delta;
      else if (event.key === "[") entity.rotation -= 5; else if (event.key === "]") entity.rotation += 5;
      else if (event.key === "Delete" && !builtin) next.layers = next.layers.filter(x => x.id !== selected); else changed = false;
      if (changed) { event.preventDefault(); if (builtin && event.key !== "Delete") next.placements[selected] = entity; commit(next); }
    }
    global.document.addEventListener("keydown", keydown);
    global.document.getElementById("stickerTray")?.addEventListener("click", event => {
      const button = event.target.closest?.("[data-sticker-id]"); if (!button) return;
      if (!enabled) { announce("Choose Edit design before adding a sticker."); return; }
      const layer = createStickerLayer(button.dataset.stickerId, surface); if (!layer) { announce("That sticker is unavailable."); return; }
      const next = clone(readState()); next.layers.push(layer); selected = layer.id; commit(next);
      global.dispatchEvent(new global.CustomEvent("whisperpost:sticker-added", { detail: { stickerId: layer.stickerId } }));
    });
    global.document.getElementById("canvasSurface")?.addEventListener("change", e => { surface = e.target.value; selected = null; refresh(); });
    global.document.getElementById("canvasUndo")?.addEventListener("click", () => { commitState(history.undo()); refresh(); });
    global.document.getElementById("canvasRedo")?.addEventListener("click", () => { commitState(history.redo()); refresh(); });
    global.document.getElementById("canvasImage")?.addEventListener("change", async e => { const file = e.target.files?.[0]; if (!file) return; try { if (!enabled) throw new Error("Choose Edit design before adding artwork."); const image = await api.compressImage(file); const current = readState(); if (!canAddImage(current.layers, image.byteLength)) throw new Error("Your existing images use the 512 KB artwork limit. Remove one first."); const rect = roots[surface].getBoundingClientRect(), dims = fitImage(image.width, image.height, rect.width / rect.height); const next = clone(current), layer = { id: "image-" + Date.now().toString(36), surface, kind: "image", x: .5 - dims.width / 2, y: .5 - dims.height / 2, ...dims, rotation: 0, z: 30, src: image.src }; next.layers.push(layer); selected = layer.id; commit(next); } catch (error) { announce(error.message); } finally { e.target.value = ""; } });
    global.document.getElementById("canvasFrame")?.addEventListener("change", event => { if (!enabled) return; const next = clone(readState()), image = next.layers.find(layer => layer.id === selected); if (!image || !setImageFrame(image, event.target.value)) { announce("Select an image to choose its frame."); refresh(); return; } commit(next); });
    global.document.getElementById("canvasLayerUp")?.addEventListener("click", () => reorder(1));
    global.document.getElementById("canvasLayerDown")?.addEventListener("click", () => reorder(-1));
    global.document.getElementById("canvasRotateLeft")?.addEventListener("click", () => adjust({ rotation: -5 }));
    global.document.getElementById("canvasRotateRight")?.addEventListener("click", () => adjust({ rotation: 5 }));
    global.document.getElementById("canvasSmaller")?.addEventListener("click", () => adjust({ size: -.02 }));
    global.document.getElementById("canvasLarger")?.addEventListener("click", () => adjust({ size: .02 }));
    global.document.getElementById("canvasEditToggle")?.addEventListener("click", () => { enabled = !enabled; refresh(); });
    function reorder(amount) { const next = clone(readState()), item = next.layers.find(x => x.id === selected); if (!item) return; item.z = Math.max(0, Math.min(99, item.z + amount)); commit(next); }
    function adjust(change) { if (!enabled || !selected) return; const next = clone(readState()), item = next.layers.find(x => x.id === selected) || next.placements[selected] || { x: .4, y: .35, width: .2, height: .2, rotation: 0, z: 30 }; if (change.rotation) item.rotation += change.rotation; if (change.size) { const rect = roots[surface].getBoundingClientRect(), surfaceAspect = rect.width / rect.height, visualAspect = item.width * surfaceAspect / item.height; const dh = change.size * surfaceAspect / visualAspect; item.width += change.size; item.height += dh; item.x -= change.size / 2; item.y -= dh / 2; } if (next.layers.includes(item)) Object.assign(next.layers.find(x => x.id === selected), api.normalizeTransform(item)); else next.placements[selected] = api.normalizeTransform(item); commit(next); }
    refresh();
    return { setSurface(value) { surface = value; selected = null; refresh(); }, setEnabled(value) { enabled = !!value; refresh(); }, refresh, undo() { commitState(history.undo()); refresh(); }, redo() { commitState(history.redo()); refresh(); }, destroy() { global.document.removeEventListener("keydown", keydown); rootsList().forEach(([,root]) => { root.style.touchAction = ""; }); } };
  }
  global.WhisperPostCanvasEditor = { mount, normalizeMove, createHistory, isFormTarget, imageByteCount, canAddImage, fitImage, layerIsVisible, visibilityLabel, toggleLayerVisibility, createStickerLayer, setImageFrame };
})(window);

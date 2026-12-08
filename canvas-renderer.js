(function (global) {
  "use strict";
  const canvas = global.WhisperPostCanvas;

  function percent(value) { return `${Number((Number(value) * 100).toFixed(4))}%`; }
  function placeBuiltin(element, placement, interactive) {
    const style = element.style;
    if (interactive) style.setProperty("pointer-events", "auto", "important");
    else style.removeProperty("pointer-events");
    if (!placement) {
      ["left", "right", "top", "bottom", "width", "height", "transform", "z-index", "visibility"].forEach(name => style.removeProperty(name));
      return;
    }
    style.setProperty("left", percent(placement.x), "important");
    style.setProperty("right", "auto", "important");
    style.setProperty("top", percent(placement.y), "important");
    style.setProperty("bottom", "auto", "important");
    style.setProperty("width", percent(placement.width), "important");
    style.setProperty("height", percent(placement.height), "important");
    style.setProperty("transform", `rotate(${placement.rotation}deg)`, "important");
    style.setProperty("z-index", String(placement.z), "important");
    if (placement.visible === false) style.setProperty("visibility", "hidden", "important");
    else style.removeProperty("visibility");
  }

  function setStyle(element, values) {
    for (const [name, value] of Object.entries(values)) element.style.setProperty(name, String(value));
  }

  function makeLayer(doc, layer, interactive) {
    const item = doc.createElement("div");
    item.className = "canvas-art-item";
    item.dataset.layerId = layer.id;
    item.dataset.layerKind = layer.kind;
    const sticker = layer.kind === "sticker" && global.WhisperPostStickers && global.WhisperPostStickers.resolve(layer.stickerId);
    item.setAttribute("aria-label", layer.kind === "image" ? "Inserted image" : layer.kind === "sticker" ? `Sticker: ${sticker?.name || "Decoration"}` : "Freehand drawing");
    item.setAttribute("role", interactive ? "button" : "img");
    item.tabIndex = interactive ? 0 : -1;
    setStyle(item, {
      left: percent(layer.x), top: percent(layer.y), width: percent(layer.width), height: percent(layer.height),
      transform: `rotate(${layer.rotation}deg)`, "transform-origin": "center", "z-index": layer.z,
      visibility: layer.visible === false ? "hidden" : "visible"
    });
    if (interactive) item.style.setProperty("pointer-events", "auto", "important");
    if (layer.kind === "image" || (layer.kind === "sticker" && sticker)) {
      const image = doc.createElement("img");
      image.className = "canvas-art-image";
      image.src = layer.kind === "image" ? layer.src : sticker.src;
      image.alt = layer.kind === "image" ? "Inserted letter decoration" : sticker.name;
      image.draggable = false;
      const frame = layer.kind === "image" && global.WhisperPostFrames && global.WhisperPostFrames.resolve(layer.frameId || "none");
      if (frame?.clip) image.style.setProperty("clip-path", frame.clip);
      item.appendChild(image);
      if (frame?.src) {
        const overlay = doc.createElement("img"); overlay.className = "canvas-frame-overlay"; overlay.src = frame.src; overlay.alt = ""; overlay.draggable = false; overlay.setAttribute("aria-hidden", "true"); item.appendChild(overlay);
      }
    } else if (layer.kind === "stroke") {
      const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 1000 1000");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      const d = layer.points.map((point, index) => `${index ? "L" : "M"}${(point.x * 1000).toFixed(2)} ${(point.y * 1000).toFixed(2)}`).join(" ");
      const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", layer.color);
      path.setAttribute("stroke-width", String(layer.strokeWidth * 1000));
      path.setAttribute("stroke-linecap", "round");
      path.setAttribute("stroke-linejoin", "round");
      svg.appendChild(path);
      item.appendChild(svg);
    }
    return item;
  }

  function renderSurface(root, state, surface, options = {}) {
    if (!root || !["envelope.front", "envelope.back", "paper"].includes(surface)) return;
    const artwork = canvas.normalizeArtwork(state && state.placements, state && state.layers);
    root.querySelectorAll("[data-decoration-id]").forEach(element => {
      const id = element.dataset.decorationId || element.getAttribute("data-decoration-id");
      if (id && id.startsWith(`${surface}.`)) placeBuiltin(element, artwork.placements[id], !!options.interactive);
    });
    const selector = `[data-artwork-surface="${surface}"]`;
    let host = root.querySelector(selector);
    if (!host) {
      host = root.ownerDocument.createElement("div");
      host.className = "canvas-custom-art";
      host.dataset.artworkSurface = surface;
      root.appendChild(host);
    }
    host.replaceChildren();
    // The full-surface artwork host is transparent. Keep it out of hit testing
    // so built-in decorations behind it (especially the postal stamp) can be
    // selected and dragged; individual artwork items opt back into events.
    host.style.setProperty("pointer-events", "none");
    for (const layer of artwork.layers) if (layer.surface === surface) host.appendChild(makeLayer(root.ownerDocument, layer, !!options.interactive));
  }

  global.WhisperPostCanvas.renderSurface = renderSurface;
})(window);

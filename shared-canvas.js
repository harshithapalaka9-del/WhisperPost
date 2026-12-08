(function (global) {
  "use strict";

  const surfaces = new Set(["envelope.front", "envelope.back", "paper"]);
  const placementIds = new Set([
    "envelope.front.stamp", "envelope.back.wax", "envelope.back.bow",
    "envelope.front.ornament", "envelope.back.ornament", "paper.watermark", "paper.corners"
  ]);
  const dataImage = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i;
  const finite = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function normalizeTransform(value) {
    if (!value || typeof value !== "object") return null;
    const width = clamp(finite(value.width, NaN), .02, 1);
    const height = clamp(finite(value.height, NaN), .02, 1);
    const rawX = finite(value.x, NaN), rawY = finite(value.y, NaN);
    if (![width, height, rawX, rawY].every(Number.isFinite)) return null;
    return {
      x: clamp(rawX, 0, 1 - width),
      y: clamp(rawY, 0, 1 - height),
      width,
      height,
      rotation: clamp(finite(value.rotation, 0), -180, 180),
      z: Math.round(clamp(finite(value.z, 1), 0, 99))
    };
  }

  function normalizeArtwork(placements, layers) {
    const cleanPlacements = {};
    if (placements && typeof placements === "object" && !Array.isArray(placements)) {
      for (const [id, raw] of Object.entries(placements)) {
        if (!placementIds.has(id)) continue;
        const transform = normalizeTransform(raw);
        if (!transform) continue;
        cleanPlacements[id] = raw.visible === false ? { ...transform, visible: false } : transform;
      }
    }

    const cleanLayers = [], ids = new Set();
    let imageBytes = 0;
    if (Array.isArray(layers)) for (const raw of layers.slice(0, 32)) {
      if (!raw || typeof raw !== "object" || typeof raw.id !== "string" || !raw.id || raw.id.length > 80 || ids.has(raw.id)) continue;
      if (!surfaces.has(raw.surface)) continue;
      const transform = normalizeTransform(raw);
      if (!transform) continue;
      if (raw.kind === "sticker") {
        const sticker = global.WhisperPostStickers && global.WhisperPostStickers.resolve(raw.stickerId);
        if (!sticker) continue;
        cleanLayers.push({ id: raw.id, surface: raw.surface, kind: "sticker", stickerId: sticker.id, ...transform, ...(raw.visible === false ? { visible: false } : {}) });
      } else if (raw.kind === "image") {
        if (typeof raw.src !== "string" || !dataImage.test(raw.src)) continue;
        const frame = global.WhisperPostFrames && global.WhisperPostFrames.resolve(raw.frameId || "none");
        const frameId = frame ? frame.id : "none";
        const comma = raw.src.indexOf(","), encoded = raw.src.slice(comma + 1);
        const bytes = Math.floor(encoded.length * 3 / 4) - (encoded.endsWith("==") ? 2 : encoded.endsWith("=") ? 1 : 0);
        if (bytes < 1 || imageBytes + bytes > 512 * 1024) continue;
        imageBytes += bytes;
        cleanLayers.push({ id: raw.id, surface: raw.surface, kind: "image", ...transform, src: raw.src, frameId, ...(raw.visible === false ? { visible: false } : {}) });
      } else if (raw.kind === "stroke" && Array.isArray(raw.points)) {
        const points = raw.points.slice(0, 1200).filter(point => point && Number.isFinite(Number(point.x)) && Number.isFinite(Number(point.y)))
          .map(point => ({ x: clamp(Number(point.x), 0, 1), y: clamp(Number(point.y), 0, 1) }));
        if (points.length < 2 || typeof raw.color !== "string" || !/^#[0-9a-f]{6}$/i.test(raw.color)) continue;
        cleanLayers.push({ id: raw.id, surface: raw.surface, kind: "stroke", ...transform, points, color: raw.color, strokeWidth: clamp(finite(raw.strokeWidth, .006), .001, .03), ...(raw.visible === false ? { visible: false } : {}) });
      } else continue;
      ids.add(raw.id);
    }
    return { placements: cleanPlacements, layers: cleanLayers };
  }

  function migrateLegacyCenteredStamp(placements, alreadyMigrated) {
    const clean = placements && typeof placements === "object" && !Array.isArray(placements) ? { ...placements } : {};
    const stamp = clean["envelope.front.stamp"];
    if (!alreadyMigrated && stamp && Number.isFinite(Number(stamp.x)) && Number.isFinite(Number(stamp.y)) && Number.isFinite(Number(stamp.width)) && Number.isFinite(Number(stamp.height))) {
      const centerX = Number(stamp.x) + Number(stamp.width) / 2;
      const centerY = Number(stamp.y) + Number(stamp.height) / 2;
      // Older editor builds saved the stamp at the center when it could not be dragged.
      // Removing that one-time override restores the original CSS top-right position.
      if (Math.abs(centerX - .5) < .12 && Math.abs(centerY - .5) < .12) delete clean["envelope.front.stamp"];
    }
    return { placements: clean, migrated: true };
  }

  function readParam(raw, key) {
    const source = String(raw || "").replace(/^[?#]/, "");
    for (const part of source.split("&")) {
      if (!part) continue;
      const equal = part.indexOf("=");
      const name = equal < 0 ? part : part.slice(0, equal);
      if (decodeURIComponent(name.replace(/\+/g, " ")) !== key) continue;
      return decodeURIComponent((equal < 0 ? "" : part.slice(equal + 1)).replace(/\+/g, " "));
    }
    return null;
  }

  function readSharePayload(search, hash) {
    try { return readParam(hash, "l") || readParam(search, "l"); }
    catch { return null; }
  }

  function sampleStroke(points, limit = 1200) {
    const clean = (Array.isArray(points) ? points : []).filter(p => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y)))
      .map(p => ({ x: clamp(Number(p.x), 0, 1), y: clamp(Number(p.y), 0, 1) }));
    const cap = Math.max(2, Math.min(1200, Math.floor(finite(limit, 1200))));
    if (clean.length <= cap) return clean;
    const sampled = [];
    for (let i = 0; i < cap; i++) sampled.push(clean[Math.round(i * (clean.length - 1) / (cap - 1))]);
    return sampled;
  }

  async function compressImage(file, limits = {}) {
    const allowed = new Set(["image/png", "image/jpeg", "image/webp"]);
    if (!file || !allowed.has(file.type) || !file.size) throw new Error("Choose a non-empty PNG, JPEG, or WebP image.");
    const maxBytes = Math.min(512 * 1024, Number(limits.maxBytes) || 512 * 1024);
    const maxDimension = Math.min(1600, Number(limits.maxDimension) || 1600);
    if (!global.createImageBitmap || !global.document?.createElement) throw new Error("Image editing is not supported in this browser.");
    let bitmap;
    try { bitmap = await global.createImageBitmap(file); } catch { throw new Error("This image could not be opened."); }
    try {
      const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
      const canvasEl = global.document.createElement("canvas"); canvasEl.width = width; canvasEl.height = height;
      const ctx = canvasEl.getContext("2d"); if (!ctx) throw new Error("Image editing is not supported in this browser.");
      ctx.drawImage(bitmap, 0, 0, width, height);
      let blob = await new Promise(resolve => canvasEl.toBlob(resolve, "image/webp", .88));
      if (!blob || blob.size > maxBytes) blob = await new Promise(resolve => canvasEl.toBlob(resolve, "image/png"));
      if (!blob || blob.size > maxBytes) throw new Error("This image is too large after compression (limit 512 KB).");
      const src = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
      return { src, width, height, byteLength: blob.size };
    } finally { if (bitmap.close) bitmap.close(); }
  }

  global.WhisperPostCanvas = { normalizeArtwork, normalizeTransform, migrateLegacyCenteredStamp, readSharePayload, sampleStroke, compressImage };
})(window);

(function (global) {
  "use strict";
  const items = [
    { id: "none", name: "No frame", src: null, clip: "" },
    { id: "instant-photo", name: "Instant photo", src: "../assets/frames/instant-photo.svg", clip: "" },
    { id: "oval", name: "Oval portrait", src: "../assets/frames/oval.svg", clip: "ellipse(47% 47% at 50% 50%)" },
    { id: "ornate", name: "Gilded portrait", src: "../assets/frames/ornate.svg", clip: "" },
    { id: "botanical", name: "Botanical arch", src: "../assets/frames/botanical.svg", clip: "" }
  ];
  const byId = new Map(items.map(item => [item.id, Object.freeze(item)]));
  function resolve(id) { const item = byId.get(String(id || "")); return item ? { ...item } : null; }
  function all() { return items.map(item => ({ ...item })); }
  global.WhisperPostFrames = Object.freeze({ resolve, all });
})(window);

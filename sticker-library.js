(function (global) {
  "use strict";

  const favoriteKey = "whisperpost.stickerFavorites.v1";
  const recentKey = "whisperpost.stickerRecent.v1";
  const memory = { favorites: [], recent: [] };

  function resolveStorage(storage) {
    try { return storage === undefined ? global.localStorage : storage; }
    catch (_) { return null; }
  }

  function knownIds(value) {
    if (!Array.isArray(value) || !global.WhisperPostStickers) return [];
    return Array.from(new Set(value.filter(id => typeof id === "string" && global.WhisperPostStickers.resolve(id))));
  }

  function read(kind, storage) {
    const target = resolveStorage(storage);
    if (!target) return memory[kind].slice();
    let raw;
    try { raw = target.getItem(kind === "favorites" ? favoriteKey : recentKey); }
    catch (_) { return memory[kind].slice(); }
    try {
      const value = JSON.parse(raw || "[]");
      memory[kind] = knownIds(value).slice(0, kind === "recent" ? 12 : undefined);
      return memory[kind].slice();
    } catch (_) { memory[kind] = []; return []; }
  }

  function write(kind, ids, storage) {
    const safeIds = knownIds(ids).slice(0, kind === "recent" ? 12 : undefined);
    memory[kind] = safeIds;
    const target = resolveStorage(storage);
    if (target) {
      try { target.setItem(kind === "favorites" ? favoriteKey : recentKey, JSON.stringify(safeIds)); }
      catch (_) { /* Session memory keeps the picker usable when storage is blocked. */ }
    }
    return safeIds.slice();
  }

  function readFavorites(storage) { return read("favorites", storage); }
  function readRecent(storage) { return read("recent", storage); }

  function toggleFavorite(id, storage) {
    if (!global.WhisperPostStickers?.resolve(id)) return readFavorites(storage);
    const ids = readFavorites(storage);
    return write("favorites", ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id], storage);
  }

  function recordRecent(id, storage) {
    if (!global.WhisperPostStickers?.resolve(id)) return readRecent(storage);
    return write("recent", [id, ...readRecent(storage).filter(item => item !== id)], storage);
  }

  function categoryCounts(items) {
    return (items || []).reduce((counts, item) => {
      if (item?.category) counts[item.category] = (counts[item.category] || 0) + 1;
      return counts;
    }, {});
  }

  global.WhisperPostStickerLibrary = Object.freeze({ readFavorites, readRecent, toggleFavorite, recordRecent, categoryCounts });
})(window);

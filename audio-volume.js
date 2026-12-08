(function (global) {
  "use strict";
  let audioContext;
  const channels = new WeakMap();
  const MAX_LEVEL = 2.5;

  function normalizeLevel(value) {
    const level = Number(value);
    return Math.min(MAX_LEVEL, Math.max(.15, Number.isFinite(level) ? level : 1.5));
  }

  function setLevel(media, value) {
    const level = normalizeLevel(value);
    const Context = global.AudioContext || global.webkitAudioContext;
    // MediaElementAudioSourceNode can silence local file:// playback in some browsers.
    // Keep local previews on the direct, broadly supported media path.
    const localFile = global.location?.protocol === "file:";
    if (!media || !Context || localFile) {
      if (media) media.volume = Math.min(1, level);
      return level;
    }
    try {
      if (!audioContext) audioContext = new Context();
      let channel = channels.get(media);
      if (!channel) {
        const source = audioContext.createMediaElementSource(media);
        const gain = audioContext.createGain();
        source.connect(gain);
        gain.connect(audioContext.destination);
        channel = { gain };
        channels.set(media, channel);
      }
      media.volume = 1;
      channel.gain.gain.value = level;
      const resume = audioContext.resume?.();
      resume?.catch?.(() => {});
    } catch {
      media.volume = Math.min(1, level);
    }
    return level;
  }

  global.WhisperPostAudio = Object.freeze({ normalizeLevel, setLevel });
})(window);

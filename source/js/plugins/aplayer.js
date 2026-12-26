(function() {
  function enableMultilineLyrics(player) {
    const lrc = player.lrc;
    const contents = lrc?.container;
    const viewport = contents?.parentElement;
    if (!viewport || typeof lrc.parse !== "function" || typeof lrc.update !== "function") {
      return false;
    }

    viewport.classList.add("multiline-lyrics");
    const parse = lrc.parse.bind(lrc);
    lrc.parse = (text) => {
      const groups = [];
      for (const [time, line] of parse(text)) {
        const last = groups[groups.length - 1];
        // Compare whole milliseconds to avoid rounding at the 50 ms boundary.
        if (last && Math.round((time - last[0]) * 1000) < 50) {
          last[1] += "\n" + line;
        } else {
          groups.push([time, line]);
        }
      }
      return groups;
    };

    let active;
    function center() {
      if (!active || !contents.contains(active)) return;
      const offset = (viewport.clientHeight - active.offsetHeight) / 2 - active.offsetTop;
      contents.style.transform = "translateY(" + offset + "px)";
    }

    // APlayer normally assumes every row is 16 px, including after a seek.
    lrc.update = function (time = player.audio.currentTime) {
      let start = 0;
      let end = this.current.length;
      while (start < end) {
        const middle = Math.floor((start + end) / 2);
        if (this.current[middle][0] <= time) start = middle + 1;
        else end = middle;
      }
      this.index = Math.max(0, start - 1);
      const next = contents.children[this.index];
      if (next === active) return;
      contents.querySelector(".aplayer-lrc-current")?.classList.remove("aplayer-lrc-current");
      active = next;
      active?.classList.add("aplayer-lrc-current");
      center();
    };

    // The player replaces the rows before assigning the new track's timestamps.
    const rows = new MutationObserver(() => lrc.update());
    rows.observe(contents, { childList: true });
    const size = typeof ResizeObserver === "function" ? new ResizeObserver(center) : null;
    size?.observe(viewport);
    size?.observe(contents);
    player.on("destroy", () => {
      rows.disconnect();
      size?.disconnect();
    });
    lrc.update();
    return true;
  }

  const audioList = [];
  const isFixed = theme.plugins.aplayer.type === "fixed";
  const isMini = theme.plugins.aplayer.type === "mini";

  for (const audio of theme.plugins.aplayer.audios) {
    const audioObj = {
      name: audio.name,
      artist: audio.artist,
      url: audio.url,
      cover: audio.cover,
      lrc: audio.lrc,
      theme: audio.theme,
    };
    audioList.push(audioObj);
  }

  if (isMini) {
    new APlayer({
      container: document.getElementById("aplayer"),
      mini: true,
      audio: audioList,
    });
  } else if (isFixed) {
    const player = new APlayer({
      container: document.getElementById("aplayer"),
      fixed: true,
      lrcType: 3,
      audio: audioList,
    });
    if (theme.plugins.aplayer.multiline_lyrics !== true || !enableMultilineLyrics(player)) {
      document.querySelector(".aplayer-icon-lrc").click();
    }
  }
})();

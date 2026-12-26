"use strict";

// Waline inserts the URL directly into Markdown image syntax.
function imageUrl(value, urlFor) {
  if (typeof value !== "string" || !value || /[\s\x00-\x1f\\()<>"\x60]/.test(value)) {
    return null;
  }

  if (/^https:\/\/[^/]/i.test(value)) {
    try {
      const url = new URL(value);
      return url.username || url.password ? null : url.href;
    } catch {
      return null;
    }
  }

  if (/^(?:[a-z][\w+.-]*:|\/\/|[?#])/i.test(value)) return null;
  // Hexo decodes escaped separators and parentheses when resolving local URLs.
  const path = urlFor(value, { relative: false });
  if (!/^\/(?!\/)/.test(path) || /[()\\]/.test(path)) return null;
  if (/(?:^|\/)\.\.(?:\/|$)/.test(path.split(/[?#]/)[0])) return null;
  return path;
}

hexo.extend.helper.register("waline_gif_items", function (items) {
  const images = [];
  const urlFor = this.url_for.bind(this);
  if (Array.isArray(items)) {
    for (const item of items) {
      const src = imageUrl(item?.src, urlFor);
      if (!src) continue;
      const title = typeof item.title === "string" ? item.title.trim() : "";
      images.push({ src, title: title || src.split("/").pop().split(/[?#]/)[0] });
    }
  }
  // Keep user-provided titles and URLs inside the inline script.
  return JSON.stringify(images).replace(/</g, "\\u003c");
});

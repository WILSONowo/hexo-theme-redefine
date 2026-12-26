"use strict";

function imagePath(value, urlFor) {
  if (typeof value !== "string" || !value || /[\s\x00-\x1f\\<>"]/.test(value)) return "";
  if (/^https:\/\/[^/]/i.test(value)) {
    try {
      const url = new URL(value);
      return url.username || url.password ? "" : url.href;
    } catch {
      return "";
    }
  }
  if (/^(?:[a-z][\w+.-]*:|\/\/|[?#])/i.test(value)) return "";
  const path = urlFor(value, { relative: false });
  if (!/^\/(?!\/)/.test(path) || /(?:^|\/)\.\.(?:\/|$)/.test(path.split(/[?#]/)[0])) return "";
  return path;
}

hexo.extend.helper.register("inner_background", function () {
  const options = this.theme.inner_background;
  if (options?.enable !== true || this.is_home()) return null;

  const urlFor = this.url_for.bind(this);
  const light = imagePath(options.light, urlFor);
  if (!light) return null;

  const dark = imagePath(options.dark, urlFor) || light;
  const opacity = Number.isFinite(options.opacity)
    ? Math.min(100, Math.max(0, options.opacity))
    : 80;
  return { light, dark, opacity };
});

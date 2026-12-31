"use strict";
(() => {
  const defaultColor = "#9af77c";

  function normalize(value) {
    const hex = typeof value === "string" ? value.trim().replace(/^#/, "").toLowerCase() : "";
    if (/^[0-9a-f]{3}$/.test(hex)) return "#" + hex.replace(/./g, "$&$&");
    return /^[0-9a-f]{6}$/.test(hex) ? "#" + hex : defaultColor;
  }

  function luminance(rgb) {
    const [r, g, b] = rgb.map(channel => {
      const c = channel / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }

  function onDark(rgb, light) {
    // Lift dark saturated colors before adding white, to retain their hue.
    const max = Math.max(...rgb);
    const saturation = max ? (max - Math.min(...rgb)) / max : 0;
    const gain = Math.min(1 + saturation * (1 - 2 * light), 255 / (max || 1));
    const bright = rgb.map(c => c * gain);
    for (let step = 0; step < 20; step++) {
      const mixed = bright.map(c => Math.round(c + (255 - c) * step / 20));
      if (luminance(mixed) >= .5) return "#" + mixed.map(c => c.toString(16).padStart(2, "0")).join("");
    }
    return "#ffffff";
  }

  function apply(value) {
    const color = normalize(value);
    const rgb = color.slice(1).match(/../g).map(c => parseInt(c, 16));
    const light = luminance(rgb);
    const root = document.documentElement;
    root.toggleAttribute("data-custom-accent", color !== defaultColor);
    root.style.setProperty("--highlight-color", color);
    // Keep at least 4.5:1 text contrast on the user's unmodified solid color.
    root.style.setProperty("--accent-ink", light >= .23 ? "#0e1e16" : light >= .179 ? "#000000" : "#ffffff");
    root.style.setProperty("--accent-text", light >= .5 ? color : onDark(rgb, light));
    return color;
  }

  window.KH7_ACCENT = { defaultColor, normalize, apply };
})();

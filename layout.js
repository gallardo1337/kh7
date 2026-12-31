"use strict";

(() => {
  const accent = window.KH7_ACCENT;
  const $ = id => document.getElementById(id);
  const mobile = matchMedia("(max-width: 760px)");
  const view = () => mobile.matches ? "mobile" : "desktop";
  const clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  const pageWidth = () => document.documentElement.clientWidth;
  const fields = [
    ["logo", "Logo", "#logo"],
    ["search", "Suche", "#search-form", ".search-wrapper"],
    ["categories", "Kategorien", "#categories"],
    ["tiles", "Favoriten", "#tiles"],
    ["weather", "Wetter", "#weather-info"],
    ["crypto", "Krypto-Portfolio", "#portfolio-info"],
    ["cs2", "CS2-Inventare", "#inventory-info"],
    ["calendar", "Kalender", "#header-date"],
    ["clock", "Uhrzeit", "#clock"],
    ["bvb", "BVB", '[data-module="bvb"]']
  ];
  const badges = new Set(["weather", "crypto", "cs2", "calendar", "clock"]);
  const minimumWidth = { bvb: 248, note: 220, search: 218, tiles: 244, categories: 200 };
  function maxScale(id) {
    const min = minimumWidth[widgets.get(id)?.kind];
    return min ? Math.min(200, Math.floor(100 * (pageWidth() - 12) / min)) : 200;
  }

  // x is a fraction of the available horizontal travel, y a document position.
  // Only store overrides. Untouched modules continue to use the responsive CSS.
  function normalize(input) {
    const layouts = { desktop: {}, mobile: {} };
    for (const screen of Object.keys(layouts)) {
      let count = 0;
      for (const [id, p] of Object.entries(input?.layouts?.[screen] || {})) {
        if (!fields.some(([key]) => key === id) && !/^note:[a-zA-Z0-9-]{1,80}$/.test(id)) continue;
        if (![p?.x, p?.y, p?.scale].every(Number.isFinite)) continue;
        if (++count > fields.length + 50) break;
        layouts[screen][id] = {
          x: clamp(p.x, 0, 1), y: clamp(Math.round(p.y), 4, 100000),
          scale: clamp(Math.round(p.scale), 50, 200),
          width: Number.isFinite(p.width) ? clamp(Math.round(p.width), 80, 2000) : 320
        };
      }
    }
    return { accent: accent.normalize(input?.accent), privacy: input?.privacy === true, layouts };
  }

  function withoutNote(input, id) {
    const value = normalize(input);
    for (const layout of Object.values(value.layouts)) delete layout["note:" + id];
    return value;
  }

  const gear = $("settings-btn"), eye = $("privacy-btn"), dialog = $("settings-dialog");
  const picker = $("accent-picker"), hex = $("accent-hex"), privacy = $("privacy-mode");
  const editor = $("layout-editor"), guides = $("layout-guides"), menu = $("layout-module");
  const scale = $("layout-scale"), tools = $("layout-tools");
  const floats = new Map(), handles = new Map();
  let callbacks, user, saved = normalize(), draft = null, selected = "logo", drag = null;
  let editing = false, widgets = new Map(), frame = 0;
  const positions = () => (draft || saved).layouts[view()];

  function collect() {
    const list = new Map();
    for (const [id, label, selector, target] of fields) {
      const node = document.querySelector(selector);
      if (!node || node.classList.contains("hidden")) continue;
      list.set(id, { id, label, node, target: target ? node.querySelector(target) : node, kind: id });
    }
    document.querySelectorAll(".sticky-note[data-note-id]").forEach(node => {
      const id = "note:" + node.dataset.noteId;
      const label = node.querySelector("textarea").getAttribute("aria-label");
      list.set(id, { id, label, node, target: node, kind: "note" });
    });
    return list;
  }

  // Move the existing DOM node, preserving all of its handlers and live data.
  function detach(widget) {
    const { id, node, kind } = widget;
    const slot = document.createElement("div");
    slot.className = "layout-slot";
    if (badges.has(kind) || kind === "bvb") slot.hidden = true;
    else {
      const style = getComputedStyle(node);
      slot.style.marginBlock = style.marginTop + " " + style.marginBottom;
      slot.style.height = node.getBoundingClientRect().height + "px";
    }
    node.before(slot);
    const box = document.createElement("div"), inner = document.createElement("div");
    box.className = "layout-float";
    if (editing) markInert(box);
    box.dataset.kind = kind;
    box.dataset.widget = id;
    box.classList.toggle("layout-badge", badges.has(kind));
    inner.className = "layout-inner";
    box.append(inner);
    inner.append(node);
    document.body.append(box);
    floats.set(id, { node, slot, box, inner });
    observer.observe(box);
  }

  function restore(id) {
    const item = floats.get(id);
    if (!item) return;
    observer.unobserve(item.box);
    item.slot.replaceWith(item.node);
    item.box.remove();
    floats.delete(id);
  }

  function align(box, p) {
    const room = Math.max(0, pageWidth() - 12 - box.getBoundingClientRect().width);
    box.style.left = Math.round(6 + p.x * room) + "px";
    box.style.top = p.y + "px";
  }

  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const p = positions()[target.dataset.widget];
      if (p && target.isConnected) align(target, p);
    }
    if (editing) updateGuides();
  });

  function place(id, p, left) {
    const widget = widgets.get(id);
    if (!widget) return;
    if (!floats.has(id)) detach(widget);
    const { box, inner } = floats.get(id);
    const factor = Math.min(maxScale(id), p.scale) / 100;
    inner.style.zoom = factor;
    if (!badges.has(id)) box.style.width = Math.round(p.width * factor) + "px";
    if (left !== undefined) {
      const room = Math.max(0, pageWidth() - 12 - box.getBoundingClientRect().width);
      p.x = room ? clamp((left - 6) / room, 0, 1) : .5;
    }
    align(box, p);
  }

  function applyLayout() {
    const layout = positions();
    for (const id of floats.keys()) if (!layout[id] || !widgets.has(id)) restore(id);
    for (const [id, p] of Object.entries(layout)) place(id, p);
    if (editing) buildGuides();
    alignPanels();
  }

  // The modules renderer replaces only cards, not the header and central widgets.
  function beforeRender() {
    for (const id of floats.keys()) if (id === "bvb" || id.startsWith("note:")) restore(id);
  }

  function sync(id, ready, appearance) {
    gear.classList.toggle("hidden", !id);
    eye.classList.toggle("hidden", !id);
    gear.disabled = eye.disabled = !ready;
    if (user !== id || !ready) {
      closeEditor();
      if (dialog.open) dialog.close();
      draft = null;
      for (const key of floats.keys()) restore(key);
      user = id;
    }
    saved = normalize(ready ? appearance : null);
    accent.apply((draft || saved).accent);
    eye.setAttribute("aria-pressed", String(saved.privacy));
    eye.title = saved.privacy ? "Privatsphäre-Modus ausschalten" : "Privatsphäre-Modus einschalten";
    widgets = ready ? collect() : new Map();
    if (ready) applyLayout();
  }

  function preview(value, keepText = false) {
    draft.accent = accent.apply(value);
    picker.value = draft.accent;
    if (!keepText) hex.value = draft.accent.toUpperCase();
    for (const swatch of $("accent-swatches").children) {
      swatch.setAttribute("aria-pressed", String(swatch.dataset.color === draft.accent));
    }
  }

  function finish(save) {
    const next = save ? normalize(draft) : saved;
    closeEditor();
    draft = null;
    if (dialog.open) dialog.close();
    saved = next;
    if (save) callbacks.commit(next);
    else callbacks.previewPrivacy(false);
    sync(user, true, next);
    gear.focus({ preventScroll: true });
  }

  function setupSettings() {
    const colors = [
      ["Grün", accent.defaultColor], ["Türkis", "#45e6cb"], ["Blau", "#63baff"],
      ["Violett", "#bb9aff"], ["Pink", "#ff8fc9"], ["Koralle", "#ff8179"],
      ["Orange", "#ffac54"], ["BVB-Gelb", "#ffdf00"]
    ];
    for (const [name, color] of colors) {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.title = name;
      swatch.setAttribute("aria-label", name);
      swatch.dataset.color = color;
      swatch.style.setProperty("--swatch", color);
      swatch.addEventListener("click", () => preview(color));
      $("accent-swatches").append(swatch);
    }
    eye.addEventListener("click", () => {
      saved = { ...saved, privacy: !saved.privacy };
      callbacks.commit(saved);
    });
    gear.addEventListener("click", () => {
      draft = normalize(saved);
      preview(draft.accent);
      privacy.checked = draft.privacy;
      updateViewName();
      dialog.showModal();
    });
    picker.addEventListener("input", () => preview(picker.value));
    hex.addEventListener("input", () => { if (hex.validity.valid) preview(hex.value, true); });
    $("accent-default").addEventListener("click", () => preview(accent.defaultColor));
    privacy.addEventListener("change", () => {
      draft.privacy = privacy.checked;
      // Never reveal hidden information until the change has been confirmed.
      callbacks.previewPrivacy(draft.privacy);
    });
    $("settings-form").addEventListener("submit", event => { event.preventDefault(); finish(true); });
    $("settings-cancel").addEventListener("click", () => finish(false));
    $("settings-close").addEventListener("click", () => finish(false));
    dialog.addEventListener("cancel", event => { event.preventDefault(); finish(false); });
    dialog.addEventListener("click", event => { if (event.target === dialog) finish(false); });
    $("edit-layout").addEventListener("click", () => {
      if (!$("settings-form").reportValidity()) return;
      dialog.close();
      startEditor();
    });
  }

  function updateViewName() {
    $("layout-view").textContent = (mobile.matches ? "Handy" : "Desktop") + " · Module verschieben und skalieren";
  }

  function bounds(id) {
    return (floats.get(id)?.box || widgets.get(id).target).getBoundingClientRect();
  }

  function origin(id) {
    const rect = bounds(id);
    const old = positions()[id];
    return { left: rect.left, top: rect.top + scrollY, width: old?.width || Math.round(rect.width),
      scale: Math.min(maxScale(id), old?.scale || 100), rect };
  }

  function change(id, start, left, top, size) {
    const layout = positions();
    const p = { x: 0, y: clamp(Math.round(top), 4, 100000), width: start.width, scale: clamp(Math.round(size), 50, maxScale(id)) };
    layout[id] = p;
    place(id, p, left);
    updateControls();
    updateGuides();
  }

  function resize(size) {
    const s = origin(selected);
    change(selected, s, s.left, s.top, size);
  }

  function updateControls() {
    menu.value = selected;
    scale.max = maxScale(selected);
    scale.value = positions()[selected]?.scale || 100;
    $("layout-percent").value = scale.value + " %";
    $("layout-reset-one").disabled = !positions()[selected];
    $("layout-reset").disabled = !Object.keys(positions()).length;
  }

  function select(id, reveal = false) {
    selected = id;
    updateControls();
    const node = floats.get(id)?.box || widgets.get(id).target;
    if (reveal) node.scrollIntoView({ block: node.offsetHeight > innerHeight / 2 ? "start" : "center", inline: "nearest" });
    updateGuides();
  }

  function markInert(child) {
    if (child === editor || child.tagName === "SCRIPT" || child.inert) return;
    child.inert = true;
    child.dataset.layoutInert = "";
  }

  function buildGuides() {
    handles.clear();
    menu.replaceChildren();
    guides.replaceChildren();
    for (const { id, label } of widgets.values()) {
      menu.add(new Option(label, id));
      const handle = document.createElement("div");
      handle.className = "layout-guide";
      handle.dataset.id = id;
      const move = document.createElement("button"), grip = document.createElement("button");
      move.type = grip.type = "button";
      move.className = "layout-move";
      grip.className = "layout-grip";
      move.setAttribute("aria-label", label + " verschieben");
      grip.setAttribute("aria-label", label + " skalieren");
      move.title = label + " verschieben · Pfeiltasten zur Feinjustierung";
      grip.title = label + " skalieren";
      for (const button of [move, grip]) button.addEventListener("focus", () => select(id));
      handle.append(move, grip);
      guides.append(handle);
      handles.set(id, handle);
    }
    for (const child of document.body.children) markInert(child);
    select(widgets.has(selected) ? selected : "logo");
  }

  function updateGuides() {
    if (!editing) return;
    const toolbar = tools.getBoundingClientRect();
    for (const [id, handle] of handles) {
      const rect = bounds(id);
      const bottom = rect.right < toolbar.left || rect.left > toolbar.right ? innerHeight : toolbar.top - 8;
      let left = Math.max(0, rect.left), right = Math.min(pageWidth(), rect.right);
      let top = Math.max(0, rect.top), end = Math.min(bottom, rect.bottom);
      const rail = widgets.get(id).node.closest(".dashboard-right-rail, #notes-dock, .dashboard-status-row");
      if (rail && getComputedStyle(rail).display !== "contents") {
        const clip = rail.getBoundingClientRect();
        left = Math.max(left, clip.left); right = Math.min(right, clip.right);
        top = Math.max(top, clip.top); end = Math.min(end, clip.bottom);
      }
      handle.hidden = right - left < 15 || end - top < 14;
      if (handle.hidden) continue;
      handle.classList.toggle("selected", id === selected);
      handle.classList.toggle("large", end - top > 115);
      Object.assign(handle.style, { left: left + "px", top: top + "px", width: right - left + "px", height: end - top + "px" });
    }
  }

  function startEditor() {
    editing = true;
    widgets = collect();
    document.body.style.setProperty("--edit-height", document.documentElement.scrollHeight + "px");
    document.body.classList.add("layout-editing");
    editor.classList.remove("hidden");
    buildGuides();
    menu.focus({ preventScroll: true });
  }

  function closeEditor() {
    if (!editing) return;
    editing = false;
    drag = null;
    cancelAnimationFrame(frame);
    document.querySelectorAll("[data-layout-inert]").forEach(node => {
      node.inert = false;
      delete node.dataset.layoutInert;
    });
    handles.clear();
    guides.replaceChildren();
    editor.classList.add("hidden");
    document.body.classList.remove("layout-editing", "layout-dragging");
    document.body.style.removeProperty("--edit-height");
  }

  // Capture on the persistent editor so a data refresh cannot drop the gesture.
  function beginDrag(event) {
    const handle = event.target.closest(".layout-guide");
    if (!handle || !event.isPrimary || event.button !== 0 || drag) return;
    event.preventDefault();
    select(handle.dataset.id);
    drag = { id: selected, pointer: event.pointerId, resizing: event.target.classList.contains("layout-grip"),
      start: origin(selected), x: event.clientX, y: event.clientY, scroll: scrollY, moved: false };
    editor.setPointerCapture(event.pointerId);
  }

  function dragFrame() {
    if (!drag || !drag.moved) return;
    const { id, start: s, x, y, cx, cy, resizing } = drag;
    const dx = cx - x, dy = cy - y;
    if (resizing) {
      const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      change(id, s, s.left, s.top, s.scale + delta * 100 / clamp(s.width, 120, 450));
    } else {
      const bottom = tools.getBoundingClientRect().top;
      const shift = cy < 32 ? -12 : cy > bottom - 20 ? 12 : 0;
      if (shift) window.scrollBy(0, shift);
      const limit = document.body.offsetHeight - tools.offsetHeight - 60;
      change(id, s, s.left + dx, Math.min(limit, s.top + dy + scrollY - drag.scroll), s.scale);
      if (shift && scrollY > 0 && scrollY + innerHeight < document.body.offsetHeight) frame = requestAnimationFrame(dragFrame);
    }
  }

  function onDrag(event) {
    if (event.pointerId !== drag?.pointer) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 3) return;
    drag.moved = true;
    document.body.classList.add("layout-dragging");
    drag.cx = event.clientX; drag.cy = event.clientY;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(dragFrame);
  }

  function endDrag(event) {
    if (event.pointerId !== drag?.pointer) return;
    cancelAnimationFrame(frame);
    dragFrame();
    drag = null;
    document.body.classList.remove("layout-dragging");
  }

  function editorKey(event) {
    if (!editing) return;
    if (event.key === "Escape") { event.preventDefault(); finish(false); return; }
    if (!event.target.closest(".layout-guide") || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    const step = event.shiftKey ? 10 : 1;
    const x = event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0;
    const y = event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0;
    const s = origin(selected);
    if (event.target.classList.contains("layout-grip")) resize(s.scale + x - y);
    else change(selected, s, s.left + x, s.top + y, s.scale);
  }

  function setupEditor() {
    guides.addEventListener("pointerdown", beginDrag);
    editor.addEventListener("pointermove", onDrag);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) editor.addEventListener(type, endDrag);
    // Some touch browsers suppress the synthetic click immediately after dragging.
    // Accept a tap only if it ended on the same button, without a scroll gesture.
    let tap;
    tools.addEventListener("touchstart", event => {
      tap = event.touches.length === 1 && event.target.closest("button") ? event.touches[0] : null;
    }, { passive: true });
    tools.addEventListener("touchend", event => {
      const start = tap, end = event.changedTouches[0];
      tap = null;
      if (!start || !event.cancelable || start.identifier !== end.identifier) return;
      const button = start.target.closest("button");
      if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 10 ||
          !button.contains(document.elementFromPoint(end.clientX, end.clientY))) return;
      event.preventDefault();
      button.click();
    }, { passive: false });
    menu.addEventListener("change", () => select(menu.value, true));
    scale.addEventListener("input", () => resize(Number(scale.value)));
    $("layout-center").addEventListener("click", () => {
      const s = origin(selected);
      change(selected, s, (pageWidth() - s.rect.width) / 2,
        scrollY + Math.max(12, (tools.getBoundingClientRect().top - s.rect.height) / 2), s.scale);
    });
    $("layout-reset-one").addEventListener("click", () => {
      delete positions()[selected];
      restore(selected);
      select(selected, true);
    });
    $("layout-reset").addEventListener("click", () => {
      draft.layouts[view()] = {};
      applyLayout();
      window.scrollTo(0, 0);
    });
    $("layout-cancel").addEventListener("click", () => finish(false));
    $("layout-save").addEventListener("click", () => finish(true));
    document.addEventListener("keydown", editorKey);
    document.addEventListener("scroll", updateGuides, true);
    window.addEventListener("resize", () => {
      updateViewName();
      if (!user) return;
      for (const id of floats.keys()) if (!positions()[id]) restore(id);
      for (const [id, p] of Object.entries(positions())) place(id, p);
      alignPanels();
      if (editing) { updateControls(); updateGuides(); }
    });
  }

  const panels = [["weather", $("weather-panel")], ["crypto", $("portfolio-panel")], ["cs2", $("inventory-panel")]];

  // Keep the popup next to its relocated button, including after scrolling.
  function alignPanels() {
    for (const [id, panel] of panels) {
      const box = floats.get(id)?.box;
      if (!box || panel.classList.contains("hidden")) {
        panel.style.removeProperty("left");
        panel.style.removeProperty("top");
        continue;
      }
      const rect = box.getBoundingClientRect();
      const left = clamp(rect.left, 12, pageWidth() - panel.offsetWidth - 12);
      const below = rect.bottom + 8;
      const above = rect.top - panel.offsetHeight - 8;
      const top = below + panel.offsetHeight > innerHeight - 12 && above >= 12 ? above : below;
      panel.style.left = Math.round(left) + "px";
      panel.style.top = Math.round(clamp(top, 12, innerHeight - panel.offsetHeight - 12)) + "px";
    }
  }

  function init(api) {
    callbacks = api;
    const size = new ResizeObserver(alignPanels);
    for (const [, panel] of panels) size.observe(panel);
    window.addEventListener("scroll", alignPanels, { passive: true });
    setupSettings();
    setupEditor();
  }

  window.KH7_LAYOUT = { init, normalize, withoutNote, sync, beforeRender };
})();
